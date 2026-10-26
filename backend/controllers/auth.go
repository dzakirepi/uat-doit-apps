package controllers

import (
	"errors"
	"os"
	"strings"
	"time"

	"uat-doit-apps/utils"

	"github.com/gofiber/fiber/v2"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"golang.org/x/crypto/bcrypt"
)

type AuthController struct {
	DB *pgxpool.Pool
}

// =====================================
// LOGIN
// =====================================

func (a *AuthController) Login(c *fiber.Ctx) error {
	var req struct {
		Username string `json:"username"`
		Password string `json:"password"`
	}

	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"message": "Format request tidak valid",
		})
	}

	req.Username = strings.TrimSpace(req.Username)

	if req.Username == "" || req.Password == "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"message": "Username dan password wajib diisi",
		})
	}

	ctx := c.UserContext()

	var (
		userID       int64
		employeeID   int64
		username     string
		employeeName string
		passwordHash string
		roleID       int64
		roleCode     string
		roleName     string
	)

	query := `
		SELECT
			u.user_id,
			u.employee_id,
			u.username,
			e.employee_name,
			u.password_hash,
			r.role_id,
			r.role_code,
			r.role_name
		FROM mst_user u
		INNER JOIN mst_employee e
			ON e.employee_id = u.employee_id
		INNER JOIN mst_role r
			ON r.role_id = u.role_id
		WHERE LOWER(u.username) = LOWER($1)
		  AND u.is_active = TRUE
		  AND e.is_active = TRUE
		  AND r.is_active = TRUE
		LIMIT 1
	`

	err := a.DB.QueryRow(ctx, query, req.Username).Scan(
		&userID,
		&employeeID,
		&username,
		&employeeName,
		&passwordHash,
		&roleID,
		&roleCode,
		&roleName,
	)

	if err != nil {
		if !errors.Is(err, pgx.ErrNoRows) {
			return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
				"message": "Terjadi kesalahan saat login",
			})
		}

		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{
			"message": "Username atau password salah",
		})
	}

	// Validasi password bcrypt
	if err := bcrypt.CompareHashAndPassword(
		[]byte(passwordHash),
		[]byte(req.Password),
	); err != nil {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{
			"message": "Username atau password salah",
		})
	}

	// Generate JWT
	token, err := utils.MakeToken(userID)

	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"message": "Gagal membuat token login",
		})
	}

	isProduction := os.Getenv("APP_ENV") == "production"

	// Simpan JWT di cookie
	c.Cookie(&fiber.Cookie{
		Name:     "uat_token",
		Value:    token,
		HTTPOnly: true,
		Secure:   isProduction,
		SameSite: "Lax",
		Path:     "/",
		Expires:  time.Now().Add(8 * time.Hour),
	})

	// Update waktu login terakhir
	_, _ = a.DB.Exec(
		ctx,
		`UPDATE mst_user
		 SET last_login_at = NOW()
		 WHERE user_id = $1`,
		userID,
	)

	return c.JSON(fiber.Map{
		"message": "Login berhasil",
		"user": fiber.Map{
			"user_id":       userID,
			"employee_id":   employeeID,
			"username":      username,
			"employee_name": employeeName,
			"role_id":       roleID,
			"role_code":     roleCode,
			"role_name":     roleName,
		},
	})
}

// =====================================
// LOGOUT
// =====================================

func (a *AuthController) Logout(c *fiber.Ctx) error {
	isProduction := os.Getenv("APP_ENV") == "production"

	c.Cookie(&fiber.Cookie{
		Name:     "uat_token",
		Value:    "",
		HTTPOnly: true,
		Secure:   isProduction,
		SameSite: "Lax",
		Path:     "/",
		Expires:  time.Unix(0, 0),
		MaxAge:   -1,
	})

	return c.JSON(fiber.Map{
		"message": "Logout berhasil",
	})
}

// =====================================
// GET USER PROFILE
// =====================================

func (a *AuthController) Me(c *fiber.Ctx) error {
	userID := c.Locals("user_id")

	if userID == nil {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{
			"message": "Unauthorized",
		})
	}

	var (
		id           int64
		employeeID   int64
		username     string
		employeeName string
		roleID       int64
		roleCode     string
		roleName     string
	)

	query := `
		SELECT
			u.user_id,
			u.employee_id,
			u.username,
			e.employee_name,
			r.role_id,
			r.role_code,
			r.role_name
		FROM mst_user u
		INNER JOIN mst_employee e
			ON e.employee_id = u.employee_id
		INNER JOIN mst_role r
			ON r.role_id = u.role_id
		WHERE u.user_id = $1
		  AND u.is_active = TRUE
		  AND e.is_active = TRUE
		  AND r.is_active = TRUE
		LIMIT 1
	`

	err := a.DB.QueryRow(
		c.UserContext(),
		query,
		userID,
	).Scan(
		&id,
		&employeeID,
		&username,
		&employeeName,
		&roleID,
		&roleCode,
		&roleName,
	)

	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{
				"message": "User tidak ditemukan atau tidak aktif",
			})
		}

		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"message": "Gagal mengambil profil user",
		})
	}

	return c.JSON(fiber.Map{
		"user_id":       id,
		"employee_id":   employeeID,
		"username":      username,
		"employee_name": employeeName,
		"role_id":       roleID,
		"role_code":     roleCode,
		"role_name":     roleName,
	})
}
