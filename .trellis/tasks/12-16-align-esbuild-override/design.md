# 技术设计

## 版本策略

优先把 `pnpm-workspace.yaml` 的 `esbuild` override 从 `^0.25.3` 调整为与两个直接 devDependency 一致的 `^0.28.2`，而不是暂时删除 override。这样可以保留 monorepo 中单一 esbuild 版本的安全/可复现意图；如果 pnpm 解析证明 override 没有必要，再在实现阶段记录删除它的理由。

## 影响边界

- 输入：`pnpm-workspace.yaml`、`apps/web/package.json`、`packages/database/package.json`、`pnpm-lock.yaml`。
- 构建入口：`apps/web` 的 `server:build` 与 `packages/database` 的 `db:migrate:build`。
- 运行时验证：server bundle 使用当前测试环境启动 `/api/auth/ok` 或 health RPC；不改变应用代码。
- 回滚：恢复 workspace override 与 lockfile，保留原有 package manifests。

## 风险

esbuild 作为 bundler 的小版本升级可能改变 CJS externalization 或 native binary 安装。验证必须覆盖生成 bundle，而不只是安装成功；Docker 构建失败时要保留完整失败原因。