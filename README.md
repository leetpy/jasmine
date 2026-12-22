## Overview

Jasmine is an LLM-powered
knowledge framework for enterprise document understanding, semantic retrieval and reasoning.

## Database migrations

Set `DATABASE_URL` to one of the following formats. Create the target MySQL
or PostgreSQL database first. Use a separate database for tests.

| Database | Example |
| --- | --- |
| PostgreSQL 13+ | `postgres://user:password@localhost:5432/jasmine?sslmode=disable` (local only, also accepts `pg://` and `postgresql://`) |
| MySQL 8.0.13+ | `mysql://user:password@tcp(localhost:3306)/jasmine` |
| SQLite | `sqlite://./jasmine.db` or `sqlite:///absolute/path/jasmine.db` |

```sh
export DATABASE_URL='sqlite://./jasmine.db'
go run ./cmd/migrate up
go run ./cmd/migrate version
```

Run `go run ./cmd/migrate down` to roll back **one version**.
Rolling back version 1 drops the users table and all its data.
The command reports the version and dirty flag from `schema_migrations`.
If dirty, inspect and repair the failed migration before continuing.

Add matching numbered `.up.sql` and `.down.sql` files under each driver
in `migrations/`. Rebuild the command after changing embedded SQL.

PostgreSQL uses JSONB and TIMESTAMPTZ. MySQL uses JSON and TIMESTAMP.
SQLite uses validated JSON text and UTC timestamp text. SQLite does
not enforce VARCHAR lengths. Set updated_at explicitly on updates.

## License

Jasmine is licensed under the [MIT + NO CLAUDE License (MITNC-1.0)](LICENSE).
