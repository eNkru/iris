# 技术设计：明亮消费购物助手视觉改造

## 产品与视觉方向

把 Iris 从“有基本功能但像通用管理后台”的体验，重构成明亮、轻松、值得信任的购物价格助手。色彩不再受现有 amber/gold 约束。建议使用温暖奶油/浅米色作为页面底色、干净白色内容面、鲜明的珊瑚橙作为品牌/主要行动色、薄荷绿作为降价/省钱/好价的正向色；红/琥珀仅表达风险/错误/警告。深色模式使用同一语义色映射的低亮度版本，而非机械反相。彩虹 mark 保留作为 Iris 的品牌资产，但允许调整尺寸/呈现，使整体不过度装饰。

具体色值要在实现前通过浏览器预览检查对比度、层级和价格图表的色彩关系；避免薄荷绿同时承担普通文字与浅底高亮而造成对比不足。

## 用户信息层级

首页回答三个问题：
1. 我在追踪什么、最近情况如何？
2. 哪些商品有降价/接近历史低价/需要我注意？
3. 如何轻松添加另一个商品？

建议顶部轻量品牌导航；首页上半区采用亲切但紧凑的欢迎/跟踪概览、显眼的 URL 添加入口及少量可由当前 API 数据可靠计算的摘要；商品区作为主视觉，以更像购物清单的商品卡/行呈现商品图片、商品名、商店/域名、当前价格、最近检查、active/paused/失败状态、低价或价格变化信号。保留 Check now、Pause/Resume、Delete、summary、Refresh 的行为，但次要/破坏性操作应收纳或降权，避免每个产品卡同等重量的多个大按钮。

不在前端臆造缺失数据：若列表 API 不提供历史最低价/价格趋势，不新增对每条产品再请求 history 的 N+1；可以先用已有的 current price、currency、lastCheckedAt、active、lastCheckStatus 表达状态，并让 detail 页提供完整低价/走势图。若必须新增聚合数据，必须另做接口/性能范围决策，本任务默认不做。

商品详情页先给用户一个“商品主视觉 + 当前价格 + 状态/上次检查 + 手动检查”的清晰 hero，再让价格历史图表成为主内容；趋势范围、低价 marker、提醒价和当前价语义协调。编辑表单/提醒规则作为次级内容，视觉分组清晰且不改变规则。

Settings 维持工具页定位，重做分区、表单节奏、帮助说明与危险/全局设置层级，保持管理员区边界清楚。Login 沿用相同品牌和消费助手感；not-found、空态、错误态、loading skeleton 统一到新设计语言。

## 技术边界与组件分层

- 样式系统：用 CSS custom properties 承载语义 tokens（页面背景、surface、border、text、muted、brand/action、positive/deal、warning、danger、chart），同时定义 light/dark 值；集中在 `apps/web/src/index.css`。页面/组件优先复用 token，而不是散布新的 hard-coded hex。
- App chrome：调整 `AppShell`、`AppNav`、`AppFooter` 的最大宽度、水平节奏、移动导航行为与品牌区域。
- Shared primitives：调整 `Card`、`Button`、`ButtonSecondary`、`ButtonDanger`、`Input`、`Label`、`Badge`、`PageHeader`、`SegmentedControl` 的统一高度、圆角、hover/focus/disabled 状态与对比度；不以抽象泛滥为目标。
- 页面：`routes/home.tsx`、`routes/product.tsx`、`routes/settings.tsx`、`routes/login.tsx`、`routes/not-found.tsx`。
- 核心商品 UI：`components/product-list.tsx`、`add-product-form.tsx`、`product-edit-form.tsx`、settings section components 和 `price-chart.tsx`。
- 文案：`apps/web/src/lib/dictionary.ts` 的 `en` / `zh` 必须同步新加 key；现有交互状态与路由语义保持原样。
- 测试：复用 Vitest + Testing Library，针对业务行为不回归和重要状态/布局语义加组件级测试；用 Playwright 不在当前依赖中引入。视觉验证使用本地 Vite + Kettu browser，在桌面、窄屏、EN/ZH、light/dark 下查看并对实际 DOM/SVG 做必要的几何检查。

## 兼容性、可访问性与运动

- SPA，不引入 SSR、路由、认证或 API 变化。
- 所有交互保留语义元素、keyboard focus ring、aria 名称与非颜色状态指示。
- 行动按钮触控尺寸满足现有 frontend quality 规范；移动布局避免横向溢出。
- 动效轻微且受 `prefers-reduced-motion` 尊重；避免对价格颜色使用闪烁/仅颜色编码。
- 旧主题存储 key 不需要迁移，因为 theme 值仍是 light/dark；只更换对应视觉 tokens。
- 价格图的 alert line、历史低点 point、now marker 和 grid/axis 必须在浅/深背景上都可读；不修改价格数据或坐标算法，除非 QA 发现明确回归并就地修复。

## 分阶段交付

1. 建立语义色彩/版式 token 与 shared primitives。
2. 改造 App chrome、首页商品列表和添加商品流程（最重要用户路径）。
3. 改造商品详情/价格历史呈现。
4. 改造登录、设置、not-found、空/错误/加载状态，完成跨语言/主题/viewport 收尾。

不拆为子任务，因为共享 token 和组件是单一、紧密耦合的视觉系统；按阶段逐页实现与核验。