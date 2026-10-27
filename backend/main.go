package main

import (
	"log"
	"os"
	"strings"

	"uat-doit-apps/config"
	"uat-doit-apps/controllers"
	"uat-doit-apps/middleware"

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

	log.Println("PostgreSQL connected successfully")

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

	// ========================================
	// INITIALIZE MIDDLEWARE
	// ========================================

	authMiddleware := middleware.Auth(config.DB)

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

	// ========================================
	// MASTER DATA (NANTI)
	// ========================================

	// Master Customer
	// Master Project
	// Master Module
	// Master Employee
	// Master User
	// Master Role
	// Master Menu

	// ========================================
	// UAT MANAGEMENT (NANTI)
	// ========================================

	// Internal UAT
	// External UAT
	// Test Scenario
	// Test Steps
	// Test Result
	// UAT Approval
	// UAT Report

	// ========================================
	// START SERVER
	// ========================================

	port := strings.TrimSpace(os.Getenv("APP_PORT"))

	if port == "" {
		port = "2766"
	}

	log.Println("==========================================")
	log.Println("         UAT MANAGEMENT SYSTEM")
	log.Println("==========================================")
	log.Println("Database : PostgreSQL")
	log.Println("Status   : Connected")
	log.Println("Port     : " + port)
	log.Println("Frontend : " + frontendOrigin)
	log.Println("==========================================")

	if err := app.Listen(":" + port); err != nil {
		log.Fatal("Server error: ", err)
	}
}
