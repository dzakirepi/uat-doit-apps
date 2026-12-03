package controllers

import (
	"context"
	"strings"
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

// Alur status UAT:
//
//	DRAFT -> IN_PROGRESS -> WAITING_APPROVAL -> APPROVED            (final)
//	                                          -> REJECTED            (final)
//	                                          -> REVISION_REQUESTED  -> (testing ulang) -> WAITING_APPROVAL
//
// Peran:
//   - Pembuat dokumen (created_by): testing, submit, submit ulang.
//   - PIC dokumen (pic_employee_id): approver satu-satunya.
//
// Setiap submit dan keputusan dicatat di tabel uat_approval sebagai riwayat.

const (
	uatStatusInProgress        = "IN_PROGRESS"
	uatStatusWaitingApproval   = "WAITING_APPROVAL"
	uatStatusApproved          = "APPROVED"
	uatStatusRejected          = "REJECTED"
	uatStatusRevisionRequested = "REVISION_REQUESTED"

	uatActionSubmitted = "SUBMITTED"
)

// Status UAT yang masih boleh di-testing dan di-submit ke approval.
func uatTestableStatus(status string) bool {
	return status == uatStatusInProgress ||
		status == uatStatusRevisionRequested
}

type UATApprovalController struct {
	DB *pgxpool.Pool
}

func NewUATApprovalController(db *pgxpool.Pool) *UATApprovalController {
	return &UATApprovalController{DB: db}
}

type UATSubmitInput struct {
	Notes string `json:"notes"`
}

type UATDecisionInput struct {
	Decision string `json:"decision"`
	Notes    string `json:"notes"`
	// Opsional, hanya untuk REVISION_REQUESTED:
	// test case yang harus di-testing ulang akan dikembalikan ke OPEN.
	ReopenDetailIDs []int64 `json:"reopen_detail_ids"`
}

func countOpenUATDetails(
	ctx context.Context,
	tx pgx.Tx,
	uatID int64,
) (total int, open int, err error) {
	err = tx.QueryRow(ctx, `
		SELECT
			COUNT(*)::INTEGER,
			COUNT(*) FILTER (WHERE status <> 'CLOSED')::INTEGER
		FROM uat_detail
		WHERE uat_id = $1
	`, uatID).Scan(&total, &open)
	return
}

// POST /uat/:id/submit-approval
func (h *UATApprovalController) SubmitApproval(c *fiber.Ctx) error {
	userID, err := currentUATUserID(c)
	if err != nil {
		return err
	}

	uatID, err := parseUATID(c)
	if err != nil {
		return err
	}

	// Body boleh kosong.
	var input UATSubmitInput
	if len(c.Body()) > 0 {
		if err := c.BodyParser(&input); err != nil {
			return fiber.NewError(400, "JSON tidak valid")
		}
	}

	ctx, cancel := context.WithTimeout(c.UserContext(), 15*time.Second)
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
		return errOnlyCreator("submit dokumen ini untuk approval")
	}

	status := acc.Status

	// PIC harus punya akun aktif karena PIC yang akan approve.
	var picHasUser bool

	err = tx.QueryRow(ctx, `
		SELECT EXISTS (
			SELECT 1
			FROM uat_header h
			JOIN mst_user u ON u.employee_id = h.pic_employee_id
			WHERE h.uat_id = $1
			  AND u.is_active = TRUE
		)
	`, uatID).Scan(&picHasUser)

	if err != nil {
		return fiber.NewError(500, "Gagal memeriksa PIC")
	}
	if !picHasUser {
		return fiber.NewError(
			409,
			"PIC dokumen belum memiliki akun user aktif, sehingga tidak ada yang bisa approve",
		)
	}

	if !uatTestableStatus(status) {
		return fiber.NewError(
			409,
			"Hanya UAT IN_PROGRESS atau REVISION_REQUESTED yang bisa di-submit",
		)
	}

	total, openCount, err := countOpenUATDetails(ctx, tx, uatID)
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
		SET status = $1,
			submitted_by = $2,
			submitted_at = NOW(),
			updated_by = $2,
			updated_at = NOW()
		WHERE uat_id = $3
	`, uatStatusWaitingApproval, userID, uatID)

	if err != nil {
		return fiber.NewError(500, "Gagal submit approval")
	}

	_, err = tx.Exec(ctx, `
		INSERT INTO uat_approval (
			uat_id, decision, approval_by, approval_notes, decided_at
		)
		VALUES ($1, $2, $3, NULLIF(TRIM($4), ''), NOW())
	`, uatID, uatActionSubmitted, userID, input.Notes)

	if err != nil {
		return fiber.NewError(500, "Gagal mencatat riwayat submit")
	}

	if err := tx.Commit(ctx); err != nil {
		return fiber.NewError(500, "Gagal commit")
	}

	return c.JSON(fiber.Map{
		"success": true,
		"message": "UAT berhasil dikirim untuk approval",
		"data": fiber.Map{
			"uat_id": uatID,
			"status": uatStatusWaitingApproval,
		},
	})
}

// POST /uat/:id/decision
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

	input.Decision = strings.ToUpper(strings.TrimSpace(input.Decision))
	input.Notes = strings.TrimSpace(input.Notes)

	switch input.Decision {
	case uatStatusApproved, uatStatusRejected, uatStatusRevisionRequested:
	default:
		return fiber.NewError(
			400,
			"Decision harus APPROVED, REJECTED, atau REVISION_REQUESTED",
		)
	}

	if input.Decision != uatStatusApproved && input.Notes == "" {
		return fiber.NewError(
			400,
			"Alasan wajib diisi untuk Reject atau Request Revision",
		)
	}

	if input.Decision != uatStatusRevisionRequested &&
		len(input.ReopenDetailIDs) > 0 {
		return fiber.NewError(
			400,
			"reopen_detail_ids hanya untuk REVISION_REQUESTED",
		)
	}

	ctx, cancel := context.WithTimeout(c.UserContext(), 15*time.Second)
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

	if acc.Status != uatStatusWaitingApproval {
		return fiber.NewError(409, "UAT belum berada pada tahap approval")
	}

	// Hanya PIC dokumen yang boleh memberi keputusan.
	if !acc.IsApprover {
		return fiber.NewError(
			403,
			"Hanya PIC dokumen ini yang bisa memberi keputusan approval",
		)
	}

	// Pengaman tambahan: pembuat tidak boleh meng-approve dokumennya sendiri.
	if acc.IsCreator {
		return fiber.NewError(
			403,
			"Pembuat dokumen tidak bisa memberi keputusan approval",
		)
	}

	if input.Decision == uatStatusApproved {
		total, openCount, err := countOpenUATDetails(ctx, tx, uatID)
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

	if len(input.ReopenDetailIDs) > 0 {
		tag, err := tx.Exec(ctx, `
			UPDATE uat_detail
			SET status = 'OPEN',
				updated_at = NOW()
			WHERE uat_id = $1
			  AND detail_id = ANY($2)
		`, uatID, input.ReopenDetailIDs)

		if err != nil {
			return fiber.NewError(500, "Gagal membuka ulang test case")
		}

		if int(tag.RowsAffected()) != len(uniqueInt64(input.ReopenDetailIDs)) {
			return fiber.NewError(
				400,
				"Sebagian test case tidak ditemukan pada UAT ini",
			)
		}
	}

	_, err = tx.Exec(ctx, `
		INSERT INTO uat_approval (
			uat_id, decision, approval_by, approval_notes, decided_at
		)
		VALUES ($1, $2, $3, NULLIF($4, ''), NOW())
	`, uatID, input.Decision, userID, input.Notes)

	if err != nil {
		return fiber.NewError(500, "Gagal menyimpan approval")
	}

	_, err = tx.Exec(ctx, `
		UPDATE uat_header
		SET status = $1,
			updated_by = $2,
			updated_at = NOW()
		WHERE uat_id = $3
	`, input.Decision, userID, uatID)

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
			"status": input.Decision,
		},
	})
}

// GET /uat-approvals/pending?search=&page=1&limit=20
// Daftar UAT yang menunggu keputusan user login sebagai PIC.
func (h *UATApprovalController) Pending(c *fiber.Ctx) error {
	userID, err := currentUATUserID(c)
	if err != nil {
		return err
	}

	page := c.QueryInt("page", 1)
	if page < 1 {
		page = 1
	}
	limit := c.QueryInt("limit", 20)
	if limit < 1 || limit > 100 {
		limit = 20
	}
	search := strings.TrimSpace(c.Query("search"))

	ctx, cancel := context.WithTimeout(c.UserContext(), 10*time.Second)
	defer cancel()

	rows, err := h.DB.Query(ctx, `
		SELECT
			h.uat_id,
			h.uat_no,
			h.uat_type,
			c.customer_name,
			p.project_name,
			e.employee_name,
			TO_CHAR(h.document_date, 'YYYY-MM-DD'),
			COALESCE(su.username, ''),
			COALESCE(TO_CHAR(h.submitted_at, 'YYYY-MM-DD HH24:MI:SS'), ''),
			(SELECT COUNT(*) FROM uat_detail d WHERE d.uat_id = h.uat_id)::INTEGER,
			TRUE AS can_decide,
			COUNT(*) OVER ()::INTEGER
		FROM uat_header h
		JOIN mst_customer c ON c.customer_id = h.customer_id
		JOIN mst_project p ON p.project_id = h.project_id
		JOIN mst_employee e ON e.employee_id = h.pic_employee_id
		LEFT JOIN mst_user su ON su.user_id = h.submitted_by
		WHERE h.status = 'WAITING_APPROVAL'
		  AND h.pic_employee_id = (
			SELECT u.employee_id
			FROM mst_user u
			WHERE u.user_id = $1
			  AND u.is_active = TRUE
		  )
		  AND (
			$2 = ''
			OR h.uat_no ILIKE '%' || $2 || '%'
			OR c.customer_name ILIKE '%' || $2 || '%'
			OR p.project_name ILIKE '%' || $2 || '%'
		  )
		ORDER BY h.submitted_at ASC NULLS LAST, h.uat_id ASC
		LIMIT $3 OFFSET $4
	`, userID, search, limit, (page-1)*limit)

	if err != nil {
		return fiber.NewError(500, "Gagal mengambil daftar approval")
	}
	defer rows.Close()

	type PendingItem struct {
		UATID         int64  `json:"uat_id"`
		UATNo         string `json:"uat_no"`
		UATType       string `json:"uat_type"`
		CustomerName  string `json:"customer_name"`
		ProjectName   string `json:"project_name"`
		PICName       string `json:"pic_name"`
		DocumentDate  string `json:"document_date"`
		SubmittedBy   string `json:"submitted_by"`
		SubmittedAt   string `json:"submitted_at"`
		TotalTestCase int    `json:"total_test_case"`
		CanDecide     bool   `json:"can_decide"`
	}

	items := make([]PendingItem, 0)
	total := 0

	for rows.Next() {
		var item PendingItem

		if err := rows.Scan(
			&item.UATID,
			&item.UATNo,
			&item.UATType,
			&item.CustomerName,
			&item.ProjectName,
			&item.PICName,
			&item.DocumentDate,
			&item.SubmittedBy,
			&item.SubmittedAt,
			&item.TotalTestCase,
			&item.CanDecide,
			&total,
		); err != nil {
			return fiber.NewError(500, "Gagal membaca daftar approval")
		}

		items = append(items, item)
	}

	if err := rows.Err(); err != nil {
		return fiber.NewError(500, "Gagal membaca daftar approval")
	}

	return c.JSON(fiber.Map{
		"success": true,
		"data":    items,
		"meta": fiber.Map{
			"page":  page,
			"limit": limit,
			"total": total,
		},
	})
}

// GET /uat/:id/approval-history
func (h *UATApprovalController) History(c *fiber.Ctx) error {
	uatID, err := parseUATID(c)
	if err != nil {
		return err
	}

	ctx, cancel := context.WithTimeout(c.UserContext(), 10*time.Second)
	defer cancel()

	rows, err := h.DB.Query(ctx, `
		SELECT
			a.approval_id,
			a.decision,
			COALESCE(a.approval_notes, ''),
			COALESCE(u.username, ''),
			TO_CHAR(a.decided_at, 'YYYY-MM-DD HH24:MI:SS')
		FROM uat_approval a
		LEFT JOIN mst_user u ON u.user_id = a.approval_by
		WHERE a.uat_id = $1
		ORDER BY a.decided_at DESC, a.approval_id DESC
	`, uatID)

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

func uniqueInt64(ids []int64) []int64 {
	seen := make(map[int64]struct{}, len(ids))
	out := make([]int64, 0, len(ids))
	for _, id := range ids {
		if _, ok := seen[id]; ok {
			continue
		}
		seen[id] = struct{}{}
		out = append(out, id)
	}
	return out
}