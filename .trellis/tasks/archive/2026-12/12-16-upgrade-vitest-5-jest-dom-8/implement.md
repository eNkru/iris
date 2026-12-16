# 执行计划

- [x] 创建分支 `chore/upgrade-vitest-5-jest-dom-8`，绑定任务分支。
- [x] 更新根 `package.json` 的 vitest 与 @testing-library/jest-dom 版本，重新生成 lockfile。
- [x] 检查并适配 vitest 5 配置（`vitest.config.mts`、`tests/setup.ts`、脚本命令）。
- [x] 运行 `pnpm install --frozen-lockfile`、typecheck、lint、`pnpm test`、build。
- [x] 验证无 token 时 preflight 行为与 `pnpm test:acceptance` 拦截。
- [x] 更新 `.trellis/spec/shared/testing.md` / `dependencies.md` 的版本与兼容性说明。
- [x] 提交并创建 PR；合入后关闭 Dependabot #86/#87。

## Verification note (2026-12-16)

- Root `pnpm-workspace.yaml` pinned `vitest: ^4.1.12`, which silently kept vitest 4 even after bumping `package.json`; override updated to `^5.1.2` in the same commit.
- `pnpm install --frozen-lockfile`, `pnpm -r typecheck`, `pnpm -r lint`, `pnpm test` (22 files / 224 tests on vitest 5.1.2 + jest-dom 8.0.0), `pnpm -r build` all pass.
- `pnpm test:acceptance:check` without `ARGUS_API_TOKEN` still exits 2.
- Dependabot #86/#87 to be closed after this combined PR merges.

## Merge note (2026-12-16)

- Combined PR #89 merged as `2d57cf2` (`dbe1297` original commit).
- `main` had already merged #90 (better-sqlite3 13), causing a `pnpm-lock.yaml` conflict; resolved by merging `main` into the branch and regenerating the lockfile with both upgrades (`vitest 5.1.2`, `@testing-library/jest-dom 8.0.0`, `better-sqlite3 13.2.0`). No old versions remain in the lockfile.
- Dependabot #86 and #87 auto-closed as up-to-date; comments reference #89 / `2d57cf2`.
