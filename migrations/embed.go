// Package migrations embeds SQL migrations for each supported database.
package migrations

import "embed"

// Files contains versioned upgrade and rollback scripts.
//
//go:embed */*.sql
var Files embed.FS
