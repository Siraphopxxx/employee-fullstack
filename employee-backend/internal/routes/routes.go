package routes

import (
	"employee-backend/internal/handlers"
	"employee-backend/internal/middleware"

	"github.com/gofiber/fiber/v2"
	"gorm.io/gorm"
)

func SetupRoutes(app *fiber.App, db *gorm.DB) {
	api := app.Group("/api")

	// Auth routes (Public)
	auth := api.Group("/auth")
	auth.Post("/register", handlers.Register(db))
	auth.Post("/login", handlers.Login(db))

	// Upload route (Protected)
	api.Post("/upload", middleware.Protected(), handlers.UploadImage)

	// Employee routes (Protected)
	employees := api.Group("/employees", middleware.Protected())
	employees.Get("/", handlers.GetEmployees(db))
	employees.Get("/:id", handlers.GetEmployee(db))
	employees.Post("/", handlers.CreateEmployee(db))
	employees.Put("/:id", handlers.UpdateEmployee(db))
	employees.Delete("/:id", handlers.DeleteEmployee(db))
}
