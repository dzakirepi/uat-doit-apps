package repositories

import (
	"context"
	"errors"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"uat-doit-apps/models"
)

const menuPermissionQuery = `
SELECT m.menu_id, m.menu_code, m.menu_name, m.parent_id, p.menu_name,
       COALESCE(rm.can_view, FALSE), COALESCE(rm.can_create, FALSE),
       COALESCE(rm.can_update, FALSE), COALESCE(rm.can_delete, FALSE),
       COALESCE(rm.can_approve, FALSE), COALESCE(rm.can_reject, FALSE),
       COALESCE(rm.can_request_revision, FALSE)
FROM mst_menu m
LEFT JOIN mst_menu p       ON p.menu_id = m.parent_id
LEFT JOIN mst_role_menu rm ON rm.menu_id = m.menu_id AND rm.role_id = $1
WHERE m.is_active = TRUE
ORDER BY COALESCE(p.sort_order, m.sort_order), COALESCE(m.parent_id, m.menu_id),
         m.parent_id NULLS FIRST, m.sort_order, m.menu_id`

type PrivilegeRepository struct {
	DB *pgxpool.Pool
}

func NewPrivilegeRepository(db *pgxpool.Pool) *PrivilegeRepository {
	return &PrivilegeRepository{DB: db}
}

func (r *PrivilegeRepository) GetByRole(ctx context.Context, roleID int64) ([]models.MenuPermission, error) {
	rows, err := r.DB.Query(ctx, menuPermissionQuery, roleID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	list := make([]models.MenuPermission, 0)
	for rows.Next() {
		var m models.MenuPermission
		if err := rows.Scan(&m.MenuID, &m.MenuCode, &m.MenuName, &m.ParentID, &m.ParentName,
			&m.CanView, &m.CanCreate, &m.CanUpdate, &m.CanDelete,
			&m.CanApprove, &m.CanReject, &m.CanRequestRevision); err != nil {
			return nil, err
		}
		list = append(list, m)
	}
	return list, rows.Err()
}

func (r *PrivilegeRepository) Save(ctx context.Context, roleID int64, items []models.MenuPermissionInput) error {
	tx, err := r.DB.Begin(ctx)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)

	for _, it := range items {
		p := it.PermissionFlags
		p.Normalize()

		if p.IsEmpty() {
			if _, err := tx.Exec(ctx,
				`DELETE FROM mst_role_menu WHERE role_id = $1 AND menu_id = $2`,
				roleID, it.MenuID); err != nil {
				return err
			}
			continue
		}

		if _, err := tx.Exec(ctx, `
			INSERT INTO mst_role_menu (role_id, menu_id, can_view, can_create, can_update,
			                           can_delete, can_approve, can_reject, can_request_revision)
			VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
			ON CONFLICT (role_id, menu_id) DO UPDATE SET
				can_view = EXCLUDED.can_view,
				can_create = EXCLUDED.can_create,
				can_update = EXCLUDED.can_update,
				can_delete = EXCLUDED.can_delete,
				can_approve = EXCLUDED.can_approve,
				can_reject = EXCLUDED.can_reject,
				can_request_revision = EXCLUDED.can_request_revision`,
			roleID, it.MenuID, p.CanView, p.CanCreate, p.CanUpdate, p.CanDelete,
			p.CanApprove, p.CanReject, p.CanRequestRevision); err != nil {
			return err
		}
	}

	// menu induk otomatis ikut can_view agar sub-menu tampil di sidebar
	for i := 0; i < 5; i++ {
		tag, err := tx.Exec(ctx, `
			INSERT INTO mst_role_menu (role_id, menu_id, can_view, can_create, can_update,
			                           can_delete, can_approve, can_reject, can_request_revision)
			SELECT DISTINCT $1::bigint, m.parent_id, TRUE, FALSE, FALSE, FALSE, FALSE, FALSE, FALSE
			FROM mst_role_menu rm
			JOIN mst_menu m ON m.menu_id = rm.menu_id
			WHERE rm.role_id = $1 AND rm.can_view = TRUE AND m.parent_id IS NOT NULL
			  AND NOT EXISTS (SELECT 1 FROM mst_role_menu x
			                  WHERE x.role_id = $1 AND x.menu_id = m.parent_id AND x.can_view = TRUE)
			ON CONFLICT (role_id, menu_id) DO UPDATE SET can_view = TRUE`, roleID)
		if err != nil {
			return err
		}
		if tag.RowsAffected() == 0 {
			break
		}
	}

	return tx.Commit(ctx)
}

var actionColumn = map[string]string{
	"view":             "can_view",
	"create":           "can_create",
	"update":           "can_update",
	"delete":           "can_delete",
	"approve":          "can_approve",
	"reject":           "can_reject",
	"request_revision": "can_request_revision",
}

var ErrUnknownAction = errors.New("unknown permission action")

func (r *PrivilegeRepository) HasPermission(ctx context.Context, userID int64, menuCode, action string) (bool, error) {
	col, ok := actionColumn[action]
	if !ok {
		return false, ErrUnknownAction
	}
	var allowed bool
	err := r.DB.QueryRow(ctx, `
		SELECT rm.`+col+` AND rm.can_view
		FROM mst_user u
		JOIN mst_role r       ON r.role_id = u.role_id
		JOIN mst_role_menu rm ON rm.role_id = u.role_id
		JOIN mst_menu m       ON m.menu_id = rm.menu_id
		WHERE u.user_id = $1 AND m.menu_code = $2
		  AND u.is_active = TRUE AND r.is_active = TRUE AND m.is_active = TRUE`,
		userID, menuCode).Scan(&allowed)
	if errors.Is(err, pgx.ErrNoRows) {
		return false, nil
	}
	return allowed, err
}
