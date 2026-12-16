# 采用 Anthropic DESIGN.md 重设计 Iris 界面

## Goal

把 Anthropic DESIGN.md 引入仓库，并按其中的暖象牙纸、燕麦色表面、细线分隔、衬线/无衬线编辑排版与近黑页脚带，对 Iris 前端做一次整体视觉重设计；先给出本地可浏览预览，确认后再提交。

## Requirements

- 将 `https://github.com/VoltAgent/awesome-design-md/blob/main/design-md/anthropic/DESIGN.md` 的完整内容（含 front matter、`analyzedBy`、license 与免责声明）放入仓库 `docs/design-md/anthropic/DESIGN.md`，不改写原文。
- 在 `apps/web/src` 内落地设计语言：
  - 暖象牙画布 `#faf9f5`、燕麦卡片 `#f5f4ed / #e8e6dc`、墨色 `#141413`、细线 `#dedcd1 / #c2c0b6`。
  - 使用可离线回退的字体栈（Inter/Source Serif 4/JetBrains Mono + 系统回退），不引入外部字体网络请求（CSP 仍为 `font-src 'self'`）。
  - 无阴影/渐变/发光；深度靠色阶与细线；卡片圆角不超过 16px，图片/缩略图 4px。
  - 按钮为 10px 圆角的墨色主按钮 + 燕麦/细线次按钮；导航、分段控件与筛选为胶囊形；移动端保持至少 44px 触控高度，桌面端可选更紧凑。
  - 标题用无衬线粗体，阅读性文案与描述用衬线，元信息/计数使用等宽大写。
  - 底部为近黑页脚带。
- 覆盖页面与状态：登录页、首页（添加商品 + 商品列表）、商品详情（摘要、图表、编辑）、设置页、404、加载/错误/空状态、导航与页脚；亮色与暗色两套 token 都要成立。
- 保留现有功能、路由、i18n 文案、无障碍语义、键盘焦点、状态不依赖颜色单独表达、主题持久化与 FOUC 约定。
- 不提交 secrets、不改后端/API/数据库、不引入新运行时依赖。
- 用户明确要求先看预览：完成实现并通过检查后启动本地服务，交付页面截图/预览说明，等待确认后再 commit/PR/归档。

## Acceptance Criteria

- [ ] `docs/design-md/anthropic/DESIGN.md` 与上游内容一致。
- [ ] `index.css` 与 `components/ui.tsx` 建立新的语义 token / 原语；各页面不再出现旧渐变、阴影或珊瑚色主行动色。
- [ ] 首页、登录、商品详情、设置、404 在亮色/暗色、桌面/移动视口下视觉一致且无明显布局/对比度问题。
- [ ] `pnpm -r typecheck`、`pnpm -r lint`、`pnpm test` 通过；必要时验证 `pnpm -r build`。
- [ ] 本地预览（运行中的服务 URL + 截图）在提交前展示给用户确认。
- [ ] 确认后更新相关 spec/docs、提交并说明预览结果。

## Notes

- 设计参考文件为第三方分析，仅作视觉规范来源，不声称与 Anthropic 有关联。
- 本次先做预览；在用户确认前不 commit、不建 PR。
