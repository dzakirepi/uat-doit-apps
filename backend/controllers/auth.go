package controllers

import (
	"errors"
	"os"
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

func (a *AuthController) Login(c *fiber.Ctx) error {
	var req struct {
		Username string `json:"username"`
		Password string `json:"password"`
	}

	if err := c.BodyParser(&req); err != nil || req.Username == "" || req.Password == "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error": "Username dan password wajib diisi",
		})
	}

	ctx := c.UserContext()

	var id int64
	var hash string

	queryStr := `
		SELECT u.user_id, u.password_hash 
		FROM mst_user u 
		JOIN mst_role r ON r.role_id = u.role_id 
		JOIN mst_employee e ON e.employee_id = u.employee_id 
		WHERE u.username = $1 AND u.is_active AND r.is_active AND e.is_active
	`
	err := a.DB.QueryRow(ctx, queryStr, req.Username).Scan(&id, &hash)
	if err != nil {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{
			"error": "Username atau password salah",
		})
	}

	if err := bcrypt.CompareHashAndPassword([]byte(hash), []byte(req.Password)); err != nil {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{
			"error": "Username atau password salah",
		})

	}

	token, err := utils.MakeToken(id)
	if err != nil {
		return c.SendStatus(fiber.StatusInternalServerError)
	}

	isProd := os.Getenv("APP_ENV") == "production"

	c.Cookie(&fiber.Cookie{
		Name:     "uat_token",
		Value:    token,
		HTTPOnly: true,
		Secure:   isProd,
		SameSite: "Lax",
		Path:     "/",
		Expires:  time.Now().Add(8 * time.Hour),
	})

	updateQuery := `UPDATE mst_user SET last_login_at = NOW() WHERE user_id = $1`
	_, _ = a.DB.Exec(ctx, updateQuery, id)

	return c.JSON(fiber.Map{
		"message": "Login berhasil",
	})
}

func (a *AuthController) Logout(c *fiber.Ctx) error {
	isProd := os.Getenv("APP_ENV") == "production"

	c.Cookie(&fiber.Cookie{
		Name:     "uat_token",
		Value:    "",
		HTTPOnly: true,
		Secure:   isProd,
		SameSite: "Lax",
		Path:     "/",
		Expires:  time.Unix(0, 0),
	})

	return c.JSON(fiber.Map{
		"message": "Logout berhasil",
	})
}

func (a *AuthController) Me(c *fiber.Ctx) error {
	userID := c.Locals("user_id")
	if userID == nil {
		return c.SendStatus(fiber.StatusUnauthorized)
	}

	var username, name, role string

	queryStr := `
		SELECT u.username, e.employee_name, r.role_name 
		FROM mst_user u 
		JOIN mst_employee e ON e.employee_id = u.employee_id 
		JOIN mst_role r ON r.role_id = u.role_id 
		WHERE u.user_id = $1
	`
	ctx := c.UserContext()
	err := a.DB.QueryRow(ctx, queryStr, userID).Scan(&username, &name, &role)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
				"error": "User tidak ditemukan",
			})
		}
		return c.SendStatus(fiber.StatusInternalServerError)
	}

	return c.JSON(fiber.Map{
		"username": username,
		"name":     name,
		"role":     role,
	})
}
