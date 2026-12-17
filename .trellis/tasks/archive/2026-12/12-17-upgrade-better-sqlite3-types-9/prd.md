# Upgrade better-sqlite3 Type Definitions to 9

## Goal

Upgrade the database workspace's `@types/better-sqlite3` from 7.6.13 to 9.6.0 without changing the runtime `better-sqlite3` 13 package or SQLite behavior.

## Background

`@types/better-sqlite3` is a development-only type package in `packages/database`; the runtime library is already `better-sqlite3` 13.2.x. This is an isolated type-major bump.

## Requirements

- Upgrade only `@types/better-sqlite3` to 9.x and refresh the lockfile.
- Do not alter runtime package versions, database schema, queries or generated migrations.
- Resolve any type incompatibility only at affected usages, preserving runtime behavior.

## Acceptance Criteria

1. The database package manifest and lockfile resolve `@types/better-sqlite3` to 9.x.
2. Database and workspace typecheck, lint, tests and builds pass.
3. Runtime dependency remains `better-sqlite3` 13.x and no migration/data changes are introduced.
4. Production dependency audit remains clean or any existing finding is documented.

## Out of Scope

- Upgrading the runtime SQLite library or other major dependencies.
- Schema, migration or database-query behavior changes.

## Decisions

- Treat this as a type-only major upgrade because runtime SQLite is already on v13.
