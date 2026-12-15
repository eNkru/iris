# 后续工程维护与发布加固

## 背景

仓库当前 `main` 已通过 typecheck、lint、215 个单元/组件测试、workspace build、`pnpm audit`、CI、CodeQL 和 Docker image build。复核后仍有四项可独立处理的改进，均不阻塞当前开发，但值得留下可挑选的 Trellis 任务。

## 目标

把已确认的依赖配置、GitHub 安全设置、容器运行时验证和外部 Argus acceptance 测试流程，变成可重复、可审计、可由后续会话独立完成的工程流程。

## 范围

本任务是父任务，负责维护四个子任务的要求、边界和最终集成复核；实际代码或配置变更应在对应子任务中完成：

1. `12-16-align-esbuild-override` — 对齐 esbuild override 与 workspace manifest。
2. `12-16-enable-dependabot-security-fixes` — 决定并启用 GitHub automated security fixes，或记录有意不启用的理由。
3. `12-16-docker-runtime-smoke-test` — 对已能 build 的镜像进行真实启动与健康检查。
4. `12-16-argus-acceptance-test-workflow` — 规范需要 live Argus 和 secret 的 acceptance 测试执行方式。

## 约束

- 不把已验证的 Docker Hub / WSL 瞬时拉取问题当作 Dockerfile 缺陷重做。
- 不在仓库、CI 日志、Trellis 文件或提交中写入 Argus token、生产密钥、SMTP 凭据或 Telegram token。
- 保持默认 CI 的 unit/component 测试不依赖外部 Argus。
- 各子任务可以单独实现、验证、提交和回滚。

## 父任务验收标准

- [ ] 四个子任务均有明确的需求、验收标准和验证命令。
- [ ] 子任务完成后，`pnpm -r typecheck`、`pnpm -r lint`、`pnpm test`、`pnpm -r build` 和 `pnpm audit` 仍通过。
- [ ] 若启用了新的 CI job、GitHub 设置或 Docker smoke 流程，均有明确的 secret、外部服务和失败行为说明。
- [ ] 不新增明文 secrets，不改变默认开发环境必须依赖 Argus 的行为。
- [ ] 完成的子任务归档前，更新相关 Trellis spec 或文档，避免同一问题重复出现。

## 非目标

- 不在父任务中批量升级所有 outdated 依赖。
- 不在此任务中升级 TypeScript 7、Vitest 5、better-sqlite3 13、jsdom 31 或 Node 类型 26；这些属于独立兼容性评估。
- 不把 Docker runtime smoke 误写成生产部署或 Argus 端到端测试。