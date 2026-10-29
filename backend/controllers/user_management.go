package controllers

import (
	"errors"
	"log"
	"strconv"

	"github.com/gofiber/fiber/v2"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"
	"golang.org/x/crypto/bcrypt"

	"uat-doit-apps/middleware"
	"uat-doit-apps/models"
	"uat-doit-apps/repositories"
)

type UserManagementController struct {
	Users *repositories.UserRepository
	Roles *repositories.RoleRepository
}

func NewUserManagementController(db *pgxpool.Pool) *UserManagementController {
	return &UserManagementController{
		Users: repositories.NewUserRepository(db),
		Roles: repositories.NewRoleRepository(db),
	}
}

func umOK(c *fiber.Ctx, status int, message string, data any) error {
	return c.Status(status).JSON(fiber.Map{"message": message, "data": data})
}

func umFail(c *fiber.Ctx, status int, message string) error {
	return c.Status(status).JSON(fiber.Map{"message": message})
}

func umServerError(c *fiber.Ctx, err error) error {
	if errors.Is(err, repositories.ErrNotFound) {
		return umFail(c, fiber.StatusNotFound, "Data tidak ditemukan")
	}
	var pgErr *pgconn.PgError
	if errors.As(err, &pgErr) && pgErr.Code == "23505" {
		return umFail(c, fiber.StatusConflict, "Data sudah ada (duplikat)")
	}
	log.Printf("[user-management] %s %s: %v", c.Method(), c.Path(), err)
	return umFail(c, fiber.StatusInternalServerError, "Terjadi kesalahan pada server")
}

func umParamID(c *fiber.Ctx) (int64, error) {
	id, err := strconv.ParseInt(c.Params("id"), 10, 64)
	if err != nil || id <= 0 {
		return 0, umFail(c, fiber.StatusBadRequest, "ID tidak valid")
	}
	return id, nil
}

func (h *UserManagementController) ensureActiveRole(c *fiber.Ctx, roleID int64) (bool, error) {
	role, err := h.Roles.FindByID(c.UserContext(), roleID)
	if errors.Is(err, repositories.ErrNotFound) || (err == nil && !role.IsActive) {
		return false, umFail(c, fiber.StatusBadRequest, "Role tidak ditemukan atau tidak aktif")
	}
	if err != nil {
		return false, umServerError(c, err)
	}
	return true, nil
}

// ===================== USERS =====================

func (h *UserManagementController) ListUsers(c *fiber.Ctx) error {
	roleID, _ := strconv.ParseInt(c.Query("role_id"), 10, 64)
	users, err := h.Users.FindAll(c.UserContext(), c.Query("search"), roleID, c.Query("status"))
	if err != nil {
		return umServerError(c, err)
	}
	return umOK(c, fiber.StatusOK, "Berhasil mengambil data user", users)
}

func (h *UserManagementController) GetUser(c *fiber.Ctx) error {
	id, err := umParamID(c)
	if id == 0 {
		return err
	}
	user, err := h.Users.FindByID(c.UserContext(), id)
	if err != nil {
		return umServerError(c, err)
	}
	return umOK(c, fiber.StatusOK, "OK", user)
}

func (h *UserManagementController) ListAvailableEmployees(c *fiber.Ctx) error {
	list, err := h.Users.AvailableEmployees(c.UserContext())
	if err != nil {
		return umServerError(c, err)
	}
	return umOK(c, fiber.StatusOK, "OK", list)
}

func (h *UserManagementController) CreateUser(c *fiber.Ctx) error {
	ctx := c.UserContext()
	var req models.CreateUserRequest
	if err := c.BodyParser(&req); err != nil {
		return umFail(c, fiber.StatusBadRequest, "Format data tidak valid")
	}
	if msg := req.Validate(); msg != "" {
		return umFail(c, fiber.StatusBadRequest, msg)
	}
	if exists, err := h.Users.UsernameExists(ctx, req.Username, 0); err != nil {
		return umServerError(c, err)
	} else if exists {
		return umFail(c, fiber.StatusConflict, "Username sudah digunakan")
	}
	if has, err := h.Users.EmployeeHasUser(ctx, req.EmployeeID); err != nil {
		return umServerError(c, err)
	} else if has {
		return umFail(c, fiber.StatusConflict, "Karyawan ini sudah memiliki akun user")
	}
	if okRole, err := h.ensureActiveRole(c, req.RoleID); !okRole {
		return err
	}

	hash, err := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
	if err != nil {
		return umServerError(c, err)
	}
	id, err := h.Users.Create(ctx, req, string(hash), middleware.LocalsInt64(c, "user_id"))
	if err != nil {
		return umServerError(c, err)
	}
	user, err := h.Users.FindByID(ctx, id)
	if err != nil {
		return umServerError(c, err)
	}
	return umOK(c, fiber.StatusCreated, "User berhasil ditambahkan", user)
}

func (h *UserManagementController) UpdateUser(c *fiber.Ctx) error {
	ctx := c.UserContext()
	id, err := umParamID(c)
	if id == 0 {
		return err
	}
	var req models.UpdateUserRequest
	if err := c.BodyParser(&req); err != nil {
		return umFail(c, fiber.StatusBadRequest, "Format data tidak valid")
	}
	if msg := req.Validate(); msg != "" {
		return umFail(c, fiber.StatusBadRequest, msg)
	}
	actorID := middleware.LocalsInt64(c, "user_id")
	if req.IsActive != nil && !*req.IsActive && id == actorID {
		return umFail(c, fiber.StatusBadRequest, "Anda tidak dapat menonaktifkan akun sendiri")
	}
	if exists, err := h.Users.UsernameExists(ctx, req.Username, id); err != nil {
		return umServerError(c, err)
	} else if exists {
		return umFail(c, fiber.StatusConflict, "Username sudah digunakan")
	}
	if okRole, err := h.ensureActiveRole(c, req.RoleID); !okRole {
		return err
	}
	if err := h.Users.Update(ctx, id, req, actorID); err != nil {
		return umServerError(c, err)
	}
	user, err := h.Users.FindByID(ctx, id)
	if err != nil {
		return umServerError(c, err)
	}
	return umOK(c, fiber.StatusOK, "User berhasil diperbarui", user)
}

func (h *UserManagementController) UpdateUserStatus(c *fiber.Ctx) error {
	id, err := umParamID(c)
	if id == 0 {
		return err
	}
	var req models.UpdateUserStatusRequest
	if err := c.BodyParser(&req); err != nil || req.IsActive == nil {
		return umFail(c, fiber.StatusBadRequest, "is_active wajib diisi")
	}
	actorID := middleware.LocalsInt64(c, "user_id")
	if !*req.IsActive && id == actorID {
		return umFail(c, fiber.StatusBadRequest, "Anda tidak dapat menonaktifkan akun sendiri")
	}
	if err := h.Users.UpdateStatus(c.UserContext(), id, *req.IsActive, actorID); err != nil {
		return umServerError(c, err)
	}
	msg := "User dinonaktifkan"
	if *req.IsActive {
		msg = "User diaktifkan"
	}
	return umOK(c, fiber.StatusOK, msg, nil)
}

func (h *UserManagementController) ResetPassword(c *fiber.Ctx) error {
	id, err := umParamID(c)
	if id == 0 {
		return err
	}
	var req models.ResetPasswordRequest
	if err := c.BodyParser(&req); err != nil || len(req.NewPassword) < 8 {
		return umFail(c, fiber.StatusBadRequest, "Password baru minimal 8 karakter")
	}
	hash, err := bcrypt.GenerateFromPassword([]byte(req.NewPassword), bcrypt.DefaultCost)
	if err != nil {
		return umServerError(c, err)
	}
	if err := h.Users.UpdatePassword(c.UserContext(), id, string(hash), true,
		middleware.LocalsInt64(c, "user_id")); err != nil {
		return umServerError(c, err)
	}
	return umOK(c, fiber.StatusOK, "Password berhasil direset", nil)
}

// ===================== ROLES =====================

func (h *UserManagementController) ListRoles(c *fiber.Ctx) error {
	roles, err := h.Roles.FindAll(c.UserContext(), c.Query("active") == "true")
	if err != nil {
		return umServerError(c, err)
	}
	return umOK(c, fiber.StatusOK, "Berhasil mengambil data role", roles)
}

func (h *UserManagementController) CreateRole(c *fiber.Ctx) error {
	ctx := c.UserContext()
	var req models.RoleRequest
	if err := c.BodyParser(&req); err != nil {
		return umFail(c, fiber.StatusBadRequest, "Format data tidak valid")
	}
	if msg := req.Validate(); msg != "" {
		return umFail(c, fiber.StatusBadRequest, msg)
	}
	if exists, err := h.Roles.CodeExists(ctx, req.RoleCode, 0); err != nil {
		return umServerError(c, err)
	} else if exists {
		return umFail(c, fiber.StatusConflict, "Kode role sudah digunakan")
	}
	id, err := h.Roles.Create(ctx, req)
	if err != nil {
		return umServerError(c, err)
	}
	role, err := h.Roles.FindByID(ctx, id)
	if err != nil {
		return umServerError(c, err)
	}
	return umOK(c, fiber.StatusCreated, "Role berhasil ditambahkan", role)
}

func (h *UserManagementController) UpdateRole(c *fiber.Ctx) error {
	ctx := c.UserContext()
	id, err := umParamID(c)
	if id == 0 {
		return err
	}
	var req models.RoleRequest
	if err := c.BodyParser(&req); err != nil {
		return umFail(c, fiber.StatusBadRequest, "Format data tidak valid")
	}
	if msg := req.Validate(); msg != "" {
		return umFail(c, fiber.StatusBadRequest, msg)
	}
	if exists, err := h.Roles.CodeExists(ctx, req.RoleCode, id); err != nil {
		return umServerError(c, err)
	} else if exists {
		return umFail(c, fiber.StatusConflict, "Kode role sudah digunakan")
	}
	if req.IsActive != nil && !*req.IsActive {
		current, err := h.Roles.FindByID(ctx, id)
		if err != nil {
			return umServerError(c, err)
		}
		if current.UserCount > 0 {
			return umFail(c, fiber.StatusBadRequest,
				"Role masih dipakai oleh user, pindahkan user ke role lain terlebih dahulu")
		}
	}
	if err := h.Roles.Update(ctx, id, req); err != nil {
		return umServerError(c, err)
	}
	role, err := h.Roles.FindByID(ctx, id)
	if err != nil {
		return umServerError(c, err)
	}
	return umOK(c, fiber.StatusOK, "Role berhasil diperbarui", role)
}

func (h *UserManagementController) DeleteRole(c *fiber.Ctx) error {
	ctx := c.UserContext()
	id, err := umParamID(c)
	if id == 0 {
		return err
	}
	role, err := h.Roles.FindByID(ctx, id)
	if err != nil {
		return umServerError(c, err)
	}
	if role.UserCount > 0 {
		return umFail(c, fiber.StatusBadRequest, "Role masih dipakai oleh user dan tidak dapat dihapus")
	}
	if err := h.Roles.Delete(ctx, id); err != nil {
		return umServerError(c, err)
	}
	return umOK(c, fiber.StatusOK, "Role berhasil dihapus", nil)
}
