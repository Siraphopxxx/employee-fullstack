// @title           Employee Directory API
// @version         1.0
// @description     Backend REST API for Employee Directory System built with Go Fiber and PostgreSQL.
// @contact.name    API Support
// @host            localhost:3000
// @BasePath        /
// @securityDefinitions.apikey BearerAuth
// @in header
// @name Authorization

package main

import (
	"log"
	"os"

	"employee-backend/internal/config"
	"employee-backend/internal/routes"

	_ "employee-backend/docs" // Swagger generated docs

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
	"github.com/gofiber/fiber/v2/middleware/logger"
	fiberSwagger "github.com/arsmn/fiber-swagger/v2"
	"github.com/joho/godotenv"
)

func main() {
	// Load .env file
	if err := godotenv.Load(); err != nil {
		log.Fatal("❌ Error loading .env file")
	}

	// Connect to database
	db := config.ConnectDB()

	// Initialize Fiber app
	app := fiber.New(fiber.Config{
		AppName: "Employee Directory API v1.0",
	})

	// Middleware: Logger (แสดง log ทุก Request)
	app.Use(logger.New())

	// Middleware: CORS (อนุญาตให้ Angular เรียก API ได้)
	app.Use(cors.New(cors.Config{
		AllowOrigins: "http://localhost:4200",
		AllowHeaders: "Origin, Content-Type, Accept, Authorization",
		AllowMethods: "GET, POST, PUT, DELETE, OPTIONS",
	}))

	// Ensure uploads directory exists
	if err := os.MkdirAll("./uploads", 0755); err != nil {
		log.Printf("⚠️ Warning: Could not create uploads directory: %v", err)
	}

	// Serve static files for image uploads
	app.Static("/uploads", "./uploads")

	// Swagger UI route
	app.Get("/swagger/*", fiberSwagger.HandlerDefault)

	// API routes
	routes.SetupRoutes(app, db)

	// Health check
	app.Get("/health", func(c *fiber.Ctx) error {
		return c.JSON(fiber.Map{
			"status":  "ok",
			"message": "Employee Directory API is running 🚀",
		})
	})

	// Start server
	port := os.Getenv("APP_PORT")
	if port == "" {
		port = "3000"
	}

	log.Printf("🚀 Server started at http://localhost:%s", port)
	log.Printf("📖 Swagger UI at http://localhost:%s/swagger/index.html", port)

	if err := app.Listen(":" + port); err != nil {
		log.Fatal("❌ Server error:", err)
	}
}
