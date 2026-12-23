# Implementation Plan

- [x] Confirm eligible patch/minor updates from `pnpm outdated -r`; keep major updates isolated.
- [x] Update compatible manifests for `@hono/node-server`, `@orpc/*`, `@types/react`, Hono, Nodemailer, Vite, and `typescript-eslint`; align the Hono minimum-release-age exception.
- [x] Refresh the workspace lockfile.
- [x] Run frozen install, workspace typecheck/lint/build, unit+component tests, and production audit.
- [x] Confirm `pnpm outdated -r` now reports only the five major upgrades assigned to the separate task.
- [ ] Commit changes and open a PR.

## Notes

- Frozen install passed; 22 test files / 224 tests passed; all workspace builds passed; `pnpm audit --prod` reports no known vulnerabilities.
- No source changes were needed. Deferred major updates: TypeScript 7, jsdom 31, `@types/node` 26, `p-limit` 7, and `@types/better-sqlite3` 9.
