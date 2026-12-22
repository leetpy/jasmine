# Repository Guidelines

Jasmine is a Go framework for document understanding, semantic retrieval, and reasoning with large language models. The module path is `github.com/leetpy/jasmine`.

## Project Structure

- `internal/errors/errors.go` defines the shared `ErrorCode` type. Keep implementation packages under `internal/`.
- Use `internal/handler/` for request handlers and `internal/database/` for database access. Both directories are currently empty.
- Reserve `cmd/` for executable entry points, `config/` for configuration, and `migrations/` for database schema changes. No executable is available to run locally yet.

## Build and Development

Use Go 1.27.3 as specified in `go.mod`. Run these commands from the repository root.

- `go build ./...` compiles all packages.
- `go test ./...` runs all package tests.
- `go vet ./...` checks for likely programming mistakes.
- `gofmt -w internal/errors/errors.go` formats the example file in place. Substitute the paths of files you changed.

## Coding Style

Use standard Go formatting with tabs for indentation. Choose short, lowercase package names. Use MixedCaps for identifiers, with an uppercase initial for exported names such as `ErrorCode`. Start documentation comments for exported declarations with the declared name.

## Testing

Place tests beside the code they exercise in files ending in `_test.go`, such as `internal/errors/errors_test.go`. Use Go’s `testing` package and name test functions `TestXxx`. Run `go test ./internal/errors` for a focused check. The repository currently has no tests or coverage threshold.

## Commits and Pull Requests

There is no commit history yet. Use concise, imperative subjects such as `Define error codes for document parsing`. Keep each commit focused on one change.

In pull requests, describe the behavior change, link any related issue, and report the checks you ran. For configuration or schema changes, include any setup or migration steps reviewers need.
