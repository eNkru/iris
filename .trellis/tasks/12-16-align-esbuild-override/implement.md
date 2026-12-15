# 执行计划

- [ ] 记录当前 manifest、override、lockfile 和实际 esbuild 版本。
- [ ] 选择并实现 override 对齐策略，运行 frozen install / lockfile 更新。
- [ ] 运行 `pnpm --filter @iris/web server:build`。
- [ ] 运行 `pnpm --filter @iris/database db:migrate:build`。
- [ ] 如需，启动生成的 server bundle 做 HTTP smoke；检查没有把 secret 写入输出。
- [ ] 运行 typecheck、lint、unit/component test、workspace build、audit。
- [ ] 如修改影响 Docker，重新 build 镜像并记录结果。
- [ ] 更新依赖规范或任务记录，提交为独立 PR。