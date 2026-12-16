# 技术设计

## Smoke 拓扑

使用本地已构建的 `iris:2.0.0`（或当前 commit 重建）启动一个临时容器，绑定随机或专用临时端口，使用临时 volume 保存 `/app/data`。环境只提供 smoke secret、`NODE_ENV=production`、`DATABASE_PATH=/app/data/iris.db`、可达但不会被调用的 Argus 配置。

验证顺序：

1. entrypoint 运行 `migrate.cjs` 并创建 SQLite 文件。
2. 容器以 `node` 用户启动监听 3000。
3. healthcheck 请求 `/api/rpc/health/check` 返回 `status=ok`。
4. `/` 或 `/login` 返回预期 redirect/HTML，解析一个资产路径并返回 200。
5. `docker inspect` 确认非 root 与健康状态，检查临时数据库可写。
6. stop/remove，清除临时 volume 与端口。

## 失败与清理

用 shell trap 或等价机制保存日志、停止容器、删除 volume。不得把真实 `.env` 传给 `docker run`，不得在镜像层或命令历史中写 token。

## 未来自动化

若日后加入 CI，Docker daemon、缓存、测试端口和 secret 处理应单独设计；本任务最低交付可以是部署文档中的可复用手工命令，不强制引入新 CI job。