package main

import (
	"log"
	"os"
	"strings"

	"uat-doit-apps/config"
	"uat-doit-apps/controllers"
	"uat-doit-apps/middleware"
	"uat-doit-apps/repositories"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
	"github.com/joho/godotenv"
)

func main() {

	// ========================================
	// LOAD ENVIRONMENT
	// ========================================

	if err := godotenv.Load(); err != nil {
		log.Println("Warning: file .env tidak ditemukan")
	}

	// ========================================
	// VALIDASI JWT SECRET
	// ========================================

	if len(os.Getenv("JWT_SECRET")) < 32 {
		log.Fatal("JWT_SECRET harus minimal 32 karakter")
	}

	// ========================================
	// DATABASE CONNECTION
	// ========================================

	if err := config.ConnectDB(); err != nil {
		log.Fatal("Database connection failed: ", err)
	}

	defer config.DB.Close()

	// ========================================
	// FIBER CONFIGURATION
	// ========================================

	app := fiber.New(fiber.Config{
		AppName:        "UAT Management System",
		BodyLimit:      4 * 1024 * 1024,
		ReadBufferSize: 16384,
	})

	// ========================================
	// CORS CONFIGURATION
	// ========================================

	frontendOrigin := strings.TrimSpace(
		os.Getenv("FRONTEND_ORIGIN"),
	)

	if frontendOrigin == "" {
		frontendOrigin = "http://localhost:2190"
	}

	app.Use(cors.New(cors.Config{
		AllowOrigins:     frontendOrigin,
		AllowMethods:     "GET,POST,PUT,PATCH,DELETE,OPTIONS",
		AllowHeaders:     "Origin,Content-Type,Accept",
		AllowCredentials: true,
	}))

	// ========================================
	// INITIALIZE CONTROLLERS
	// ========================================

	authController := &controllers.AuthController{
		DB: config.DB,
	}

	menuController := &controllers.MenuController{
		DB: config.DB,
	}

	dashboardController := &controllers.DashboardController{
		DB: config.DB,
	}

	userManagementController := controllers.NewUserManagementController(config.DB)
	privilegeController := controllers.NewPrivilegeController(config.DB)
	masterDataController := controllers.NewMasterDataController(config.DB)
	employeeController := controllers.NewEmployeeController(config.DB)
	uatMasterController := controllers.NewUATMasterController(config.DB)
	uatController := controllers.NewUATController(config.DB)
	uatTestingController := controllers.NewUATTestingController(config.DB)
	uatApprovalController := controllers.NewUATApprovalController(config.DB)
	// ========================================
	// INITIALIZE MIDDLEWARE
	// ========================================

	authMiddleware := middleware.Auth(config.DB)

	permissionRepo := repositories.NewPrivilegeRepository(config.DB)

	// can("MENU_CODE", "aksi") -> cek hak akses dari mst_role_menu
	// aksi: view | create | update | delete | approve | reject | request_revision
	can := func(menuCode, action string) fiber.Handler {
		return middleware.RequirePermission(permissionRepo, menuCode, action)
	}

	// ========================================
	// ROOT API
	// ========================================

	app.Get("/", func(c *fiber.Ctx) error {
		return c.Status(fiber.StatusOK).JSON(fiber.Map{
			"status":  "success",
			"message": "UAT Management System API Running",
		})
	})

	// ========================================
	// API GROUP
	// ========================================

	api := app.Group("/api")

	// ========================================
	// AUTHENTICATION
	// ========================================

	auth := api.Group("/auth")

	// Login
	auth.Post("/login", authController.Login)

	// Logout
	auth.Post("/logout", authController.Logout)

	// Get User Profile
	auth.Get("/me", authMiddleware, authController.Me)

	// ========================================
	// DYNAMIC MENU
	// ========================================

	api.Get("/menus", authMiddleware, menuController.List)

	// =====================================================
	// DASHBOARD SUMMARY
	// =====================================================

	api.Get(
		"/dashboard/summary",
		authMiddleware,
		dashboardController.Summary,
	)

	// =====================================================
	// UAT LIST
	// =====================================================

	api.Get(
		"/uat",
		authMiddleware,
		dashboardController.ListUAT,
	)

	// =====================================================
	// USER MANAGEMENT - MASTER USER (TAB USER)
	// =====================================================

	api.Get("/users", authMiddleware, can("MASTER_USER", "view"), userManagementController.ListUsers)
	api.Get("/users/available-employees", authMiddleware, can("MASTER_USER", "create"), userManagementController.ListAvailableEmployees)
	api.Get("/users/:id", authMiddleware, can("MASTER_USER", "view"), userManagementController.GetUser)
	api.Post("/users", authMiddleware, can("MASTER_USER", "create"), userManagementController.CreateUser)
	api.Put("/users/:id", authMiddleware, can("MASTER_USER", "update"), userManagementController.UpdateUser)
	api.Patch("/users/:id/status", authMiddleware, can("MASTER_USER", "update"), userManagementController.UpdateUserStatus)
	api.Post("/users/:id/reset-password", authMiddleware, can("MASTER_USER", "update"), userManagementController.ResetPassword)

	// =====================================================
	// USER MANAGEMENT - MASTER USER (TAB ROLE)
	// =====================================================

	api.Get("/roles", authMiddleware, userManagementController.ListRoles)
	api.Post("/roles", authMiddleware, can("MASTER_USER", "create"), userManagementController.CreateRole)
	api.Put("/roles/:id", authMiddleware, can("MASTER_USER", "update"), userManagementController.UpdateRole)
	api.Delete("/roles/:id", authMiddleware, can("MASTER_USER", "delete"), userManagementController.DeleteRole)

	// =====================================================
	// USER MANAGEMENT - USER PRIVILEGE
	// =====================================================

	api.Get("/roles/:id/permissions", authMiddleware, can("USER_PRIVILEGE", "view"), privilegeController.GetPermissions)
	api.Put("/roles/:id/permissions", authMiddleware, can("USER_PRIVILEGE", "update"), privilegeController.SavePermissions)

	// =====================================================
	// MASTER DATA - CUSTOMER
	// =====================================================

	// dropdown (cukup login) -> HARUS di atas "/customers/:id"
	api.Get("/customers/options", authMiddleware, masterDataController.CustomerOptions)

	api.Get("/customers", authMiddleware, can("CUSTOMER", "view"), masterDataController.ListCustomers)
	api.Get("/customers/:id", authMiddleware, can("CUSTOMER", "view"), masterDataController.GetCustomer)
	api.Post("/customers", authMiddleware, can("CUSTOMER", "create"), masterDataController.CreateCustomer)
	api.Put("/customers/:id", authMiddleware, can("CUSTOMER", "update"), masterDataController.UpdateCustomer)
	api.Patch("/customers/:id/status", authMiddleware, can("CUSTOMER", "update"), masterDataController.UpdateCustomerStatus)
	api.Delete("/customers/:id", authMiddleware, can("CUSTOMER", "delete"), masterDataController.DeleteCustomer)

	// =====================================================
	// MASTER DATA - PROJECT
	// =====================================================

	api.Get("/projects/options", authMiddleware, masterDataController.ProjectOptions)

	api.Get("/projects", authMiddleware, can("PROJECT", "view"), masterDataController.ListProjects)
	api.Get("/projects/:id", authMiddleware, can("PROJECT", "view"), masterDataController.GetProject)
	api.Post("/projects", authMiddleware, can("PROJECT", "create"), masterDataController.CreateProject)
	api.Put("/projects/:id", authMiddleware, can("PROJECT", "update"), masterDataController.UpdateProject)
	api.Patch("/projects/:id/status", authMiddleware, can("PROJECT", "update"), masterDataController.UpdateProjectStatus)
	api.Delete("/projects/:id", authMiddleware, can("PROJECT", "delete"), masterDataController.DeleteProject)

	// =====================================================
	// MASTER DATA - MODULE
	// =====================================================

	api.Get("/modules", authMiddleware, can("MODULE", "view"), masterDataController.ListModules)
	api.Get("/modules/:id", authMiddleware, can("MODULE", "view"), masterDataController.GetModule)
	api.Post("/modules", authMiddleware, can("MODULE", "create"), masterDataController.CreateModule)
	api.Put("/modules/:id", authMiddleware, can("MODULE", "update"), masterDataController.UpdateModule)
	api.Patch("/modules/:id/status", authMiddleware, can("MODULE", "update"), masterDataController.UpdateModuleStatus)
	api.Delete("/modules/:id", authMiddleware, can("MODULE", "delete"), masterDataController.DeleteModule)

	// =====================================================
	// MASTER DATA - EMPLOYEE
	// =====================================================

	api.Get("/employees", authMiddleware, can("EMPLOYEE", "view"), employeeController.List)
	api.Get("/employees/:id", authMiddleware, can("EMPLOYEE", "view"), employeeController.Get)
	api.Post("/employees", authMiddleware, can("EMPLOYEE", "create"), employeeController.Create)
	api.Put("/employees/:id", authMiddleware, can("EMPLOYEE", "update"), employeeController.Update)
	api.Patch("/employees/:id/status", authMiddleware, can("EMPLOYEE", "update"), employeeController.UpdateStatus)
	api.Delete("/employees/:id", authMiddleware, can("EMPLOYEE", "delete"), employeeController.Delete)

	// =====================================================
	// UAT MASTER OPTIONS
	// =====================================================

	uatMasters := api.Group("/uat/masters", authMiddleware)

	uatMasters.Get("/customers", uatMasterController.Customers)
	uatMasters.Get("/projects", uatMasterController.Projects)
	uatMasters.Get("/modules", uatMasterController.Modules)
	uatMasters.Get("/features", uatMasterController.Features)
	uatMasters.Get("/scenarios", uatMasterController.Scenarios)
	uatMasters.Get("/steps", uatMasterController.Steps)
	uatMasters.Get("/employees", uatMasterController.Employees)

	// =====================================================
	// UAT CRUD
	// =====================================================

	// Semua endpoint memerlukan login.
	// Tambahkan can(...) untuk operasi mutasi setelah
	// menu_code UAT dan permission-nya diverifikasi.

	api.Get(
		"/uat/:id",
		authMiddleware,
		uatController.Get,
	)

	api.Post(
		"/uat",
		authMiddleware,
		uatController.Create,
	)

	api.Put(
		"/uat/:id",
		authMiddleware,
		uatController.Update,
	)

	api.Delete(
		"/uat/:id",
		authMiddleware,
		uatController.Delete,
	)

	api.Post(
		"/uat/test-cases/:detail_id/execute",
		authMiddleware,
		uatTestingController.Execute,
	)

	// =====================================================
	// UAT APPROVAL
	// =====================================================

	// Submit for Approval
	api.Post(
		"/uat/:id/submit-approval",
		authMiddleware,
		uatApprovalController.SubmitApproval,
	)

	// Approval History
	api.Get(
		"/uat/:id/approval-history",
		authMiddleware,
		uatApprovalController.History,
	)

	// Approve / Reject / Request Revision
	// WAJIB memakai permission approval sebelum route diaktifkan.
	api.Post(
		"/uat/:id/decision",
		authMiddleware,
		can("UAT_APPROVAL", "approve"),
		uatApprovalController.Decide,
	)
	port := strings.TrimSpace(os.Getenv("APP_PORT"))

	if port == "" {
		port = "2766"
	}

	if err := app.Listen(":" + port); err != nil {
		log.Fatal("Server error: ", err)
	}
}
