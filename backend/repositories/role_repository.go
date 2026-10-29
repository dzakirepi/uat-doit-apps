package repositories

import (
	"context"
	"errors"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"uat-doit-apps/models"
)

type RoleRepository struct {
	DB *pgxpool.Pool
}

func NewRoleRepository(db *pgxpool.Pool) *RoleRepository {
	return &RoleRepository{DB: db}
}

const roleSelect = `
SELECT r.role_id, r.role_code, r.role_name, r.allow_self_approval, r.is_active,
       (SELECT COUNT(*) FROM mst_user u WHERE u.role_id = r.role_id)::int AS user_count,
       r.created_at, r.updated_at
FROM mst_role r`

func scanRole(row pgx.Row) (models.Role, error) {
	var r models.Role
	err := row.Scan(&r.RoleID, &r.RoleCode, &r.RoleName, &r.AllowSelfApproval,
		&r.IsActive, &r.UserCount, &r.CreatedAt, &r.UpdatedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return r, ErrNotFound
	}
	return r, err
}

func (r *RoleRepository) FindAll(ctx context.Context, onlyActive bool) ([]models.Role, error) {
	q := roleSelect
	if onlyActive {
		q += " WHERE r.is_active = TRUE"
	}
	q += " ORDER BY r.role_id"

	rows, err := r.DB.Query(ctx, q)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	roles := make([]models.Role, 0)
	for rows.Next() {
		role, err := scanRole(rows)
		if err != nil {
			return nil, err
		}
		roles = append(roles, role)
	}
	return roles, rows.Err()
}

func (r *RoleRepository) FindByID(ctx context.Context, id int64) (models.Role, error) {
	return scanRole(r.DB.QueryRow(ctx, roleSelect+" WHERE r.role_id = $1", id))
}

func (r *RoleRepository) CodeExists(ctx context.Context, code string, excludeID int64) (bool, error) {
	var exists bool
	err := r.DB.QueryRow(ctx,
		`SELECT EXISTS(SELECT 1 FROM mst_role WHERE UPPER(role_code) = UPPER($1) AND role_id <> $2)`,
		code, excludeID).Scan(&exists)
	return exists, err
}

func (r *RoleRepository) Create(ctx context.Context, req models.RoleRequest) (int64, error) {
	active := true
	if req.IsActive != nil {
		active = *req.IsActive
	}
	var id int64
	err := r.DB.QueryRow(ctx, `
		INSERT INTO mst_role (role_code, role_name, allow_self_approval, is_active, created_at, updated_at)
		VALUES ($1, $2, $3, $4, NOW(), NOW())
		RETURNING role_id`,
		req.RoleCode, req.RoleName, req.AllowSelfApproval, active,
	).Scan(&id)
	return id, err
}

func (r *RoleRepository) Update(ctx context.Context, id int64, req models.RoleRequest) error {
	tag, err := r.DB.Exec(ctx, `
		UPDATE mst_role
		SET role_code = $1, role_name = $2, allow_self_approval = $3,
		    is_active = COALESCE($4::boolean, is_active), updated_at = NOW()
		WHERE role_id = $5`,
		req.RoleCode, req.RoleName, req.AllowSelfApproval, req.IsActive, id)
	return checkAffected(tag, err)
}

func (r *RoleRepository) Delete(ctx context.Context, id int64) error {
	tx, err := r.DB.Begin(ctx)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)

	if _, err := tx.Exec(ctx, `DELETE FROM mst_role_menu WHERE role_id = $1`, id); err != nil {
		return err
	}
	tag, err := tx.Exec(ctx, `DELETE FROM mst_role WHERE role_id = $1`, id)
	if err := checkAffected(tag, err); err != nil {
		return err
	}
	return tx.Commit(ctx)
}