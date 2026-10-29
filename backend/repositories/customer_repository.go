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

type CustomerRepository struct {
	DB *pgxpool.Pool
}

func NewCustomerRepository(db *pgxpool.Pool) *CustomerRepository {
	return &CustomerRepository{DB: db}
}

const customerSelect = `
SELECT c.customer_id, c.customer_code, c.customer_name, c.address, c.pic_name, c.email,
       c.pic_phone, c.is_active,
       (SELECT COUNT(*) FROM mst_project p WHERE p.customer_id = c.customer_id)::int,
       c.created_at, c.updated_at
FROM mst_customer c`

func scanCustomer(row pgx.Row) (models.Customer, error) {
	var c models.Customer
	err := row.Scan(&c.CustomerID, &c.CustomerCode, &c.CustomerName, &c.Address, &c.PicName,
		&c.Email, &c.PicPhone, &c.IsActive, &c.ProjectCount, &c.CreatedAt, &c.UpdatedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return c, ErrNotFound
	}
	return c, err
}

func (r *CustomerRepository) FindAll(ctx context.Context, search, status string) ([]models.Customer, error) {
	var where []string
	var args []any

	if s := strings.TrimSpace(search); s != "" {
		args = append(args, "%"+s+"%")
		where = append(where, fmt.Sprintf(
			"(c.customer_code ILIKE $%[1]d OR c.customer_name ILIKE $%[1]d OR c.pic_name ILIKE $%[1]d OR c.email ILIKE $%[1]d)",
			len(args)))
	}
	switch status {
	case "active":
		where = append(where, "c.is_active = TRUE")
	case "inactive":
		where = append(where, "c.is_active = FALSE")
	}

	q := customerSelect
	if len(where) > 0 {
		q += " WHERE " + strings.Join(where, " AND ")
	}
	q += " ORDER BY c.is_active DESC, c.customer_name"

	rows, err := r.DB.Query(ctx, q, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	list := make([]models.Customer, 0)
	for rows.Next() {
		c, err := scanCustomer(rows)
		if err != nil {
			return nil, err
		}
		list = append(list, c)
	}
	return list, rows.Err()
}

func (r *CustomerRepository) Options(ctx context.Context) ([]models.CustomerOption, error) {
	rows, err := r.DB.Query(ctx, `
		SELECT customer_id, customer_code, customer_name
		FROM mst_customer WHERE is_active = TRUE
		ORDER BY customer_name`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	list := make([]models.CustomerOption, 0)
	for rows.Next() {
		var o models.CustomerOption
		if err := rows.Scan(&o.CustomerID, &o.CustomerCode, &o.CustomerName); err != nil {
			return nil, err
		}
		list = append(list, o)
	}
	return list, rows.Err()
}

func (r *CustomerRepository) FindByID(ctx context.Context, id int64) (models.Customer, error) {
	return scanCustomer(r.DB.QueryRow(ctx, customerSelect+" WHERE c.customer_id = $1", id))
}

func (r *CustomerRepository) CodeExists(ctx context.Context, code string, excludeID int64) (bool, error) {
	var exists bool
	err := r.DB.QueryRow(ctx,
		`SELECT EXISTS(SELECT 1 FROM mst_customer WHERE UPPER(customer_code) = UPPER($1) AND customer_id <> $2)`,
		code, excludeID).Scan(&exists)
	return exists, err
}

func (r *CustomerRepository) Create(ctx context.Context, req models.CustomerRequest, actorID int64) (int64, error) {
	active := true
	if req.IsActive != nil {
		active = *req.IsActive
	}
	var id int64
	err := r.DB.QueryRow(ctx, `
		INSERT INTO mst_customer (customer_code, customer_name, address, pic_name, email, pic_phone,
		                          is_active, created_at, updated_at, created_by, updated_by)
		VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW(), $8, $8)
		RETURNING customer_id`,
		req.CustomerCode, req.CustomerName, req.Address, req.PicName, req.Email, req.PicPhone,
		active, nullID(actorID),
	).Scan(&id)
	return id, err
}

func (r *CustomerRepository) Update(ctx context.Context, id int64, req models.CustomerRequest, actorID int64) error {
	tag, err := r.DB.Exec(ctx, `
		UPDATE mst_customer
		SET customer_code = $1, customer_name = $2, address = $3, pic_name = $4, email = $5,
		    pic_phone = $6, is_active = COALESCE($7::boolean, is_active),
		    updated_at = NOW(), updated_by = $8
		WHERE customer_id = $9`,
		req.CustomerCode, req.CustomerName, req.Address, req.PicName, req.Email, req.PicPhone,
		req.IsActive, nullID(actorID), id)
	return checkAffected(tag, err)
}

func (r *CustomerRepository) UpdateStatus(ctx context.Context, id int64, active bool, actorID int64) error {
	tag, err := r.DB.Exec(ctx, `
		UPDATE mst_customer SET is_active = $1, updated_at = NOW(), updated_by = $2
		WHERE customer_id = $3`, active, nullID(actorID), id)
	return checkAffected(tag, err)
}

func (r *CustomerRepository) Delete(ctx context.Context, id int64) error {
	tag, err := r.DB.Exec(ctx, `DELETE FROM mst_customer WHERE customer_id = $1`, id)
	return checkAffected(tag, err)
}
