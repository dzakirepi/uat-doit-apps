package controllers

import (
	"github.com/gofiber/fiber/v2"
	"github.com/jackc/pgx/v5/pgxpool"

	"uat-doit-apps/middleware"
	"uat-doit-apps/models"
	"uat-doit-apps/repositories"
)

// EmployeeController: Master Employee.
// Memakai helper umOK / umFail / umServerError / umParamID (user_management.go)
// dan mdError / parseStatus / statusMessage (master_data.go).
type EmployeeController struct {
	Employees *repositories.EmployeeRepository
}

func NewEmployeeController(db *pgxpool.Pool) *EmployeeController {
	return &EmployeeController{Employees: repositories.NewEmployeeRepository(db)}
}

// validateUnique: kode & email karyawan tidak boleh dipakai karyawan lain.
func (h *EmployeeController) validateUnique(c *fiber.Ctx, req models.EmployeeRequest, excludeID int64) (bool, error) {
	ctx := c.UserContext()
	if exists, err := h.Employees.CodeExists(ctx, req.EmployeeCode, excludeID); err != nil {
		return false, umServerError(c, err)
	} else if exists {
		return false, umFail(c, fiber.StatusConflict, "Kode karyawan sudah digunakan")
	}
	if req.Email != nil {
		if exists, err := h.Employees.EmailExists(ctx, *req.Email, excludeID); err != nil {
			return false, umServerError(c, err)
		} else if exists {
			return false, umFail(c, fiber.StatusConflict, "Email sudah digunakan karyawan lain")
		}
	}
	return true, nil
}

// isSelf: apakah karyawan ini milik user yang sedang login.
func (h *EmployeeController) isSelf(c *fiber.Ctx, employeeID int64) (bool, error) {
	own, err := h.Employees.EmployeeIDOfUser(c.UserContext(), middleware.LocalsInt64(c, "user_id"))
	return own == employeeID, err
}

// GET /employees?search=&status=active|inactive&account=with|without
func (h *EmployeeController) List(c *fiber.Ctx) error {
	list, err := h.Employees.FindAll(c.UserContext(), c.Query("search"), c.Query("status"), c.Query("account"))
	if err != nil {
		return umServerError(c, err)
	}
	return umOK(c, fiber.StatusOK, "Berhasil mengambil data karyawan", list)
}

// GET /employees/:id
func (h *EmployeeController) Get(c *fiber.Ctx) error {
	id, err := umParamID(c)
	if id == 0 {
		return err
	}
	data, err := h.Employees.FindByID(c.UserContext(), id)
	if err != nil {
		return umServerError(c, err)
	}
	return umOK(c, fiber.StatusOK, "OK", data)
}

// POST /employees
func (h *EmployeeController) Create(c *fiber.Ctx) error {
	ctx := c.UserContext()
	var req models.EmployeeRequest
	if err := c.BodyParser(&req); err != nil {
		return umFail(c, fiber.StatusBadRequest, "Format data tidak valid")
	}
	if msg := req.Validate(); msg != "" {
		return umFail(c, fiber.StatusBadRequest, msg)
	}
	if ok, err := h.validateUnique(c, req, 0); !ok {
		return err
	}

	id, err := h.Employees.Create(ctx, req, middleware.LocalsInt64(c, "user_id"))
	if err != nil {
		return umServerError(c, err)
	}
	data, err := h.Employees.FindByID(ctx, id)
	if err != nil {
		return umServerError(c, err)
	}
	return umOK(c, fiber.StatusCreated, "Karyawan berhasil ditambahkan", data)
}

// PUT /employees/:id
func (h *EmployeeController) Update(c *fiber.Ctx) error {
	ctx := c.UserContext()
	id, err := umParamID(c)
	if id == 0 {
		return err
	}
	var req models.EmployeeRequest
	if err := c.BodyParser(&req); err != nil {
		return umFail(c, fiber.StatusBadRequest, "Format data tidak valid")
	}
	if msg := req.Validate(); msg != "" {
		return umFail(c, fiber.StatusBadRequest, msg)
	}
	if req.IsActive != nil && !*req.IsActive {
		if self, err := h.isSelf(c, id); err != nil {
			return umServerError(c, err)
		} else if self {
			return umFail(c, fiber.StatusBadRequest, "Anda tidak dapat menonaktifkan data karyawan Anda sendiri")
		}
	}
	if ok, err := h.validateUnique(c, req, id); !ok {
		return err
	}

	if err := h.Employees.Update(ctx, id, req, middleware.LocalsInt64(c, "user_id")); err != nil {
		return umServerError(c, err)
	}
	data, err := h.Employees.FindByID(ctx, id)
	if err != nil {
		return umServerError(c, err)
	}
	return umOK(c, fiber.StatusOK, "Karyawan berhasil diperbarui", data)
}

// PATCH /employees/:id/status  {"is_active": true|false}
// Catatan: karyawan nonaktif tidak bisa login (dicek oleh middleware.Auth).
func (h *EmployeeController) UpdateStatus(c *fiber.Ctx) error {
	id, err := umParamID(c)
	if id == 0 {
		return err
	}
	activePtr, err := parseStatus(c)
	if activePtr == nil {
		return err
	}
	active := *activePtr

	if !active {
		if self, err := h.isSelf(c, id); err != nil {
			return umServerError(c, err)
		} else if self {
			return umFail(c, fiber.StatusBadRequest, "Anda tidak dapat menonaktifkan data karyawan Anda sendiri")
		}
	}
	if err := h.Employees.UpdateStatus(c.UserContext(), id, active, middleware.LocalsInt64(c, "user_id")); err != nil {
		return umServerError(c, err)
	}
	return umOK(c, fiber.StatusOK, statusMessage(active, "Karyawan"), nil)
}

// DELETE /employees/:id  (hanya jika belum punya akun user)
func (h *EmployeeController) Delete(c *fiber.Ctx) error {
	ctx := c.UserContext()
	id, err := umParamID(c)
	if id == 0 {
		return err
	}
	data, err := h.Employees.FindByID(ctx, id)
	if err != nil {
		return umServerError(c, err)
	}
	if data.UserID != nil {
		return umFail(c, fiber.StatusBadRequest, "Karyawan sudah memiliki akun user dan tidak dapat dihapus, nonaktifkan saja")
	}
	if err := h.Employees.Delete(ctx, id); err != nil {
		return mdError(c, err)
	}
	return umOK(c, fiber.StatusOK, "Karyawan berhasil dihapus", nil)
}