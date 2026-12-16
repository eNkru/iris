# 全面改造价格追踪界面视觉体验

## Goal

把 Iris 从朴素的通用管理界面，改造成**明亮、友好、值得信任的消费购物助手**。用户应能快速发现正在追踪的商品、当前价格与需要关注的价格信号，并轻松添加商品、判断是否值得购买。

这是用户界面与交互呈现重构；不新增抓价、告警、账户或购物结账能力。

## 背景与已确认事实

- 用户要求全面审查并尽可能打磨价格追踪 app 的视觉体验；已明确选择“明亮消费购物助手”风格，并授权设计师重新选择最适合 app 的配色，不必保留现有 amber/gold 主题。
- 前端为 Vite + React Router + Tailwind CSS 4 SPA。页面：login、home/products、product detail、settings、not-found。共享布局/组件在 `apps/web/src/components/`，路由在 `apps/web/src/routes/`，全局样式在 `apps/web/src/index.css`，EN/ZH 字典在 `apps/web/src/lib/dictionary.ts`。
- 当前设计使用 Iris 彩虹 mark、amber/gold 强调色、stone 中性色、light/dark theme；页面主要由通用白卡片、边框和相似权重的控件构成。
- Home 是标题 + 添加商品表单卡片 + tracked-products 列表。列表已有商品名、URL、当前价、最近检查、active/paused/failed 状态，以及 check/pause/delete、refresh、Telegram summary 操作。
- 商品详情页已有当前价、最近检查、状态、手动检查、价格历史图表及编辑/提醒设置。
- Settings 页已有 Telegram 告警渠道、个人默认检查间隔和管理员全局设置。
- 已在真实本地浏览器查看 login：品牌/产品语境较弱，屏幕空间利用不足，表单卡片孤立于较大的留白中。认证后页面已完成代码审查，但当前浏览器没有认证会话，尚无真实数据截图。
- 已有交互与状态不可回归：图表 URL 区间、历史最低价点、提醒价、manual check 状态、pause/resume、delete confirmation、Telegram summary、settings save、lightbox、auth redirect。

## 用户确认的设计方向

- 风格：明亮、轻快、具消费购物助手气质；区别于后台 admin dashboard 和冷硬金融终端。
- 范围：全站视觉升级，首页/products 与商品详情优先；settings、login、not-found 统一适配。
- 品牌：可移除现有 amber/gold 主色；保留 Iris 名称与彩虹 mark 的品牌连续性，除非实现中发现 mark 与新体系明显冲突。
- 配色：由实现者自行选择；推荐测试“温暖奶油/浅米背景 + 鲜明珊瑚/柿橙主行动色 + 薄荷/青绿色代表降价、省钱、好价 + 深松绿/炭色正文”的语义色系统。最终色值通过浏览器实测可读性和对比度后定稿。警告/错误继续与正向省钱信号明显区分。

## Requirements

- Home 首屏和商品列表要优先回答：追踪了什么、当前价格/状态如何、哪些需要关注、如何添加商品。商品项应像购物清单一样易扫描，而不是每项都堆叠同等权重的大按钮。
- Product detail 应以商品与当前价格为主视觉，价格历史图表是核心内容；历史低点、提醒阈值、最近检查、检查操作和编辑设置有清晰层级。
- 全站使用一致的语义 color tokens、排版、尺寸、间距、圆角、表面层次和交互状态；token 同时支持 light/dark。
- 更新所有出现的 EN/ZH 文案，兼容中英文长度与格式。
- 加载、错误、空列表、无价格、检查中/失败、暂停、删除确认、保存成功、未配置通知等状态要一并设计。
- 保持语义 HTML、键盘操作、清晰 focus、触控友好、足够对比度与 `prefers-reduced-motion`；重要状态不能只靠颜色表达。
- 不引入重型 UI、图表或图标依赖；可复用现有 primitives、CSS tokens 和自定义 SVG 图表。
- 只改展示/交互表达，不改变 API、数据库、抓价、调度、价格/告警计算、授权和导航语义。
- 不得为首页显示历史最低价而逐个产品额外请求 history；列表只使用已有数据。若需要新聚合数据，视为超出本任务，先单独征求用户同意。

## Acceptance Criteria

- [ ] 已建立明亮购物助手语义色/版式 token，替换 amber/gold 主主题，并为 light/dark 提供协调、可读的映射。
- [ ] Login、Home、Product Detail、Settings、Not Found 共享一致的品牌和 UI 系统；首页与详情页的重点/信息层级明显提升。
- [ ] 首页商品列表能快速扫读商品、商店/链接、当前价、检查时间和状态，主要/次要/危险操作层级明确；添加商品入口易发现。
- [ ] 详情页突出商品、当前价和历史趋势；现有 chart 的范围、low point、alert line 语义和交互保持正确。
- [ ] 空、加载、错误、无价、pending、failed、paused、delete-confirm、save-success 等现有状态都有一致且可操作的视觉处理。
- [ ] EN/ZH、light/dark、桌面与窄屏、长商品名/URL 均经浏览器实际检查，无横向溢出或显著重叠；重要颜色对比度可读。
- [ ] 键盘、focus、ARIA/语义、至少 44px 触控目标、reduced-motion 行为不回归；状态不单靠颜色传达。
- [ ] 不改变业务语义/API；新增或更新的回归测试通过，现有组件测试无回归。
- [ ] 本地开发服务器中通过 Kettu browser 完成主要路由和主题/语言/视口视觉复核，无新增浏览器 console error。
- [ ] `pnpm -r typecheck`、`pnpm -r lint`、`pnpm test`、`pnpm -r build` 通过；相关 frontend spec 记录新建立的设计 token/呈现约定。

## Out of Scope

- 新增价格历史 API/列表聚合查询、抓价/调度/通知功能、购物车/结账、价格预测或 AI 推荐。
- 改变认证/权限、路由行为、数据模型、价格图算法或告警规则。
- 营销网站/SSR/SEO、移动原生 app、全新 UI/chart/icon framework。
- 与视觉目标无关的依赖批量升级、Docker、Dependabot、安全或 acceptance test backlog。

## Deferred Implementation Detail

认证后页面当前没有可用浏览器会话。实施时通过本地可复用登录会话，或只存在于开发/测试环境的确定性 preview fixture/mock 来验证视觉，不得添加面向生产的假数据入口或提交凭据。