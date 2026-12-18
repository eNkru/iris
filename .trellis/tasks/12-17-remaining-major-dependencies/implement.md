# Parent Integration Plan

- [x] Create isolated child tasks for TypeScript 7, jsdom 31, Node types 26, p-limit 7, and @types/better-sqlite3 9.
- [x] Research TypeScript ESLint peer support; mark TypeScript 7 blocked until typescript-eslint supports TS7.
- [x] Research jsdom 31 engine floor; mark blocked because its Node >=22.22.2 floor exceeds the project's >=22.22.0 contract.
- [x] Implement p-limit 7 in PR #94; checks pass, awaiting merge.
- [x] Implement @types/node 26 in PR #95, preserving runtime engine floor; checks pass, awaiting merge.
- [x] Implement @types/better-sqlite3 9 in PR #96; checks pass, awaiting merge.
- [x] After PRs merge, sync main and run full validation; close out this parent task.

## Current PRs

- #94 p-limit 7 — **merged** 2026-12-18 as `00701d1`
- #95 @types/node 26 — **merged** 2026-12-18 as `e70b92f`
- #96 @types/better-sqlite3 9 — **merged** 2026-12-17 as `4798522`

## Merge Log

### PR #94 — p-limit 6.2.0 → 7.3.3

- Merged first; no conflicts (`MERGEABLE` / `CLEAN`), all CI checks green.
- Only `packages/prices/package.json` + `pnpm-lock.yaml` touched.

### PR #95 — @types/node 22.20.1 → 26.6.12

- Was `CONFLICTING` after #94 landed. Resolved by merging `main` into the branch
  (`6066cfd`) on 2026-12-18.
- `packages/database/package.json` conflict: main had bumped
  `@types/better-sqlite3` to `^9.6.0` while the branch bumped `@types/node` to
  `^26.6.12`. Kept **both** — they are independent upgrades.
- `pnpm-lock.yaml` conflict: took main's version, then regenerated with
  `pnpm install --lockfile-only` rather than hand-merging conflict hunks.
- Verified after resolution: `--frozen-lockfile` clean, typecheck/lint/build pass,
  224/224 tests, CI (typecheck·lint·test + CodeQL) green before merge.

### PR #96 — @types/better-sqlite3 7.6.13 → 9.6.0

- Merged 2026-12-17, before this session; no rework needed.

### Post-merge validation on main (`e70b92f`)

`pnpm install --frozen-lockfile`, `pnpm -r typecheck`, `pnpm -r lint`,
`pnpm test` (224/224), `pnpm -r build`, `pnpm audit --prod` — all pass.
Lockfile resolves `@types/node@26.6.12`, `@types/better-sqlite3@9.6.0` and
`p-limit@7.3.3` together. `engines.node` still `>=22.22.0`.
