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

type EmployeeRepository struct {
	DB *pgxpool.Pool
}

func NewEmployeeRepository(db *pgxpool.Pool) *EmployeeRepository {
	return &EmployeeRepository{DB: db}
}

const employeeSelect = `
SELECT e.employee_id, e.employee_code, e.employee_name, e.email, e.is_active,
       e.created_at, e.updated_at,
       u.user_id, u.username, r.role_name, u.is_active
FROM mst_employee e
LEFT JOIN mst_user u ON u.employee_id = e.employee_id
LEFT JOIN mst_role r ON r.role_id = u.role_id`

func scanEmployee(row pgx.Row) (models.Employee, error) {
	var e models.Employee
	err := row.Scan(&e.EmployeeID, &e.EmployeeCode, &e.EmployeeName, &e.Email, &e.IsActive,
		&e.CreatedAt, &e.UpdatedAt, &e.UserID, &e.Username, &e.RoleName, &e.UserActive)
	if errors.Is(err, pgx.ErrNoRows) {
		return e, ErrNotFound
	}
	return e, err
}

// FindAll: search (kode/nama/email/username), status ("active"/"inactive"/""),
// account ("with" = punya akun, "without" = belum punya akun, "" = semua)
func (r *EmployeeRepository) FindAll(ctx context.Context, search, status, account string) ([]models.Employee, error) {
	var where []string
	var args []any

	if s := strings.TrimSpace(search); s != "" {
		args = append(args, "%"+s+"%")
		where = append(where, fmt.Sprintf(
			"(e.employee_code ILIKE $%[1]d OR e.employee_name ILIKE $%[1]d OR e.email ILIKE $%[1]d OR u.username ILIKE $%[1]d)",
			len(args)))
	}
	switch status {
	case "active":
		where = append(where, "e.is_active = TRUE")
	case "inactive":
		where = append(where, "e.is_active = FALSE")
	}
	switch account {
	case "with":
		where = append(where, "u.user_id IS NOT NULL")
	case "without":
		where = append(where, "u.user_id IS NULL")
	}

	q := employeeSelect
	if len(where) > 0 {
		q += " WHERE " + strings.Join(where, " AND ")
	}
	q += " ORDER BY e.is_active DESC, e.employee_name"

	rows, err := r.DB.Query(ctx, q, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	list := make([]models.Employee, 0)
	for rows.Next() {
		e, err := scanEmployee(rows)
		if err != nil {
			return nil, err
		}
		list = append(list, e)
	}
	return list, rows.Err()
}

func (r *EmployeeRepository) FindByID(ctx context.Context, id int64) (models.Employee, error) {
	return scanEmployee(r.DB.QueryRow(ctx, employeeSelect+" WHERE e.employee_id = $1", id))
}

func (r *EmployeeRepository) CodeExists(ctx context.Context, code string, excludeID int64) (bool, error) {
	var exists bool
	err := r.DB.QueryRow(ctx,
		`SELECT EXISTS(SELECT 1 FROM mst_employee WHERE UPPER(employee_code) = UPPER($1) AND employee_id <> $2)`,
		code, excludeID).Scan(&exists)
	return exists, err
}

func (r *EmployeeRepository) EmailExists(ctx context.Context, email string, excludeID int64) (bool, error) {
	var exists bool
	err := r.DB.QueryRow(ctx,
		`SELECT EXISTS(SELECT 1 FROM mst_employee WHERE LOWER(email) = LOWER($1) AND employee_id <> $2)`,
		email, excludeID).Scan(&exists)
	return exists, err
}

// EmployeeIDOfUser: karyawan milik user yang sedang login (untuk mencegah menonaktifkan diri sendiri).
func (r *EmployeeRepository) EmployeeIDOfUser(ctx context.Context, userID int64) (int64, error) {
	var id int64
	err := r.DB.QueryRow(ctx, `SELECT employee_id FROM mst_user WHERE user_id = $1`, userID).Scan(&id)
	if errors.Is(err, pgx.ErrNoRows) {
		return 0, nil
	}
	return id, err
}

func (r *EmployeeRepository) Create(ctx context.Context, req models.EmployeeRequest, actorID int64) (int64, error) {
	active := true
	if req.IsActive != nil {
		active = *req.IsActive
	}
	var id int64
	err := r.DB.QueryRow(ctx, `
		INSERT INTO mst_employee (employee_code, employee_name, email, is_active,
		                          created_at, updated_at, created_by, updated_by)
		VALUES ($1, $2, $3, $4, NOW(), NOW(), $5, $5)
		RETURNING employee_id`,
		req.EmployeeCode, req.EmployeeName, req.Email, active, nullID(actorID),
	).Scan(&id)
	return id, err
}

func (r *EmployeeRepository) Update(ctx context.Context, id int64, req models.EmployeeRequest, actorID int64) error {
	tag, err := r.DB.Exec(ctx, `
		UPDATE mst_employee
		SET employee_code = $1, employee_name = $2, email = $3,
		    is_active = COALESCE($4::boolean, is_active), updated_at = NOW(), updated_by = $5
		WHERE employee_id = $6`,
		req.EmployeeCode, req.EmployeeName, req.Email, req.IsActive, nullID(actorID), id)
	return checkAffected(tag, err)
}

func (r *EmployeeRepository) UpdateStatus(ctx context.Context, id int64, active bool, actorID int64) error {
	tag, err := r.DB.Exec(ctx, `
		UPDATE mst_employee SET is_active = $1, updated_at = NOW(), updated_by = $2
		WHERE employee_id = $3`, active, nullID(actorID), id)
	return checkAffected(tag, err)
}

// Delete: hanya jika belum punya akun user (dicek di controller, dijaga juga oleh FK).
func (r *EmployeeRepository) Delete(ctx context.Context, id int64) error {
	tag, err := r.DB.Exec(ctx, `DELETE FROM mst_employee WHERE employee_id = $1`, id)
	return checkAffected(tag, err)
}
