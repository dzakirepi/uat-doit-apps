package controllers

import (
	"errors"

	"github.com/gofiber/fiber/v2"
	"github.com/jackc/pgx/v5/pgxpool"

	"uat-doit-apps/middleware"
	"uat-doit-apps/models"
	"uat-doit-apps/repositories"
)

type TestLibraryController struct {
	Repo *repositories.TestLibraryRepository
}

func NewTestLibraryController(db *pgxpool.Pool) *TestLibraryController {
	return &TestLibraryController{Repo: repositories.NewTestLibraryRepository(db)}
}

func actor(c *fiber.Ctx) int64 {
	return middleware.LocalsInt64(c, "user_id")
}

// ============================================================
// FEATURE
// ============================================================

func (h *TestLibraryController) ListFeatures(c *fiber.Ctx) error {
	list, err := h.Repo.FindFeatures(c.UserContext(), c.Query("search"), c.Query("status"))
	if err != nil {
		return umServerError(c, err)
	}
	return umOK(c, fiber.StatusOK, "Berhasil mengambil data feature", list)
}

func (h *TestLibraryController) FeatureOptions(c *fiber.Ctx) error {
	list, err := h.Repo.FeatureOptions(c.UserContext())
	if err != nil {
		return umServerError(c, err)
	}
	return umOK(c, fiber.StatusOK, "OK", list)
}

func (h *TestLibraryController) CreateFeature(c *fiber.Ctx) error {
	ctx := c.UserContext()
	var req models.FeatureRequest
	if err := c.BodyParser(&req); err != nil {
		return umFail(c, fiber.StatusBadRequest, "Format data tidak valid")
	}
	if msg := req.Validate(); msg != "" {
		return umFail(c, fiber.StatusBadRequest, msg)
	}
	if exists, err := h.Repo.FeatureNameExists(ctx, req.FeatureName, 0); err != nil {
		return umServerError(c, err)
	} else if exists {
		return umFail(c, fiber.StatusConflict, "Nama feature sudah ada")
	}

	id, err := h.Repo.CreateFeature(ctx, req, actor(c))
	if err != nil {
		return umServerError(c, err)
	}
	data, err := h.Repo.FindFeature(ctx, id)
	if err != nil {
		return umServerError(c, err)
	}
	return umOK(c, fiber.StatusCreated, "Feature berhasil ditambahkan", data)
}

func (h *TestLibraryController) UpdateFeature(c *fiber.Ctx) error {
	ctx := c.UserContext()
	id, err := umParamID(c)
	if id == 0 {
		return err
	}
	var req models.FeatureRequest
	if err := c.BodyParser(&req); err != nil {
		return umFail(c, fiber.StatusBadRequest, "Format data tidak valid")
	}
	if msg := req.Validate(); msg != "" {
		return umFail(c, fiber.StatusBadRequest, msg)
	}
	if exists, err := h.Repo.FeatureNameExists(ctx, req.FeatureName, id); err != nil {
		return umServerError(c, err)
	} else if exists {
		return umFail(c, fiber.StatusConflict, "Nama feature sudah ada")
	}

	if err := h.Repo.UpdateFeature(ctx, id, req, actor(c)); err != nil {
		return umServerError(c, err)
	}
	data, err := h.Repo.FindFeature(ctx, id)
	if err != nil {
		return umServerError(c, err)
	}
	return umOK(c, fiber.StatusOK, "Feature berhasil diperbarui", data)
}

func (h *TestLibraryController) UpdateFeatureStatus(c *fiber.Ctx) error {
	id, err := umParamID(c)
	if id == 0 {
		return err
	}
	activePtr, err := parseStatus(c)
	if activePtr == nil {
		return err
	}
	if err := h.Repo.UpdateFeatureStatus(c.UserContext(), id, *activePtr, actor(c)); err != nil {
		return umServerError(c, err)
	}
	return umOK(c, fiber.StatusOK, statusMessage(*activePtr, "Feature"), nil)
}

// DELETE /features/:id  (ditolak otomatis jika nanti sudah dipakai dokumen UAT)
func (h *TestLibraryController) DeleteFeature(c *fiber.Ctx) error {
	id, err := umParamID(c)
	if id == 0 {
		return err
	}
	if err := h.Repo.DeleteFeature(c.UserContext(), id); err != nil {
		return mdError(c, err)
	}
	return umOK(c, fiber.StatusOK, "Feature berhasil dihapus", nil)
}

// ============================================================
// SCENARIO
// ============================================================

func (h *TestLibraryController) ListScenarios(c *fiber.Ctx) error {
	list, err := h.Repo.FindScenarios(c.UserContext(), c.Query("search"), c.Query("status"))
	if err != nil {
		return umServerError(c, err)
	}
	return umOK(c, fiber.StatusOK, "Berhasil mengambil data scenario", list)
}

func (h *TestLibraryController) ScenarioOptions(c *fiber.Ctx) error {
	list, err := h.Repo.ScenarioOptions(c.UserContext())
	if err != nil {
		return umServerError(c, err)
	}
	return umOK(c, fiber.StatusOK, "OK", list)
}

func (h *TestLibraryController) GetScenario(c *fiber.Ctx) error {
	id, err := umParamID(c)
	if id == 0 {
		return err
	}
	data, err := h.Repo.FindScenario(c.UserContext(), id)
	if err != nil {
		return umServerError(c, err)
	}
	return umOK(c, fiber.StatusOK, "OK", data)
}

func (h *TestLibraryController) CreateScenario(c *fiber.Ctx) error {
	ctx := c.UserContext()
	var req models.ScenarioRequest
	if err := c.BodyParser(&req); err != nil {
		return umFail(c, fiber.StatusBadRequest, "Format data tidak valid")
	}
	if msg := req.Validate(); msg != "" {
		return umFail(c, fiber.StatusBadRequest, msg)
	}
	if exists, err := h.Repo.ScenarioNameExists(ctx, req.ScenarioName, 0); err != nil {
		return umServerError(c, err)
	} else if exists {
		return umFail(c, fiber.StatusConflict, "Scenario dengan nama ini sudah ada")
	}

	id, err := h.Repo.CreateScenario(ctx, req, actor(c))
	if err != nil {
		return umServerError(c, err)
	}
	data, err := h.Repo.FindScenario(ctx, id)
	if err != nil {
		return umServerError(c, err)
	}
	return umOK(c, fiber.StatusCreated, "Scenario berhasil ditambahkan", data)
}

func (h *TestLibraryController) UpdateScenario(c *fiber.Ctx) error {
	ctx := c.UserContext()
	id, err := umParamID(c)
	if id == 0 {
		return err
	}
	var req models.ScenarioRequest
	if err := c.BodyParser(&req); err != nil {
		return umFail(c, fiber.StatusBadRequest, "Format data tidak valid")
	}
	if msg := req.Validate(); msg != "" {
		return umFail(c, fiber.StatusBadRequest, msg)
	}
	if exists, err := h.Repo.ScenarioNameExists(ctx, req.ScenarioName, id); err != nil {
		return umServerError(c, err)
	} else if exists {
		return umFail(c, fiber.StatusConflict, "Scenario dengan nama ini sudah ada")
	}

	if err := h.Repo.UpdateScenario(ctx, id, req, actor(c)); err != nil {
		return umServerError(c, err)
	}
	data, err := h.Repo.FindScenario(ctx, id)
	if err != nil {
		return umServerError(c, err)
	}
	return umOK(c, fiber.StatusOK, "Scenario berhasil diperbarui", data)
}

func (h *TestLibraryController) UpdateScenarioStatus(c *fiber.Ctx) error {
	id, err := umParamID(c)
	if id == 0 {
		return err
	}
	activePtr, err := parseStatus(c)
	if activePtr == nil {
		return err
	}
	if err := h.Repo.UpdateScenarioStatus(c.UserContext(), id, *activePtr, actor(c)); err != nil {
		return umServerError(c, err)
	}
	return umOK(c, fiber.StatusOK, statusMessage(*activePtr, "Scenario"), nil)
}

func (h *TestLibraryController) DeleteScenario(c *fiber.Ctx) error {
	id, err := umParamID(c)
	if id == 0 {
		return err
	}
	if err := h.Repo.DeleteScenario(c.UserContext(), id); err != nil {
		return mdError(c, err)
	}
	return umOK(c, fiber.StatusOK, "Scenario beserta langkah-langkahnya berhasil dihapus", nil)
}

// ============================================================
// STEPS
// ============================================================

func (h *TestLibraryController) ListSteps(c *fiber.Ctx) error {
	ctx := c.UserContext()
	id, err := umParamID(c)
	if id == 0 {
		return err
	}
	if _, err := h.Repo.FindScenario(ctx, id); err != nil {
		return umServerError(c, err)
	}
	list, err := h.Repo.FindSteps(ctx, id)
	if err != nil {
		return umServerError(c, err)
	}
	return umOK(c, fiber.StatusOK, "OK", list)
}

func (h *TestLibraryController) CreateStep(c *fiber.Ctx) error {
	ctx := c.UserContext()
	scenarioID, err := umParamID(c)
	if scenarioID == 0 {
		return err
	}
	var req models.StepRequest
	if err := c.BodyParser(&req); err != nil {
		return umFail(c, fiber.StatusBadRequest, "Format data tidak valid")
	}
	if msg := req.Validate(); msg != "" {
		return umFail(c, fiber.StatusBadRequest, msg)
	}
	if _, err := h.Repo.FindScenario(ctx, scenarioID); err != nil {
		return umServerError(c, err)
	}

	id, err := h.Repo.CreateStep(ctx, scenarioID, req, actor(c))
	if err != nil {
		return umServerError(c, err)
	}
	data, err := h.Repo.FindStep(ctx, id)
	if err != nil {
		return umServerError(c, err)
	}
	return umOK(c, fiber.StatusCreated, "Step berhasil ditambahkan", data)
}

func (h *TestLibraryController) ReorderSteps(c *fiber.Ctx) error {
	ctx := c.UserContext()
	scenarioID, err := umParamID(c)
	if scenarioID == 0 {
		return err
	}
	var req models.ReorderStepsRequest
	if err := c.BodyParser(&req); err != nil {
		return umFail(c, fiber.StatusBadRequest, "Format data tidak valid")
	}
	if _, err := h.Repo.FindScenario(ctx, scenarioID); err != nil {
		return umServerError(c, err)
	}
	if err := h.Repo.ReorderSteps(ctx, scenarioID, req.StepIDs, actor(c)); err != nil {
		if errors.Is(err, repositories.ErrInvalidOrder) {
			return umFail(c, fiber.StatusBadRequest, "Urutan tidak valid, muat ulang halaman lalu coba lagi")
		}
		return umServerError(c, err)
	}
	list, err := h.Repo.FindSteps(ctx, scenarioID)
	if err != nil {
		return umServerError(c, err)
	}
	return umOK(c, fiber.StatusOK, "Urutan step berhasil disimpan", list)
}

func (h *TestLibraryController) UpdateStep(c *fiber.Ctx) error {
	ctx := c.UserContext()
	id, err := umParamID(c)
	if id == 0 {
		return err
	}
	var req models.StepRequest
	if err := c.BodyParser(&req); err != nil {
		return umFail(c, fiber.StatusBadRequest, "Format data tidak valid")
	}
	if msg := req.Validate(); msg != "" {
		return umFail(c, fiber.StatusBadRequest, msg)
	}
	if err := h.Repo.UpdateStep(ctx, id, req, actor(c)); err != nil {
		return umServerError(c, err)
	}
	data, err := h.Repo.FindStep(ctx, id)
	if err != nil {
		return umServerError(c, err)
	}
	return umOK(c, fiber.StatusOK, "Step berhasil diperbarui", data)
}

func (h *TestLibraryController) DeleteStep(c *fiber.Ctx) error {
	ctx := c.UserContext()
	id, err := umParamID(c)
	if id == 0 {
		return err
	}
	step, err := h.Repo.FindStep(ctx, id)
	if err != nil {
		return umServerError(c, err)
	}
	if err := h.Repo.DeleteStep(ctx, id, step.ScenarioID); err != nil {
		return mdError(c, err)
	}
	return umOK(c, fiber.StatusOK, "Step berhasil dihapus", nil)
}