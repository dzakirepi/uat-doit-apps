package controllers

import (
	"errors"
	"strconv"

	"github.com/gofiber/fiber/v2"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"

	"uat-doit-apps/middleware"
	"uat-doit-apps/models"
	"uat-doit-apps/repositories"
)

// MasterDataController: Master Customer, Master Project, Master Module.
// Memakai helper umOK / umFail / umServerError / umParamID dari user_management.go.
type MasterDataController struct {
	Customers *repositories.CustomerRepository
	Projects  *repositories.ProjectRepository
	Modules   *repositories.ModuleRepository
}

func NewMasterDataController(db *pgxpool.Pool) *MasterDataController {
	return &MasterDataController{
		Customers: repositories.NewCustomerRepository(db),
		Projects:  repositories.NewProjectRepository(db),
		Modules:   repositories.NewModuleRepository(db),
	}
}

// mdError: data masih dipakai tabel lain (FK) -> 409, selain itu ke umServerError.
func mdError(c *fiber.Ctx, err error) error {
	var pgErr *pgconn.PgError
	if errors.As(err, &pgErr) && pgErr.Code == "23503" {
		return umFail(c, fiber.StatusConflict, "Data masih dipakai oleh data lain, nonaktifkan saja")
	}
	return umServerError(c, err)
}

func queryInt64(c *fiber.Ctx, key string) int64 {
	n, _ := strconv.ParseInt(c.Query(key), 10, 64)
	return n
}

// parseStatus: nil = body tidak valid (respons 400 sudah dikirim, kembalikan err-nya).
func parseStatus(c *fiber.Ctx) (*bool, error) {
	var req models.StatusRequest
	if err := c.BodyParser(&req); err != nil || req.IsActive == nil {
		return nil, umFail(c, fiber.StatusBadRequest, "is_active wajib diisi")
	}
	return req.IsActive, nil
}

func statusMessage(active bool, name string) string {
	if active {
		return name + " diaktifkan"
	}
	return name + " dinonaktifkan"
}

// ============================================================
// CUSTOMER
// ============================================================

func (h *MasterDataController) ListCustomers(c *fiber.Ctx) error {
	list, err := h.Customers.FindAll(c.UserContext(), c.Query("search"), c.Query("status"))
	if err != nil {
		return umServerError(c, err)
	}
	return umOK(c, fiber.StatusOK, "Berhasil mengambil data customer", list)
}

func (h *MasterDataController) CustomerOptions(c *fiber.Ctx) error {
	list, err := h.Customers.Options(c.UserContext())
	if err != nil {
		return umServerError(c, err)
	}
	return umOK(c, fiber.StatusOK, "OK", list)
}

func (h *MasterDataController) GetCustomer(c *fiber.Ctx) error {
	id, err := umParamID(c)
	if id == 0 {
		return err
	}
	data, err := h.Customers.FindByID(c.UserContext(), id)
	if err != nil {
		return umServerError(c, err)
	}
	return umOK(c, fiber.StatusOK, "OK", data)
}

func (h *MasterDataController) CreateCustomer(c *fiber.Ctx) error {
	ctx := c.UserContext()
	var req models.CustomerRequest
	if err := c.BodyParser(&req); err != nil {
		return umFail(c, fiber.StatusBadRequest, "Format data tidak valid")
	}
	if msg := req.Validate(); msg != "" {
		return umFail(c, fiber.StatusBadRequest, msg)
	}
	if exists, err := h.Customers.CodeExists(ctx, req.CustomerCode, 0); err != nil {
		return umServerError(c, err)
	} else if exists {
		return umFail(c, fiber.StatusConflict, "Kode customer sudah digunakan")
	}

	id, err := h.Customers.Create(ctx, req, middleware.LocalsInt64(c, "user_id"))
	if err != nil {
		return umServerError(c, err)
	}
	data, err := h.Customers.FindByID(ctx, id)
	if err != nil {
		return umServerError(c, err)
	}
	return umOK(c, fiber.StatusCreated, "Customer berhasil ditambahkan", data)
}

func (h *MasterDataController) UpdateCustomer(c *fiber.Ctx) error {
	ctx := c.UserContext()
	id, err := umParamID(c)
	if id == 0 {
		return err
	}
	var req models.CustomerRequest
	if err := c.BodyParser(&req); err != nil {
		return umFail(c, fiber.StatusBadRequest, "Format data tidak valid")
	}
	if msg := req.Validate(); msg != "" {
		return umFail(c, fiber.StatusBadRequest, msg)
	}
	if exists, err := h.Customers.CodeExists(ctx, req.CustomerCode, id); err != nil {
		return umServerError(c, err)
	} else if exists {
		return umFail(c, fiber.StatusConflict, "Kode customer sudah digunakan")
	}

	if err := h.Customers.Update(ctx, id, req, middleware.LocalsInt64(c, "user_id")); err != nil {
		return umServerError(c, err)
	}
	data, err := h.Customers.FindByID(ctx, id)
	if err != nil {
		return umServerError(c, err)
	}
	return umOK(c, fiber.StatusOK, "Customer berhasil diperbarui", data)
}

func (h *MasterDataController) UpdateCustomerStatus(c *fiber.Ctx) error {
	id, err := umParamID(c)
	if id == 0 {
		return err
	}
	activePtr, err := parseStatus(c)
	if activePtr == nil {
		return err
	}
	active := *activePtr
	if err := h.Customers.UpdateStatus(c.UserContext(), id, active, middleware.LocalsInt64(c, "user_id")); err != nil {
		return umServerError(c, err)
	}
	return umOK(c, fiber.StatusOK, statusMessage(active, "Customer"), nil)
}

func (h *MasterDataController) DeleteCustomer(c *fiber.Ctx) error {
	ctx := c.UserContext()
	id, err := umParamID(c)
	if id == 0 {
		return err
	}
	data, err := h.Customers.FindByID(ctx, id)
	if err != nil {
		return umServerError(c, err)
	}
	if data.ProjectCount > 0 {
		return umFail(c, fiber.StatusBadRequest, "Customer masih memiliki project dan tidak dapat dihapus, nonaktifkan saja")
	}
	if err := h.Customers.Delete(ctx, id); err != nil {
		return mdError(c, err)
	}
	return umOK(c, fiber.StatusOK, "Customer berhasil dihapus", nil)
}

// ============================================================
// PROJECT
// ============================================================

func (h *MasterDataController) ensureActiveCustomer(c *fiber.Ctx, customerID int64) (bool, error) {
	cust, err := h.Customers.FindByID(c.UserContext(), customerID)
	if errors.Is(err, repositories.ErrNotFound) || (err == nil && !cust.IsActive) {
		return false, umFail(c, fiber.StatusBadRequest, "Customer tidak ditemukan atau tidak aktif")
	}
	if err != nil {
		return false, umServerError(c, err)
	}
	return true, nil
}

func (h *MasterDataController) ListProjects(c *fiber.Ctx) error {
	list, err := h.Projects.FindAll(c.UserContext(), c.Query("search"), queryInt64(c, "customer_id"), c.Query("status"))
	if err != nil {
		return umServerError(c, err)
	}
	return umOK(c, fiber.StatusOK, "Berhasil mengambil data project", list)
}

func (h *MasterDataController) ProjectOptions(c *fiber.Ctx) error {
	list, err := h.Projects.Options(c.UserContext(), queryInt64(c, "customer_id"))
	if err != nil {
		return umServerError(c, err)
	}
	return umOK(c, fiber.StatusOK, "OK", list)
}

func (h *MasterDataController) GetProject(c *fiber.Ctx) error {
	id, err := umParamID(c)
	if id == 0 {
		return err
	}
	data, err := h.Projects.FindByID(c.UserContext(), id)
	if err != nil {
		return umServerError(c, err)
	}
	return umOK(c, fiber.StatusOK, "OK", data)
}

func (h *MasterDataController) CreateProject(c *fiber.Ctx) error {
	ctx := c.UserContext()
	var req models.ProjectRequest
	if err := c.BodyParser(&req); err != nil {
		return umFail(c, fiber.StatusBadRequest, "Format data tidak valid")
	}
	if msg := req.Validate(); msg != "" {
		return umFail(c, fiber.StatusBadRequest, msg)
	}
	if exists, err := h.Projects.CodeExists(ctx, req.ProjectCode, 0); err != nil {
		return umServerError(c, err)
	} else if exists {
		return umFail(c, fiber.StatusConflict, "Kode project sudah digunakan")
	}
	if okCust, err := h.ensureActiveCustomer(c, req.CustomerID); !okCust {
		return err
	}

	id, err := h.Projects.Create(ctx, req, middleware.LocalsInt64(c, "user_id"))
	if err != nil {
		return umServerError(c, err)
	}
	data, err := h.Projects.FindByID(ctx, id)
	if err != nil {
		return umServerError(c, err)
	}
	return umOK(c, fiber.StatusCreated, "Project berhasil ditambahkan", data)
}

func (h *MasterDataController) UpdateProject(c *fiber.Ctx) error {
	ctx := c.UserContext()
	id, err := umParamID(c)
	if id == 0 {
		return err
	}
	var req models.ProjectRequest
	if err := c.BodyParser(&req); err != nil {
		return umFail(c, fiber.StatusBadRequest, "Format data tidak valid")
	}
	if msg := req.Validate(); msg != "" {
		return umFail(c, fiber.StatusBadRequest, msg)
	}
	if exists, err := h.Projects.CodeExists(ctx, req.ProjectCode, id); err != nil {
		return umServerError(c, err)
	} else if exists {
		return umFail(c, fiber.StatusConflict, "Kode project sudah digunakan")
	}

	current, err := h.Projects.FindByID(ctx, id)
	if err != nil {
		return umServerError(c, err)
	}
	if req.CustomerID != current.CustomerID {
		if okCust, err := h.ensureActiveCustomer(c, req.CustomerID); !okCust {
			return err
		}
	}

	if err := h.Projects.Update(ctx, id, req, middleware.LocalsInt64(c, "user_id")); err != nil {
		return umServerError(c, err)
	}
	data, err := h.Projects.FindByID(ctx, id)
	if err != nil {
		return umServerError(c, err)
	}
	return umOK(c, fiber.StatusOK, "Project berhasil diperbarui", data)
}

func (h *MasterDataController) UpdateProjectStatus(c *fiber.Ctx) error {
	id, err := umParamID(c)
	if id == 0 {
		return err
	}
	activePtr, err := parseStatus(c)
	if activePtr == nil {
		return err
	}
	active := *activePtr
	if err := h.Projects.UpdateStatus(c.UserContext(), id, active, middleware.LocalsInt64(c, "user_id")); err != nil {
		return umServerError(c, err)
	}
	return umOK(c, fiber.StatusOK, statusMessage(active, "Project"), nil)
}

func (h *MasterDataController) DeleteProject(c *fiber.Ctx) error {
	ctx := c.UserContext()
	id, err := umParamID(c)
	if id == 0 {
		return err
	}
	data, err := h.Projects.FindByID(ctx, id)
	if err != nil {
		return umServerError(c, err)
	}
	if data.ModuleCount > 0 {
		return umFail(c, fiber.StatusBadRequest, "Project masih memiliki module dan tidak dapat dihapus, nonaktifkan saja")
	}
	if err := h.Projects.Delete(ctx, id); err != nil {
		return mdError(c, err)
	}
	return umOK(c, fiber.StatusOK, "Project berhasil dihapus", nil)
}

// ============================================================
// MODULE
// ============================================================

func (h *MasterDataController) ensureActiveProject(c *fiber.Ctx, projectID int64) (bool, error) {
	p, err := h.Projects.FindByID(c.UserContext(), projectID)
	if errors.Is(err, repositories.ErrNotFound) || (err == nil && !p.IsActive) {
		return false, umFail(c, fiber.StatusBadRequest, "Project tidak ditemukan atau tidak aktif")
	}
	if err != nil {
		return false, umServerError(c, err)
	}
	return true, nil
}

func (h *MasterDataController) ListModules(c *fiber.Ctx) error {
	list, err := h.Modules.FindAll(c.UserContext(), queryInt64(c, "project_id"), c.Query("search"), c.Query("status"))
	if err != nil {
		return umServerError(c, err)
	}
	return umOK(c, fiber.StatusOK, "Berhasil mengambil data module", list)
}

func (h *MasterDataController) GetModule(c *fiber.Ctx) error {
	id, err := umParamID(c)
	if id == 0 {
		return err
	}
	data, err := h.Modules.FindByID(c.UserContext(), id)
	if err != nil {
		return umServerError(c, err)
	}
	return umOK(c, fiber.StatusOK, "OK", data)
}

func (h *MasterDataController) CreateModule(c *fiber.Ctx) error {
	ctx := c.UserContext()
	var req models.ModuleRequest
	if err := c.BodyParser(&req); err != nil {
		return umFail(c, fiber.StatusBadRequest, "Format data tidak valid")
	}
	if msg := req.Validate(); msg != "" {
		return umFail(c, fiber.StatusBadRequest, msg)
	}
	if okProj, err := h.ensureActiveProject(c, req.ProjectID); !okProj {
		return err
	}
	if exists, err := h.Modules.CodeExists(ctx, req.ProjectID, req.ModuleCode, 0); err != nil {
		return umServerError(c, err)
	} else if exists {
		return umFail(c, fiber.StatusConflict, "Kode module sudah digunakan di project ini")
	}

	id, err := h.Modules.Create(ctx, req, middleware.LocalsInt64(c, "user_id"))
	if err != nil {
		return umServerError(c, err)
	}
	data, err := h.Modules.FindByID(ctx, id)
	if err != nil {
		return umServerError(c, err)
	}
	return umOK(c, fiber.StatusCreated, "Module berhasil ditambahkan", data)
}

func (h *MasterDataController) UpdateModule(c *fiber.Ctx) error {
	ctx := c.UserContext()
	id, err := umParamID(c)
	if id == 0 {
		return err
	}
	var req models.ModuleRequest
	if err := c.BodyParser(&req); err != nil {
		return umFail(c, fiber.StatusBadRequest, "Format data tidak valid")
	}
	if msg := req.Validate(); msg != "" {
		return umFail(c, fiber.StatusBadRequest, msg)
	}

	current, err := h.Modules.FindByID(ctx, id)
	if err != nil {
		return umServerError(c, err)
	}
	if req.ProjectID != current.ProjectID {
		if okProj, err := h.ensureActiveProject(c, req.ProjectID); !okProj {
			return err
		}
	}
	if exists, err := h.Modules.CodeExists(ctx, req.ProjectID, req.ModuleCode, id); err != nil {
		return umServerError(c, err)
	} else if exists {
		return umFail(c, fiber.StatusConflict, "Kode module sudah digunakan di project ini")
	}

	if err := h.Modules.Update(ctx, id, req, middleware.LocalsInt64(c, "user_id")); err != nil {
		return umServerError(c, err)
	}
	data, err := h.Modules.FindByID(ctx, id)
	if err != nil {
		return umServerError(c, err)
	}
	return umOK(c, fiber.StatusOK, "Module berhasil diperbarui", data)
}

func (h *MasterDataController) UpdateModuleStatus(c *fiber.Ctx) error {
	id, err := umParamID(c)
	if id == 0 {
		return err
	}
	activePtr, err := parseStatus(c)
	if activePtr == nil {
		return err
	}
	active := *activePtr
	if err := h.Modules.UpdateStatus(c.UserContext(), id, active, middleware.LocalsInt64(c, "user_id")); err != nil {
		return umServerError(c, err)
	}
	return umOK(c, fiber.StatusOK, statusMessage(active, "Module"), nil)
}

func (h *MasterDataController) DeleteModule(c *fiber.Ctx) error {
	id, err := umParamID(c)
	if id == 0 {
		return err
	}
	if err := h.Modules.Delete(c.UserContext(), id); err != nil {
		return mdError(c, err)
	}
	return umOK(c, fiber.StatusOK, "Module berhasil dihapus", nil)
}