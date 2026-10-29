package repositories

import (
	"context"
	"errors"
	"fmt"
	"strings"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"

	"uat-doit-apps/models"
)

const (
	employeeNameCol  = "employee_name"
	employeeEmailCol = "email"
)

var ErrNotFound = errors.New("data tidak ditemukan")

type UserRepository struct {
	DB *pgxpool.Pool
}

func NewUserRepository(db *pgxpool.Pool) *UserRepository {
	return &UserRepository{DB: db}
}

var userSelect = fmt.Sprintf(`
SELECT u.user_id, u.employee_id, COALESCE(e.%[1]s, ''), e.%[2]s,
       u.role_id, r.role_code, r.role_name, u.username, u.is_active,
       u.must_change_password, u.last_login_at, u.created_at, u.updated_at
FROM mst_user u
JOIN mst_role r ON r.role_id = u.role_id
LEFT JOIN mst_employee e ON e.employee_id = u.employee_id`,
	employeeNameCol, employeeEmailCol)

func scanUser(row pgx.Row) (models.User, error) {
	var u models.User
	err := row.Scan(&u.UserID, &u.EmployeeID, &u.EmployeeName, &u.Email,
		&u.RoleID, &u.RoleCode, &u.RoleName, &u.Username, &u.IsActive,
		&u.MustChangePassword, &u.LastLoginAt, &u.CreatedAt, &u.UpdatedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return u, ErrNotFound
	}
	return u, err
}

func (r *UserRepository) FindAll(ctx context.Context, search string, roleID int64, status string) ([]models.User, error) {
	var where []string
	var args []any

	if s := strings.TrimSpace(search); s != "" {
		args = append(args, "%"+s+"%")
		n := len(args)
		where = append(where, fmt.Sprintf(
			"(u.username ILIKE $%d OR e.%s ILIKE $%d OR e.%s ILIKE $%d)",
			n, employeeNameCol, n, employeeEmailCol, n))
	}
	if roleID > 0 {
		args = append(args, roleID)
		where = append(where, fmt.Sprintf("u.role_id = $%d", len(args)))
	}
	switch status {
	case "active":
		where = append(where, "u.is_active = TRUE")
	case "inactive":
		where = append(where, "u.is_active = FALSE")
	}

	q := userSelect
	if len(where) > 0 {
		q += " WHERE " + strings.Join(where, " AND ")
	}
	q += " ORDER BY u.is_active DESC, u.username"

	rows, err := r.DB.Query(ctx, q, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	users := make([]models.User, 0)
	for rows.Next() {
		u, err := scanUser(rows)
		if err != nil {
			return nil, err
		}
		users = append(users, u)
	}
	return users, rows.Err()
}

func (r *UserRepository) FindByID(ctx context.Context, id int64) (models.User, error) {
	return scanUser(r.DB.QueryRow(ctx, userSelect+" WHERE u.user_id = $1", id))
}

func (r *UserRepository) UsernameExists(ctx context.Context, username string, excludeID int64) (bool, error) {
	var exists bool
	err := r.DB.QueryRow(ctx,
		`SELECT EXISTS(SELECT 1 FROM mst_user WHERE LOWER(username) = LOWER($1) AND user_id <> $2)`,
		username, excludeID).Scan(&exists)
	return exists, err
}

func (r *UserRepository) EmployeeHasUser(ctx context.Context, employeeID int64) (bool, error) {
	var exists bool
	err := r.DB.QueryRow(ctx,
		`SELECT EXISTS(SELECT 1 FROM mst_user WHERE employee_id = $1)`, employeeID).Scan(&exists)
	return exists, err
}

func (r *UserRepository) Create(ctx context.Context, req models.CreateUserRequest, passwordHash string, actorID int64) (int64, error) {
	active := true
	if req.IsActive != nil {
		active = *req.IsActive
	}
	var id int64
	err := r.DB.QueryRow(ctx, `
		INSERT INTO mst_user (employee_id, role_id, username, password_hash, is_active,
		                      must_change_password, created_at, updated_at, created_by, updated_by)
		VALUES ($1, $2, $3, $4, $5, TRUE, NOW(), NOW(), $6, $6)
		RETURNING user_id`,
		req.EmployeeID, req.RoleID, req.Username, passwordHash, active, nullID(actorID),
	).Scan(&id)
	return id, err
}

func (r *UserRepository) Update(ctx context.Context, id int64, req models.UpdateUserRequest, actorID int64) error {
	tag, err := r.DB.Exec(ctx, `
		UPDATE mst_user
		SET role_id = $1, username = $2, is_active = COALESCE($3::boolean, is_active),
		    updated_at = NOW(), updated_by = $4
		WHERE user_id = $5`,
		req.RoleID, req.Username, req.IsActive, nullID(actorID), id)
	return checkAffected(tag, err)
}

func (r *UserRepository) UpdateStatus(ctx context.Context, id int64, active bool, actorID int64) error {
	tag, err := r.DB.Exec(ctx, `
		UPDATE mst_user SET is_active = $1, updated_at = NOW(), updated_by = $2
		WHERE user_id = $3`, active, nullID(actorID), id)
	return checkAffected(tag, err)
}

func (r *UserRepository) UpdatePassword(ctx context.Context, id int64, passwordHash string, mustChange bool, actorID int64) error {
	tag, err := r.DB.Exec(ctx, `
		UPDATE mst_user SET password_hash = $1, must_change_password = $2,
		       updated_at = NOW(), updated_by = $3
		WHERE user_id = $4`, passwordHash, mustChange, nullID(actorID), id)
	return checkAffected(tag, err)
}

func (r *UserRepository) AvailableEmployees(ctx context.Context) ([]models.EmployeeOption, error) {
	q := fmt.Sprintf(`
		SELECT e.employee_id, e.%[1]s, e.%[2]s
		FROM mst_employee e
		WHERE e.is_active = TRUE
		  AND NOT EXISTS (SELECT 1 FROM mst_user u WHERE u.employee_id = e.employee_id)
		ORDER BY e.%[1]s`, employeeNameCol, employeeEmailCol)

	rows, err := r.DB.Query(ctx, q)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	list := make([]models.EmployeeOption, 0)
	for rows.Next() {
		var e models.EmployeeOption
		if err := rows.Scan(&e.EmployeeID, &e.EmployeeName, &e.Email); err != nil {
			return nil, err
		}
		list = append(list, e)
	}
	return list, rows.Err()
}

func nullID(id int64) *int64 {
	if id <= 0 {
		return nil
	}
	return &id
}

func checkAffected(tag pgconn.CommandTag, err error) error {
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return ErrNotFound
	}
	return nil
}
