# 技术设计

## 子任务边界

- **vitest 5 + jest-dom 8**：两个包必须同批升级，因为 jest-dom 8 只支持 vitest 5，而 jest-dom 7 不支持 vitest 5。使用一个组合 PR 替代 #86/#87，合入后关闭两个 Dependabot PR。
- **better-sqlite3 13**：原生模块 major 升级，独立分支/PR；合并前必须重建 `node_modules` 中的原生 addon，并验证迁移、现有数据库兼容性和 Docker 镜像运行时。

## 顺序

两个子任务没有代码依赖，可依次实现。先做测试工具链升级（纯 devDependencies，风险低），再做 better-sqlite3（影响运行时与 Docker 镜像）。

## 验证策略

- 每个分支都从最新 `main` 创建，锁定 lockfile 后运行完整质量门禁。
- better-sqlite3 额外验证：旧版本创建的 SQLite 数据库升级后可直接打开并完成幂等迁移；Docker smoke test 使用全新数据卷并覆盖重启场景。
- 若任一升级导致测试/构建失败，先修复兼容问题；无法在范围内解决则记录并保持 Dependabot PR 未合并，不降级验证标准。
