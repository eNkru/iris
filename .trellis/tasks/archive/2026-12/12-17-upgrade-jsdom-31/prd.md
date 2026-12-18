# Upgrade jsdom to 31

## Goal

Upgrade the component-test DOM environment from jsdom 30.0.1 to 31.3.0 while keeping browser-like test behavior stable.

## Background

jsdom is a root development dependency used by the Vitest component project. The repository has separate unit/component and acceptance Vitest projects; this bump should affect only the test DOM environment.

## Background

The repository uses Node >=22.22.0. The selected `jsdom@31.3.0` declares a compatible Node engine floor; Vitest remains at 5.1.2 and jsdom is the configured unit/component DOM environment.

## Requirements

- Upgrade only jsdom to 31.x and refresh the lockfile.
- Preserve the Vitest project configuration and test setup unless a verified jsdom compatibility issue requires a focused change.
- Keep the change test-tooling-only; no runtime dependency or application behavior changes.

## Acceptance Criteria

1. The root manifest and lockfile resolve jsdom to 31.x.
2. Unit/component tests and the full workspace typecheck, lint and build pass.
3. Any changed test behavior is covered with focused assertions and explained in the task notes.
4. No production dependency graph changes are introduced.

## Out of Scope

- Other major dependency upgrades or Vitest version changes.
- Rewriting tests without a concrete compatibility need.

## Decisions

- Keep jsdom isolated as a test-environment upgrade so failures are attributable and rollback remains simple.
