# 执行计划

- [x] 创建分支 `chore/upgrade-better-sqlite3-13`，绑定任务分支。
- [x] 升级前用当前 v12 生成一个临时 SQLite 数据库用于升级兼容性验证。
- [x] 更新 `apps/web/package.json`、`packages/database/package.json` 至 `^13.2.0`，重新生成 lockfile 并安装/重建原生模块。
- [x] 验证本地加载、SQLite 版本、全新 DB 迁移、v12 旧 DB 升级迁移（重复运行幂等）。
- [x] 运行冻结安装、typecheck、lint、`pnpm test`、workspace build。
- [x] 在 WSL 运行 `sh scripts/docker-smoke.sh --build`，确认 13.x 镜像打包与运行时 smoke 通过。
- [x] 更新 `.trellis/spec/shared/dependencies.md`（版本与验证记录）。
- [x] 提交并创建 PR；合入后关闭 Dependabot #85。

## Verification note (2026-12-16)

- better-sqlite3 13.2.0 loaded on Node with SQLite 3.54.1; `pnpm install --frozen-lockfile`, `pnpm -r typecheck`, `pnpm -r lint`, `pnpm test` (22 files / 224 tests), `pnpm -r build`, `pnpm audit` pass.
- Legacy DB created with v12 (SQLite 3.53.2, 6 migrations, 10 tables) opens under v13 with no pending migrations and `integrity_check: ok`; fresh DB applies 6 migrations and a second run reports no pending migrations.
- Dockerfile required change: better-sqlite3 13 depends only on `node-addon-api` and bundles `prebuilds/`; removed stale `bindings` / `file-uri-to-path` COPY lines (those packages no longer exist in the lockfile). `scripts/docker-smoke.sh --build` passes in WSL (image `iris:2.0.0`).
- PR #90 merged as `d979c41` (`afc31b0`); Dependabot #85 auto-closed as up-to-date, comment references #90 / `d979c41`.
