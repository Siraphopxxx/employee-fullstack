package handlers

import (
	"fmt"
	"os"
	"path/filepath"
	"strings"

	"employee-backend/internal/models"

	"github.com/gofiber/fiber/v2"
	"gorm.io/gorm"
)

// GetEmployees godoc
// @Summary      Get all employees
// @Description  Get a list of all employees with optional search and filters
// @Tags         employees
// @Accept       json
// @Produce      json
// @Param        search      query     string  false  "Search by name, email, department, or position"
// @Param        department  query     string  false  "Filter by department"
// @Param        status      query     string  false  "Filter by status (active/inactive)"
// @Param        page        query     int     false  "Page number"
// @Param        limit       query     int     false  "Number of items per page"
// @Success      200  {object}  map[string]interface{}
// @Failure      500  {object}  map[string]string
// @Security     BearerAuth
// @Router       /api/employees [get]
func GetEmployees(db *gorm.DB) fiber.Handler {
	return func(c *fiber.Ctx) error {
		var employees []models.Employee

		query := db.Model(&models.Employee{})

		// Search filter
		if search := c.Query("search"); search != "" {
			like := "%" + search + "%"
			query = query.Where(
				"first_name ILIKE ? OR last_name ILIKE ? OR email ILIKE ? OR department ILIKE ? OR position ILIKE ?",
				like, like, like, like, like,
			)
		}

		// Department filter
		if dept := c.Query("department"); dept != "" {
			query = query.Where("department = ?", dept)
		}

		// Status filter
		if status := c.Query("status"); status != "" {
			query = query.Where("status = ?", status)
		}

		// Count total before pagination
		var total int64
		query.Count(&total)

		// Pagination logic
		page := c.QueryInt("page", 1)
		limit := c.QueryInt("limit", 10)
		offset := (page - 1) * limit

		if err := query.Limit(limit).Offset(offset).Find(&employees).Error; err != nil {
			return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
				"error": "Failed to fetch employees",
			})
		}

		// Calculate total pages
		totalPages := int((total + int64(limit) - 1) / int64(limit))

		return c.JSON(fiber.Map{
			"data":       employees,
			"total":      total,
			"page":       page,
			"limit":      limit,
			"totalPages": totalPages,
		})
	}
}

// GetEmployee godoc
// @Summary      Get employee by ID
// @Description  Get a single employee by their ID
// @Tags         employees
// @Accept       json
// @Produce      json
// @Param        id   path      int  true  "Employee ID"
// @Success      200  {object}  models.Employee
// @Failure      404  {object}  map[string]string
// @Security     BearerAuth
// @Router       /api/employees/{id} [get]
func GetEmployee(db *gorm.DB) fiber.Handler {
	return func(c *fiber.Ctx) error {
		id := c.Params("id")
		var employee models.Employee

		if err := db.First(&employee, id).Error; err != nil {
			return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
				"error": "Employee not found",
			})
		}

		return c.JSON(employee)
	}
}

// CreateEmployee godoc
// @Summary      Create a new employee
// @Description  Add a new employee to the system
// @Tags         employees
// @Accept       json
// @Produce      json
// @Param        employee  body      models.Employee  true  "Employee data"
// @Success      201  {object}  models.Employee
// @Failure      400  {object}  map[string]string
// @Failure      500  {object}  map[string]string
// @Security     BearerAuth
// @Router       /api/employees [post]
func CreateEmployee(db *gorm.DB) fiber.Handler {
	return func(c *fiber.Ctx) error {
		var employee models.Employee

		if err := c.BodyParser(&employee); err != nil {
			return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
				"error": "Invalid request body",
			})
		}

		// Reset ID to let DB auto-increment
		employee.ID = 0

		if err := db.Create(&employee).Error; err != nil {
			return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
				"error": "Failed to create employee",
			})
		}

		return c.Status(fiber.StatusCreated).JSON(employee)
	}
}

// UpdateEmployee godoc
// @Summary      Update an employee
// @Description  Update an existing employee's information
// @Tags         employees
// @Accept       json
// @Produce      json
// @Param        id        path      int              true  "Employee ID"
// @Param        employee  body      models.Employee  true  "Updated employee data"
// @Success      200  {object}  models.Employee
// @Failure      400  {object}  map[string]string
// @Failure      404  {object}  map[string]string
// @Failure      500  {object}  map[string]string
// @Security     BearerAuth
// @Router       /api/employees/{id} [put]
func UpdateEmployee(db *gorm.DB) fiber.Handler {
	return func(c *fiber.Ctx) error {
		id := c.Params("id")
		var employee models.Employee

		if err := db.First(&employee, id).Error; err != nil {
			return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
				"error": "Employee not found",
			})
		}

		var updateData models.Employee
		if err := c.BodyParser(&updateData); err != nil {
			return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
				"error": "Invalid request body",
			})
		}

		// Preserve the original ID
		updateData.ID = employee.ID

		// Check if avatar has changed
		if employee.Avatar != "" && employee.Avatar != updateData.Avatar {
			// Extract filename from URL (e.g. http://.../uploads/filename.jpg)
			parts := strings.Split(employee.Avatar, "/")
			if len(parts) > 0 {
				filename := parts[len(parts)-1]
				oldPath := filepath.Join(".", "uploads", filename)
				if err := os.Remove(oldPath); err != nil {
					fmt.Printf("- Failed to delete old avatar: %s (%v)\n", oldPath, err)
				} else {
					fmt.Printf("- Successfully deleted old avatar: %s\n", oldPath)
				}
			}
		}

		if err := db.Save(&updateData).Error; err != nil {
			return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
				"error": "Failed to update employee",
			})
		}

		return c.JSON(updateData)
	}
}

// DeleteEmployee godoc
// @Summary      Delete an employee
// @Description  Remove an employee from the system
// @Tags         employees
// @Accept       json
// @Produce      json
// @Param        id   path      int  true  "Employee ID"
// @Success      200  {object}  map[string]string
// @Failure      404  {object}  map[string]string
// @Failure      500  {object}  map[string]string
// @Security     BearerAuth
// @Router       /api/employees/{id} [delete]
func DeleteEmployee(db *gorm.DB) fiber.Handler {
	return func(c *fiber.Ctx) error {
		id := c.Params("id")
		var employee models.Employee

		if err := db.First(&employee, id).Error; err != nil {
			return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
				"error": "Employee not found",
			})
		}

		if employee.Avatar != "" {
			parts := strings.Split(employee.Avatar, "/")
			if len(parts) > 0 {
				filename := parts[len(parts)-1]
				oldPath := filepath.Join(".", "uploads", filename)
				if err := os.Remove(oldPath); err != nil {
					fmt.Printf("- Failed to delete avatar on employee delete: %s (%v)\n", oldPath, err)
				} else {
					fmt.Printf("- Successfully deleted avatar: %s\n", oldPath)
				}
			}
		}

		if err := db.Delete(&employee).Error; err != nil {
			return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
				"error": "Failed to delete employee",
			})
		}

		return c.JSON(fiber.Map{
			"message": "Employee deleted successfully",
		})
	}
}
