# 执行计划

- [x] 记录当前 acceptance test 的环境变量、health poll、超时和失败行为。
- [x] 决定只补文档/preflight，还是增加 opt-in CI；写清普通 CI 的隔离边界。
- [x] 实现安全的 preflight/runner（如需要），确保缺少 token 时错误可操作且不泄露 token。
- [x] 更新 `.env.example`、部署/开发文档或 CI 文档，说明 Argus 启动与清理。
- [x] 在无 token 环境运行默认 `pnpm test`，确认仍通过。
- [x] 在可用 Argus 环境执行两个 acceptance 场景；没有外部环境时记录未执行原因。
- [x] 检查 CI secret、日志、artifact 和超时配置。
- [x] 更新相关 Trellis spec，提交独立 PR。

## Verification note (2026-12-16)

Live Argus at `http://localhost:8000` was not running in this environment, so
the acceptance suite itself was not executed against real storefronts. The
failure semantics were verified directly (missing token → exit 2, unreachable
port → exit 3), and the healthy / timeout / unhealthy paths plus secret
redaction are covered by mocked tests in
`tests/unit/argus-acceptance-preflight.test.ts`. Run `pnpm test:acceptance`
once Argus is available to validate the plain + Akamai scenarios.
