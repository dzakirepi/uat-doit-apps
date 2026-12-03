package controllers

import (
	"context"
	"strconv"
	"strings"
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/jackc/pgx/v5/pgxpool"
)

// =====================================================
// PENANDATANGAN MANUAL (nama + jabatan diisi manual)
// Tampil di bagian Pengesahan & lembar Print/PDF dengan kolom
// tanda tangan kosong (ditandatangani basah).
// Hanya pembuat dokumen yang boleh menambah / menghapus,
// selama dokumen belum APPROVED / REJECTED.
// =====================================================

const maxUATSignatories = 6

type UATSignatoryController struct {
	DB *pgxpool.Pool
}

func NewUATSignatoryController(db *pgxpool.Pool) *UATSignatoryController {
	return &UATSignatoryController{DB: db}
}

type UATSignatoryInput struct {
	Name     string `json:"name"`
	Position string `json:"position"`
}

func listUATSignatories(
	ctx context.Context,
	db *pgxpool.Pool,
	uatID int64,
) ([]UATSignatoryResponse, error) {
	rows, err := db.Query(ctx, `
		SELECT signatory_id, signatory_name, signatory_position, sort_order
		FROM uat_signatory
		WHERE uat_id = $1
		ORDER BY sort_order, signatory_id
	`, uatID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	items := make([]UATSignatoryResponse, 0)

	for rows.Next() {
		var item UATSignatoryResponse

		if err := rows.Scan(
			&item.SignatoryID,
			&item.Name,
			&item.Position,
			&item.SortOrder,
		); err != nil {
			return nil, err
		}

		items = append(items, item)
	}

	return items, rows.Err()
}

func uatSignatoryEditable(status string) bool {
	return status != uatStatusApproved && status != uatStatusRejected
}

// POST /uat/:id/signatories
func (h *UATSignatoryController) Add(c *fiber.Ctx) error {
	userID, err := currentUATUserID(c)
	if err != nil {
		return err
	}

	uatID, err := parseUATID(c)
	if err != nil {
		return err
	}

	var input UATSignatoryInput
	if err := c.BodyParser(&input); err != nil {
		return fiber.NewError(400, "JSON tidak valid")
	}

	input.Name = strings.TrimSpace(input.Name)
	input.Position = strings.TrimSpace(input.Position)

	if input.Name == "" || input.Position == "" {
		return fiber.NewError(400, "Nama dan jabatan wajib diisi")
	}
	if len([]rune(input.Name)) > 150 || len([]rune(input.Position)) > 150 {
		return fiber.NewError(400, "Nama dan jabatan maksimal 150 karakter")
	}

	ctx, cancel := context.WithTimeout(c.UserContext(), 10*time.Second)
	defer cancel()

	tx, err := h.DB.Begin(ctx)
	if err != nil {
		return fiber.NewError(500, "Gagal memulai transaksi")
	}
	defer tx.Rollback(ctx)

	acc, err := lockUATAccess(ctx, tx, uatID, userID)
	if err != nil {
		return err
	}

	if !acc.IsCreator {
		return errOnlyCreator("menambah penandatangan")
	}

	if !uatSignatoryEditable(acc.Status) {
		return fiber.NewError(409, "Penandatangan tidak bisa diubah setelah dokumen Approved / Rejected")
	}

	var count int
	var nextOrder int

	err = tx.QueryRow(ctx, `
		SELECT COUNT(*)::INTEGER, COALESCE(MAX(sort_order), 0)::INTEGER + 1
		FROM uat_signatory
		WHERE uat_id = $1
	`, uatID).Scan(&count, &nextOrder)

	if err != nil {
		return fiber.NewError(500, "Gagal membaca penandatangan")
	}

	if count >= maxUATSignatories {
		return fiber.NewError(
			409,
			"Maksimal "+strconv.Itoa(maxUATSignatories)+" penandatangan tambahan",
		)
	}

	var item UATSignatoryResponse

	err = tx.QueryRow(ctx, `
		INSERT INTO uat_signatory (
			uat_id, signatory_name, signatory_position, sort_order, created_by
		)
		VALUES ($1, $2, $3, $4, $5)
		RETURNING signatory_id, signatory_name, signatory_position, sort_order
	`, uatID, input.Name, input.Position, nextOrder, userID).Scan(
		&item.SignatoryID,
		&item.Name,
		&item.Position,
		&item.SortOrder,
	)

	if err != nil {
		return fiber.NewError(500, "Gagal menyimpan penandatangan")
	}

	if err := tx.Commit(ctx); err != nil {
		return fiber.NewError(500, "Gagal commit penandatangan")
	}

	return c.Status(201).JSON(fiber.Map{
		"success": true,
		"message": "Penandatangan berhasil ditambahkan",
		"data":    item,
	})
}

// DELETE /uat/:id/signatories/:signatory_id
func (h *UATSignatoryController) Delete(c *fiber.Ctx) error {
	userID, err := currentUATUserID(c)
	if err != nil {
		return err
	}

	uatID, err := parseUATID(c)
	if err != nil {
		return err
	}

	signatoryID, err := strconv.ParseInt(c.Params("signatory_id"), 10, 64)
	if err != nil || signatoryID <= 0 {
		return fiber.NewError(400, "Signatory ID tidak valid")
	}

	ctx, cancel := context.WithTimeout(c.UserContext(), 10*time.Second)
	defer cancel()

	tx, err := h.DB.Begin(ctx)
	if err != nil {
		return fiber.NewError(500, "Gagal memulai transaksi")
	}
	defer tx.Rollback(ctx)

	acc, err := lockUATAccess(ctx, tx, uatID, userID)
	if err != nil {
		return err
	}

	if !acc.IsCreator {
		return errOnlyCreator("menghapus penandatangan")
	}

	if !uatSignatoryEditable(acc.Status) {
		return fiber.NewError(409, "Penandatangan tidak bisa diubah setelah dokumen Approved / Rejected")
	}

	tag, err := tx.Exec(ctx, `
		DELETE FROM uat_signatory
		WHERE signatory_id = $1
		  AND uat_id = $2
	`, signatoryID, uatID)

	if err != nil {
		return fiber.NewError(500, "Gagal menghapus penandatangan")
	}
	if tag.RowsAffected() == 0 {
		return fiber.NewError(404, "Penandatangan tidak ditemukan")
	}

	if err := tx.Commit(ctx); err != nil {
		return fiber.NewError(500, "Gagal commit penandatangan")
	}

	return c.JSON(fiber.Map{
		"success": true,
		"message": "Penandatangan berhasil dihapus",
	})
}
