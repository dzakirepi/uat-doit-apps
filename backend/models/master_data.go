package models

import (
	"strings"
	"time"
)

// trimPtr: string kosong -> nil (disimpan NULL)
func trimPtr(s *string) *string {
	if s == nil {
		return nil
	}
	v := strings.TrimSpace(*s)
	if v == "" {
		return nil
	}
	return &v
}

func tooLong(s *string, max int) bool {
	return s != nil && len(*s) > max
}

// ===================== CUSTOMER =====================

type Customer struct {
	CustomerID   int64      `json:"customer_id"`
	CustomerCode string     `json:"customer_code"`
	CustomerName string     `json:"customer_name"`
	Address      *string    `json:"address"`
	PicName      *string    `json:"pic_name"`
	Email        *string    `json:"email"`
	PicPhone     *string    `json:"pic_phone"`
	IsActive     bool       `json:"is_active"`
	ProjectCount int        `json:"project_count"`
	CreatedAt    *time.Time `json:"created_at"`
	UpdatedAt    *time.Time `json:"updated_at"`
}

type CustomerRequest struct {
	CustomerCode string  `json:"customer_code"`
	CustomerName string  `json:"customer_name"`
	Address      *string `json:"address"`
	PicName      *string `json:"pic_name"`
	Email        *string `json:"email"`
	PicPhone     *string `json:"pic_phone"`
	IsActive     *bool   `json:"is_active"`
}

func (r *CustomerRequest) Validate() string {
	r.CustomerCode = strings.ToUpper(strings.TrimSpace(r.CustomerCode))
	r.CustomerName = strings.TrimSpace(r.CustomerName)
	r.Address = trimPtr(r.Address)
	r.PicName = trimPtr(r.PicName)
	r.Email = trimPtr(r.Email)
	r.PicPhone = trimPtr(r.PicPhone)

	switch {
	case r.CustomerCode == "" || len(r.CustomerCode) > 50:
		return "Kode customer wajib diisi (maks. 50 karakter)"
	case r.CustomerName == "" || len(r.CustomerName) > 200:
		return "Nama customer wajib diisi (maks. 200 karakter)"
	case tooLong(r.PicName, 150):
		return "Nama PIC maks. 150 karakter"
	case tooLong(r.Email, 200):
		return "Email maks. 200 karakter"
	case r.Email != nil && !strings.Contains(*r.Email, "@"):
		return "Format email tidak valid"
	case tooLong(r.PicPhone, 30):
		return "Telepon PIC maks. 30 karakter"
	}
	return ""
}

type CustomerOption struct {
	CustomerID   int64  `json:"customer_id"`
	CustomerCode string `json:"customer_code"`
	CustomerName string `json:"customer_name"`
}

// ===================== PROJECT =====================

type Project struct {
	ProjectID    int64      `json:"project_id"`
	CustomerID   int64      `json:"customer_id"`
	CustomerCode string     `json:"customer_code"`
	CustomerName string     `json:"customer_name"`
	ProjectCode  string     `json:"project_code"`
	ProjectName  string     `json:"project_name"`
	Description  *string    `json:"description"`
	IsActive     bool       `json:"is_active"`
	ModuleCount  int        `json:"module_count"`
	CreatedAt    *time.Time `json:"created_at"`
	UpdatedAt    *time.Time `json:"updated_at"`
}

type ProjectRequest struct {
	CustomerID  int64   `json:"customer_id"`
	ProjectCode string  `json:"project_code"`
	ProjectName string  `json:"project_name"`
	Description *string `json:"description"`
	IsActive    *bool   `json:"is_active"`
}

func (r *ProjectRequest) Validate() string {
	r.ProjectCode = strings.ToUpper(strings.TrimSpace(r.ProjectCode))
	r.ProjectName = strings.TrimSpace(r.ProjectName)
	r.Description = trimPtr(r.Description)

	switch {
	case r.CustomerID <= 0:
		return "Customer wajib dipilih"
	case r.ProjectCode == "" || len(r.ProjectCode) > 60:
		return "Kode project wajib diisi (maks. 60 karakter)"
	case r.ProjectName == "" || len(r.ProjectName) > 200:
		return "Nama project wajib diisi (maks. 200 karakter)"
	}
	return ""
}

type ProjectOption struct {
	ProjectID    int64  `json:"project_id"`
	ProjectCode  string `json:"project_code"`
	ProjectName  string `json:"project_name"`
	CustomerID   int64  `json:"customer_id"`
	CustomerName string `json:"customer_name"`
}

// ===================== MODULE =====================

type Module struct {
	ModuleID     int64      `json:"module_id"`
	ProjectID    int64      `json:"project_id"`
	ProjectCode  string     `json:"project_code"`
	ProjectName  string     `json:"project_name"`
	CustomerName string     `json:"customer_name"`
	ModuleCode   string     `json:"module_code"`
	ModuleName   string     `json:"module_name"`
	Description  *string    `json:"description"`
	SortOrder    int        `json:"sort_order"`
	IsActive     bool       `json:"is_active"`
	CreatedAt    *time.Time `json:"created_at"`
	UpdatedAt    *time.Time `json:"updated_at"`
}

type ModuleRequest struct {
	ProjectID   int64   `json:"project_id"`
	ModuleCode  string  `json:"module_code"`
	ModuleName  string  `json:"module_name"`
	Description *string `json:"description"`
	SortOrder   int     `json:"sort_order"` // 0 = otomatis di urutan terakhir
	IsActive    *bool   `json:"is_active"`
}

func (r *ModuleRequest) Validate() string {
	r.ModuleCode = strings.ToUpper(strings.TrimSpace(r.ModuleCode))
	r.ModuleName = strings.TrimSpace(r.ModuleName)
	r.Description = trimPtr(r.Description)

	switch {
	case r.ProjectID <= 0:
		return "Project wajib dipilih"
	case r.ModuleCode == "" || len(r.ModuleCode) > 60:
		return "Kode module wajib diisi (maks. 60 karakter)"
	case r.ModuleName == "" || len(r.ModuleName) > 200:
		return "Nama module wajib diisi (maks. 200 karakter)"
	case r.SortOrder < 0:
		return "Urutan tidak boleh negatif"
	}
	return ""
}

// ===================== UMUM =====================

type StatusRequest struct {
	IsActive *bool `json:"is_active"`
}
