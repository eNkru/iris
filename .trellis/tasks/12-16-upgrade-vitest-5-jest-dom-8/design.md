# 技术设计

## 升级方式

- 在独立分支同时修改根 `package.json` 的两个 devDependencies 后运行 `pnpm install --lockfile-only`（或完整 `pnpm install`）生成一致的 lockfile。
- 由于 jest-dom 8 要求 vitest 5，不接受只合并其中一个 Dependabot PR。
- 检查 vitest 5 的 breaking changes 是否影响 `vitest.config.mts`：当前依赖 `projects`、`setupFiles`、`environment` 和自定义 `resolve.alias`；若默认行为变化导致测试无法加载，再最小化调整配置。

## 验证

- 本地：冻结安装、typecheck、lint、unit+component 测试、workspace build。
- 预检路径：无 `ARGUS_API_TOKEN` 时 `pnpm test:acceptance` 仍由 preflight 退出码 2 拦截。
- CI 通过后再合并，并关闭 #86/#87。

## 回滚

单提交回滚即可恢复 vitest 4 + jest-dom 7；两者版本在根 `package.json` 和 lockfile 中同步回退。
