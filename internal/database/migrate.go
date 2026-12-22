package database

import (
	"errors"
	"strings"

	"github.com/golang-migrate/migrate/v4"
	_ "github.com/golang-migrate/migrate/v4/database/mysql"
	_ "github.com/golang-migrate/migrate/v4/database/postgres"
	_ "github.com/golang-migrate/migrate/v4/database/sqlite"
	"github.com/golang-migrate/migrate/v4/source/iofs"
	"github.com/leetpy/jasmine/migrations"
)

// NewMigrator opens the embedded migrations matching the database URL.
func NewMigrator(url string) (*migrate.Migrate, error) {
	driver, dsn, _ := strings.Cut(url, "://")
	if dsn == "" {
		return nil, errors.New("DATABASE_URL must include a driver and database")
	}
	switch driver {
	case "pg", "postgresql":
		driver = "postgres"
		url = "postgres://" + dsn
	case "mysql", "postgres", "sqlite":
	default:
		return nil, errors.New("unsupported database driver")
	}
	source, err := iofs.New(migrations.Files, driver)
	if err != nil {
		return nil, err
	}
	return migrate.NewWithSourceInstance("iofs", source, url)
}
