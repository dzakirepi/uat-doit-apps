package controllers

import (
	"context"
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/jackc/pgx/v5/pgxpool"
)

type MenuController struct {
	DB *pgxpool.Pool
}

type Menu struct {
	ID                 int64   `json:"id"`
	ParentID           *int64  `json:"parent_id"`
	Code               string  `json:"code"`
	Name               string  `json:"name"`
	Path               *string `json:"path"`
	Icon               *string `json:"icon"`
	CanCreate          bool    `json:"can_create"`
	CanUpdate          bool    `json:"can_update"`
	CanDelete          bool    `json:"can_delete"`
	CanApprove         bool    `json:"can_approve"`
	CanReject          bool    `json:"can_reject"`
	CanRequestRevision bool    `json:"can_request_revision"`
	Children           []Menu  `json:"children"`
}

// ========================================
// GET DYNAMIC MENU
// ========================================

func (m *MenuController) List(c *fiber.Ctx) error {

	userID := c.Locals("user_id")

	if userID == nil {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{
			"message": "Unauthorized",
		})
	}

	ctx, cancel := context.WithTimeout(
		c.UserContext(),
		5*time.Second,
	)
	defer cancel()

	query := `
		SELECT
			m.menu_id,
			m.parent_id,
			m.menu_code,
			m.menu_name,
			m.menu_path,
			m.icon,
			rm.can_create,
			rm.can_update,
			rm.can_delete,
			rm.can_approve,
			rm.can_reject,
			rm.can_request_revision
		FROM mst_menu m
		INNER JOIN mst_role_menu rm
			ON rm.menu_id = m.menu_id
		INNER JOIN mst_user u
			ON u.role_id = rm.role_id
		WHERE u.user_id = $1
		  AND u.is_active = TRUE
		  AND m.is_active = TRUE
		  AND rm.can_view = TRUE
		ORDER BY m.sort_order, m.menu_id
	`

	rows, err := m.DB.Query(ctx, query, userID)

	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"message": "Gagal mengambil menu",
		})
	}
	defer rows.Close()

	all := make([]Menu, 0)

	for rows.Next() {

		var menu Menu

		err := rows.Scan(
			&menu.ID,
			&menu.ParentID,
			&menu.Code,
			&menu.Name,
			&menu.Path,
			&menu.Icon,
			&menu.CanCreate,
			&menu.CanUpdate,
			&menu.CanDelete,
			&menu.CanApprove,
			&menu.CanReject,
			&menu.CanRequestRevision,
		)

		if err != nil {
			return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
				"message": "Gagal membaca data menu",
			})
		}

		menu.Children = make([]Menu, 0)

		all = append(all, menu)
	}

	if err := rows.Err(); err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"message": "Gagal memproses data menu",
		})
	}

	return c.JSON(fiber.Map{
		"message": "Berhasil mengambil menu",
		"data":    buildTree(all, nil),
	})
}

// ========================================
// BUILD PARENT CHILD MENU
// ========================================

func buildTree(all []Menu, parentID *int64) []Menu {

	result := make([]Menu, 0)

	for _, menu := range all {

		isMatch := false

		if parentID == nil && menu.ParentID == nil {
			isMatch = true
		} else if parentID != nil &&
			menu.ParentID != nil &&
			*parentID == *menu.ParentID {
			isMatch = true
		}

		if isMatch {

			currentID := menu.ID

			menu.Children = buildTree(all, &currentID)

			result = append(result, menu)
		}
	}

	return result
}
