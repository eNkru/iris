# 执行计划

- [x] 确认 Docker image tag、Docker daemon 和临时端口/volume。
- [x] 生成只存在于当前 shell 的 smoke 环境变量，不读取生产 `.env`。
- [x] 启动临时容器，等待 healthcheck，收集失败日志。
- [x] 验证 migration、`/api/rpc/health/check`、auth redirect、静态资产、非 root 用户和数据目录可写。
- [x] 停止并删除容器、volume、临时数据库和端口占用。
- [x] 把成功命令和限制加入 `docs/qnap-deployment.md` 或合适的部署文档。
- [x] 如添加脚本，使用跨平台/可清理实现并为脚本添加测试或 dry-run 说明。
- [x] 重新运行相关质量检查，提交独立 PR。