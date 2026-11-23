package models

import "encoding/json"

type ManualBookInput struct {
    CustomerID  int64           `json:"customer_id"`
    ProjectID   int64           `json:"project_id"`
    Title       string          `json:"title"`
    Description string          `json:"description"`
    ContentJSON json.RawMessage `json:"content_json"`
    ContentHTML string          `json:"content_html"`
    RevisionNote string         `json:"revision_note"`
}

type ManualBookResponse struct {
    ManualBookID int64           `json:"manual_book_id"`
    CustomerID   int64           `json:"customer_id"`
    CustomerName string          `json:"customer_name"`
    ProjectID    int64           `json:"project_id"`
    ProjectName  string          `json:"project_name"`
    Title        string          `json:"title"`
    Description  string          `json:"description"`
    Status       string          `json:"status"`
    ContentJSON  json.RawMessage `json:"content_json,omitempty"`
    ContentHTML  string          `json:"content_html,omitempty"`
    CreatedBy    int64           `json:"created_by"`
    UpdatedBy    *int64          `json:"updated_by"`
    CreatedAt    string          `json:"created_at"`
    UpdatedAt    string          `json:"updated_at"`
}

type ManualBookRevisionResponse struct {
    RevisionID   int64  `json:"revision_id"`
    RevisionNo   int    `json:"revision_no"`
    RevisionNote string `json:"revision_note"`
    SavedBy      int64  `json:"saved_by"`
    SavedName    string `json:"saved_name"`
    CreatedAt    string `json:"created_at"`
}