# 修正 esbuild override 与实际版本

## 背景

`apps/web/package.json` 和 `packages/database/package.json` 声明 `esbuild: ^0.28.2`，但 `pnpm-workspace.yaml` 的全局 override 仍是 `esbuild: ^0.25.3`，当前 lockfile 实际安装 `esbuild@0.25.12`。这不是当前构建失败，但使 manifest、override 和实际安装版本互相矛盾，也会让后续 Dependabot 更新产生误导。

## 目标

明确 esbuild 的版本策略，并使 workspace manifest、override、lockfile 和实际安装版本一致；确认 server bundle、database migrator bundle、前端构建和 Docker 构建没有回归。

## 要求

- 选择并记录一种策略：把 override 提到与包声明兼容的 `^0.28.2`，或删除不再需要的全局 override；不能仅修改 manifest 而留下更低版本的 override。
- 重新生成 `pnpm-lock.yaml`，使 frozen install 可复现。
- 验证 `apps/web server:build` 和 `packages/database db:migrate:build` 的产物可生成；检查生产 server bundle 仍能启动。
- 不借此任务批量升级其他依赖或改变运行时 API。
- 若 esbuild 0.28.x 暴露兼容问题，记录具体失败点并回滚到最小安全/兼容方案，而不是绕过验证。

## 验收标准

- [ ] `pnpm-workspace.yaml` 不再用 `^0.25.3` 覆盖 workspace 包声明的 `^0.28.2`，且版本策略有注释或 PR 说明。
- [ ] `pnpm install --frozen-lockfile` 成功，lockfile 与 manifest 一致，实际安装的 esbuild 版本符合选定策略。
- [ ] `pnpm --filter @iris/web server:build` 成功。
- [ ] `pnpm --filter @iris/database db:migrate:build` 成功。
- [ ] `pnpm -r typecheck`、`pnpm -r lint`、`pnpm test`、`pnpm -r build` 和 `pnpm audit` 通过。
- [ ] 若 Docker 构建受影响，至少重新执行 `docker build -t iris:2.0.0 .` 或记录无法执行的环境原因。

## 约束

不要提交 node_modules、dist、数据库文件或任何环境 secrets。