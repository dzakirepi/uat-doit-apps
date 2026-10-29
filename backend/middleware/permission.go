package middleware

import (
	"log"
	"strconv"

	"github.com/gofiber/fiber/v2"

	"uat-doit-apps/repositories"
)

func LocalsInt64(c *fiber.Ctx, key string) int64 {
	switch v := c.Locals(key).(type) {
	case int64:
		return v
	case int:
		return int64(v)
	case int32:
		return int64(v)
	case uint:
		return int64(v)
	case uint64:
		return int64(v)
	case float64:
		return int64(v)
	case string:
		n, _ := strconv.ParseInt(v, 10, 64)
		return n
	}
	return 0
}

func RequirePermission(repo *repositories.PrivilegeRepository, menuCode, action string) fiber.Handler {
	return func(c *fiber.Ctx) error {
		userID := LocalsInt64(c, "user_id")
		if userID == 0 {
			return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"message": "Unauthorized"})
		}

		allowed, err := repo.HasPermission(c.UserContext(), userID, menuCode, action)
		if err != nil {
			log.Printf("RequirePermission %s/%s: %v", menuCode, action, err)
			return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"message": "Gagal memeriksa hak akses"})
		}
		if !allowed {
			return c.Status(fiber.StatusForbidden).JSON(fiber.Map{"message": "Anda tidak memiliki akses untuk aksi ini"})
		}
		return c.Next()
	}
}
