package middleware

import (
	"strings"

	"github.com/gofiber/fiber/v2"
)

// Role yang boleh memberi keputusan approval UAT.
// Samakan dengan `canApprove` di UATDetail.jsx (ADMIN / APPROVER).
var uatApproverRoles = map[string]bool{
	"ADMIN":    true,
	"APPROVER": true,
}

// RequireUATApprover membaca role dari middleware Auth.
// Sesuaikan key Locals ("role_name" / "role") dengan middleware Auth kamu.
func RequireUATApprover(c *fiber.Ctx) error {
	role := ""

	for _, key := range []string{"role_name", "role"} {
		if v, ok := c.Locals(key).(string); ok && strings.TrimSpace(v) != "" {
			role = v
			break
		}
	}

	if !uatApproverRoles[strings.ToUpper(strings.TrimSpace(role))] {
		return fiber.NewError(
			fiber.StatusForbidden,
			"Anda tidak memiliki akses approval UAT",
		)
	}

	return c.Next()
}