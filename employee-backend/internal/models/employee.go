package models

import "time"

// Employee represents an employee in the system
// @Description Employee information
type Employee struct {
	ID         uint      `gorm:"primaryKey;autoIncrement" json:"id"`
	FirstName  string    `gorm:"column:first_name;not null" json:"firstName"`
	LastName   string    `gorm:"column:last_name;not null" json:"lastName"`
	Email      string    `gorm:"unique;not null" json:"email"`
	Phone      string    `gorm:"column:phone" json:"phone"`
	Department string    `gorm:"column:department" json:"department"`
	Position   string    `gorm:"column:position" json:"position"`
	Status     string    `gorm:"column:status;default:'active'" json:"status"`
	JoinDate   string    `gorm:"column:join_date" json:"joinDate"`
	Avatar     string    `gorm:"column:avatar" json:"avatar"`
	Bio        string    `gorm:"column:bio" json:"bio"`
	CreatedAt  time.Time `json:"createdAt"`
	UpdatedAt  time.Time `json:"updatedAt"`
}
