# 规范 Argus acceptance 测试执行方式

## 背景

`pnpm test:acceptance` 目前要求 live Argus 与 `ARGUS_API_TOKEN`。缺少 token 时测试会在 `beforeAll` 直接失败；当前 unit/component CI 有 215 个测试，但默认 CI 不运行需要外部服务、网络和真实站点的 acceptance suite。这是合理的隔离，但执行方式和失败语义需要更清楚、可复现。

## 目标

让开发者和 CI 能明确选择是否运行 Argus acceptance 测试，并在需要时按安全方式提供 Argus 地址和 token；外部服务不可用时给出清晰、可操作的结果，而不是误报为产品单元测试回归。

## 要求

- 保留默认 `pnpm test` 不依赖 Argus、真实站点或 secrets。
- 记录本地运行前置条件：Argus health、`ARGUS_BASE_URL`、匹配 `ARGUS_API_TOKEN`、网络访问以及可选的 `PLAIN_URL`/`AKAMAI_URL`。
- 为 CI 设计显式 opt-in 方式（例如 workflow dispatch / 独立 job / secret presence gate），不能在普通 pull request 中无条件发送 token 或访问外部站点。
- token 不得出现在命令回显、测试失败消息、日志、artifact 或仓库文件中。
- 维持现有 bounded health poll、请求超时和 blocked-result 分类；如改变 skip/fail 语义，必须说明 CI 与本地体验的取舍。
- 处理网络/网站易变性：测试应验证稳定的 Argus contract，同时对站点价格、反爬策略变化保持合理容错并记录局限。

## 验收标准

- [x] `pnpm test` 在无 Argus token 时仍通过。
- [x] `pnpm test:acceptance` 的使用说明包含启动 Argus、配置变量、健康检查和安全清理步骤。
- [x] 在 token 缺失、Argus 不可达、health 超时三种场景下，输出语义清晰且不会泄露 secret。
- [x] 若添加 opt-in CI job，普通 CI 不运行该 job；job 的 secret、权限、超时和失败状态已记录。
- [x] 在可用 Argus 环境运行时，plain 与 Akamai 两个场景按现有 contract 验证；无法提供外部服务时，保留可审计的 skipped/blocked 说明而非伪造通过。
- [x] 相关部署/开发文档和 Trellis spec 已更新。