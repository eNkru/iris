# 技术设计

## 默认与 opt-in 分离

默认 `pnpm test` 保持 hermetic，只执行 unit/component 项目。Argus acceptance 继续由显式 `pnpm test:acceptance` 触发；可选增加 `test:acceptance:check` 或文档化 wrapper，负责检查 token 和 health，而不在缺少外部依赖时伪造通过。

## CI 选项

优先使用独立、手动触发或 secret-gated workflow/job：

- 普通 pull request 不发送 Argus token，不调用真实站点。
- workflow dispatch 或受保护环境可显式选择运行。
- token 通过 GitHub Actions secret 注入，避免命令行 echo 和 artifact。
- 设置超时、并发取消和最小 `contents: read` 权限。

如果当前仓库没有安全存储/Argus 可用性，先只补本地运行文档和更清晰的 preflight 错误，不添加一个永远红的 CI job。

## 稳定性边界

保留 `waitForArgusReady` 的 bounded poll 和 request timeout。测试 contract 应关注返回结构、blocked signature 和可用性字段，不把具体真实商品价格或页面文案当作稳定断言。