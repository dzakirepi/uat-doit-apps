package models

import (
	"strings"
	"time"
)

// ===================== FEATURE (master umum) =====================

type Feature struct {
	FeatureID   int64      `json:"feature_id"`
	FeatureName string     `json:"feature_name"`
	Description *string    `json:"description"`
	IsActive    bool       `json:"is_active"`
	CreatedAt   *time.Time `json:"created_at"`
	UpdatedAt   *time.Time `json:"updated_at"`
}

type FeatureRequest struct {
	FeatureName string  `json:"feature_name"`
	Description *string `json:"description"`
	IsActive    *bool   `json:"is_active"`
}

func (r *FeatureRequest) Validate() string {
	r.FeatureName = strings.TrimSpace(r.FeatureName)
	r.Description = trimPtr(r.Description)
	if r.FeatureName == "" || len(r.FeatureName) > 200 {
		return "Nama feature wajib diisi (maks. 200 karakter)"
	}
	return ""
}

type FeatureOption struct {
	FeatureID   int64  `json:"feature_id"`
	FeatureName string `json:"feature_name"`
}

// ===================== SCENARIO (master umum) =====================

type Scenario struct {
	ScenarioID   int64      `json:"scenario_id"`
	ScenarioName string     `json:"scenario_name"`
	Description  *string    `json:"description"`
	IsActive     bool       `json:"is_active"`
	StepCount    int        `json:"step_count"`
	CreatedAt    *time.Time `json:"created_at"`
	UpdatedAt    *time.Time `json:"updated_at"`
}

type ScenarioRequest struct {
	ScenarioName string  `json:"scenario_name"`
	Description  *string `json:"description"`
	IsActive     *bool   `json:"is_active"`
}

func (r *ScenarioRequest) Validate() string {
	r.ScenarioName = strings.TrimSpace(r.ScenarioName)
	r.Description = trimPtr(r.Description)
	if r.ScenarioName == "" || len(r.ScenarioName) > 250 {
		return "Nama scenario wajib diisi (maks. 250 karakter)"
	}
	return ""
}

type ScenarioOption struct {
	ScenarioID   int64  `json:"scenario_id"`
	ScenarioName string `json:"scenario_name"`
	StepCount    int    `json:"step_count"`
}

// ===================== STEP (milik scenario) =====================

type TestStep struct {
	StepID         int64      `json:"step_id"`
	ScenarioID     int64      `json:"scenario_id"`
	StepNo         int        `json:"step_no"`
	StepsText      string     `json:"steps_text"`
	ExpectedResult *string    `json:"expected_result"`
	IsActive       bool       `json:"is_active"`
	CreatedAt      *time.Time `json:"created_at"`
	UpdatedAt      *time.Time `json:"updated_at"`
}

type StepRequest struct {
	StepsText      string  `json:"steps_text"`
	ExpectedResult *string `json:"expected_result"`
	IsActive       *bool   `json:"is_active"`
}

func (r *StepRequest) Validate() string {
	r.StepsText = strings.TrimSpace(r.StepsText)
	r.ExpectedResult = trimPtr(r.ExpectedResult)
	if r.StepsText == "" {
		return "Langkah pengujian wajib diisi"
	}
	return ""
}

// ReorderStepsRequest: urutan baru step_id dari atas ke bawah (harus memuat semua step scenario).
type ReorderStepsRequest struct {
	StepIDs []int64 `json:"step_ids"`
}
