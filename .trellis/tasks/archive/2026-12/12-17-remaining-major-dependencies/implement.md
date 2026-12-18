# Parent Integration Plan

- [x] Create isolated child tasks for TypeScript 7, jsdom 31, Node types 26, p-limit 7, and @types/better-sqlite3 9.
- [x] Research TypeScript ESLint peer support; mark TypeScript 7 blocked until typescript-eslint supports TS7.
- [x] Research jsdom 31 engine floor; mark blocked because its Node >=22.22.2 floor exceeds the project's >=22.22.0 contract.
- [x] Implement and merge p-limit 7 via PR #94; archive its child task.
- [x] Implement and merge @types/node 26 via PR #95, preserving runtime engine floor; reconcile and archive its child task record.
- [x] Implement and merge @types/better-sqlite3 9 via PR #96; child task archived.
- [x] Record TypeScript 7 and jsdom 31 blockers, archive their completed investigations, and retain revisit triggers.
- [x] Sync main, run full post-merge validation, and archive this parent task.

## Current PRs

- #94 p-limit 7 — **merged** 2026-12-18 as `00701d1`; child task archived.
- #95 @types/node 26 — **merged** 2026-12-18 as `e70b92f`; child task record reconciled and archived.
- #96 @types/better-sqlite3 9 — **merged** 2026-12-17 as `4798522`; child task archived.
- TypeScript 7 — investigation **archived as blocked**; revisit when `typescript-eslint` supports TypeScript 7.
- jsdom 31 — investigation **archived as blocked**; revisit only if Node engine floor is explicitly raised to a compatible version.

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

## Child Task Record Reconciliation

Before archiving this parent, restored the missing task documentation from local
branches `chore/upgrade-typescript-7-blocked-notes` and
`chore/upgrade-p-limit-7-task-notes` into this mainline task tree. The live
Node types child had an `in_progress` duplicate despite a prior archive of its
other documents; consolidated its `task.json` into the archive directory,
marked it completed with PR #95 / commit `e70b92f`, and removed the active
stub. The blocked jsdom investigation was archived with `meta.status=blocked`
retained. The TypeScript 7 blocked investigation and p-limit completed task
records are likewise present under the 2026-12 archive.
