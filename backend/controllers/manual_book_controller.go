package controllers

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"strings"
	"time"

	"uat-doit-apps/models"

	"github.com/gofiber/fiber/v2"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type ManualBookController struct {
	DB *pgxpool.Pool
}

func NewManualBookController(db *pgxpool.Pool) *ManualBookController {
	return &ManualBookController{DB: db}
}

func normalizeManualBookInput(in *models.ManualBookInput) error {
	in.Title = strings.TrimSpace(in.Title)

	if in.CustomerID <= 0 || in.ProjectID <= 0 {
		return errors.New("Customer dan Project wajib dipilih")
	}

	if in.Title == "" {
		return errors.New("Judul Manual Book wajib diisi")
	}

	if len(in.Title) > 200 {
		return errors.New("Judul maksimal 200 karakter")
	}

	if len(in.ContentJSON) == 0 {
		in.ContentJSON = json.RawMessage(`{}`)
	}

	if !json.Valid(in.ContentJSON) {
		return errors.New("Format content_json tidak valid")
	}

	return nil
}

func validateManualBookProject(
	ctx context.Context,
	tx pgx.Tx,
	customerID int64,
	projectID int64,
) error {
	var exists bool

	err := tx.QueryRow(ctx, `
		SELECT EXISTS (
			SELECT 1
			FROM mst_project p
			JOIN mst_customer c
				ON c.customer_id = p.customer_id
			WHERE p.project_id = $1
			  AND p.customer_id = $2
			  AND p.is_active = TRUE
			  AND c.is_active = TRUE
		)
	`, projectID, customerID).Scan(&exists)

	if err != nil {
		return err
	}

	if !exists {
		return errors.New("Project tidak ditemukan atau tidak sesuai dengan Customer")
	}

	return nil
}

// =====================================================
// LIST MANUAL BOOK
// GET /api/manual-books
// =====================================================

func (h *ManualBookController) List(c *fiber.Ctx) error {
	ctx, cancel := context.WithTimeout(c.UserContext(), 10*time.Second)
	defer cancel()

	search := strings.TrimSpace(c.Query("search"))
	status := strings.TrimSpace(c.Query("status"))

	rows, err := h.DB.Query(ctx, `
		SELECT
			mb.manual_book_id,
			mb.customer_id,
			c.customer_name,
			mb.project_id,
			p.project_name,
			mb.title,
			COALESCE(mb.description, ''),
			mb.status,
			mb.created_by,
			mb.updated_by,
			TO_CHAR(mb.created_at, 'YYYY-MM-DD HH24:MI:SS'),
			TO_CHAR(mb.updated_at, 'YYYY-MM-DD HH24:MI:SS')
		FROM manual_book mb
		JOIN mst_customer c
			ON c.customer_id = mb.customer_id
		JOIN mst_project p
			ON p.project_id = mb.project_id
		WHERE
			(
				$1 = ''
				OR mb.title ILIKE '%' || $1 || '%'
				OR c.customer_name ILIKE '%' || $1 || '%'
				OR p.project_name ILIKE '%' || $1 || '%'
			)
			AND ($2 = '' OR mb.status = $2)
		ORDER BY mb.updated_at DESC
	`, search, status)

	if err != nil {
		return fiber.NewError(500, "Gagal mengambil daftar Manual Book")
	}
	defer rows.Close()

	result := make([]models.ManualBookResponse, 0)

	for rows.Next() {
		var item models.ManualBookResponse

		err := rows.Scan(
			&item.ManualBookID,
			&item.CustomerID,
			&item.CustomerName,
			&item.ProjectID,
			&item.ProjectName,
			&item.Title,
			&item.Description,
			&item.Status,
			&item.CreatedBy,
			&item.UpdatedBy,
			&item.CreatedAt,
			&item.UpdatedAt,
		)

		if err != nil {
			return fiber.NewError(500, "Gagal membaca data Manual Book")
		}

		result = append(result, item)
	}

	if err := rows.Err(); err != nil {
		return fiber.NewError(500, "Gagal membaca daftar Manual Book")
	}

	return c.JSON(fiber.Map{
		"success": true,
		"message": "Berhasil mengambil daftar Manual Book",
		"data":    result,
	})
}

// =====================================================
// GET DETAIL MANUAL BOOK
// GET /api/manual-books/:id
// =====================================================

func (h *ManualBookController) Get(c *fiber.Ctx) error {
	id, err := parseUATID(c)
	if err != nil {
		return err
	}

	ctx, cancel := context.WithTimeout(c.UserContext(), 10*time.Second)
	defer cancel()

	var item models.ManualBookResponse

	var contentJSON []byte

	err = h.DB.QueryRow(ctx, `
		SELECT
			mb.manual_book_id,
			mb.customer_id,
			c.customer_name,
			mb.project_id,
			p.project_name,
			mb.title,
			COALESCE(mb.description, ''),
			mb.status,
			mb.created_by,
			mb.updated_by,
			TO_CHAR(mb.created_at, 'YYYY-MM-DD HH24:MI:SS'),
			TO_CHAR(mb.updated_at, 'YYYY-MM-DD HH24:MI:SS'),
			COALESCE(mbc.content_json, '{}'::JSONB),
			COALESCE(mbc.content_html, '')
		FROM manual_book mb
		JOIN mst_customer c
			ON c.customer_id = mb.customer_id
		JOIN mst_project p
			ON p.project_id = mb.project_id
		LEFT JOIN manual_book_content mbc
			ON mbc.manual_book_id = mb.manual_book_id
		WHERE mb.manual_book_id = $1
	`, id).Scan(
		&item.ManualBookID,
		&item.CustomerID,
		&item.CustomerName,
		&item.ProjectID,
		&item.ProjectName,
		&item.Title,
		&item.Description,
		&item.Status,
		&item.CreatedBy,
		&item.UpdatedBy,
		&item.CreatedAt,
		&item.UpdatedAt,
		&contentJSON,
		&item.ContentHTML,
	)

	if errors.Is(err, pgx.ErrNoRows) {
		return fiber.NewError(404, "Manual Book tidak ditemukan")
	}

	if err != nil {
		return fiber.NewError(500, "Gagal mengambil detail Manual Book")
	}

	item.ContentJSON = json.RawMessage(contentJSON)

	return c.JSON(fiber.Map{
		"success": true,
		"message": "Berhasil mengambil Manual Book",
		"data":    item,
	})
}

// =====================================================
// CREATE MANUAL BOOK
// POST /api/manual-books
// =====================================================

func (h *ManualBookController) Create(c *fiber.Ctx) error {
	userID, err := currentUATUserID(c)
	if err != nil {
		return err
	}

	var input models.ManualBookInput

	if err := c.BodyParser(&input); err != nil {
		return fiber.NewError(400, "Format JSON tidak valid")
	}

	if err := normalizeManualBookInput(&input); err != nil {
		return fiber.NewError(400, err.Error())
	}

	ctx, cancel := context.WithTimeout(c.UserContext(), 20*time.Second)
	defer cancel()

	tx, err := h.DB.Begin(ctx)
	if err != nil {
		return fiber.NewError(500, "Gagal memulai transaksi")
	}
	defer tx.Rollback(ctx)

	if err := validateManualBookProject(
		ctx, tx, input.CustomerID, input.ProjectID,
	); err != nil {
		return fiber.NewError(400, err.Error())
	}

	var manualBookID int64

	err = tx.QueryRow(ctx, `
		INSERT INTO manual_book (
			customer_id,
			project_id,
			title,
			description,
			status,
			created_by
		)
		VALUES ($1, $2, $3, $4, 'draft', $5)
		RETURNING manual_book_id
	`,
		input.CustomerID,
		input.ProjectID,
		input.Title,
		input.Description,
		userID,
	).Scan(&manualBookID)

	if err != nil {
		return fiber.NewError(500, "Gagal membuat Manual Book")
	}

	_, err = tx.Exec(ctx, `
		INSERT INTO manual_book_content (
			manual_book_id,
			content_json,
			content_html
		)
		VALUES ($1, $2::JSONB, $3)
	`,
		manualBookID,
		[]byte(input.ContentJSON),
		input.ContentHTML,
	)

	if err != nil {
		return fiber.NewError(500, "Gagal menyimpan isi Manual Book")
	}

	// Simpan revisi pertama.
	_, err = tx.Exec(ctx, `
    INSERT INTO manual_book_revision (
        manual_book_id,
        revision_no,
        content_json,
        content_html,
        revision_note,
        saved_by,
        created_at
    )
    VALUES ($1, 1, $2::JSONB, $3, $4, $5, NOW())
`,
		manualBookID,
		string(input.ContentJSON),
		input.ContentHTML,
		"Dokumen dibuat",
		userID,
	)

	if err != nil {
		return fiber.NewError(500, "Gagal menyimpan revision pertama")
	}
	if err := tx.Commit(ctx); err != nil {
		return fiber.NewError(500, "Gagal menyimpan transaksi Manual Book")
	}

	return c.Status(201).JSON(fiber.Map{
		"success": true,
		"message": "Manual Book berhasil dibuat",
		"data": fiber.Map{
			"manual_book_id": manualBookID,
			"status":         "draft",
		},
	})
}

// =====================================================
// UPDATE MANUAL BOOK
// PUT /api/manual-books/:id
// =====================================================

func (h *ManualBookController) Update(c *fiber.Ctx) error {
	ctx := c.UserContext()

	// 1. Ambil ID Manual Book
	id, err := parseUATID(c)
	if err != nil {
		return fiber.NewError(400, "ID Manual Book tidak valid")
	}

	// 2. Ambil user login
	userID, err := currentUATUserID(c)
	if err != nil {
		return fiber.NewError(401, "User tidak valid")
	}

	// 3. Parse request
	var input models.ManualBookInput
	if err := c.BodyParser(&input); err != nil {
		return fiber.NewError(400, "Format request tidak valid")
	}

	// 4. Normalisasi input
	normalizeManualBookInput(&input)

	// 5. Validasi input
	if input.CustomerID <= 0 {
		return fiber.NewError(400, "Customer wajib dipilih")
	}

	if input.ProjectID <= 0 {
		return fiber.NewError(400, "Project wajib dipilih")
	}

	if input.Title == "" {
		return fiber.NewError(400, "Judul Manual Book wajib diisi")
	}

	if !json.Valid(input.ContentJSON) {
		return fiber.NewError(400, "Format konten JSON tidak valid")
	}

	// 6. Mulai transaction
	tx, err := h.DB.Begin(ctx)
	if err != nil {
		return fiber.NewError(500, "Gagal memulai transaction")
	}
	defer tx.Rollback(ctx)

	// 7. Lock header agar update bersamaan tidak membuat
	// nomor revision yang sama.
	var status string

	err = tx.QueryRow(ctx, `
		SELECT status
		FROM manual_book
		WHERE manual_book_id = $1
		FOR UPDATE
	`, id).Scan(&status)

	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return fiber.NewError(404, "Manual Book tidak ditemukan")
		}

		return fiber.NewError(500, "Gagal mengambil data Manual Book")
	}

	// 8. Pastikan dokumen masih draft
	if status != "draft" {
		return fiber.NewError(
			409,
			"Manual Book yang sudah dipublish tidak dapat diubah",
		)
	}

	// 9. Validasi pasangan customer dan project
	if err := h.validateManualBookProject(
		ctx,
		input.CustomerID,
		input.ProjectID,
	); err != nil {
		return err
	}

	// 10. Ambil nomor revision terakhir
	var lastRevision int

	err = tx.QueryRow(ctx, `
		SELECT COALESCE(MAX(revision_no), 0)
		FROM manual_book_revision
		WHERE manual_book_id = $1
	`, id).Scan(&lastRevision)

	if err != nil {
		return fiber.NewError(500, "Gagal mengambil riwayat revision")
	}

	nextRevision := lastRevision + 1

	// 11. Update header Manual Book
	_, err = tx.Exec(ctx, `
		UPDATE manual_book
		SET
			customer_id = $1,
			project_id = $2,
			title = $3,
			description = $4,
			updated_by = $5,
			updated_at = NOW()
		WHERE manual_book_id = $6
	`,
		input.CustomerID,
		input.ProjectID,
		input.Title,
		input.Description,
		userID,
		id,
	)

	if err != nil {
		return fiber.NewError(500, "Gagal memperbarui Manual Book")
	}

	// 12. Update konten aktif dengan isi TERBARU
	_, err = tx.Exec(ctx, `
		INSERT INTO manual_book_content (
			manual_book_id,
			content_json,
			content_html,
			created_at,
			updated_at
		)
		VALUES ($1, $2::JSONB, $3, NOW(), NOW())
		ON CONFLICT (manual_book_id)
		DO UPDATE SET
			content_json = EXCLUDED.content_json,
			content_html = EXCLUDED.content_html,
			updated_at = NOW()
	`,
		id,
		string(input.ContentJSON),
		input.ContentHTML,
	)

	if err != nil {
		return fiber.NewError(500, "Gagal memperbarui konten Manual Book")
	}

	// 13. Simpan snapshot revision dengan isi TERBARU
	revisionNote := strings.TrimSpace(input.RevisionNote)

	if revisionNote == "" {
		revisionNote = fmt.Sprintf(
			"Update Manual Book Rev %d",
			nextRevision,
		)
	}

	_, err = tx.Exec(ctx, `
		INSERT INTO manual_book_revision (
			manual_book_id,
			revision_no,
			content_json,
			content_html,
			revision_note,
			saved_by,
			created_at
		)
		VALUES ($1, $2, $3::JSONB, $4, $5, $6, NOW())
	`,
		id,
		nextRevision,
		string(input.ContentJSON),
		input.ContentHTML,
		revisionNote,
		userID,
	)

	if err != nil {
		return fiber.NewError(500, "Gagal menyimpan riwayat revision")
	}

	// 14. Commit transaction
	if err := tx.Commit(ctx); err != nil {
		return fiber.NewError(500, "Gagal menyimpan perubahan Manual Book")
	}

	return c.JSON(fiber.Map{
		"success": true,
		"message": "Manual Book berhasil diperbarui",
		"data": fiber.Map{
			"manual_book_id": id,
			"revision_no":    nextRevision,
			"revision_note":  revisionNote,
		},
	})
}

// =====================================================
// DELETE MANUAL BOOK
// DELETE /api/manual-books/:id
// =====================================================

func (h *ManualBookController) Delete(c *fiber.Ctx) error {
	id, err := parseUATID(c)
	if err != nil {
		return err
	}

	ctx, cancel := context.WithTimeout(c.UserContext(), 10*time.Second)
	defer cancel()

	tag, err := h.DB.Exec(ctx, `
		DELETE FROM manual_book
		WHERE manual_book_id = $1
		  AND status = 'draft'
	`, id)

	if err != nil {
		return fiber.NewError(500, "Gagal menghapus Manual Book")
	}

	if tag.RowsAffected() == 0 {
		return fiber.NewError(
			409,
			"Manual Book tidak ditemukan atau bukan berstatus draft",
		)
	}

	return c.JSON(fiber.Map{
		"success": true,
		"message": "Manual Book berhasil dihapus",
	})
}

// =====================================================
// REVISION HISTORY
// GET /api/manual-books/:id/revisions
// =====================================================

func (h *ManualBookController) Revisions(c *fiber.Ctx) error {
	id, err := parseUATID(c)
	if err != nil {
		return err
	}

	ctx, cancel := context.WithTimeout(c.UserContext(), 10*time.Second)
	defer cancel()

	rows, err := h.DB.Query(ctx, `
		SELECT
			r.revision_id,
			r.revision_no,
			COALESCE(r.revision_note, ''),
			r.saved_by,
			COALESCE(e.employee_name, u.username, ''),
			TO_CHAR(r.created_at, 'YYYY-MM-DD HH24:MI:SS')
		FROM manual_book_revision r
		JOIN mst_user u
			ON u.user_id = r.saved_by
		LEFT JOIN mst_employee e
			ON e.employee_id = u.employee_id
		WHERE r.manual_book_id = $1
		ORDER BY r.revision_no DESC
	`, id)

	if err != nil {
		return fiber.NewError(500, "Gagal mengambil riwayat revisi")
	}
	defer rows.Close()

	result := make([]models.ManualBookRevisionResponse, 0)

	for rows.Next() {
		var item models.ManualBookRevisionResponse

		if err := rows.Scan(
			&item.RevisionID,
			&item.RevisionNo,
			&item.RevisionNote,
			&item.SavedBy,
			&item.SavedName,
			&item.CreatedAt,
		); err != nil {
			return fiber.NewError(500, "Gagal membaca riwayat revisi")
		}

		result = append(result, item)
	}

	if err := rows.Err(); err != nil {
		return fiber.NewError(500, "Gagal membaca riwayat revisi")
	}

	return c.JSON(fiber.Map{
		"success": true,
		"data":    result,
	})
}

// =====================================================
// PUBLISH MANUAL BOOK
// POST /api/manual-books/:id/publish
// =====================================================

func (h *ManualBookController) Publish(c *fiber.Ctx) error {
	userID, err := currentUATUserID(c)
	if err != nil {
		return err
	}

	id, err := parseUATID(c)
	if err != nil {
		return err
	}

	ctx, cancel := context.WithTimeout(c.UserContext(), 10*time.Second)
	defer cancel()

	tag, err := h.DB.Exec(ctx, `
		UPDATE manual_book
		SET status = 'published',
			updated_by = $1,
			updated_at = NOW()
		WHERE manual_book_id = $2
		  AND status = 'draft'
	`, userID, id)

	if err != nil {
		return fiber.NewError(500, "Gagal mempublikasikan Manual Book")
	}

	if tag.RowsAffected() == 0 {
		return fiber.NewError(
			409,
			"Manual Book tidak ditemukan atau sudah dipublikasikan",
		)
	}

	return c.JSON(fiber.Map{
		"success": true,
		"message": "Manual Book berhasil dipublikasikan",
	})
}

// =====================================================
// EXPORT DOCX
// GET /api/manual-books/:id/export
// =====================================================

func (h *ManualBookController) ExportDOCX(c *fiber.Ctx) error {
	id, err := parseUATID(c)
	if err != nil {
		return err
	}

	ctx, cancel := context.WithTimeout(c.UserContext(), 20*time.Second)
	defer cancel()

	var title string
	var customerName string
	var projectName string
	var contentHTML string

	err = h.DB.QueryRow(ctx, `
		SELECT
			mb.title,
			c.customer_name,
			p.project_name,
			COALESCE(mbc.content_html, '')
		FROM manual_book mb
		JOIN mst_customer c
			ON c.customer_id = mb.customer_id
		JOIN mst_project p
			ON p.project_id = mb.project_id
		LEFT JOIN manual_book_content mbc
			ON mbc.manual_book_id = mb.manual_book_id
		WHERE mb.manual_book_id = $1
	`, id).Scan(
		&title,
		&customerName,
		&projectName,
		&contentHTML,
	)

	if errors.Is(err, pgx.ErrNoRows) {
		return fiber.NewError(404, "Manual Book tidak ditemukan")
	}

	if err != nil {
		return fiber.NewError(500, "Gagal mengambil data export")
	}

	docxBytes, err := buildManualBookDOCX(
		title,
		customerName,
		projectName,
		contentHTML,
	)

	if err != nil {
		return fiber.NewError(500, fmt.Sprintf("Gagal membuat DOCX: %v", err))
	}

	filename := fmt.Sprintf("Manual-Book-%d.docx", id)

	c.Set("Content-Type", "application/vnd.openxmlformats-officedocument.wordprocessingml.document")
	c.Set("Content-Disposition", fmt.Sprintf("attachment; filename=%q", filename))

	return c.Send(docxBytes)
}

func (h *ManualBookController) validateManualBookProject(
	ctx context.Context,
	customerID int64,
	projectID int64,
) error {
	var exists bool

	err := h.DB.QueryRow(ctx, `
		SELECT EXISTS (
			SELECT 1
			FROM mst_project p
			INNER JOIN mst_customer c
				ON c.customer_id = p.customer_id
			WHERE
				p.project_id = $1
				AND p.customer_id = $2
				AND p.is_active = TRUE
				AND c.is_active = TRUE
		)
	`,
		projectID,
		customerID,
	).Scan(&exists)

	if err != nil {
		return fiber.NewError(
			500,
			"Gagal memvalidasi Customer dan Project",
		)
	}

	if !exists {
		return fiber.NewError(
			400,
			"Project tidak ditemukan, tidak aktif, atau bukan milik Customer yang dipilih",
		)
	}

	return nil
}
