# 技术设计

## 控制面

`.github/dependabot.yml` 仅控制 Dependabot version updates；automated security fixes 是 GitHub repository setting，使用 `gh api` 或网页设置完成。不要向 YAML 添加不存在的开关。

## 决策路径

1. 查询当前 `automated-security-fixes` 状态与账号权限。
2. 若用户的安全治理选择启用且权限足够，执行 GitHub API 的启用操作。
3. 再次 GET 验证 `enabled=true`。
4. 若权限不足，保持仓库不变，在维护文档记录管理员需要执行的动作，不把失败伪装成完成。

## 风险与回滚

启用只会让未来安全公告可生成修复 PR，不会修改当前 lockfile。若产生不符合策略的 PR，可按 Dependabot PR 流程审查/关闭；关闭该 setting 可回滚。不得在日志或提交中记录 auth token。