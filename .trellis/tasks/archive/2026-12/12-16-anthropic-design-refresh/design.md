# 技术设计

## 范围与边界

只改前端展示层：
- 新增 `docs/design-md/anthropic/DESIGN.md`（上游原文归档）。
- `apps/web/src/index.css`：语义 token、字体栈、基础排版与选择色。
- `apps/web/src/components/*` 与 `apps/web/src/routes/*`：组件与页面视觉样式。
- 不改 `apps/web/server.ts`、API、数据库、auth、hooks、i18n 文案结构；不改测试断言的文本/角色。

## Token 映射（亮色）

| 语义 token | 值 | 设计角色 |
| --- | --- | --- |
| `--page` | `#faf9f5` | canvas 象牙画布 |
| `--surface` | `#f5f4ed` | surface-card 燕麦卡片 |
| `--surface-raised` | `#faf9f5` | 平面抬升（不再依赖阴影） |
| `--surface-muted` | `#e8e6dc` | surface-strong 次级按钮/胶囊 |
| `--border-subtle` | `#dedcd1` | hairline 细线 |
| `--border-strong` | `#c2c0b6` | hairline-strong 输入/强调细线 |
| `--text` | `#141413` | ink |
| `--text-muted` | `#5e5d59` | ink-muted |
| `--accent` | `#141413` | 唯一主行动色（ink fill） |
| `--accent-hover` | `#30302e` | charcoal hover |
| `--accent-fg` | `#faf9f5` | on-primary |
| `--accent-strong` | `#141413` | 浅底上的强调文字，不再引入色相 |
| `--accent-muted` | `#e8e6dc` | 选中/弱强调底色 |
| `--accent-ring` | `#87867f` | 焦点环，兼顾对比度 |
| `--deal` / `--deal-muted` | `#3d6b4f` / `#e7ede4` | 语义成功/省钱，低调自然色 |
| `--warning` / `--warning-muted` | `#7a5b24` / `#efe7d3` | 警示 |
| `--danger` / `--danger-muted` | `#9c3d30` / `#f3e1dc` | 危险/删除 |
| `--chart-line` / `--chart-area` | `#141413` | 图表主线/面积（墨色） |
| `--chart-grid` | `#dedcd1` | 图表网格 |

新增页脚带 token：`--footer`, `--footer-text`, `--footer-muted`, `--footer-hairline`（亮/暗都保持近黑带）。

暗色模式保持暖炭体系：`--page:#141413`、`--surface:#1d1d1b`、`--surface-muted:#262624`、`--border-subtle:#3d3d3a`、`--text:#faf9f5`、`--accent:#faf9f5`、`--accent-fg:#141413`、`--accent-ring:#b0aea5`，语义状态色使用低饱和亮色对应。

## 字体与排版

- Tailwind v4 `@theme` 定义 `--font-sans` / `--font-serif` / `--font-mono`：
  - sans: `"Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif`
  - serif: `"Source Serif 4", "Iowan Old Style", "Palatino Linotype", Georgia, "Times New Roman", serif`
  - mono: `"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`
- 不加载远程字体：CSP `font-src 'self'` 不变，离线/局域网可用。
- 正文 `font-sans`；页面描述、商品说明、登录主标题等阅读型文案用 `font-serif`；计数、标签、元信息用 `font-mono` 大写并略加字距。
- 字号在现有响应式基础上放大标题层级，不改变 DOM 文本内容。

## 组件策略

- `ui.tsx` 作为中心：
  - `Button`：ink fill，`rounded-[10px]`，`min-h-11 sm:min-h-9`，无阴影/位移。
  - `ButtonSecondary`：`surface-muted` 底 + hairline 边 + `rounded-[10px]`。
  - `ButtonDanger`：细线/浅危险底，不再用大圆角。
  - `Input`：`rounded-lg` 8px，hairline-strong 边框，去阴影，保留 focus ring。
  - `Card`：`rounded-xl`（16px），`surface` 填充，hairline 边，无阴影，`sm:p-8`。
  - `Badge`：`rounded-[4px]` 小号等宽大写标签。
  - `PageHeader`：无衬线大标题 + 衬线描述。
  - `SegmentedControl`：胶囊容器 + 激活墨色/反色胶囊；移动端 44px。
- 导航：画布色/半透明毛玻璃保留（`backdrop-blur` 不引入阴影），底部细线；品牌词用衬线；导航项胶囊。
- 商品列表：取消卡片盒子，改为顶部细线 + `divide-y` 行列表；缩略图 4px；行内操作使用紧凑次按钮/文本按钮；主行动留给添加商品/详情检查。
- 登录页：去掉渐变/光斑装饰卡，改为象牙底 + 燕麦提示卡 + 墨线小图，主标题衬线，表单卡片平面化。
- 详情页：主卡平面化；价格用衬线大数字；历史与设置改为细线分隔的编辑式区块而非嵌套卡片。
- 设置页：用 `divide-y` + 细线区块组织，不再堆叠带阴影卡片。
- 页脚：近黑全宽带，衬线标语 + 暗底链接（`ProjectLinks` 增加 `tone` 支持亮/暗语境）；登录页仍用浅底链接。
- 图表：SVG 着色改跟随 `--chart-*` token，悬停框去阴影。

## 预览方案

1. 运行 `pnpm --filter @iris/web dev`（Vite 5173 + Hono 3001）。
2. 登录页可直接访问 `/login`；受保护页面用临时本地数据库创建用户/会话（不提交 DB），在 Kettu 浏览器中打开首页/详情/设置进行截图。
3. 检查亮/暗模式与窄屏，汇总预览给用户；确认前不 commit。

## 风险与回滚

- 视觉改动面广但均为 class/token 级，功能逻辑零改动；若回归可整体回退本次工作区改动。
- 测试大多按 role/label/text 查询，样式改动不触碰文案与语义；运行现有 224 个测试验证。
- 暗色与图表需要浏览器实测，避免低对比度。预览临时数据库放在临时目录并在完成后清理。
