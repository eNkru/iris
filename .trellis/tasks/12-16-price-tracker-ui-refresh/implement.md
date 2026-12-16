# 执行计划

## Phase A — 准备与基线

- [x] 读取 frontend/shared specs 和现有页面/组件约束。
- [x] 登录页截图审查；以本地仅 preview 的 mock session/API fixture 建立认证后路由审查入口。
- [x] 建立 home、detail、settings 有数据的桌面/窄屏/深浅色 preview 场景。
- [x] 记录既有行为清单，所有 mutation、路由、price chart API/state 保持。

## Phase B — 视觉基础

- [x] 在 `apps/web/src/index.css` 建立 cream/warm-neutral、coral action、mint deal 与 warning/danger/chart 的 light/dark tokens；移除 amber/gold 主主题。
- [x] 更新 `ui.tsx` 的 Card/Button/Input/Badge/PageHeader/SegmentedControl、focus ring、触控高度和 reduced-motion 动效。
- [x] 重做 `AppNav`、`AppShell`、`AppFooter`，适配窄屏导航与全站宽度/节奏。

## Phase C — 购物追踪主路径

- [x] Home：购物助手文案、清晰添加入口、追踪商品区域信息层级。
- [x] ProductList：显示商店 host、商品/URL、当前价格、检查时间和状态；调整操作主次，短屏幕操作名双语化；延续现有 handlers 与确认流程。
- [x] 改善空列表图示及 alert/empty/status feedback；不引入 list API history N+1。
- [x] 重做详情 hero，突出当前价/状态/check now；让价格图表和 edit settings 层次清晰；不改图表算法。

## Phase D — 全站一致性

- [x] 更新 login、settings、not-found、settings sections、channel controls、lightbox 与 error/loading 的视觉系统。
- [x] 新增 EN/ZH 购物语气/行动文案并维持 dictionary key parity。
- [x] 核对可访问语义、focus、44px touch targets、dark/light tokens；实测页面宽度无水平溢出。
- [x] 为商品卡商店 host 展示新增一个组件回归测试。

## Phase E — 验证与交付

- [x] 在浏览器复核 home/detail/settings/login：桌面截图已查看；窄屏横向溢出=0；EN/ZH 和 light/dark 已切换验证；多商品、长 URL、检查失败/暂停/无价格已有本地 preview fixtures。
- [ ] 删除临时 preview harness（`apps/web/preview.html`、`apps/web/src/preview.tsx`）。
- [x] `pnpm -r typecheck`、`pnpm -r lint`、`pnpm test`（**216 passed**）和 `pnpm -r build`。
- [x] `.trellis/spec/frontend/css-layout.md` 更新新购物助手 palette/tokens 规范。
- [ ] 复核与本任务相关 diff，不暂存或提交已有的无关 Trellis/agent 修改；commit + PR。

## 主要风险与回滚点

- 颜色 tokens 同时影响 chart/SVG 和所有共享组件：已在两主题实测，仍需最终浏览器复核。
- 商品历史没有在列表中额外取回，避免 N+1。
- `product-list.tsx` handler、delete focus、lightbox focus/ARIA 保持原行为并有既有测试保障。