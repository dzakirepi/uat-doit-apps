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

type ModuleRepository struct {
	DB *pgxpool.Pool
}

func NewModuleRepository(db *pgxpool.Pool) *ModuleRepository {
	return &ModuleRepository{DB: db}
}

const moduleSelect = `
SELECT m.module_id, m.project_id, p.project_code, p.project_name, c.customer_name,
       m.module_code, m.module_name, m.description, m.sort_order, m.is_active,
       m.created_at, m.updated_at
FROM mst_module m
JOIN mst_project p  ON p.project_id = m.project_id
JOIN mst_customer c ON c.customer_id = p.customer_id`

func scanModule(row pgx.Row) (models.Module, error) {
	var m models.Module
	err := row.Scan(&m.ModuleID, &m.ProjectID, &m.ProjectCode, &m.ProjectName, &m.CustomerName,
		&m.ModuleCode, &m.ModuleName, &m.Description, &m.SortOrder, &m.IsActive,
		&m.CreatedAt, &m.UpdatedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return m, ErrNotFound
	}
	return m, err
}

func (r *ModuleRepository) FindAll(ctx context.Context, projectID int64, search, status string) ([]models.Module, error) {
	var where []string
	var args []any

	if projectID > 0 {
		args = append(args, projectID)
		where = append(where, fmt.Sprintf("m.project_id = $%d", len(args)))
	}
	if s := strings.TrimSpace(search); s != "" {
		args = append(args, "%"+s+"%")
		where = append(where, fmt.Sprintf(
			"(m.module_code ILIKE $%[1]d OR m.module_name ILIKE $%[1]d)", len(args)))
	}
	switch status {
	case "active":
		where = append(where, "m.is_active = TRUE")
	case "inactive":
		where = append(where, "m.is_active = FALSE")
	}

	q := moduleSelect
	if len(where) > 0 {
		q += " WHERE " + strings.Join(where, " AND ")
	}
	q += " ORDER BY c.customer_name, p.project_name, m.sort_order, m.module_name"

	rows, err := r.DB.Query(ctx, q, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	list := make([]models.Module, 0)
	for rows.Next() {
		m, err := scanModule(rows)
		if err != nil {
			return nil, err
		}
		list = append(list, m)
	}
	return list, rows.Err()
}

func (r *ModuleRepository) FindByID(ctx context.Context, id int64) (models.Module, error) {
	return scanModule(r.DB.QueryRow(ctx, moduleSelect+" WHERE m.module_id = $1", id))
}

func (r *ModuleRepository) CodeExists(ctx context.Context, projectID int64, code string, excludeID int64) (bool, error) {
	var exists bool
	err := r.DB.QueryRow(ctx, `
		SELECT EXISTS(SELECT 1 FROM mst_module
		              WHERE project_id = $1 AND UPPER(module_code) = UPPER($2) AND module_id <> $3)`,
		projectID, code, excludeID).Scan(&exists)
	return exists, err
}

func (r *ModuleRepository) Create(ctx context.Context, req models.ModuleRequest, actorID int64) (int64, error) {
	active := true
	if req.IsActive != nil {
		active = *req.IsActive
	}
	var id int64
	err := r.DB.QueryRow(ctx, `
		INSERT INTO mst_module (project_id, module_code, module_name, description, sort_order,
		                        is_active, created_at, updated_at, created_by, updated_by)
		VALUES ($1, $2, $3, $4,
		        CASE WHEN $5::int > 0 THEN $5::int
		             ELSE (SELECT COALESCE(MAX(sort_order), 0) + 1 FROM mst_module WHERE project_id = $1) END,
		        $6, NOW(), NOW(), $7, $7)
		RETURNING module_id`,
		req.ProjectID, req.ModuleCode, req.ModuleName, req.Description, req.SortOrder,
		active, nullID(actorID),
	).Scan(&id)
	return id, err
}

func (r *ModuleRepository) Update(ctx context.Context, id int64, req models.ModuleRequest, actorID int64) error {
	tag, err := r.DB.Exec(ctx, `
		UPDATE mst_module
		SET project_id = $1, module_code = $2, module_name = $3, description = $4,
		    sort_order = CASE WHEN $5::int > 0 THEN $5::int ELSE sort_order END,
		    is_active = COALESCE($6::boolean, is_active), updated_at = NOW(), updated_by = $7
		WHERE module_id = $8`,
		req.ProjectID, req.ModuleCode, req.ModuleName, req.Description, req.SortOrder,
		req.IsActive, nullID(actorID), id)
	return checkAffected(tag, err)
}

func (r *ModuleRepository) UpdateStatus(ctx context.Context, id int64, active bool, actorID int64) error {
	tag, err := r.DB.Exec(ctx, `
		UPDATE mst_module SET is_active = $1, updated_at = NOW(), updated_by = $2
		WHERE module_id = $3`, active, nullID(actorID), id)
	return checkAffected(tag, err)
}

func (r *ModuleRepository) Delete(ctx context.Context, id int64) error {
	tag, err := r.DB.Exec(ctx, `DELETE FROM mst_module WHERE module_id = $1`, id)
	return checkAffected(tag, err)
}
