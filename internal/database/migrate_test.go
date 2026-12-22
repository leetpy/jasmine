package database

import (
	"database/sql"
	"errors"
	"path/filepath"
	"testing"

	"github.com/golang-migrate/migrate/v4"
	"github.com/google/uuid"
)

func TestUsersMigration(t *testing.T) {
	path := filepath.Join(t.TempDir(), "users.db")
	m, err := NewMigrator("sqlite://" + path)
	if err != nil {
		t.Fatal(err)
	}
	defer m.Close()
	if err = m.Up(); err != nil {
		t.Fatal(err)
	}
	if err = m.Up(); !errors.Is(err, migrate.ErrNoChange) {
		t.Fatalf("second upgrade: %v", err)
	}
	db, err := sql.Open("sqlite", path)
	if err != nil {
		t.Fatal(err)
	}
	defer db.Close()
	const insert = "INSERT INTO users(username,email,password_hash) VALUES (?,?,'hash')"
	if _, err = db.Exec(insert, "a", "b"); err != nil {
		t.Fatal(err)
	}
	var id string
	err = db.QueryRow(`SELECT id FROM users WHERE is_active AND NOT is_system_admin
 AND NOT can_access_all_tenants AND preferences='{}'
 AND avatar IS NULL AND tenant_id IS NULL AND deleted_at IS NULL
 AND created_at IS NOT NULL AND updated_at IS NOT NULL`).Scan(&id)
	if err != nil {
		t.Fatal(err)
	}
	if u, err := uuid.Parse(id); err != nil || u.Version() != 4 || u.Variant() != uuid.RFC4122 {
		t.Fatalf("invalid UUID %q", id)
	}
	if _, err = db.Exec(insert, "a", "other"); err == nil {
		t.Error("accepted duplicate username")
	}
	if _, err = db.Exec(insert, "other", "b"); err == nil {
		t.Error("accepted duplicate email")
	}
	if _, err = db.Exec("UPDATE users SET preferences='invalid'"); err == nil {
		t.Error("accepted invalid JSON")
	}
	if err = m.Steps(-1); err != nil {
		t.Fatal(err)
	}
	if _, _, err = m.Version(); !errors.Is(err, migrate.ErrNilVersion) {
		t.Fatalf("rollback: %v", err)
	}
	if err = m.Up(); err != nil {
		t.Fatal(err)
	}
}
