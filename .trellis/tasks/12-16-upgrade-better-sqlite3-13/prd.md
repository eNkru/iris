# 升级 better-sqlite3 至 13

## 背景

Dependabot PR #85 将 `better-sqlite3` 从 12.11.1 升级到 13.2.0。该包是原生 addon（node-gyp/prebuilt binary），影响本地开发、测试、迁移脚本、esbuild 外部依赖以及 Docker 镜像打包。

## 目标

安全完成 better-sqlite3 13.2.0 升级，验证原生模块加载、数据库迁移、现有数据库兼容性、测试和 Docker runtime smoke test，并通过独立 PR 合入。

## 要求

- 将 `apps/web/package.json` 和 `packages/database/package.json` 中的 `better-sqlite3` 更新为 `^13.2.0`，重新生成 `pnpm-lock.yaml`。
- 确认 `@types/better-sqlite3` 与现有 drizzle-orm 集成在类型检查下兼容。
- 重新构建/安装原生 addon，确认本地 Node 22 可加载并执行查询。
- 验证迁移脚本（`db:migrate:runtime` 或构建后的 `migrate.cjs`）对全新数据库与升级前创建的已有数据库均可幂等执行。
- 检查 `Dockerfile` 中 `node_modules/.pnpm/better-sqlite3@*/` 复制逻辑与 `pick` 依赖在 13.x 下仍成立；运行 `scripts/docker-smoke.sh --build`（WSL Docker）并通过。
- 合入后关闭 Dependabot PR #85，并注明合入提交。
- 更新 `.trellis/spec/shared/dependencies.md` 的版本记录与相关部署说明（如需）。

## 验收标准

- [x] `package.json` 与 `pnpm-lock.yaml` 一致，`pnpm install --frozen-lockfile` 成功。
- [x] 本地 native addon 加载成功，`pnpm -r typecheck`、`pnpm -r lint`、`pnpm test`、`pnpm -r build` 通过。
- [x] 迁移在全新 DB 与 v12 创建的已有 DB 上均成功且重启后无 pending migrations。
- [x] `scripts/docker-smoke.sh --build` 通过（容器内迁移、健康检查、重启幂等均成功）。
- [x] 无无关依赖改动，无 secrets/临时 DB/构建产物提交。
- [ ] Dependabot #85 已关闭并引用合入提交。

## 非目标

- 不升级 drizzle-orm 或其他数据库依赖。
- 不改动数据库 schema 或业务查询逻辑（除非 13.x 出现必须兼容修复，并需单独说明）。
- 不重构 Dockerfile 打包策略（除非 13.x 明确要求且经过 smoke 验证）。
