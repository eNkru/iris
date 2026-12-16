# 升级主要依赖（vitest 5 + jest-dom 8、better-sqlite3 13）

## 背景

Dependabot 打开的三个 major 升级 PR 当前 CI 均为绿色，但按 `.github/dependabot.yml` 策略 major 需要单独兼容性验证：

- #86 `vitest` 4.1.12 → 5.1.2
- #87 `@testing-library/jest-dom` 7.0.1 → 8.0.0
- #85 `better-sqlite3` 12.11.1 → 13.2.0

其中 #86 与 #87 相互耦合：jest-dom 8 移除了对 vitest <5 的支持；#86 的 Dependabot diff 只改了 `package.json`，没有同步 `pnpm-lock.yaml`。

## 目标

通过两个独立可验收的子任务完成三个 major 升级，保持现有测试、构建和 Docker 运行时行为不变，并关闭对应 Dependabot PR。

## 范围

父任务只负责需求拆分、跨子任务验收与最终集成复核，不直接改代码：

1. `12-16-upgrade-vitest-5-jest-dom-8` — 同步升级 vitest 5 与 jest-dom 8，修复 lockfile，验证 unit/component 测试与 preflight 行为。
2. `12-16-upgrade-better-sqlite3-13` — 升级 better-sqlite3 13，验证原生模块重建、迁移、测试与 Docker runtime smoke test。

## 约束

- 两个子任务各自使用独立分支和 PR，可独立审查与回滚。
- 不合并无关依赖升级，不修改 Dependabot 版本更新策略。
- 不引入明文 secrets；默认 `pnpm test` 继续保持 hermetic。
- 以实际验证结果为准，不因 Dependabot CI 通过就跳过本地兼容性检查。

## 父任务验收标准

- [x] 两个子任务均完成并有对应本地验证记录。
- [x] 合并后 `pnpm install --frozen-lockfile`、`pnpm -r typecheck`、`pnpm -r lint`、`pnpm test`、`pnpm -r build`、`pnpm audit` 通过。
- [x] Docker runtime smoke test 在新 better-sqlite3 下通过。
- [x] Dependabot PR #85、#86、#87 已合并或关闭并注明对应提交。
- [x] 相关 Trellis spec（`dependencies.md`、`testing.md`）已更新。

## 非目标

- 不升级 jsdom 31、TypeScript 7、Node 类型 26 等其他 major。
- 不做依赖批量清理或无关重构。
- 不修改 CI workflow 结构或 Dependabot 分组策略。
