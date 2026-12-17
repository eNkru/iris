# Update Patch and Minor Dependencies

## Goal

Bring compatible patch and minor dependency updates into the repository with a refreshed lockfile and verified workspace, keeping risk low and changes reviewable.

## Background

A `pnpm outdated -r` survey reports these patch/minor updates: `@hono/node-server` 2.1.12→2.1.13; `@orpc/client`, `@orpc/server`, `@orpc/tanstack-query`, and `@orpc/zod` 1.17.3→1.17.4; `@types/react` 19.3.3→19.3.4; `hono` 5.0.2→5.0.3; `nodemailer` 10.6.6→10.6.7; Vite 8.4.2→8.4.4; and `typescript-eslint` 8.75.0→8.76.0.

## Requirements

- Update only compatible patch/minor versions in this task; do not include major-version upgrades.
- Refresh `pnpm-lock.yaml` consistently with manifests and workspace overrides.
- Keep changes dependency-focused; make source changes only when required by verified compatibility issues.
- Validate installation, typecheck, lint, tests, and builds.

## Acceptance Criteria

1. The selected patch/minor updates are reflected in manifests and resolved lockfile entries with no accidental major upgrades.
2. `pnpm install --frozen-lockfile` succeeds.
3. Workspace typecheck, lint, tests, and builds pass.
4. Any deferred dependency is listed with a reason in the task notes.

## Out of Scope

- TypeScript 7, jsdom 31, `@types/node` 26, `p-limit` 7, and `@types/better-sqlite3` 9; these are handled by a separate major-upgrade task.
- Unrelated code cleanup or feature work.

## Decisions

- Keep patch/minor changes separate from major upgrades so compatibility failures have a narrower rollback and review boundary.
