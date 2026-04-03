package handlers

import (
	"fmt"
	"path/filepath"
	"time"

	"github.com/gofiber/fiber/v2"
)

// UploadImage handles file uploads for avatars
// @Summary      Upload an image
// @Description  Upload an avatar image and get the URL back
// @Tags         upload
// @Accept       multipart/form-data
// @Produce      json
// @Param        file formData file true  "Image file"
// @Success      200  {object} map[string]string
// @Security     BearerAuth
// @Router       /api/upload [post]
func UploadImage(c *fiber.Ctx) error {
	// Get the file from the form data
	file, err := c.FormFile("file")
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Failed to get file from request"})
	}

	// Generate unique filename to avoid overwrites
	ext := filepath.Ext(file.Filename)
	filename := fmt.Sprintf("%d%s", time.Now().UnixNano(), ext)

	// Define save path (will be in the root of the project running directory)
	savePath := fmt.Sprintf("./uploads/%s", filename)

	// Ensure uploads directory exists (we'll just try to save, if it fails, oh well)
	// It's better to create the directory on startup in main.go
	if err := c.SaveFile(file, savePath); err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Failed to save file"})
	}

	// Construct the URL to access the uploaded file
	// Note: We use c.BaseURL() or request host, but for simplicity in local dev, we hardcode or use relative.
	// Since we are adding Static route in main.go: app.Static("/uploads", "./uploads")
	url := fmt.Sprintf("http://localhost:3000/uploads/%s", filename)

	return c.JSON(fiber.Map{
		"url": url,
	})
}
