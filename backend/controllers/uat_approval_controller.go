package controllers

import (
	"context"
	"errors"
	"strconv"
	"strings"
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type UATApprovalController struct {
	DB *pgxpool.Pool
}

func NewUATApprovalController(db *pgxpool.Pool) *UATApprovalController {
	return &UATApprovalController{DB: db}
}

type UATDecisionInput struct {
	Decision string `json:"decision"`
	Notes    string `json:"notes"`
}

func (h *UATApprovalController) SubmitApproval(c *fiber.Ctx) error {
	uatID, err := parseUATID(c)
	if err != nil {
		return err
	}

	ctx, cancel := context.WithTimeout(c.UserContext(), 15*time.Second)
	defer cancel()

	tx, err := h.DB.Begin(ctx)
	if err != nil {
		return fiber.NewError(500, "Gagal memulai transaksi")
	}
	defer tx.Rollback(ctx)

	var status string

	err = tx.QueryRow(ctx, `
		SELECT status
		FROM uat_header
		WHERE uat_id = $1
		FOR UPDATE
	`, uatID).Scan(&status)

	if errors.Is(err, pgx.ErrNoRows) {
		return fiber.NewError(404, "UAT tidak ditemukan")
	}
	if err != nil {
		return fiber.NewError(500, "Gagal membaca UAT")
	}

	if status != "IN_PROGRESS" {
		return fiber.NewError(409, "Status UAT harus IN_PROGRESS")
	}

	var total int
	var openCount int

	err = tx.QueryRow(ctx, `
		SELECT
			COUNT(*)::INTEGER,
			COUNT(*) FILTER (
				WHERE status <> 'CLOSED'
			)::INTEGER
		FROM uat_detail
		WHERE uat_id = $1
	`, uatID).Scan(&total, &openCount)

	if err != nil {
		return fiber.NewError(500, "Gagal memeriksa test case")
	}

	if total == 0 || openCount > 0 {
		return fiber.NewError(
			409,
			"Semua test case wajib CLOSED sebelum submit approval",
		)
	}

	_, err = tx.Exec(ctx, `
		UPDATE uat_header
		SET status = 'WAITING_APPROVAL',
			updated_at = NOW()
		WHERE uat_id = $1
	`, uatID)

	if err != nil {
		return fiber.NewError(500, "Gagal submit approval")
	}

	if err := tx.Commit(ctx); err != nil {
		return fiber.NewError(500, "Gagal commit")
	}

	return c.JSON(fiber.Map{
		"success": true,
		"message": "UAT berhasil dikirim untuk approval",
	})
}

func (h *UATApprovalController) Decide(c *fiber.Ctx) error {
	userID, err := currentUATUserID(c)
	if err != nil {
		return err
	}

	uatID, err := parseUATID(c)
	if err != nil {
		return err
	}

	var input UATDecisionInput

	if err := c.BodyParser(&input); err != nil {
		return fiber.NewError(400, "JSON tidak valid")
	}

	input.Decision = strings.ToUpper(
		strings.TrimSpace(input.Decision),
	)

	statusMap := map[string]string{
		"APPROVED":           "APPROVED",
		"REJECTED":           "REJECTED",
		"REVISION_REQUESTED": "REVISION_REQUESTED",
	}

	newStatus, valid := statusMap[input.Decision]
	if !valid {
		return fiber.NewError(400, "Decision tidak valid")
	}

	if input.Decision != "APPROVED" &&
		strings.TrimSpace(input.Notes) == "" {
		return fiber.NewError(
			400,
			"Alasan wajib diisi untuk Reject atau Request Revision",
		)
	}

	ctx, cancel := context.WithTimeout(c.UserContext(), 15*time.Second)
	defer cancel()

	tx, err := h.DB.Begin(ctx)
	if err != nil {
		return fiber.NewError(500, "Gagal memulai transaksi")
	}
	defer tx.Rollback(ctx)

	var currentStatus string

	err = tx.QueryRow(ctx, `
		SELECT status
		FROM uat_header
		WHERE uat_id = $1
		FOR UPDATE
	`, uatID).Scan(&currentStatus)

	if errors.Is(err, pgx.ErrNoRows) {
		return fiber.NewError(404, "UAT tidak ditemukan")
	}
	if err != nil {
		return fiber.NewError(500, "Gagal membaca UAT")
	}

	if currentStatus != "WAITING_APPROVAL" {
		return fiber.NewError(
			409,
			"UAT belum berada pada tahap approval",
		)
	}

	if input.Decision == "APPROVED" {
		var total int
		var openCount int

		err = tx.QueryRow(ctx, `
			SELECT
				COUNT(*)::INTEGER,
				COUNT(*) FILTER (
					WHERE status <> 'CLOSED'
				)::INTEGER
			FROM uat_detail
			WHERE uat_id = $1
		`, uatID).Scan(&total, &openCount)

		if err != nil {
			return fiber.NewError(500, "Gagal validasi test case")
		}

		if total == 0 || openCount > 0 {
			return fiber.NewError(
				409,
				"Approval ditolak: semua test case wajib CLOSED",
			)
		}
	}

	_, err = tx.Exec(ctx, `
		INSERT INTO uat_approval (
			uat_id,
			decision,
			approval_by,
			approval_notes,
			decided_at
		)
		VALUES ($1,$2,$3,$4,NOW())
	`,
		uatID,
		input.Decision,
		userID,
		input.Notes,
	)

	if err != nil {
		return fiber.NewError(500, "Gagal menyimpan approval")
	}

	_, err = tx.Exec(ctx, `
		UPDATE uat_header
		SET status = $1,
			updated_by = $2,
			updated_at = NOW()
		WHERE uat_id = $3
	`, newStatus, userID, uatID)

	if err != nil {
		return fiber.NewError(500, "Gagal update status UAT")
	}

	if err := tx.Commit(ctx); err != nil {
		return fiber.NewError(500, "Gagal commit approval")
	}

	return c.JSON(fiber.Map{
		"success": true,
		"message": "Keputusan approval berhasil disimpan",
		"data": fiber.Map{
			"uat_id": uatID,
			"status": newStatus,
		},
	})
}

// Digunakan untuk mengambil riwayat approval dokumen.
func (h *UATApprovalController) History(c *fiber.Ctx) error {
	id, err := strconv.ParseInt(c.Params("id"), 10, 64)
	if err != nil || id <= 0 {
		return fiber.NewError(400, "UAT ID tidak valid")
	}

	ctx, cancel := context.WithTimeout(c.UserContext(), 10*time.Second)
	defer cancel()

	rows, err := h.DB.Query(ctx, `
		SELECT
			a.approval_id,
			a.decision,
			COALESCE(a.approval_notes, ''),
			u.username,
			TO_CHAR(a.decided_at, 'YYYY-MM-DD HH24:MI:SS')
		FROM uat_approval a
		JOIN mst_user u ON u.user_id = a.approval_by
		WHERE a.uat_id = $1
		ORDER BY a.decided_at DESC, a.approval_id DESC
	`, id)

	if err != nil {
		return fiber.NewError(500, "Gagal mengambil history")
	}
	defer rows.Close()

	type ApprovalHistory struct {
		ApprovalID int64  `json:"approval_id"`
		Decision   string `json:"decision"`
		Notes      string `json:"notes"`
		Username   string `json:"username"`
		DecidedAt  string `json:"decided_at"`
	}

	items := make([]ApprovalHistory, 0)

	for rows.Next() {
		var item ApprovalHistory

		if err := rows.Scan(
			&item.ApprovalID,
			&item.Decision,
			&item.Notes,
			&item.Username,
			&item.DecidedAt,
		); err != nil {
			return fiber.NewError(500, "Gagal membaca history")
		}

		items = append(items, item)
	}

	if err := rows.Err(); err != nil {
		return fiber.NewError(500, "Gagal membaca history")
	}

	return c.JSON(fiber.Map{
		"success": true,
		"data":    items,
	})
}
