package controllers

import (
	"context"
	"log"
	"math"
	"strconv"
	"strings"
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/jackc/pgx/v5/pgxpool"
)

// =====================================================
// DASHBOARD CONTROLLER
// =====================================================

type DashboardController struct {
	DB *pgxpool.Pool
}

// =====================================================
// RESPONSE STRUCT
// =====================================================

type DashboardSummaryResponse struct {
	TotalUAT          int64   `json:"total_uat"`
	TotalProjects     int64   `json:"total_projects"`
	InternalUAT       int64   `json:"internal_uat"`
	ExternalUAT       int64   `json:"external_uat"`
	GoodProjects      int64   `json:"good_projects"`
	ProjectHealthRate float64 `json:"project_health_rate"`
}

type DashboardUATResponse struct {
	UATID        int64   `json:"uat_id"`
	UATNo        string  `json:"uat_no"`
	UATType      string  `json:"uat_type"`
	CustomerID   int64   `json:"customer_id"`
	CustomerName string  `json:"customer_name"`
	ProjectID    int64   `json:"project_id"`
	ProjectName  string  `json:"project_name"`
	PICName      string  `json:"pic_name"`
	DocumentDate string  `json:"document_date"`
	Status       string  `json:"status"`
	TotalCases   int64   `json:"total_cases"`
	PassedCases  int64   `json:"passed_cases"`
	TestedCases  int64   `json:"tested_cases"`
	Progress     float64 `json:"progress"`
}

// =====================================================
// GET /api/dashboard/summary
// =====================================================

func (d *DashboardController) Summary(c *fiber.Ctx) error {

	ctx, cancel := context.WithTimeout(
		c.UserContext(),
		15*time.Second,
	)
	defer cancel()

	query := `
		WITH latest_project_uat AS (
			SELECT DISTINCT ON (project_id)
				uat_id,
				project_id,
				status
			FROM uat_header
			ORDER BY
				project_id,

				CASE
					WHEN uat_type = 'EXTERNAL' THEN 0
					ELSE 1
				END,

				document_date DESC,
				created_at DESC,
				uat_id DESC
		),

		project_results AS (
			SELECT
				u.project_id,
				u.status,

				COUNT(d.detail_id) AS total_cases,

				COUNT(d.detail_id) FILTER (
					WHERE latest_result.result = 'PASS'
				) AS passed_cases

			FROM latest_project_uat u

			LEFT JOIN uat_detail d
				ON d.uat_id = u.uat_id

			LEFT JOIN LATERAL (
				SELECT
					e.result
				FROM uat_test_execution e
				WHERE e.detail_id = d.detail_id
				ORDER BY
					e.attempt_no DESC,
					e.execution_id DESC
				LIMIT 1
			) latest_result ON TRUE

			GROUP BY
				u.project_id,
				u.status
		)

		SELECT
			(SELECT COUNT(*) FROM uat_header),

			(
				SELECT COUNT(DISTINCT project_id)
				FROM uat_header
			),

			(
				SELECT COUNT(*)
				FROM uat_header
				WHERE uat_type = 'INTERNAL'
			),

			(
				SELECT COUNT(*)
				FROM uat_header
				WHERE uat_type = 'EXTERNAL'
			),

			(
				SELECT COUNT(*)
				FROM project_results
				WHERE status = 'APPROVED'
					AND total_cases > 0
					AND passed_cases = total_cases
			)
	`

	var result DashboardSummaryResponse

	err := d.DB.QueryRow(ctx, query).Scan(
		&result.TotalUAT,
		&result.TotalProjects,
		&result.InternalUAT,
		&result.ExternalUAT,
		&result.GoodProjects,
	)

	if err != nil {

		log.Println("Dashboard Summary Error:", err)

		return c.Status(500).JSON(fiber.Map{
			"success": false,
			"message": "Gagal mengambil dashboard summary",
		})
	}

	if result.TotalProjects > 0 {

		percentage := float64(result.GoodProjects) /
			float64(result.TotalProjects) * 100

		result.ProjectHealthRate = math.Round(
			percentage*100,
		) / 100
	}

	return c.JSON(fiber.Map{
		"success": true,
		"message": "Dashboard summary berhasil diambil",
		"data":    result,
	})
}

// =====================================================
// GET /api/uat
// =====================================================

func (d *DashboardController) ListUAT(c *fiber.Ctx) error {

	ctx, cancel := context.WithTimeout(
		c.UserContext(),
		15*time.Second,
	)
	defer cancel()

	// ==========================================
	// PAGINATION
	// ==========================================

	page, err := strconv.Atoi(c.Query("page", "1"))

	if err != nil || page < 1 {
		page = 1
	}

	limit, err := strconv.Atoi(c.Query("limit", "10"))

	if err != nil || limit < 1 {
		limit = 10
	}

	if limit > 100 {
		limit = 100
	}

	if page > 100000 {
		return c.Status(400).JSON(fiber.Map{
			"success": false,
			"message": "Page terlalu besar",
		})
	}

	offset := (page - 1) * limit

	// ==========================================
	// FILTER
	// ==========================================

	search := strings.TrimSpace(c.Query("search"))

	uatType := strings.ToUpper(
		strings.TrimSpace(c.Query("type")),
	)

	status := strings.ToUpper(
		strings.TrimSpace(c.Query("status")),
	)

	if len(search) > 150 {
		return c.Status(400).JSON(fiber.Map{
			"success": false,
			"message": "Search maksimal 150 karakter",
		})
	}

	if uatType != "" &&
		uatType != "INTERNAL" &&
		uatType != "EXTERNAL" {

		return c.Status(400).JSON(fiber.Map{
			"success": false,
			"message": "Tipe UAT tidak valid",
		})
	}

	validStatus := map[string]bool{
		"DRAFT":              true,
		"IN_PROGRESS":        true,
		"WAITING_APPROVAL":   true,
		"APPROVED":           true,
		"REJECTED":           true,
		"REVISION_REQUESTED": true,
	}

	if status != "" && !validStatus[status] {
		return c.Status(400).JSON(fiber.Map{
			"success": false,
			"message": "Status UAT tidak valid",
		})
	}

	// ==========================================
	// COUNT TOTAL DATA
	// ==========================================

	filterQuery := `
		FROM uat_header u

		INNER JOIN mst_customer cst
			ON cst.customer_id = u.customer_id

		INNER JOIN mst_project p
			ON p.project_id = u.project_id

		LEFT JOIN mst_employee emp
			ON emp.employee_id = u.pic_employee_id

		WHERE (
			$1 = ''
			OR u.uat_no ILIKE '%' || $1 || '%'
			OR cst.customer_name ILIKE '%' || $1 || '%'
			OR p.project_name ILIKE '%' || $1 || '%'
		)

		AND ($2 = '' OR u.uat_type = $2)
		AND ($3 = '' OR u.status = $3)
	`

	var totalData int64

	err = d.DB.QueryRow(
		ctx,
		"SELECT COUNT(*) "+filterQuery,
		search,
		uatType,
		status,
	).Scan(&totalData)

	if err != nil {

		log.Println("Count UAT Error:", err)

		return c.Status(500).JSON(fiber.Map{
			"success": false,
			"message": "Gagal menghitung UAT",
		})
	}

	// ==========================================
	// GET UAT LIST
	// ==========================================

	query := `
		SELECT
			u.uat_id,
			u.uat_no,
			u.uat_type,

			u.customer_id,
			cst.customer_name,

			u.project_id,
			p.project_name,

			COALESCE(emp.employee_name, '') AS pic_name,

			TO_CHAR(u.document_date, 'YYYY-MM-DD')
				AS document_date,

			u.status,

			COALESCE(tr.total_cases, 0),
			COALESCE(tr.passed_cases, 0),
			COALESCE(tr.tested_cases, 0)

		FROM uat_header u

		INNER JOIN mst_customer cst
			ON cst.customer_id = u.customer_id

		INNER JOIN mst_project p
			ON p.project_id = u.project_id

		LEFT JOIN mst_employee emp
			ON emp.employee_id = u.pic_employee_id

		LEFT JOIN LATERAL (

			SELECT
				COUNT(d.detail_id) AS total_cases,

				COUNT(d.detail_id) FILTER (
					WHERE latest.result = 'PASS'
				) AS passed_cases,

				COUNT(d.detail_id) FILTER (
					WHERE latest.result IS NOT NULL
				) AS tested_cases

			FROM uat_detail d

			LEFT JOIN LATERAL (
				SELECT e.result
				FROM uat_test_execution e
				WHERE e.detail_id = d.detail_id
				ORDER BY
					e.attempt_no DESC,
					e.execution_id DESC
				LIMIT 1
			) latest ON TRUE

			WHERE d.uat_id = u.uat_id

		) tr ON TRUE

		WHERE (
			$1 = ''
			OR u.uat_no ILIKE '%' || $1 || '%'
			OR cst.customer_name ILIKE '%' || $1 || '%'
			OR p.project_name ILIKE '%' || $1 || '%'
		)

		AND ($2 = '' OR u.uat_type = $2)
		AND ($3 = '' OR u.status = $3)

		ORDER BY
			u.document_date DESC,
			u.uat_id DESC

		LIMIT $4 OFFSET $5
	`

	rows, err := d.DB.Query(
		ctx,
		query,
		search,
		uatType,
		status,
		limit,
		offset,
	)

	if err != nil {

		log.Println("Get UAT Error:", err)

		return c.Status(500).JSON(fiber.Map{
			"success": false,
			"message": "Gagal mengambil UAT List",
		})
	}

	defer rows.Close()

	data := make([]DashboardUATResponse, 0)

	// ==========================================
	// LOOP DATA
	// ==========================================

	for rows.Next() {

		var item DashboardUATResponse

		err := rows.Scan(
			&item.UATID,
			&item.UATNo,
			&item.UATType,
			&item.CustomerID,
			&item.CustomerName,
			&item.ProjectID,
			&item.ProjectName,
			&item.PICName,
			&item.DocumentDate,
			&item.Status,
			&item.TotalCases,
			&item.PassedCases,
			&item.TestedCases,
		)

		if err != nil {

			log.Println("Scan UAT Error:", err)

			return c.Status(500).JSON(fiber.Map{
				"success": false,
				"message": "Gagal membaca data UAT",
			})
		}

		// ======================================
		// HITUNG PROGRESS
		// ======================================

		if item.TotalCases > 0 {

			progress := float64(item.TestedCases) /
				float64(item.TotalCases) * 100

			item.Progress = math.Round(
				progress*100,
			) / 100
		}

		data = append(data, item)
	}

	if err := rows.Err(); err != nil {

		log.Println("UAT Rows Error:", err)

		return c.Status(500).JSON(fiber.Map{
			"success": false,
			"message": "Gagal memproses data UAT",
		})
	}

	// ==========================================
	// TOTAL PAGES
	// ==========================================

	totalPages := int64(0)

	if totalData > 0 {
		totalPages = (totalData + int64(limit) - 1) /
			int64(limit)
	}

	// ==========================================
	// RESPONSE
	// ==========================================

	return c.JSON(fiber.Map{
		"success":     true,
		"message":     "UAT List berhasil diambil",
		"data":        data,
		"total":       totalData,
		"page":        page,
		"limit":       limit,
		"total_pages": totalPages,
	})
}
