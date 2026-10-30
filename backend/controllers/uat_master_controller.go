package controllers

import (
	"context"
	"strconv"
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/jackc/pgx/v5/pgxpool"
)

type UATMasterController struct {
	DB *pgxpool.Pool
}

func NewUATMasterController(db *pgxpool.Pool) *UATMasterController {
	return &UATMasterController{DB: db}
}

func uatRequiredID(c *fiber.Ctx, key string) (int64, error) {
	id, err := strconv.ParseInt(c.Query(key), 10, 64)

	if err != nil || id <= 0 {
		return 0, fiber.NewError(
			fiber.StatusBadRequest,
			key+" tidak valid",
		)
	}

	return id, nil
}

func (h *UATMasterController) list(
	c *fiber.Ctx,
	query string,
	args ...any,
) error {
	ctx, cancel := context.WithTimeout(
		c.UserContext(),
		10*time.Second,
	)
	defer cancel()

	rows, err := h.DB.Query(ctx, query, args...)
	if err != nil {
		return fiber.NewError(500, "Gagal mengambil master data")
	}
	defer rows.Close()

	type Option struct {
		ID   int64  `json:"id"`
		Name string `json:"name"`
	}

	items := make([]Option, 0)

	for rows.Next() {
		var item Option

		if err := rows.Scan(&item.ID, &item.Name); err != nil {
			return fiber.NewError(500, "Gagal membaca master data")
		}

		items = append(items, item)
	}

	if err := rows.Err(); err != nil {
		return fiber.NewError(500, "Gagal membaca master data")
	}

	return c.JSON(fiber.Map{
		"success": true,
		"data":    items,
	})
}

func (h *UATMasterController) Customers(c *fiber.Ctx) error {
	return h.list(c, `
		SELECT customer_id, customer_name
		FROM mst_customer
		WHERE is_active = TRUE
		ORDER BY customer_name
	`)
}

func (h *UATMasterController) Projects(c *fiber.Ctx) error {
	id, err := uatRequiredID(c, "customer_id")
	if err != nil {
		return err
	}

	return h.list(c, `
		SELECT project_id, project_name
		FROM mst_project
		WHERE customer_id = $1
		  AND is_active = TRUE
		ORDER BY project_name
	`, id)
}

func (h *UATMasterController) Modules(c *fiber.Ctx) error {
	id, err := uatRequiredID(c, "project_id")
	if err != nil {
		return err
	}

	return h.list(c, `
		SELECT module_id, module_name
		FROM mst_module
		WHERE project_id = $1
		  AND is_active = TRUE
		ORDER BY sort_order NULLS LAST, module_name
	`, id)
}

func (h *UATMasterController) Features(c *fiber.Ctx) error {
	id, err := uatRequiredID(c, "module_id")
	if err != nil {
		return err
	}

	return h.list(c, `
		SELECT feature_id, feature_name
		FROM mst_feature
		WHERE module_id = $1
		  AND is_active = TRUE
		ORDER BY feature_name
	`, id)
}

func (h *UATMasterController) Scenarios(c *fiber.Ctx) error {
	id, err := uatRequiredID(c, "feature_id")
	if err != nil {
		return err
	}

	return h.list(c, `
		SELECT scenario_id, scenario_name
		FROM mst_test_scenario
		WHERE feature_id = $1
		  AND is_active = TRUE
		ORDER BY scenario_name
	`, id)
}

func (h *UATMasterController) Steps(c *fiber.Ctx) error {
	id, err := uatRequiredID(c, "scenario_id")
	if err != nil {
		return err
	}

	return h.list(c, `
		SELECT step_id, steps_text
		FROM mst_test_steps
		WHERE scenario_id = $1
		  AND is_active = TRUE
		ORDER BY step_id
	`, id)
}

func (h *UATMasterController) Employees(c *fiber.Ctx) error {
	return h.list(c, `
		SELECT employee_id, employee_name
		FROM mst_employee
		ORDER BY employee_name
	`)
}
