# 执行计划

- [x] 归档上游 DESIGN.md 到 `docs/design-md/anthropic/DESIGN.md` 并核对完整（667 行，保留原始 front matter、license 与免责声明）。
- [x] 重写 `apps/web/src/index.css`：语义 token（亮/暗/页脚）、字体栈、基础画布与选区。
- [x] 重做 `components/ui.tsx` 原语（Button/Secondary/Danger/Input/Label/Card/Badge/PageHeader/SegmentedControl/提示框）。
- [x] 重做 app chrome：`app-nav.tsx`、`app-footer.tsx`、`app-shell.tsx`、`language-toggle.tsx`、`theme-toggle.tsx`、`telegram-help-tooltip.tsx`。
- [x] 重做首页、列表与表单：`routes/home.tsx`、`product-list.tsx`（add form 位于 home route）。
- [x] 重做登录、详情、设置、404 与剩余表单/图表样式：`routes/login.tsx`、`product.tsx`、`settings.tsx`、`not-found.tsx`、`product-edit-form.tsx`、`channels-section.tsx`、`price-chart.tsx` 悬停框、`error-boundary.tsx`。无视觉性改动需要 `auth-gate.tsx` / admin 子组件。
- [x] 搜索残留 `shadow`、`gradient`、旧圆角/珊瑚色；更新 `.trellis/spec/frontend/css-layout.md` 与 `components.md`。保留的 SVG 渐变仅用于图表面积填充。
- [x] 运行 `pnpm -r typecheck`、`pnpm -r lint`、`pnpm test`、`pnpm -r build`（全部通过；224 项测试）。
- [x] 启动本地 dev server，使用临时本地 SMTP 捕获 magic link 并生成演示会话/商品数据，在 Kettu 浏览器验证 `/login`、`/`、商品详情、`/settings`、404，检查亮/暗与 390px 窄屏。
- [x] 汇总预览结果并获得用户确认后提交 / 建 PR。

## 完成记录

- 用户确认预览后要求 commit 和 PR；品牌标记改为 `currentColor` 墨色/象牙色层级。
- 预览地址：`http://localhost:5173`。未提交演示数据库、图片或临时 SMTP 捕获器。
