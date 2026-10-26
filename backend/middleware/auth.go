package middleware

import (
	"errors"
	"strings"

	"uat-doit-apps/utils"

	"github.com/gofiber/fiber/v2"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

// Auth adalah middleware untuk memvalidasi token JWT dan memeriksa status keaktifan user.
func Auth(db *pgxpool.Pool) fiber.Handler {
	return func(c *fiber.Ctx) error {
		// 1. Ambil token dari cookie, jika kosong cari di header Authorization
		raw := c.Cookies("uat_token")
		if raw == "" {
			authHeader := c.Get(fiber.HeaderAuthorization)
			raw = strings.TrimPrefix(authHeader, "Bearer ")
		}

		if raw == "" {
			return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{
				"error": "Token tidak ditemukan",
			})
		}

		// 2. Validasi dan parsing token JWT
		id, err := utils.ParseToken(raw)
		if err != nil {
			return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{
				"error": "Token tidak valid atau kedaluwarsa",
			})
		}

		// 3. Periksa status keaktifan user di database
		ctx := c.UserContext()
		var role string

		queryStr := `
			SELECT r.role_code 
			FROM mst_user u 
			JOIN mst_role r ON r.role_id = u.role_id 
			JOIN mst_employee e ON e.employee_id = u.employee_id 
			WHERE u.user_id = $1 AND u.is_active AND r.is_active AND e.is_active
		`
		err = db.QueryRow(ctx, queryStr, id).Scan(&role)
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{
					"error": "User tidak aktif atau tidak ditemukan",
				})
			}
			return c.SendStatus(fiber.StatusInternalServerError)
		}

		// 4. Simpan data user ke Locals untuk digunakan di controller berikutnya
		c.Locals("user_id", id)
		c.Locals("role", role)

		return c.Next()
	}
}
