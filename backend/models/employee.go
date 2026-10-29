package models

import (
	"strings"
	"time"
)

type Employee struct {
	EmployeeID   int64      `json:"employee_id"`
	EmployeeCode string     `json:"employee_code"`
	EmployeeName string     `json:"employee_name"`
	Email        *string    `json:"email"`
	IsActive     bool       `json:"is_active"`
	CreatedAt    *time.Time `json:"created_at"`
	UpdatedAt    *time.Time `json:"updated_at"`

	// akun login (null jika karyawan belum punya akun user)
	UserID     *int64  `json:"user_id"`
	Username   *string `json:"username"`
	RoleName   *string `json:"role_name"`
	UserActive *bool   `json:"user_active"`
}

type EmployeeRequest struct {
	EmployeeCode string  `json:"employee_code"`
	EmployeeName string  `json:"employee_name"`
	Email        *string `json:"email"`
	IsActive     *bool   `json:"is_active"`
}

func (r *EmployeeRequest) Validate() string {
	r.EmployeeCode = strings.TrimSpace(r.EmployeeCode)
	r.EmployeeName = strings.TrimSpace(r.EmployeeName)
	r.Email = trimPtr(r.Email)
	if r.Email != nil {
		lower := strings.ToLower(*r.Email)
		r.Email = &lower
	}

	switch {
	case r.EmployeeCode == "" || len(r.EmployeeCode) > 50:
		return "Kode karyawan wajib diisi (maks. 50 karakter)"
	case r.EmployeeName == "" || len(r.EmployeeName) > 150:
		return "Nama karyawan wajib diisi (maks. 150 karakter)"
	case tooLong(r.Email, 200):
		return "Email maks. 200 karakter"
	case r.Email != nil && !strings.Contains(*r.Email, "@"):
		return "Format email tidak valid"
	}
	return ""
}