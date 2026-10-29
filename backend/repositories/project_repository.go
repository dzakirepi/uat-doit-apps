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

type ProjectRepository struct {
	DB *pgxpool.Pool
}

func NewProjectRepository(db *pgxpool.Pool) *ProjectRepository {
	return &ProjectRepository{DB: db}
}

const projectSelect = `
SELECT p.project_id, p.customer_id, c.customer_code, c.customer_name,
       p.project_code, p.project_name, p.description, p.is_active,
       (SELECT COUNT(*) FROM mst_module m WHERE m.project_id = p.project_id)::int,
       p.created_at, p.updated_at
FROM mst_project p
JOIN mst_customer c ON c.customer_id = p.customer_id`

func scanProject(row pgx.Row) (models.Project, error) {
	var p models.Project
	err := row.Scan(&p.ProjectID, &p.CustomerID, &p.CustomerCode, &p.CustomerName,
		&p.ProjectCode, &p.ProjectName, &p.Description, &p.IsActive,
		&p.ModuleCount, &p.CreatedAt, &p.UpdatedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return p, ErrNotFound
	}
	return p, err
}

func (r *ProjectRepository) FindAll(ctx context.Context, search string, customerID int64, status string) ([]models.Project, error) {
	var where []string
	var args []any

	if s := strings.TrimSpace(search); s != "" {
		args = append(args, "%"+s+"%")
		where = append(where, fmt.Sprintf(
			"(p.project_code ILIKE $%[1]d OR p.project_name ILIKE $%[1]d OR c.customer_name ILIKE $%[1]d)",
			len(args)))
	}
	if customerID > 0 {
		args = append(args, customerID)
		where = append(where, fmt.Sprintf("p.customer_id = $%d", len(args)))
	}
	switch status {
	case "active":
		where = append(where, "p.is_active = TRUE")
	case "inactive":
		where = append(where, "p.is_active = FALSE")
	}

	q := projectSelect
	if len(where) > 0 {
		q += " WHERE " + strings.Join(where, " AND ")
	}
	q += " ORDER BY p.is_active DESC, c.customer_name, p.project_name"

	rows, err := r.DB.Query(ctx, q, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	list := make([]models.Project, 0)
	for rows.Next() {
		p, err := scanProject(rows)
		if err != nil {
			return nil, err
		}
		list = append(list, p)
	}
	return list, rows.Err()
}

func (r *ProjectRepository) Options(ctx context.Context, customerID int64) ([]models.ProjectOption, error) {
	rows, err := r.DB.Query(ctx, `
		SELECT p.project_id, p.project_code, p.project_name, p.customer_id, c.customer_name
		FROM mst_project p
		JOIN mst_customer c ON c.customer_id = p.customer_id
		WHERE p.is_active = TRUE AND c.is_active = TRUE
		  AND ($1::bigint = 0 OR p.customer_id = $1)
		ORDER BY c.customer_name, p.project_name`, customerID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	list := make([]models.ProjectOption, 0)
	for rows.Next() {
		var o models.ProjectOption
		if err := rows.Scan(&o.ProjectID, &o.ProjectCode, &o.ProjectName, &o.CustomerID, &o.CustomerName); err != nil {
			return nil, err
		}
		list = append(list, o)
	}
	return list, rows.Err()
}

func (r *ProjectRepository) FindByID(ctx context.Context, id int64) (models.Project, error) {
	return scanProject(r.DB.QueryRow(ctx, projectSelect+" WHERE p.project_id = $1", id))
}

func (r *ProjectRepository) CodeExists(ctx context.Context, code string, excludeID int64) (bool, error) {
	var exists bool
	err := r.DB.QueryRow(ctx,
		`SELECT EXISTS(SELECT 1 FROM mst_project WHERE UPPER(project_code) = UPPER($1) AND project_id <> $2)`,
		code, excludeID).Scan(&exists)
	return exists, err
}

func (r *ProjectRepository) Create(ctx context.Context, req models.ProjectRequest, actorID int64) (int64, error) {
	active := true
	if req.IsActive != nil {
		active = *req.IsActive
	}
	var id int64
	err := r.DB.QueryRow(ctx, `
		INSERT INTO mst_project (customer_id, project_code, project_name, description,
		                         is_active, created_at, updated_at, created_by, updated_by)
		VALUES ($1, $2, $3, $4, $5, NOW(), NOW(), $6, $6)
		RETURNING project_id`,
		req.CustomerID, req.ProjectCode, req.ProjectName, req.Description, active, nullID(actorID),
	).Scan(&id)
	return id, err
}

func (r *ProjectRepository) Update(ctx context.Context, id int64, req models.ProjectRequest, actorID int64) error {
	tag, err := r.DB.Exec(ctx, `
		UPDATE mst_project
		SET customer_id = $1, project_code = $2, project_name = $3, description = $4,
		    is_active = COALESCE($5::boolean, is_active), updated_at = NOW(), updated_by = $6
		WHERE project_id = $7`,
		req.CustomerID, req.ProjectCode, req.ProjectName, req.Description,
		req.IsActive, nullID(actorID), id)
	return checkAffected(tag, err)
}

func (r *ProjectRepository) UpdateStatus(ctx context.Context, id int64, active bool, actorID int64) error {
	tag, err := r.DB.Exec(ctx, `
		UPDATE mst_project SET is_active = $1, updated_at = NOW(), updated_by = $2
		WHERE project_id = $3`, active, nullID(actorID), id)
	return checkAffected(tag, err)
}

func (r *ProjectRepository) Delete(ctx context.Context, id int64) error {
	tag, err := r.DB.Exec(ctx, `DELETE FROM mst_project WHERE project_id = $1`, id)
	return checkAffected(tag, err)
}
