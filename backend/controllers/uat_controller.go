package controllers

import (
	"context"
	"errors"
	"fmt"
	"strconv"
	"strings"
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type UATController struct {
	DB *pgxpool.Pool
}

func NewUATController(db *pgxpool.Pool) *UATController {
	return &UATController{DB: db}
}

type UATItemInput struct {
	ModuleID       *int64 `json:"module_id"`
	ModuleManual   string `json:"module_manual"`
	FeatureID      *int64 `json:"feature_id"`
	FeatureManual  string `json:"feature_manual"`
	ScenarioID     *int64 `json:"scenario_id"`
	ScenarioManual string `json:"scenario_manual"`
	StepID         *int64 `json:"step_id"`
	StepsManual    string `json:"steps_manual"`
	ExpectedResult string `json:"expected_result"`
	Remark         string `json:"remark"`
}

type UATInput struct {
	UATType       string         `json:"uat_type"`
	CustomerID    int64          `json:"customer_id"`
	ProjectID     int64          `json:"project_id"`
	PICEmployeeID int64          `json:"pic_employee_id"`
	DocumentDate  string         `json:"document_date"`
	Notes         string         `json:"notes"`
	Submit        bool           `json:"submit"`
	Details       []UATItemInput `json:"details"`
}

type UATDetailResponse struct {
	DetailID       int64   `json:"detail_id"`
	LineNo         int     `json:"line_no"`
	ModuleID       *int64  `json:"module_id"`
	ModuleName     string  `json:"module_name"`
	FeatureID      *int64  `json:"feature_id"`
	FeatureName    string  `json:"feature_name"`
	ScenarioID     *int64  `json:"scenario_id"`
	ScenarioName   string  `json:"scenario_name"`
	StepID         *int64  `json:"step_id"`
	TestSteps      string  `json:"test_steps"`
	ExpectedResult *string `json:"expected_result"`
	Status         string  `json:"status"`
	TestingBy      *int64  `json:"testing_by"`
	TestingName    *string `json:"testing_name"`
	TestingDate    *string `json:"testing_date"`
	Remark         *string `json:"remark"`
}

// User ID harus berasal dari middleware Auth, bukan body request.
// Sesuaikan key "user_id" jika middleware kamu memakai key berbeda.
func currentUATUserID(c *fiber.Ctx) (int64, error) {
	switch v := c.Locals("user_id").(type) {
	case int64:
		if v > 0 {
			return v, nil
		}
	case int:
		if v > 0 {
			return int64(v), nil
		}
	case float64:
		if v > 0 && v == float64(int64(v)) {
			return int64(v), nil
		}
	case string:
		id, err := strconv.ParseInt(v, 10, 64)
		if err == nil && id > 0 {
			return id, nil
		}
	}

	return 0, fiber.NewError(
		fiber.StatusUnauthorized,
		"User login tidak ditemukan pada middleware",
	)
}

func parseUATID(c *fiber.Ctx) (int64, error) {
	id, err := strconv.ParseInt(c.Params("id"), 10, 64)
	if err != nil || id <= 0 {
		return 0, fiber.NewError(400, "UAT ID tidak valid")
	}
	return id, nil
}

func validateUATInput(in UATInput) error {
	if in.UATType != "INTERNAL" && in.UATType != "EXTERNAL" {
		return errors.New("UAT type tidak valid")
	}

	if in.CustomerID <= 0 || in.ProjectID <= 0 ||
		in.PICEmployeeID <= 0 {
		return errors.New("Customer, Project, dan PIC wajib diisi")
	}

	if _, err := time.Parse("2006-01-02", in.DocumentDate); err != nil {
		return errors.New("Document Date tidak valid")
	}

	if len(in.Details) == 0 {
		return errors.New("Minimal satu test case wajib diisi")
	}

	for i, d := range in.Details {
		if d.ModuleID == nil && strings.TrimSpace(d.ModuleManual) == "" {
			return fmt.Errorf("Module pada baris %d wajib diisi", i+1)
		}
		if d.FeatureID == nil && strings.TrimSpace(d.FeatureManual) == "" {
			return fmt.Errorf("Feature pada baris %d wajib diisi", i+1)
		}
		if d.ScenarioID == nil && strings.TrimSpace(d.ScenarioManual) == "" {
			return fmt.Errorf("Scenario pada baris %d wajib diisi", i+1)
		}
		if d.StepID == nil && strings.TrimSpace(d.StepsManual) == "" {
			return fmt.Errorf("Test Steps pada baris %d wajib diisi", i+1)
		}
	}

	return nil
}

func validateUATHeader(
	ctx context.Context,
	tx pgx.Tx,
	in UATInput,
) error {
	var exists bool

	err := tx.QueryRow(ctx, `
		SELECT EXISTS (
			SELECT 1
			FROM mst_project p
			JOIN mst_customer c ON c.customer_id = p.customer_id
			WHERE p.project_id = $1
			  AND p.customer_id = $2
			  AND p.is_active = TRUE
			  AND c.is_active = TRUE
		)
	`, in.ProjectID, in.CustomerID).Scan(&exists)

	if err != nil {
		return err
	}
	if !exists {
		return errors.New("Project tidak sesuai dengan Customer")
	}

	err = tx.QueryRow(ctx, `
		SELECT EXISTS (
			SELECT 1
			FROM mst_employee
			WHERE employee_id = $1
		)
	`, in.PICEmployeeID).Scan(&exists)

	if err != nil {
		return err
	}
	if !exists {
		return errors.New("PIC Employee tidak ditemukan")
	}

	return nil
}

func nextUATNumber(
	ctx context.Context,
	tx pgx.Tx,
	uatType string,
	date string,
) (string, error) {
	t, err := time.Parse("2006-01-02", date)
	if err != nil {
		return "", err
	}

	year := t.Year()
	var number int64

	err = tx.QueryRow(ctx, `
		INSERT INTO uat_number_counter (
			uat_type, year_number, last_number
		)
		VALUES ($1, $2, 1)
		ON CONFLICT (uat_type, year_number)
		DO UPDATE SET
			last_number = uat_number_counter.last_number + 1
		RETURNING last_number
	`, uatType, year).Scan(&number)

	if err != nil {
		return "", err
	}

	prefix := "IUAT"
	if uatType == "EXTERNAL" {
		prefix = "EUAT"
	}

	return fmt.Sprintf("%s-%d-%06d", prefix, year, number), nil
}

// func resolveUATMaster(ctx context.Context, tx pgx.Tx, table string, idColumn string, nameColumn string, parentColumn string, parentID int64, selectedID *int64, manual string, userID int64) (int64, string, error) {
// 	var id int64
// 	var name string

// 	if selectedID != nil {
// 		if *selectedID <= 0 {
// 			return 0, "", errors.New("Master ID tidak valid")
// 		}

// 		query := fmt.Sprintf(`
// 			SELECT %s, %s
// 			FROM %s
// 			WHERE %s = $1
// 			  AND %s = $2
// 			  AND is_active = TRUE
// 		`, idColumn, nameColumn, table, idColumn, parentColumn)

// 		err := tx.QueryRow(
// 			ctx, query, *selectedID, parentID,
// 		).Scan(&id, &name)

// 		if err == nil {
// 			return id, name, nil
// 		}
// 		if !errors.Is(err, pgx.ErrNoRows) {
// 			return 0, "", err
// 		}

// 		// Master yang dipilih bukan milik parent ini (mis. dropdown fitur/scenario
// 		// bersifat umum). Jika nama dikirim, lanjut cari/buat berdasarkan nama
// 		// di bawah parent yang benar.
// 		if strings.TrimSpace(manual) == "" {
// 			return 0, "", errors.New("Pilihan master tidak sesuai hierarki")
// 		}
// 	}

// 	manual = strings.TrimSpace(manual)
// 	if manual == "" {
// 		return 0, "", errors.New("Nama master wajib diisi")
// 	}

// 	lookup := fmt.Sprintf(`
// 		SELECT %s, %s
// 		FROM %s
// 		WHERE %s = $1
// 		  AND LOWER(TRIM(%s)) = LOWER($2)
// 		ORDER BY %s
// 		LIMIT 1
// 	`, idColumn, nameColumn, table,
// 		parentColumn, nameColumn, idColumn)

// 	err := tx.QueryRow(ctx, lookup, parentID, manual).
// 		Scan(&id, &name)

// 	if err == nil {
// 		return id, name, nil
// 	}
// 	if !errors.Is(err, pgx.ErrNoRows) {
// 		return 0, "", err
// 	}

// 	// Nama tabel dan kolom berasal dari pemanggilan internal,
// 	// bukan dari request user.
// 	insert := fmt.Sprintf(`
// 		INSERT INTO %s (
// 			%s, %s, is_active, created_by
// 		)
// 		VALUES ($1, $2, TRUE, $3)
// 		RETURNING %s, %s
// 	`, table, parentColumn, nameColumn, idColumn, nameColumn)

// 	err = tx.QueryRow(ctx, insert, parentID, manual, userID).
// 		Scan(&id, &name)

// 	return id, name, err
// }

// func resolveUATStep(ctx context.Context, tx pgx.Tx, scenarioID int64, selectedID *int64, manual string, userID int64) (int64, string, error) {
// 	manual = strings.TrimSpace(manual)

// 	// Step dipilih langsung / teks persis sama dengan step di master.
// 	if selectedID != nil {
// 		return resolveUATMaster(
// 			ctx, tx,
// 			"mst_test_steps", "step_id", "steps_text", "scenario_id",
// 			scenarioID, selectedID, manual, userID,
// 		)
// 	}

// 	if manual == "" {
// 		return 0, "", errors.New("Test Steps wajib diisi")
// 	}

// 	var id int64
// 	var text string

// 	err := tx.QueryRow(ctx, `
// 		SELECT step_id, steps_text
// 		FROM mst_test_steps
// 		WHERE scenario_id = $1
// 		  AND LOWER(TRIM(steps_text)) = LOWER($2)
// 		ORDER BY step_id
// 		LIMIT 1
// 	`, scenarioID, manual).Scan(&id, &text)

// 	if err == nil {
// 		return id, text, nil
// 	}
// 	if !errors.Is(err, pgx.ErrNoRows) {
// 		return 0, "", err
// 	}

// 	// Scenario sudah punya step di master (mis. hasil auto-isi beberapa step
// 	// yang digabung jadi satu teks). Jangan tambah step gabungan ke master;
// 	// cukup referensikan step pertama. Teks aslinya disimpan di snapshot.
// 	err = tx.QueryRow(ctx, `
// 		SELECT step_id, steps_text
// 		FROM mst_test_steps
// 		WHERE scenario_id = $1
// 		  AND is_active = TRUE
// 		ORDER BY step_id
// 		LIMIT 1
// 	`, scenarioID).Scan(&id, &text)

// 	if err == nil {
// 		return id, manual, nil
// 	}
// 	if !errors.Is(err, pgx.ErrNoRows) {
// 		return 0, "", err
// 	}

// 	// Scenario baru tanpa step: tambahkan step ke master.
// 	err = tx.QueryRow(ctx, `
// 		INSERT INTO mst_test_steps (
// 			scenario_id, steps_text, is_active, created_by
// 		)
// 		VALUES ($1, $2, TRUE, $3)
// 		RETURNING step_id, steps_text
// 	`, scenarioID, manual, userID).Scan(&id, &text)

// 	return id, text, err
// }

// func saveUATDetails(ctx context.Context, tx pgx.Tx, uatID int64, projectID int64, details []UATItemInput, userID int64) error {
// 	for i, d := range details {
// 		moduleID, moduleName, err := resolveUATMaster(
// 			ctx, tx,
// 			"mst_module",
// 			"module_id",
// 			"module_name",
// 			"project_id",
// 			projectID,
// 			d.ModuleID,
// 			d.ModuleManual,
// 			userID,
// 		)
// 		if err != nil {
// 			return fmt.Errorf("baris %d module: %w", i+1, err)
// 		}

// 		featureID, featureName, err := resolveUATMaster(
// 			ctx, tx,
// 			"mst_feature",
// 			"feature_id",
// 			"feature_name",
// 			"module_id",
// 			moduleID,
// 			d.FeatureID,
// 			d.FeatureManual,
// 			userID,
// 		)
// 		if err != nil {
// 			return fmt.Errorf("baris %d feature: %w", i+1, err)
// 		}

// 		scenarioID, scenarioName, err := resolveUATMaster(
// 			ctx, tx,
// 			"mst_test_scenario",
// 			"scenario_id",
// 			"scenario_name",
// 			"feature_id",
// 			featureID,
// 			d.ScenarioID,
// 			d.ScenarioManual,
// 			userID,
// 		)
// 		if err != nil {
// 			return fmt.Errorf("baris %d scenario: %w", i+1, err)
// 		}

// 		stepID, stepsText, err := resolveUATStep(
// 			ctx, tx,
// 			scenarioID,
// 			d.StepID,
// 			d.StepsManual,
// 			userID,
// 		)
// 		if err != nil {
// 			return fmt.Errorf("baris %d steps: %w", i+1, err)
// 		}

// 		// Snapshot selalu memakai teks yang diisi user di form.
// 		if txt := strings.TrimSpace(d.StepsManual); txt != "" {
// 			stepsText = txt
// 		}

// 		// module_name_manual sengaja NULL ketika module_id tersedia.
// 		// Ini mempertahankan constraint chk_detail_module_choice.
// 		_, err = tx.Exec(ctx, `
// 			INSERT INTO uat_detail (
// 				uat_id,
// 				line_no,
// 				module_id,
// 				module_name_manual,
// 				feature_id,
// 				feature_name_manual,
// 				scenario_id,
// 				scenario_name_snapshot,
// 				step_id,
// 				test_steps_snapshot,
// 				expected_result,
// 				status,
// 				remark
// 			)
// 			VALUES (
// 				$1, $2, $3, NULL,
// 				$4, NULL, $5, $6,
// 				$7, $8, $9, 'OPEN', $10
// 			)
// 		`,
// 			uatID,
// 			i+1,
// 			moduleID,
// 			featureID,
// 			scenarioID,
// 			scenarioName,
// 			stepID,
// 			stepsText,
// 			d.ExpectedResult,
// 			d.Remark,
// 		)

// 		_ = moduleName
// 		_ = featureName

// 		if err != nil {
// 			return err
// 		}
// 	}

// 	return nil
// }

func resolveUATModule(ctx context.Context, tx pgx.Tx, projectID int64, selectedID *int64, manual string,) (moduleID *int64, manualName *string, err error) {
	manual = strings.TrimSpace(manual)

	if selectedID != nil {
		var id int64

		err = tx.QueryRow(ctx, `
			SELECT module_id
			FROM mst_module
			WHERE module_id = $1
			  AND project_id = $2
			  AND is_active = TRUE
		`, *selectedID, projectID).Scan(&id)

		if err == nil {
			return &id, nil, nil
		}
		if !errors.Is(err, pgx.ErrNoRows) {
			return nil, nil, err
		}
		if manual == "" {
			return nil, nil, errors.New("Module tidak sesuai dengan Project")
		}
	}

	if manual == "" {
		return nil, nil, errors.New("Module wajib diisi")
	}

	var id int64

	err = tx.QueryRow(ctx, `
		SELECT module_id
		FROM mst_module
		WHERE project_id = $1
		  AND LOWER(TRIM(module_name)) = LOWER($2)
		  AND is_active = TRUE
		ORDER BY module_id
		LIMIT 1
	`, projectID, manual).Scan(&id)

	if err == nil {
		return &id, nil, nil
	}
	if !errors.Is(err, pgx.ErrNoRows) {
		return nil, nil, err
	}

	return nil, &manual, nil
}

func resolveUATFeature(ctx context.Context, tx pgx.Tx, selectedID *int64, manual string, userID int64,) (int64, error) {
	manual = strings.TrimSpace(manual)
	var id int64

	if selectedID != nil {
		err := tx.QueryRow(ctx, `
			SELECT feature_id
			FROM mst_feature
			WHERE feature_id = $1
			  AND is_active = TRUE
		`, *selectedID).Scan(&id)

		if err == nil {
			return id, nil
		}
		if !errors.Is(err, pgx.ErrNoRows) {
			return 0, err
		}
		if manual == "" {
			return 0, errors.New("Fitur tidak ditemukan atau tidak aktif")
		}
	}

	if manual == "" {
		return 0, errors.New("Fitur wajib diisi")
	}

	err := tx.QueryRow(ctx, `
		SELECT feature_id
		FROM mst_feature
		WHERE LOWER(TRIM(feature_name)) = LOWER($1)
		ORDER BY is_active DESC, feature_id
		LIMIT 1
	`, manual).Scan(&id)

	if err == nil {
		return id, nil
	}
	if !errors.Is(err, pgx.ErrNoRows) {
		return 0, err
	}

	err = tx.QueryRow(ctx, `
		INSERT INTO mst_feature (feature_name, is_active, created_by)
		VALUES ($1, TRUE, $2)
		RETURNING feature_id
	`, manual, userID).Scan(&id)

	return id, err
}

func resolveUATScenario(ctx context.Context, tx pgx.Tx, selectedID *int64, manual string, userID int64,) (id int64, name string, isNew bool, err error) {
	manual = strings.TrimSpace(manual)

	if selectedID != nil {
		err = tx.QueryRow(ctx, `
			SELECT scenario_id, scenario_name
			FROM mst_test_scenario
			WHERE scenario_id = $1
			  AND is_active = TRUE
		`, *selectedID).Scan(&id, &name)

		if err == nil {
			return id, name, false, nil
		}
		if !errors.Is(err, pgx.ErrNoRows) {
			return 0, "", false, err
		}
		if manual == "" {
			return 0, "", false, errors.New("Scenario tidak ditemukan atau tidak aktif")
		}
	}

	if manual == "" {
		return 0, "", false, errors.New("Test Scenario wajib diisi")
	}

	err = tx.QueryRow(ctx, `
		SELECT scenario_id, scenario_name
		FROM mst_test_scenario
		WHERE LOWER(TRIM(scenario_name)) = LOWER($1)
		ORDER BY is_active DESC, scenario_id
		LIMIT 1
	`, manual).Scan(&id, &name)

	if err == nil {
		return id, name, false, nil
	}
	if !errors.Is(err, pgx.ErrNoRows) {
		return 0, "", false, err
	}

	err = tx.QueryRow(ctx, `
		INSERT INTO mst_test_scenario (scenario_name, is_active, created_by)
		VALUES ($1, TRUE, $2)
		RETURNING scenario_id, scenario_name
	`, manual, userID).Scan(&id, &name)

	return id, name, true, err
}

func resolveUATStep(ctx context.Context, tx pgx.Tx, scenarioID int64, selectedID *int64, stepsText string, expectedResult string, userID int64,) (int64, error) {
	stepsText = strings.TrimSpace(stepsText)
	var id int64

	if selectedID != nil {
		err := tx.QueryRow(ctx, `
			SELECT step_id
			FROM mst_test_steps
			WHERE step_id = $1
			  AND scenario_id = $2
		`, *selectedID, scenarioID).Scan(&id)

		if err == nil {
			return id, nil
		}
		if !errors.Is(err, pgx.ErrNoRows) {
			return 0, err
		}
	}

	if stepsText == "" {
		return 0, errors.New("Test Steps wajib diisi")
	}

	err := tx.QueryRow(ctx, `
		SELECT step_id
		FROM mst_test_steps
		WHERE scenario_id = $1
		  AND LOWER(TRIM(steps_text)) = LOWER($2)
		ORDER BY step_no, step_id
		LIMIT 1
	`, scenarioID, stepsText).Scan(&id)

	if err == nil {
		return id, nil
	}
	if !errors.Is(err, pgx.ErrNoRows) {
		return 0, err
	}

	err = tx.QueryRow(ctx, `
		SELECT step_id
		FROM mst_test_steps
		WHERE scenario_id = $1
		  AND is_active = TRUE
		ORDER BY step_no, step_id
		LIMIT 1
	`, scenarioID).Scan(&id)

	if err == nil {
		return id, nil
	}
	if !errors.Is(err, pgx.ErrNoRows) {
		return 0, err
	}

	err = tx.QueryRow(ctx, `
		INSERT INTO mst_test_steps (
			scenario_id, step_no, steps_text, expected_result,
			is_active, created_by
		)
		VALUES ($1, 1, $2, NULLIF(TRIM($3), ''), TRUE, $4)
		RETURNING step_id
	`, scenarioID, stepsText, expectedResult, userID).Scan(&id)

	return id, err
}

func saveUATDetails(
	ctx context.Context,
	tx pgx.Tx,
	uatID int64,
	projectID int64,
	details []UATItemInput,
	userID int64,
) error {
	for i, d := range details {
		line := i + 1

		moduleID, moduleManual, err := resolveUATModule(
			ctx, tx, projectID, d.ModuleID, d.ModuleManual,
		)
		if err != nil {
			return fmt.Errorf("baris %d module: %w", line, err)
		}

		featureID, err := resolveUATFeature(
			ctx, tx, d.FeatureID, d.FeatureManual, userID,
		)
		if err != nil {
			return fmt.Errorf("baris %d feature: %w", line, err)
		}

		scenarioID, scenarioName, _, err := resolveUATScenario(
			ctx, tx, d.ScenarioID, d.ScenarioManual, userID,
		)
		if err != nil {
			return fmt.Errorf("baris %d scenario: %w", line, err)
		}

		stepID, err := resolveUATStep(
			ctx, tx, scenarioID, d.StepID,
			d.StepsManual, d.ExpectedResult, userID,
		)
		if err != nil {
			return fmt.Errorf("baris %d steps: %w", line, err)
		}

		// Snapshot = teks yang diisi user di form.
		stepsSnapshot := strings.TrimSpace(d.StepsManual)

		_, err = tx.Exec(ctx, `
			INSERT INTO uat_detail (
				uat_id,
				line_no,
				module_id,
				module_name_manual,
				feature_id,
				feature_name_manual,
				scenario_id,
				scenario_name_snapshot,
				step_id,
				test_steps_snapshot,
				expected_result,
				status,
				remark
			)
			VALUES (
				$1, $2, $3, $4,
				$5, NULL, $6, $7,
				$8, $9, NULLIF(TRIM($10), ''), 'OPEN', NULLIF(TRIM($11), '')
			)
		`,
			uatID,
			line,
			moduleID,
			moduleManual,
			featureID,
			scenarioID,
			scenarioName,
			stepID,
			stepsSnapshot,
			d.ExpectedResult,
			d.Remark,
		)

		if err != nil {
			return fmt.Errorf("baris %d simpan detail: %w", line, err)
		}
	}

	return nil
}

func (h *UATController) Create(c *fiber.Ctx) error {
	userID, err := currentUATUserID(c)
	if err != nil {
		return err
	}

	var input UATInput

	if err := c.BodyParser(&input); err != nil {
		return fiber.NewError(400, "Format JSON tidak valid")
	}

	if err := validateUATInput(input); err != nil {
		return fiber.NewError(400, err.Error())
	}

	ctx, cancel := context.WithTimeout(c.UserContext(), 20*time.Second)
	defer cancel()

	tx, err := h.DB.Begin(ctx)
	if err != nil {
		return fiber.NewError(500, "Gagal memulai transaksi")
	}
	defer tx.Rollback(ctx)

	if err := validateUATHeader(ctx, tx, input); err != nil {
		return fiber.NewError(400, err.Error())
	}

	uatNo, err := nextUATNumber(
		ctx, tx, input.UATType, input.DocumentDate,
	)
	if err != nil {
		return fiber.NewError(500, "Gagal membuat nomor UAT")
	}

	status := "DRAFT"
	if input.Submit {
		status = "IN_PROGRESS"
	}

	var uatID int64

	err = tx.QueryRow(ctx, `
		INSERT INTO uat_header (
			uat_no,
			uat_type,
			customer_id,
			project_id,
			pic_employee_id,
			document_date,
			status,
			notes,
			created_by
		)
		VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
		RETURNING uat_id
	`,
		uatNo,
		input.UATType,
		input.CustomerID,
		input.ProjectID,
		input.PICEmployeeID,
		input.DocumentDate,
		status,
		input.Notes,
		userID,
	).Scan(&uatID)

	if err != nil {
		return fiber.NewError(500, "Gagal menyimpan header UAT")
	}

	if err := saveUATDetails(
		ctx, tx, uatID, input.ProjectID, input.Details, userID,
	); err != nil {
		return fiber.NewError(400, err.Error())
	}

	if err := tx.Commit(ctx); err != nil {
		return fiber.NewError(500, "Gagal commit UAT")
	}

	return c.Status(201).JSON(fiber.Map{
		"success": true,
		"message": "UAT berhasil dibuat",
		"data": fiber.Map{
			"uat_id": uatID,
			"uat_no": uatNo,
			"status": status,
		},
	})
}

func (h *UATController) Get(c *fiber.Ctx) error {
	uatID, err := parseUATID(c)
	if err != nil {
		return err
	}

	ctx, cancel := context.WithTimeout(c.UserContext(), 10*time.Second)
	defer cancel()

	type Header struct {
		UATID         int64  `json:"uat_id"`
		UATNo         string `json:"uat_no"`
		UATType       string `json:"uat_type"`
		CustomerID    int64  `json:"customer_id"`
		CustomerName  string `json:"customer_name"`
		ProjectID     int64  `json:"project_id"`
		ProjectName   string `json:"project_name"`
		PICEmployeeID int64  `json:"pic_employee_id"`
		PICName       string `json:"pic_name"`
		DocumentDate  string `json:"document_date"`
		Status        string `json:"status"`
		Notes         string `json:"notes"`
		SubmittedBy   *int64 `json:"submitted_by"`
		SubmittedName string `json:"submitted_by_name"`
		SubmittedAt   string `json:"submitted_at"`
	}

	var header Header

	err = h.DB.QueryRow(ctx, `
		SELECT
			h.uat_id,
			h.uat_no,
			h.uat_type,
			h.customer_id,
			c.customer_name,
			h.project_id,
			p.project_name,
			h.pic_employee_id,
			e.employee_name,
			TO_CHAR(h.document_date, 'YYYY-MM-DD'),
			h.status,
			COALESCE(h.notes, ''),
			h.submitted_by,
			COALESCE(su.username, ''),
			COALESCE(TO_CHAR(h.submitted_at, 'YYYY-MM-DD HH24:MI:SS'), '')
		FROM uat_header h
		JOIN mst_customer c ON c.customer_id = h.customer_id
		JOIN mst_project p ON p.project_id = h.project_id
		JOIN mst_employee e ON e.employee_id = h.pic_employee_id
		LEFT JOIN mst_user su ON su.user_id = h.submitted_by
		WHERE h.uat_id = $1
	`, uatID).Scan(
		&header.UATID,
		&header.UATNo,
		&header.UATType,
		&header.CustomerID,
		&header.CustomerName,
		&header.ProjectID,
		&header.ProjectName,
		&header.PICEmployeeID,
		&header.PICName,
		&header.DocumentDate,
		&header.Status,
		&header.Notes,
		&header.SubmittedBy,
		&header.SubmittedName,
		&header.SubmittedAt,
	)

	if errors.Is(err, pgx.ErrNoRows) {
		return fiber.NewError(404, "Dokumen UAT tidak ditemukan")
	}
	if err != nil {
		return fiber.NewError(500, "Gagal mengambil header UAT")
	}

	rows, err := h.DB.Query(ctx, `
		SELECT
			d.detail_id,
			d.line_no,
			d.module_id,
			COALESCE(m.module_name, d.module_name_manual, ''),
			d.feature_id,
			COALESCE(f.feature_name, d.feature_name_manual, ''),
			d.scenario_id,
			d.scenario_name_snapshot,
			d.step_id,
			d.test_steps_snapshot,
			d.expected_result,
			d.status,
			d.testing_by,
			e.employee_name,
			TO_CHAR(d.testing_date, 'YYYY-MM-DD'),
			d.remark
		FROM uat_detail d
		LEFT JOIN mst_module m ON m.module_id = d.module_id
		LEFT JOIN mst_feature f ON f.feature_id = d.feature_id
		LEFT JOIN mst_user u ON u.user_id = d.testing_by
		LEFT JOIN mst_employee e ON e.employee_id = u.employee_id
		WHERE d.uat_id = $1
		ORDER BY d.line_no
	`, uatID)

	if err != nil {
		return fiber.NewError(500, "Gagal mengambil detail UAT")
	}
	defer rows.Close()

	details := make([]UATDetailResponse, 0)

	for rows.Next() {
		var d UATDetailResponse

		if err := rows.Scan(
			&d.DetailID,
			&d.LineNo,
			&d.ModuleID,
			&d.ModuleName,
			&d.FeatureID,
			&d.FeatureName,
			&d.ScenarioID,
			&d.ScenarioName,
			&d.StepID,
			&d.TestSteps,
			&d.ExpectedResult,
			&d.Status,
			&d.TestingBy,
			&d.TestingName,
			&d.TestingDate,
			&d.Remark,
		); err != nil {
			return fiber.NewError(500, "Gagal membaca detail UAT")
		}

		details = append(details, d)
	}

	if err := rows.Err(); err != nil {
		return fiber.NewError(500, "Gagal membaca detail UAT")
	}

	return c.JSON(fiber.Map{
		"success": true,
		"data": fiber.Map{
			"header":  header,
			"details": details,
		},
	})
}

func (h *UATController) Update(c *fiber.Ctx) error {
	userID, err := currentUATUserID(c)
	if err != nil {
		return err
	}

	uatID, err := parseUATID(c)
	if err != nil {
		return err
	}

	var input UATInput
	if err := c.BodyParser(&input); err != nil {
		return fiber.NewError(400, "JSON tidak valid")
	}

	if err := validateUATInput(input); err != nil {
		return fiber.NewError(400, err.Error())
	}

	ctx, cancel := context.WithTimeout(c.UserContext(), 20*time.Second)
	defer cancel()

	tx, err := h.DB.Begin(ctx)
	if err != nil {
		return fiber.NewError(500, "Gagal memulai transaksi")
	}
	defer tx.Rollback(ctx)

	var currentType string
	var currentStatus string

	err = tx.QueryRow(ctx, `
		SELECT uat_type, status
		FROM uat_header
		WHERE uat_id = $1
		FOR UPDATE
	`, uatID).Scan(&currentType, &currentStatus)

	if errors.Is(err, pgx.ErrNoRows) {
		return fiber.NewError(404, "UAT tidak ditemukan")
	}
	if err != nil {
		return fiber.NewError(500, "Gagal membaca UAT")
	}

	if currentStatus != "DRAFT" {
		return fiber.NewError(409, "Hanya UAT DRAFT yang bisa diedit")
	}

	if currentType != input.UATType {
		return fiber.NewError(400, "UAT Type tidak boleh diubah")
	}

	if err := validateUATHeader(ctx, tx, input); err != nil {
		return fiber.NewError(400, err.Error())
	}

	newStatus := "DRAFT"
	if input.Submit {
		newStatus = "IN_PROGRESS"
	}

	_, err = tx.Exec(ctx, `
		UPDATE uat_header
		SET customer_id = $1,
			project_id = $2,
			pic_employee_id = $3,
			document_date = $4,
			notes = $5,
			status = $6,
			updated_by = $7,
			updated_at = NOW()
		WHERE uat_id = $8
	`,
		input.CustomerID,
		input.ProjectID,
		input.PICEmployeeID,
		input.DocumentDate,
		input.Notes,
		newStatus,
		userID,
		uatID,
	)

	if err != nil {
		return fiber.NewError(500, "Gagal update header")
	}

	_, err = tx.Exec(ctx, `
		DELETE FROM uat_detail
		WHERE uat_id = $1
	`, uatID)

	if err != nil {
		return fiber.NewError(500, "Gagal menghapus detail lama")
	}

	if err := saveUATDetails(
		ctx, tx, uatID, input.ProjectID, input.Details, userID,
	); err != nil {
		return fiber.NewError(400, err.Error())
	}

	if err := tx.Commit(ctx); err != nil {
		return fiber.NewError(500, "Gagal menyimpan perubahan")
	}

	return c.JSON(fiber.Map{
		"success": true,
		"message": "UAT berhasil diperbarui",
		"data": fiber.Map{
			"uat_id": uatID,
			"status": newStatus,
		},
	})
}

func (h *UATController) Delete(c *fiber.Ctx) error {
	uatID, err := parseUATID(c)
	if err != nil {
		return err
	}

	ctx, cancel := context.WithTimeout(c.UserContext(), 10*time.Second)
	defer cancel()

	tx, err := h.DB.Begin(ctx)
	if err != nil {
		return fiber.NewError(500, "Gagal memulai transaksi")
	}
	defer tx.Rollback(ctx)

	var status string

	err = tx.QueryRow(ctx, `
		SELECT status
		FROM uat_header
		WHERE uat_id = $1
		FOR UPDATE
	`, uatID).Scan(&status)

	if errors.Is(err, pgx.ErrNoRows) {
		return fiber.NewError(404, "UAT tidak ditemukan")
	}
	if err != nil {
		return fiber.NewError(500, "Gagal membaca UAT")
	}

	if status != "DRAFT" {
		return fiber.NewError(409, "Hanya UAT DRAFT yang bisa dihapus")
	}

	_, err = tx.Exec(ctx, `
		DELETE FROM uat_detail
		WHERE uat_id = $1
	`, uatID)

	if err != nil {
		return fiber.NewError(500, "Gagal menghapus detail")
	}

	_, err = tx.Exec(ctx, `
		DELETE FROM uat_header
		WHERE uat_id = $1
	`, uatID)

	if err != nil {
		return fiber.NewError(500, "Gagal menghapus header")
	}

	if err := tx.Commit(ctx); err != nil {
		return fiber.NewError(500, "Gagal commit delete")
	}

	return c.JSON(fiber.Map{
		"success": true,
		"message": "Draft UAT berhasil dihapus",
	})
}
