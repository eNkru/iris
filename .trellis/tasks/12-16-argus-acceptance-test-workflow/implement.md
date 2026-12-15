# 执行计划

- [ ] 记录当前 acceptance test 的环境变量、health poll、超时和失败行为。
- [ ] 决定只补文档/preflight，还是增加 opt-in CI；写清普通 CI 的隔离边界。
- [ ] 实现安全的 preflight/runner（如需要），确保缺少 token 时错误可操作且不泄露 token。
- [ ] 更新 `.env.example`、部署/开发文档或 CI 文档，说明 Argus 启动与清理。
- [ ] 在无 token 环境运行默认 `pnpm test`，确认仍通过。
- [ ] 在可用 Argus 环境执行两个 acceptance 场景；没有外部环境时记录未执行原因。
- [ ] 检查 CI secret、日志、artifact 和超时配置。
- [ ] 更新相关 Trellis spec，提交独立 PR。