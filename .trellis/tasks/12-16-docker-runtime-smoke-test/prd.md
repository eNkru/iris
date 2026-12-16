# 补充 Docker 容器运行时冒烟测试

## 背景

`docker build -t iris:2.0.0 .` 已在 WSL Debian 成功，镜像约 363 MB，Dockerfile 的多阶段构建、非 root runner 和迁移 bundle 已经得到构建级验证。尚未验证从该镜像启动容器后，entrypoint 能执行 SQLite migration、Hono 能监听端口、health endpoint 和静态 SPA 能工作。

## 目标

提供一个不需要真实生产 secrets 的、可重复的 Docker runtime smoke 流程，至少覆盖镜像启动、migration、RPC health、静态资源、非 root 用户和清理行为。

## 要求

- 使用临时 SQLite volume 或临时目录；不得触碰生产数据库。
- 使用专门的 smoke 值作为 `BETTER_AUTH_SECRET`，不得使用真实 secret、Argus token、SMTP 凭据或 Telegram token。
- 明确 Argus 是否必须：health 和静态页面验证不应调用抓价；若启动校验要求 `ARGUS_API_TOKEN`，为 smoke 提供安全的临时值并说明不会发起真实 Argus 请求。
- 验证 compose healthcheck 使用的 `/api/rpc/health/check`，而不是只验证进程存在。
- 验证容器以非 root `node` 用户运行、数据库可写、迁移可重复/不会破坏已有临时数据。
- 失败时输出容器日志并删除临时容器、volume、镜像标签（除非用户明确要求保留）。

## 验收标准

- [x] 从当前 Dockerfile 构建或明确使用已验证的 `iris:2.0.0` 镜像启动临时容器。
- [x] 容器状态 healthy，`GET /api/rpc/health/check` 返回成功 JSON。
- [x] `/login` 或 `/` 的预期 auth redirect、至少一个 fingerprinted `/assets/*` 资源返回成功。
- [x] 容器内用户不是 root，`/app/data` 可写，migration 已创建/验证 SQLite 数据库。
- [x] 停止并删除 smoke 资源后，宿主机没有遗留生产数据、临时容器或监听端口。
- [x] 将可复用命令或必要环境变量写入部署文档/规范；不要把 secret 写进脚本。