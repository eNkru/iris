# 技术设计

## 升级方式

- 两个 manifest（`apps/web`、`packages/database`）同步把 `better-sqlite3` 升到 `^13.2.0`，重新生成 lockfile。
- 升级后在本地执行完整安装/重建原生 addon；检查 `require("better-sqlite3")` 与 SQLite 版本。若 Windows 本地缺少 prebuilt binary，优先使用 pnpm 重建，必要时记录环境限制并以 Docker/WSL 验证兜底。
- Dockerfile 通过 glob `better-sqlite3@*/` 复制单个版本目录；确认 lockfile 中只有 13.2.0 一个版本，避免 glob 匹配多个目录导致 COPY 失败或错误版本。

## 兼容性验证

- **已有 DB**：在升级前用当前 v12 生成一个临时 SQLite 数据库（通过 `db:migrate:runtime`），升级后用 v13 迁移器重复执行并查询，确认可打开旧文件且 `__drizzle_migrations` 不重复应用。
- **全新 DB**：直接运行 v13 迁移器，检查迁移表与表结构。
- **Docker**：运行 `scripts/docker-smoke.sh --build`，覆盖镜像构建、原生模块加载、迁移、health、重启幂等。
- 所有临时 DB 放在系统临时目录或丢弃的容器卷中，不提交到仓库。

## 回滚

单 PR revert 即可恢复到 better-sqlite3 12 + 旧 lockfile；SQLite 文件格式向后兼容，若需回退需确认 13.x 未产生 12.x 无法读取的 schema/数据变更（本任务不改 schema，正常不会）。
