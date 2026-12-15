# 启用 GitHub Dependabot 自动安全修复

## 背景

仓库当前 Dependabot alerts 为 0，`.github/dependabot.yml` 已配置每周 npm 与 GitHub Actions 版本更新，但 GitHub repository setting `automated-security-fixes.enabled` 当前为 `false`。自动安全修复不是当前漏洞修复，而是避免未来安全公告长期无人处理的治理措施。

## 目标

在不泄露 token 或改变依赖版本的前提下，处理 GitHub automated security fixes 设置，并把最终状态记录到仓库维护文档或任务结果中。

## 要求

- 先确认 GitHub 账号/令牌具备修改该 repository setting 的权限；若无权限，不要反复尝试或修改 workflow，记录所需操作与权限边界。
- 默认方案是启用 automated security fixes，并通过 GitHub API 或仓库设置页确认最终状态。
- 不把该设置伪装成 `.github/dependabot.yml` 能控制的配置；两者职责必须在文档中区分。
- 维持当前每周版本更新、minor/patch 分组、major 单独 PR 的策略。
- 如用户/仓库治理决定不启用，必须记录明确理由、替代监控方式和复审日期。

## 验收标准

- [ ] GitHub API `GET /repos/eNkru/iris/automated-security-fixes` 的最终状态已确认并记录。
- [ ] 若启用，`enabled=true` 且没有意外改变 Dependabot version-update 配置。
- [ ] 若不能启用或选择不启用，文档包含权限/决策理由和后续人工检查方式。
- [ ] `gh pr list`、Dependabot alerts 和 CI 状态均未因本任务产生意外变化。
- [ ] 不提交 secrets、个人 token、临时 API 响应或无关代码改动。