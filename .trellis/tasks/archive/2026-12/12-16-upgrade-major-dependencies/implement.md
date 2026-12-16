# 执行计划

- [x] 完成子任务 `12-16-upgrade-vitest-5-jest-dom-8`（实现、验证、PR）。
- [x] 完成子任务 `12-16-upgrade-better-sqlite3-13`（实现、验证、Docker smoke、PR）。
- [x] 子任务 PR 合并后同步 `main`，运行最终集成验证。
- [x] 关闭对应 Dependabot PR #85/#86/#87 并记录引用。
- [x] 更新共享 spec，归档两个子任务及父任务并记录日志。

## Final integration note (2026-12-16)

- PR #90 (better-sqlite3 13) merged as `d979c41`; PR #89 (vitest 5 + jest-dom 8) merged as `2d57cf2` after resolving the `pnpm-lock.yaml` conflict against `main`.
- `main` verification: `pnpm install --frozen-lockfile`, `pnpm -r typecheck`, `pnpm -r lint`, `pnpm test` (22 files / 224 tests), `pnpm -r build`, `pnpm audit` (no known vulnerabilities), and WSL `sh scripts/docker-smoke.sh --build` (PASS) all pass.
- Dependabot PRs #85/#86/#87 auto-closed as up-to-date; comments cite the merged PRs and commits.
