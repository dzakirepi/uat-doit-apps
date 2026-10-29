package models

import (
	"strings"
	"time"
)

type User struct {
	UserID             int64      `json:"user_id"`
	EmployeeID         int64      `json:"employee_id"`
	EmployeeName       string     `json:"employee_name"`
	Email              *string    `json:"email"`
	RoleID             int64      `json:"role_id"`
	RoleCode           string     `json:"role_code"`
	RoleName           string     `json:"role_name"`
	Username           string     `json:"username"`
	IsActive           bool       `json:"is_active"`
	MustChangePassword bool       `json:"must_change_password"`
	LastLoginAt        *time.Time `json:"last_login_at"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          *time.Time `json:"updated_at"`
}

type CreateUserRequest struct {
	EmployeeID int64  `json:"employee_id"`
	RoleID     int64  `json:"role_id"`
	Username   string `json:"username"`
	Password   string `json:"password"`
	IsActive   *bool  `json:"is_active"`
}

func (r *CreateUserRequest) Validate() string {
	r.Username = strings.TrimSpace(r.Username)
	switch {
	case r.EmployeeID <= 0:
		return "Karyawan wajib dipilih"
	case r.RoleID <= 0:
		return "Role wajib dipilih"
	case len(r.Username) < 3 || len(r.Username) > 50:
		return "Username harus 3-50 karakter"
	case len(r.Password) < 8:
		return "Password minimal 8 karakter"
	}
	return ""
}

type UpdateUserRequest struct {
	RoleID   int64  `json:"role_id"`
	Username string `json:"username"`
	IsActive *bool  `json:"is_active"`
}

func (r *UpdateUserRequest) Validate() string {
	r.Username = strings.TrimSpace(r.Username)
	switch {
	case r.RoleID <= 0:
		return "Role wajib dipilih"
	case len(r.Username) < 3 || len(r.Username) > 50:
		return "Username harus 3-50 karakter"
	}
	return ""
}

type UpdateUserStatusRequest struct {
	IsActive *bool `json:"is_active"`
}

type ResetPasswordRequest struct {
	NewPassword string `json:"new_password"`
}

type EmployeeOption struct {
	EmployeeID   int64   `json:"employee_id"`
	EmployeeName string  `json:"employee_name"`
	Email        *string `json:"email"`
}

type Role struct {
	RoleID            int64      `json:"role_id"`
	RoleCode          string     `json:"role_code"`
	RoleName          string     `json:"role_name"`
	AllowSelfApproval bool       `json:"allow_self_approval"`
	IsActive          bool       `json:"is_active"`
	UserCount         int        `json:"user_count"`
	CreatedAt         time.Time  `json:"created_at"`
	UpdatedAt         *time.Time `json:"updated_at"`
}

type RoleRequest struct {
	RoleCode          string `json:"role_code"`
	RoleName          string `json:"role_name"`
	AllowSelfApproval bool   `json:"allow_self_approval"`
	IsActive          *bool  `json:"is_active"`
}

func (r *RoleRequest) Validate() string {
	r.RoleCode = strings.ToUpper(strings.TrimSpace(r.RoleCode))
	r.RoleName = strings.TrimSpace(r.RoleName)
	switch {
	case r.RoleCode == "" || len(r.RoleCode) > 30:
		return "Kode role wajib diisi (maks. 30 karakter)"
	case r.RoleName == "" || len(r.RoleName) > 100:
		return "Nama role wajib diisi (maks. 100 karakter)"
	}
	return ""
}

type PermissionFlags struct {
	CanView            bool `json:"can_view"`
	CanCreate          bool `json:"can_create"`
	CanUpdate          bool `json:"can_update"`
	CanDelete          bool `json:"can_delete"`
	CanApprove         bool `json:"can_approve"`
	CanReject          bool `json:"can_reject"`
	CanRequestRevision bool `json:"can_request_revision"`
}

func (p *PermissionFlags) Normalize() {
	if p.CanCreate || p.CanUpdate || p.CanDelete || p.CanApprove || p.CanReject || p.CanRequestRevision {
		p.CanView = true
	}
	if !p.CanView {
		*p = PermissionFlags{}
	}
}

func (p PermissionFlags) IsEmpty() bool {
	return p == PermissionFlags{}
}

type MenuPermission struct {
	MenuID     int64   `json:"menu_id"`
	MenuCode   string  `json:"menu_code"`
	MenuName   string  `json:"menu_name"`
	ParentID   *int64  `json:"parent_id"`
	ParentName *string `json:"parent_name"`
	PermissionFlags
}

type MenuPermissionInput struct {
	MenuID int64 `json:"menu_id"`
	PermissionFlags
}

type SavePermissionsRequest struct {
	Permissions []MenuPermissionInput `json:"permissions"`
}
