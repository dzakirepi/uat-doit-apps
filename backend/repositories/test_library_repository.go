package repositories

import (
	"context"
	"errors"
	"fmt"
	"strings"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"uat-doit-apps/models"
)

var ErrInvalidOrder = errors.New("daftar step tidak sesuai dengan step pada scenario")

type TestLibraryRepository struct {
	DB *pgxpool.Pool
}

func NewTestLibraryRepository(db *pgxpool.Pool) *TestLibraryRepository {
	return &TestLibraryRepository{DB: db}
}

func statusWhere(alias, status string) string {
	switch status {
	case "active":
		return alias + ".is_active = TRUE"
	case "inactive":
		return alias + ".is_active = FALSE"
	}
	return ""
}

// ============================================================
// FEATURE
// ============================================================

const featureSelect = `
SELECT f.feature_id, f.feature_name, f.description, f.is_active, f.created_at, f.updated_at
FROM mst_feature f`

func scanFeature(row pgx.Row) (models.Feature, error) {
	var f models.Feature
	err := row.Scan(&f.FeatureID, &f.FeatureName, &f.Description, &f.IsActive,
		&f.CreatedAt, &f.UpdatedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return f, ErrNotFound
	}
	return f, err
}

func (r *TestLibraryRepository) FindFeatures(ctx context.Context, search, status string) ([]models.Feature, error) {
	var where []string
	var args []any
	if s := strings.TrimSpace(search); s != "" {
		args = append(args, "%"+s+"%")
		where = append(where, fmt.Sprintf("f.feature_name ILIKE $%d", len(args)))
	}
	if w := statusWhere("f", status); w != "" {
		where = append(where, w)
	}

	q := featureSelect
	if len(where) > 0 {
		q += " WHERE " + strings.Join(where, " AND ")
	}
	q += " ORDER BY f.is_active DESC, f.feature_name"

	rows, err := r.DB.Query(ctx, q, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	list := make([]models.Feature, 0)
	for rows.Next() {
		f, err := scanFeature(rows)
		if err != nil {
			return nil, err
		}
		list = append(list, f)
	}
	return list, rows.Err()
}

func (r *TestLibraryRepository) FeatureOptions(ctx context.Context) ([]models.FeatureOption, error) {
	rows, err := r.DB.Query(ctx,
		`SELECT feature_id, feature_name FROM mst_feature WHERE is_active = TRUE ORDER BY feature_name`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	list := make([]models.FeatureOption, 0)
	for rows.Next() {
		var o models.FeatureOption
		if err := rows.Scan(&o.FeatureID, &o.FeatureName); err != nil {
			return nil, err
		}
		list = append(list, o)
	}
	return list, rows.Err()
}

func (r *TestLibraryRepository) FindFeature(ctx context.Context, id int64) (models.Feature, error) {
	return scanFeature(r.DB.QueryRow(ctx, featureSelect+" WHERE f.feature_id = $1", id))
}

func (r *TestLibraryRepository) FeatureNameExists(ctx context.Context, name string, excludeID int64) (bool, error) {
	var exists bool
	err := r.DB.QueryRow(ctx,
		`SELECT EXISTS(SELECT 1 FROM mst_feature WHERE LOWER(feature_name) = LOWER($1) AND feature_id <> $2)`,
		name, excludeID).Scan(&exists)
	return exists, err
}

func (r *TestLibraryRepository) CreateFeature(ctx context.Context, req models.FeatureRequest, actorID int64) (int64, error) {
	active := true
	if req.IsActive != nil {
		active = *req.IsActive
	}
	var id int64
	err := r.DB.QueryRow(ctx, `
		INSERT INTO mst_feature (feature_name, description, is_active,
		                         created_at, updated_at, created_by, updated_by)
		VALUES ($1, $2, $3, NOW(), NOW(), $4, $4)
		RETURNING feature_id`,
		req.FeatureName, req.Description, active, nullID(actorID)).Scan(&id)
	return id, err
}

func (r *TestLibraryRepository) UpdateFeature(ctx context.Context, id int64, req models.FeatureRequest, actorID int64) error {
	tag, err := r.DB.Exec(ctx, `
		UPDATE mst_feature
		SET feature_name = $1, description = $2, is_active = COALESCE($3::boolean, is_active),
		    updated_at = NOW(), updated_by = $4
		WHERE feature_id = $5`,
		req.FeatureName, req.Description, req.IsActive, nullID(actorID), id)
	return checkAffected(tag, err)
}

func (r *TestLibraryRepository) UpdateFeatureStatus(ctx context.Context, id int64, active bool, actorID int64) error {
	tag, err := r.DB.Exec(ctx, `
		UPDATE mst_feature SET is_active = $1, updated_at = NOW(), updated_by = $2
		WHERE feature_id = $3`, active, nullID(actorID), id)
	return checkAffected(tag, err)
}

func (r *TestLibraryRepository) DeleteFeature(ctx context.Context, id int64) error {
	tag, err := r.DB.Exec(ctx, `DELETE FROM mst_feature WHERE feature_id = $1`, id)
	return checkAffected(tag, err)
}

// ============================================================
// SCENARIO
// ============================================================

const scenarioSelect = `
SELECT s.scenario_id, s.scenario_name, s.description, s.is_active,
       (SELECT COUNT(*) FROM mst_test_steps t WHERE t.scenario_id = s.scenario_id)::int,
       s.created_at, s.updated_at
FROM mst_test_scenario s`

func scanScenario(row pgx.Row) (models.Scenario, error) {
	var s models.Scenario
	err := row.Scan(&s.ScenarioID, &s.ScenarioName, &s.Description, &s.IsActive,
		&s.StepCount, &s.CreatedAt, &s.UpdatedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return s, ErrNotFound
	}
	return s, err
}

// FindScenarios: search (nama/deskripsi scenario, isi step), status
func (r *TestLibraryRepository) FindScenarios(ctx context.Context, search, status string) ([]models.Scenario, error) {
	var where []string
	var args []any
	if s := strings.TrimSpace(search); s != "" {
		args = append(args, "%"+s+"%")
		where = append(where, fmt.Sprintf(`(s.scenario_name ILIKE $%[1]d OR s.description ILIKE $%[1]d
			OR EXISTS (SELECT 1 FROM mst_test_steps t WHERE t.scenario_id = s.scenario_id AND t.steps_text ILIKE $%[1]d))`,
			len(args)))
	}
	if w := statusWhere("s", status); w != "" {
		where = append(where, w)
	}

	q := scenarioSelect
	if len(where) > 0 {
		q += " WHERE " + strings.Join(where, " AND ")
	}
	q += " ORDER BY s.is_active DESC, s.scenario_name"

	rows, err := r.DB.Query(ctx, q, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	list := make([]models.Scenario, 0)
	for rows.Next() {
		s, err := scanScenario(rows)
		if err != nil {
			return nil, err
		}
		list = append(list, s)
	}
	return list, rows.Err()
}

// ScenarioOptions: scenario aktif untuk dipilih saat membuat UAT.
func (r *TestLibraryRepository) ScenarioOptions(ctx context.Context) ([]models.ScenarioOption, error) {
	rows, err := r.DB.Query(ctx, `
		SELECT s.scenario_id, s.scenario_name,
		       (SELECT COUNT(*) FROM mst_test_steps t
		         WHERE t.scenario_id = s.scenario_id AND t.is_active = TRUE)::int
		FROM mst_test_scenario s
		WHERE s.is_active = TRUE
		ORDER BY s.scenario_name`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	list := make([]models.ScenarioOption, 0)
	for rows.Next() {
		var o models.ScenarioOption
		if err := rows.Scan(&o.ScenarioID, &o.ScenarioName, &o.StepCount); err != nil {
			return nil, err
		}
		list = append(list, o)
	}
	return list, rows.Err()
}

func (r *TestLibraryRepository) FindScenario(ctx context.Context, id int64) (models.Scenario, error) {
	return scanScenario(r.DB.QueryRow(ctx, scenarioSelect+" WHERE s.scenario_id = $1", id))
}

func (r *TestLibraryRepository) ScenarioNameExists(ctx context.Context, name string, excludeID int64) (bool, error) {
	var exists bool
	err := r.DB.QueryRow(ctx, `
		SELECT EXISTS(SELECT 1 FROM mst_test_scenario
		              WHERE LOWER(scenario_name) = LOWER($1) AND scenario_id <> $2)`,
		name, excludeID).Scan(&exists)
	return exists, err
}

func (r *TestLibraryRepository) CreateScenario(ctx context.Context, req models.ScenarioRequest, actorID int64) (int64, error) {
	active := true
	if req.IsActive != nil {
		active = *req.IsActive
	}
	var id int64
	err := r.DB.QueryRow(ctx, `
		INSERT INTO mst_test_scenario (scenario_name, description, is_active,
		                               created_at, updated_at, created_by, updated_by)
		VALUES ($1, $2, $3, NOW(), NOW(), $4, $4)
		RETURNING scenario_id`,
		req.ScenarioName, req.Description, active, nullID(actorID)).Scan(&id)
	return id, err
}

func (r *TestLibraryRepository) UpdateScenario(ctx context.Context, id int64, req models.ScenarioRequest, actorID int64) error {
	tag, err := r.DB.Exec(ctx, `
		UPDATE mst_test_scenario
		SET scenario_name = $1, description = $2,
		    is_active = COALESCE($3::boolean, is_active), updated_at = NOW(), updated_by = $4
		WHERE scenario_id = $5`,
		req.ScenarioName, req.Description, req.IsActive, nullID(actorID), id)
	return checkAffected(tag, err)
}

func (r *TestLibraryRepository) UpdateScenarioStatus(ctx context.Context, id int64, active bool, actorID int64) error {
	tag, err := r.DB.Exec(ctx, `
		UPDATE mst_test_scenario SET is_active = $1, updated_at = NOW(), updated_by = $2
		WHERE scenario_id = $3`, active, nullID(actorID), id)
	return checkAffected(tag, err)
}

// DeleteScenario: steps ikut terhapus (ON DELETE CASCADE).
func (r *TestLibraryRepository) DeleteScenario(ctx context.Context, id int64) error {
	tag, err := r.DB.Exec(ctx, `DELETE FROM mst_test_scenario WHERE scenario_id = $1`, id)
	return checkAffected(tag, err)
}

// ============================================================
// STEPS
// ============================================================

const stepSelect = `
SELECT t.step_id, t.scenario_id, t.step_no, t.steps_text, t.expected_result, t.is_active,
       t.created_at, t.updated_at
FROM mst_test_steps t`

func scanStep(row pgx.Row) (models.TestStep, error) {
	var t models.TestStep
	err := row.Scan(&t.StepID, &t.ScenarioID, &t.StepNo, &t.StepsText, &t.ExpectedResult,
		&t.IsActive, &t.CreatedAt, &t.UpdatedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return t, ErrNotFound
	}
	return t, err
}

func (r *TestLibraryRepository) FindSteps(ctx context.Context, scenarioID int64) ([]models.TestStep, error) {
	rows, err := r.DB.Query(ctx, stepSelect+" WHERE t.scenario_id = $1 ORDER BY t.step_no, t.step_id", scenarioID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	list := make([]models.TestStep, 0)
	for rows.Next() {
		t, err := scanStep(rows)
		if err != nil {
			return nil, err
		}
		list = append(list, t)
	}
	return list, rows.Err()
}

func (r *TestLibraryRepository) FindStep(ctx context.Context, id int64) (models.TestStep, error) {
	return scanStep(r.DB.QueryRow(ctx, stepSelect+" WHERE t.step_id = $1", id))
}

// CreateStep: step baru selalu ditaruh di urutan terakhir.
func (r *TestLibraryRepository) CreateStep(ctx context.Context, scenarioID int64, req models.StepRequest, actorID int64) (int64, error) {
	active := true
	if req.IsActive != nil {
		active = *req.IsActive
	}
	var id int64
	err := r.DB.QueryRow(ctx, `
		INSERT INTO mst_test_steps (scenario_id, step_no, steps_text, expected_result, is_active,
		                            created_at, updated_at, created_by, updated_by)
		VALUES ($1,
		        (SELECT COALESCE(MAX(step_no), 0) + 1 FROM mst_test_steps WHERE scenario_id = $1),
		        $2, $3, $4, NOW(), NOW(), $5, $5)
		RETURNING step_id`,
		scenarioID, req.StepsText, req.ExpectedResult, active, nullID(actorID)).Scan(&id)
	return id, err
}

func (r *TestLibraryRepository) UpdateStep(ctx context.Context, id int64, req models.StepRequest, actorID int64) error {
	tag, err := r.DB.Exec(ctx, `
		UPDATE mst_test_steps
		SET steps_text = $1, expected_result = $2, is_active = COALESCE($3::boolean, is_active),
		    updated_at = NOW(), updated_by = $4
		WHERE step_id = $5`,
		req.StepsText, req.ExpectedResult, req.IsActive, nullID(actorID), id)
	return checkAffected(tag, err)
}

// rapikan step_no menjadi 1..n sesuai urutan sekarang
const renumberStepsSQL = `
UPDATE mst_test_steps s SET step_no = x.rn
FROM (SELECT step_id, ROW_NUMBER() OVER (ORDER BY step_no, step_id) AS rn
      FROM mst_test_steps WHERE scenario_id = $1) x
WHERE s.step_id = x.step_id AND s.step_no <> x.rn`

// DeleteStep: hapus step lalu rapikan nomor urut step lain di scenario yang sama.
func (r *TestLibraryRepository) DeleteStep(ctx context.Context, id, scenarioID int64) error {
	tx, err := r.DB.Begin(ctx)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)

	tag, err := tx.Exec(ctx, `DELETE FROM mst_test_steps WHERE step_id = $1`, id)
	if err := checkAffected(tag, err); err != nil {
		return err
	}
	if _, err := tx.Exec(ctx, renumberStepsSQL, scenarioID); err != nil {
		return err
	}
	return tx.Commit(ctx)
}

// ReorderSteps: set step_no sesuai urutan stepIDs (harus berisi SEMUA step scenario, tanpa duplikat).
func (r *TestLibraryRepository) ReorderSteps(ctx context.Context, scenarioID int64, stepIDs []int64, actorID int64) error {
	var total int
	if err := r.DB.QueryRow(ctx,
		`SELECT COUNT(*) FROM mst_test_steps WHERE scenario_id = $1`, scenarioID).Scan(&total); err != nil {
		return err
	}
	seen := make(map[int64]bool, len(stepIDs))
	for _, id := range stepIDs {
		if seen[id] {
			return ErrInvalidOrder
		}
		seen[id] = true
	}
	if len(stepIDs) != total {
		return ErrInvalidOrder
	}

	tx, err := r.DB.Begin(ctx)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)

	for i, id := range stepIDs {
		tag, err := tx.Exec(ctx, `
			UPDATE mst_test_steps SET step_no = $1, updated_at = NOW(), updated_by = $2
			WHERE step_id = $3 AND scenario_id = $4`,
			i+1, nullID(actorID), id, scenarioID)
		if err != nil {
			return err
		}
		if tag.RowsAffected() != 1 {
			return ErrInvalidOrder
		}
	}
	return tx.Commit(ctx)
}
