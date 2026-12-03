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

type UATTestingController struct {
	DB *pgxpool.Pool
}

func NewUATTestingController(db *pgxpool.Pool) *UATTestingController {
	return &UATTestingController{DB: db}
}

type UATTestingInput struct {
	Result string `json:"result"`
	Remark string `json:"remark"`
}

// POST /uat/test-cases/:detail_id/execute
// Hanya pembuat dokumen yang boleh melakukan testing.
func (h *UATTestingController) Execute(c *fiber.Ctx) error {
	userID, err := currentUATUserID(c)
	if err != nil {
		return err
	}

	detailID, err := strconv.ParseInt(
		c.Params("detail_id"), 10, 64,
	)

	if err != nil || detailID <= 0 {
		return fiber.NewError(400, "Detail ID tidak valid")
	}

	var input UATTestingInput

	if err := c.BodyParser(&input); err != nil {
		return fiber.NewError(400, "JSON tidak valid")
	}

	input.Result = strings.ToUpper(strings.TrimSpace(input.Result))
	input.Remark = strings.TrimSpace(input.Remark)

	if input.Result != "PASS" &&
		input.Result != "FAIL" &&
		input.Result != "BLOCKED" {
		return fiber.NewError(400, "Result harus PASS, FAIL, atau BLOCKED")
	}

	if input.Result != "PASS" && input.Remark == "" {
		return fiber.NewError(400, "Remark wajib diisi untuk hasil FAIL atau BLOCKED")
	}

	ctx, cancel := context.WithTimeout(c.UserContext(), 15*time.Second)
	defer cancel()

	tx, err := h.DB.Begin(ctx)
	if err != nil {
		return fiber.NewError(500, "Gagal memulai transaksi")
	}
	defer tx.Rollback(ctx)

	var employeeID int64

	err = tx.QueryRow(ctx, `
		SELECT employee_id
		FROM mst_user
		WHERE user_id = $1
		  AND is_active = TRUE
	`, userID).Scan(&employeeID)

	if errors.Is(err, pgx.ErrNoRows) {
		return fiber.NewError(401, "User tidak aktif")
	}
	if err != nil {
		return fiber.NewError(500, "Gagal membaca employee")
	}

	var uatID int64
	var documentStatus string
	var isCreator bool

	err = tx.QueryRow(ctx, `
		SELECT
			h.uat_id,
			h.status,
			COALESCE(h.created_by = $2, FALSE)
		FROM uat_detail d
		JOIN uat_header h ON h.uat_id = d.uat_id
		WHERE d.detail_id = $1
		FOR UPDATE OF d, h
	`, detailID, userID).Scan(&uatID, &documentStatus, &isCreator)

	if errors.Is(err, pgx.ErrNoRows) {
		return fiber.NewError(404, "Test case tidak ditemukan")
	}
	if err != nil {
		return fiber.NewError(500, "Gagal membaca test case")
	}

	if !isCreator {
		return errOnlyCreator("melakukan testing pada dokumen ini")
	}

	// Testing juga boleh saat approver (PIC) meminta revisi.
	if !uatTestableStatus(documentStatus) {
		return fiber.NewError(
			409,
			"Testing hanya bisa dilakukan pada UAT IN_PROGRESS atau REVISION_REQUESTED",
		)
	}

	var attemptNo int

	err = tx.QueryRow(ctx, `
		SELECT COALESCE(MAX(attempt_no), 0) + 1
		FROM uat_test_execution
		WHERE detail_id = $1
	`, detailID).Scan(&attemptNo)

	if err != nil {
		return fiber.NewError(500, "Gagal menentukan attempt")
	}

	_, err = tx.Exec(ctx, `
		INSERT INTO uat_test_execution (
			detail_id,
			attempt_no,
			result,
			testing_by_employee_id,
			testing_date,
			remark,
			executed_by_user_id
		)
		VALUES ($1,$2,$3,$4,CURRENT_DATE,NULLIF($5, ''),$6)
	`,
		detailID,
		attemptNo,
		input.Result,
		employeeID,
		input.Remark,
		userID,
	)

	if err != nil {
		return fiber.NewError(500, "Gagal menyimpan hasil testing")
	}

	status := "OPEN"
	if input.Result == "PASS" {
		status = "CLOSED"
	}

	_, err = tx.Exec(ctx, `
		UPDATE uat_detail
		SET status = $1,
			testing_by = $2,
			testing_date = CURRENT_DATE,
			remark = NULLIF($3, ''),
			updated_at = NOW()
		WHERE detail_id = $4
	`,
		status,
		userID,
		input.Remark,
		detailID,
	)

	if err != nil {
		return fiber.NewError(500, "Gagal update status test case")
	}

	if err := tx.Commit(ctx); err != nil {
		return fiber.NewError(500, "Gagal commit testing")
	}

	return c.JSON(fiber.Map{
		"success": true,
		"message": "Hasil testing berhasil disimpan",
		"data": fiber.Map{
			"uat_id":     uatID,
			"detail_id":  detailID,
			"attempt_no": attemptNo,
			"result":     input.Result,
			"status":     status,
		},
	})
}