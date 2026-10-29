package controllers

import (
	"github.com/gofiber/fiber/v2"
	"github.com/jackc/pgx/v5/pgxpool"

	"uat-doit-apps/models"
	"uat-doit-apps/repositories"
)

type PrivilegeController struct {
	Privileges *repositories.PrivilegeRepository
	Roles      *repositories.RoleRepository
}

func NewPrivilegeController(db *pgxpool.Pool) *PrivilegeController {
	return &PrivilegeController{
		Privileges: repositories.NewPrivilegeRepository(db),
		Roles:      repositories.NewRoleRepository(db),
	}
}

func (h *PrivilegeController) GetPermissions(c *fiber.Ctx) error {
	ctx := c.UserContext()
	id, err := umParamID(c)
	if id == 0 {
		return err
	}
	if _, err := h.Roles.FindByID(ctx, id); err != nil {
		return umServerError(c, err)
	}
	list, err := h.Privileges.GetByRole(ctx, id)
	if err != nil {
		return umServerError(c, err)
	}
	return umOK(c, fiber.StatusOK, "OK", list)
}

func (h *PrivilegeController) SavePermissions(c *fiber.Ctx) error {
	ctx := c.UserContext()
	id, err := umParamID(c)
	if id == 0 {
		return err
	}
	var req models.SavePermissionsRequest
	if err := c.BodyParser(&req); err != nil {
		return umFail(c, fiber.StatusBadRequest, "Format data tidak valid")
	}
	for _, p := range req.Permissions {
		if p.MenuID <= 0 {
			return umFail(c, fiber.StatusBadRequest, "menu_id tidak valid")
		}
	}
	if _, err := h.Roles.FindByID(ctx, id); err != nil {
		return umServerError(c, err)
	}
	if err := h.Privileges.Save(ctx, id, req.Permissions); err != nil {
		return umServerError(c, err)
	}
	list, err := h.Privileges.GetByRole(ctx, id)
	if err != nil {
		return umServerError(c, err)
	}
	return umOK(c, fiber.StatusOK, "Hak akses berhasil disimpan", list)
}