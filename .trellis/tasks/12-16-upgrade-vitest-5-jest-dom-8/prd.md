# 升级 vitest 5 与 @testing-library/jest-dom 8

## 背景

Dependabot PR #86（vitest 4.1.12 → 5.1.2）与 #87（@testing-library/jest-dom 7.0.1 → 8.0.0）是耦合的 major 升级：jest-dom 8 移除了对 vitest <5 的支持，两个包必须同时升级；此外 #86 只修改了 `package.json`，没有更新 `pnpm-lock.yaml`。

## 目标

在单个组合 PR 中升级 vitest 到 5.1.2 和 @testing-library/jest-dom 到 8.0.0，修复 lockfile，并确认现有测试配置、unit/component 测试、acceptance preflight 与质量门禁全部正常。

## 要求

- 根 `package.json` 同时更新 `vitest` `^5.1.2` 和 `@testing-library/jest-dom` `^8.0.0`。
- 重新生成 `pnpm-lock.yaml`，确保 `pnpm install --frozen-lockfile` 通过。
- 检查 `vitest.config.mts` 在 vitest 5 下的 `projects`、`setupFiles`、`resolve.alias` 行为，必要时修正过时注释或配置。
- 确认 `tests/setup.ts` 的 `@testing-library/jest-dom/vitest` 导入与 vitest 5 兼容，组件 matcher 仍工作。
- 保持 `pnpm test` 只跑 `unit` + `components` 项目且 hermetic；`pnpm test:acceptance` 仍先执行 preflight。
- 合入后关闭 Dependabot PR #86 和 #87，并注明组合 PR 提交。

## 验收标准

- [x] `package.json` 与 `pnpm-lock.yaml` 一致，`pnpm install --frozen-lockfile` 成功。
- [x] `pnpm -r typecheck`、`pnpm -r lint`、`pnpm test`（unit + components 全部通过）、`pnpm -r build` 通过。
- [x] `pnpm test:acceptance:check` 在无 token 条件下仍以退出码 2 失败（可操作错误），不会误跑 acceptance。
- [x] 无无关依赖版本变化，无 secrets 或无关文件改动。
- [x] 相关文档/spec 已更新，Dependabot #86/#87 已关闭并引用合入提交。

## 非目标

- 不升级 jsdom、TypeScript 或其他依赖。
- 不新增测试用例或改变测试覆盖范围（除非 vitest 5 兼容性要求）。
- 不修改 CI workflow。
