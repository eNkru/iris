# Upgrade TypeScript to 7

## Goal

Determine and, if officially supported by the lint/tooling ecosystem, upgrade the workspace TypeScript compiler from 5.9.3 to 7.x with the same type-safety gates.

## Background

All workspace packages declare `typescript: ^5.6.0`, and the lockfile currently resolves 5.9.3. The current `typescript-eslint` version is 8.76.0 and declares peer support `typescript >=4.8.4 <6.1.0`; it does not support TypeScript 7. A compiler-only bump is therefore blocked until a compatible typescript-eslint release/alternative is verified.

## Requirements

- Research TypeScript 7 availability/stability and compatible ESLint/typescript-eslint support before changing manifests.
- Keep the project's strict TypeScript checks and lint rules intact.
- Treat compiler and TypeScript-aware lint tooling as one compatibility boundary; do not land TypeScript 7 while the installed linter peer range excludes it.
- If ecosystem support is not available, record the blocker and leave this task unimplemented rather than suppressing peer checks or weakening type safety.

## Acceptance Criteria

1. A TypeScript 7 implementation may proceed only after the chosen lint/tooling versions declare compatible peer support.
2. If proceeded, all workspace compiler ranges and the lockfile resolve consistently to the chosen 7.x release.
3. `pnpm install --frozen-lockfile`, all workspace typecheck/lint/tests/build pass without disabling strict checks or ignoring peer warnings.
4. If blocked, document the exact peer constraint and the safe revisit trigger; do not modify package versions.

## Out of Scope

- Upgrading other major dependencies in this task.
- Weakening lint rules, `skipLibCheck`, or compiler strictness to mask incompatibilities.

## Decisions

- Blocked pending TypeScript-aware ESLint tooling support: typescript-eslint 8.76.0 peer range is `<6.1.0`.
