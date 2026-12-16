/**
 * Dependency-free UI translations (frontend/state-management.md — UI language
 * is appearance state; persisted in localStorage `iris.lang`, default `en`).
 * Plain typed dictionaries: `DictKey` is derived from the `en` dictionary, so
 * a missing `zh` key is a type error. `t()` interpolates `{name}` variables.
 */

export type Lang = "en" | "zh";

export const LANG_STORAGE_KEY = "iris.lang";

const en = {
  // Brand
  "brand.name": "Iris",

  // App nav
  "nav.main": "Main",
  "nav.products": "Products",
  "nav.settings": "Settings",
  "nav.signOut": "Sign out",
  "nav.signingOut": "Signing out…",
  "nav.signOutError": "Sign out failed — check your connection and retry.",
  "nav.toggleTheme": "Switch to dark mode",
  "nav.toggleTheme.dark": "Switch to light mode",
  "nav.language": "Language",

  // Footer / project links
  "footer.navLabel": "Project links",
  "footer.tagline": "Self-hosted price tracking & alerts.",
  "footer.repo": "Repository",
  "footer.issues": "Issues",

  // Home page
  "home.title": "Your price watch",
  "home.intro": "Keep an eye on the things you love. We’ll let you know when the price moves.",
  "home.tracked": "On your list",
  "home.addSection": "Find a better price",
  "home.welcome": "A little closer to a good deal.",

  // Add product form
  "addProduct.label": "Product URL",
  "addProduct.placeholder": "https://shop.example.com/product/123",
  "addProduct.empty": "Please enter a product URL.",
  "addProduct.unavailable": "The page was reached but no price could be extracted.",
  "addProduct.failed": "The price check failed.",
  "addProduct.notFound": "The page could not be fetched.",
  "addProduct.error": "Failed to add product.",
  "addProduct.addedChanged": "Added — current price {price} is now tracked.",
  "addProduct.addedUnchanged": "Added — current price is {price}.",
  "addProduct.checking": "Checking…",
  "addProduct.submit": "Add product",

  // Product list
  "productList.loading": "Loading products…",
  "productList.loadError": "Failed to load products.",
  "productList.empty": "Add a product link and we’ll keep watch for you.",
  "productList.emptyTitle": "Let’s find you a good deal",
  "productList.active": "Active",
  "productList.paused": "Paused",
  "productList.noPrice": "No price recorded yet",
  "productList.checked": " · checked ",
  "productList.checkNow": "Check now",
  "productList.checkShort": "Check",
  "productList.pause": "Pause",
  "productList.pauseShort": "Pause",
  "productList.resume": "Resume",
  "productList.resumeShort": "Resume",
  "productList.delete": "Delete",
  "productList.confirmDelete": "Confirm delete",
  "productList.deleting": "Deleting…",
  "productList.cancel": "Cancel",
  "productList.refresh": "Refresh",
  "productList.refreshing": "Refreshing…",
  "productList.updating": "Updating…",
  "productList.closeLightbox": "Close image view",
  "productList.deleteError": "Failed to delete product.",
  "productList.sendSummary": "Send summary to Telegram",
  "productList.summaryShort": "Summary",
  "productList.sending": "Sending…",
  "productList.summarySent": "Summary sent to your Telegram ({n} {items})",
  "productList.summarySent.one": "item",
  "productList.summarySent.other": "items",
  "productList.openImage": "Open image for {name}",
  "productList.imageDialog": "Product image: {name}",
  "productList.checkFailed": "Check failed",
  "productList.summaryNotSent": "The summary could not be delivered to Telegram.",
  "productList.checkError": "Failed to run the price check.",
  "productList.updateError": "Failed to update the product.",
  "productList.summarySendError": "Failed to send the summary.",
  "productList.summaryNoChannel": "No enabled Telegram channel — add and enable one in Settings → Alert channels.",
  "channels.updateError": "Failed to update the channel.",

  // Field-level validation messages (mapped from oRPC data.issues paths)
  "validation.url": "Enter a valid http(s) URL.",
  "validation.pollInterval": "Poll interval must be between 1 and 10080 minutes.",
  "validation.alertRules": "Alert rule thresholds are invalid.",

  // Telegram help tooltip
  "tooltip.title": "How to connect Telegram",
  "tooltip.step1": "Create a bot: message @BotFather and send /newbot, then copy the bot token.",
  "tooltip.step2": "Configure the token: set it in Settings → Global settings (admin) or the TELEGRAM_BOT_TOKEN env var.",
  "tooltip.step3": "Find your chat id: message your bot /start, then the chat id appears in the reply.",
  "tooltip.step4": "Connect: add the chat id under Settings → Alert channels.",
  "tooltip.aria": "Show Telegram setup help",

  // Channels section
  "channels.loading": "Loading channels…",
  "channels.loadError": "Failed to load channels.",
  "channels.addError": "Failed to add channel.",
  "channels.deleteError": "Failed to delete channel.",
  "channels.rowTitle": "Telegram · chat {id}",
  "channels.enabled": "Enabled",
  "channels.disabled": "Disabled",
  "channels.disable": "Disable",
  "channels.enable": "Enable",
  "channels.delete": "Delete",
  "channels.deleting": "Deleting…",
  "channels.empty": "No alert channels yet. Add your Telegram chat id to receive price alerts.",
  "channels.chatIdLabel": "Telegram chat id",
  "channels.chatIdPlaceholder": "e.g. 123456789",
  "channels.chatIdInvalid": "Chat id must be a string of digits.",
  "channels.chatIdHint": "Find your chat id by messaging the bot — you must start the conversation first, because the bot can't message you until you do. Send it /start and use its reply, or ask @userinfobot. Example:",
  "channels.adding": "Adding…",
  "channels.add": "Add channel",
  "channels.languageLabel": "Notification language",

  // User settings
  "userSettings.loading": "Loading settings…",
  "userSettings.loadError": "Failed to load settings.",
  "userSettings.saveError": "Failed to save settings.",
  "userSettings.intervalLabel": "Default poll interval (minutes)",
  "userSettings.intervalPlaceholder": "Empty = use instance default",
  "userSettings.intervalInvalid": "Poll interval must be a whole number of minutes (or empty).",
  "userSettings.intervalHint": "Applied to new products and products without their own interval.",
  "userSettings.saved": "Saved.",
  "userSettings.saving": "Saving…",
  "userSettings.submit": "Save settings",

  // Admin settings
  "adminSettings.loading": "Loading global settings…",
  "adminSettings.loadError": "Failed to load global settings.",
  "adminSettings.saveError": "Failed to save global settings.",
  "adminSettings.intervalLabel": "Default poll interval (minutes)",
  "adminSettings.intervalInvalid": "Poll interval must be a whole number of minutes.",
  "adminSettings.intervalHint": "Instance default; users and products can override it.",
  "adminSettings.botTokenLabel": "Telegram bot token",
  "adminSettings.botTokenPlaceholder": "Leave empty to keep the stored token",
  "adminSettings.botTokenStored": "Stored token: {token}",
  "adminSettings.botTokenNone": "No token stored.",
  "adminSettings.clearToken": "Clear token",
  "adminSettings.clearTokenConfirm": "Clear the stored Telegram bot token? Alerts will be skipped until a new token is set.",
  "adminSettings.saved": "Saved.",
  "adminSettings.saving": "Saving…",
  "adminSettings.submit": "Save global settings",

  // Product edit form
  "editForm.intervalLabel": "Poll interval (minutes)",
  "editForm.intervalPlaceholder": "Empty = use default",
  "editForm.intervalHint": "How often the background scheduler checks this product.",
  "editForm.intervalInvalid": "Poll interval must be a whole number of minutes (or empty for the default).",
  "editForm.anyChange": "Alert on any price change",
  "editForm.risePct": "Rise threshold (%)",
  "editForm.fallPct": "Fall threshold (%)",
  "editForm.riseAbs": "Rise threshold (abs)",
  "editForm.fallAbs": "Fall threshold (abs)",
  "editForm.thresholdsHint": "Thresholds are direction-specific. Blank thresholds + \"any change\" off = no alerts.",
  "editForm.thresholdInvalid": "Thresholds must be a positive number (or blank).",
  "editForm.silent": "No alert rules are active — price changes for this product won't send notifications.",
  "editForm.saveError": "Failed to save product settings.",
  "editForm.updateError": "Failed to update the product.",
  "editForm.saved": "Saved.",
  "editForm.saving": "Saving…",
  "editForm.saveChanges": "Save changes",
  "editForm.pause": "Pause tracking",
  "editForm.resume": "Resume tracking",

  // Price chart
  "chart.empty": "No price changes in the selected period.",
  "chart.emptyHint": "Readings are only recorded when the price changes.",
  "chart.range": "Range",
  "chart.rangeAria": "Chart range",
  "chart.ariaLabel": "Daily price trend chart",
  "chart.7d": "7 days",
  "chart.30d": "30 days",
  "chart.all": "All",
  "chart.price": "Price",
  "chart.priceWithCurrency": "Price ({currency})",
  "chart.lowTag": "all-time low {price} · {date}",
  "chart.aboveLow": "{percent} above the all-time low",
  "chart.atLow": "at the all-time low",
  "chart.alertAt": "alert at {price}",
  "chart.now": "now {price}",

  // Auth gate
  "authGate.loading": "Loading…",

  // Login
  "login.emailLabel": "Email address",
  "login.emailPlaceholder": "you@example.com",
  "login.emailEmpty": "Please enter your email address.",
  "login.sendError": "Failed to send the login link.",
  "login.sent": "We sent a login link to {email}. Check your inbox — if it isn't there in a minute, check your spam or junk folder.",
  "login.resend": "Resend link",
  "login.differentEmail": "Use a different email",
  "login.sending": "Sending…",
  "login.sendLink": "Send login link",
  "login.brand": "Iris",
  "login.heroTitle": "A good deal is closer than you think.",
  "login.goodPrice": "We’ll keep an eye on it",
  "login.goodDeal": "Nice price, found.",
  "login.signInTitle": "Your wishlist, on watch",
  "login.tagline": "A happier way to keep an eye on prices. Add your favourites and we’ll watch for a better deal.",
  "login.instruction": "Enter your email and we’ll send you a sign-in link.",
  "login.projectLinks": "Open source on GitHub",

  // Settings page
  "settings.title": "Settings",
  "settings.signedInAs": "Signed in as {email}{admin}.",
  "settings.adminSuffix": " (admin)",
  "settings.alertChannels": "Alert channels",
  "settings.yourSettings": "Your settings",
  "settings.globalAdmin": "Global settings (admin)",

  // Product detail
  "detail.loading": "Loading product…",
  "detail.loadError": "Failed to load product.",
  "detail.back": "← Back to products",
  "detail.currentPrice": "Current price: {price}",
  "detail.priceNow": "Price right now",
  "detail.noPrice": "No price recorded yet",
  "detail.lastChecked": "Last checked: {time}",
  "detail.active": "Active",
  "detail.paused": "Paused",
  "detail.checking": "Checking…",
  "detail.checkNow": "Check now",
  "detail.priceChanged": "Price changed: {prices}{alert}",
  "detail.alertSent": " (alert sent)",
  "detail.checkError": "Failed to run the price check.",
  "detail.priceUnchanged": "Price unchanged ({price}).",
  "detail.unavailable": "Page reached but no price could be extracted.",
  "detail.checkFailedUnknown": "Unknown error",
  "detail.checkFailed": "Check failed: {reason}",
  "detail.priceHistory": "Price history",
  "detail.historyEyebrow": "How the price has moved",
  "detail.settings": "Settings",

  // Global error boundary (render-path errors)
  "errorBoundary.title": "Something went wrong",
  "errorBoundary.description": "An unexpected error occurred while rendering this page. You can reload to try again.",
  "errorBoundary.reload": "Reload page",
  "errorBoundary.backProducts": "Back to products (no reload)",

  // Not-found route
  "notFound.title": "Page not found",
  "notFound.description": "The page you’re looking for doesn’t exist or may have moved.",
  "notFound.backHome": "Back to products",
} as const;

export type DictKey = keyof typeof en;

type Dictionary = Record<DictKey, string>;

const zh: Dictionary = {
  // Brand
  "brand.name": "Iris",

  // App nav
  "nav.main": "主导航",
  "nav.products": "商品",
  "nav.settings": "设置",
  "nav.signOut": "退出登录",
  "nav.signingOut": "退出中…",
  "nav.signOutError": "退出失败 —— 请检查网络后重试。",
  "nav.toggleTheme": "切换到深色模式",
  "nav.toggleTheme.dark": "切换到浅色模式",
  "nav.language": "语言",

  // Footer / project links
  "footer.navLabel": "项目链接",
  "footer.tagline": "自托管的价格追踪与提醒。",
  "footer.repo": "代码仓库",
  "footer.issues": "问题反馈",

  // Home page
  "home.title": "你的省钱清单",
  "home.intro": "喜欢的商品交给 Iris 看着，价格有变化时我们会告诉你。",
  "home.tracked": "清单里的商品",
  "home.addSection": "看看有没有好价",
  "home.welcome": "离好价格又近了一点。",

  // Add product form
  "addProduct.label": "商品链接",
  "addProduct.placeholder": "https://shop.example.com/product/123",
  "addProduct.empty": "请输入商品链接。",
  "addProduct.unavailable": "页面可访问，但未能提取到价格。",
  "addProduct.failed": "价格检查失败。",
  "addProduct.notFound": "无法获取该页面。",
  "addProduct.error": "添加商品失败。",
  "addProduct.addedChanged": "已添加 — 当前价格 {price} 已开始追踪。",
  "addProduct.addedUnchanged": "已添加 — 当前价格为 {price}。",
  "addProduct.checking": "检查中…",
  "addProduct.submit": "添加商品",

  // Product list
  "productList.loading": "正在加载商品…",
  "productList.loadError": "加载商品失败。",
  "productList.empty": "添加喜欢的商品链接，价格变化就交给我们留意。",
  "productList.emptyTitle": "一起找找好价格吧",
  "productList.active": "活跃",
  "productList.paused": "已暂停",
  "productList.noPrice": "暂无价格记录",
  "productList.checked": " · 检查于 ",
  "productList.checkNow": "立即检查",
  "productList.checkShort": "检查",
  "productList.pause": "暂停",
  "productList.pauseShort": "暂停",
  "productList.resume": "恢复",
  "productList.resumeShort": "恢复",
  "productList.delete": "删除",
  "productList.confirmDelete": "确认删除",
  "productList.deleting": "删除中…",
  "productList.cancel": "取消",
  "productList.refresh": "刷新",
  "productList.refreshing": "刷新中…",
  "productList.updating": "更新中…",
  "productList.closeLightbox": "关闭图片查看",
  "productList.deleteError": "删除商品失败。",
  "productList.sendSummary": "发送摘要到 Telegram",
  "productList.summaryShort": "摘要",
  "productList.sending": "发送中…",
  "productList.summarySent": "摘要已发送到你的 Telegram（{n} {items}）",
  "productList.summarySent.one": "个商品",
  "productList.summarySent.other": "个商品",
  "productList.openImage": "查看 {name} 的图片",
  "productList.imageDialog": "商品图片：{name}",
  "productList.checkFailed": "检查失败",
  "productList.summaryNotSent": "摘要未能送达 Telegram。",
  "productList.checkError": "执行价格检查失败。",
  "productList.updateError": "更新商品失败。",
  "productList.summarySendError": "发送摘要失败。",
  "productList.summaryNoChannel": "没有启用中的 Telegram 频道 —— 请在设置 → 提醒频道中添加并启用。",
  "channels.updateError": "更新频道失败。",

  // 字段级校验提示（由 oRPC data.issues 路径映射）
  "validation.url": "请输入有效的 http(s) 链接。",
  "validation.pollInterval": "轮询间隔需在 1 到 10080 分钟之间。",
  "validation.alertRules": "提醒规则阈值无效。",

  // Telegram help tooltip
  "tooltip.title": "如何连接 Telegram",
  "tooltip.step1": "创建机器人：给 @BotFather 发送 /newbot，然后复制机器人令牌。",
  "tooltip.step2": "配置令牌：在设置 → 全局设置（管理员）或 TELEGRAM_BOT_TOKEN 环境变量中填写。",
  "tooltip.step3": "获取聊天 ID：给你的机器人发送 /start，回复中会显示聊天 ID。",
  "tooltip.step4": "连接：在设置 → 提醒频道中添加聊天 ID。",
  "tooltip.aria": "显示 Telegram 配置帮助",

  // Channels section
  "channels.loading": "正在加载频道…",
  "channels.loadError": "加载频道失败。",
  "channels.addError": "添加频道失败。",
  "channels.deleteError": "删除频道失败。",
  "channels.rowTitle": "Telegram · chat {id}",
  "channels.enabled": "已启用",
  "channels.disabled": "已停用",
  "channels.disable": "停用",
  "channels.enable": "启用",
  "channels.delete": "删除",
  "channels.deleting": "删除中…",
  "channels.empty": "还没有提醒频道。添加你的 Telegram 聊天 ID 即可接收价格提醒。",
  "channels.chatIdLabel": "Telegram 聊天 ID",
  "channels.chatIdPlaceholder": "例如 123456789",
  "channels.chatIdInvalid": "聊天 ID 必须是一串数字。",
  "channels.chatIdHint": "通过给机器人发消息来获取聊天 ID —— 你必须先发起对话，因为机器人只有在你先发消息后才能联系你。给它发 /start 并使用回复，或询问 @userinfobot。示例：",
  "channels.adding": "添加中…",
  "channels.add": "添加频道",
  "channels.languageLabel": "通知语言",

  // User settings
  "userSettings.loading": "正在加载设置…",
  "userSettings.loadError": "加载设置失败。",
  "userSettings.saveError": "保存设置失败。",
  "userSettings.intervalLabel": "默认轮询间隔（分钟）",
  "userSettings.intervalPlaceholder": "留空 = 使用实例默认值",
  "userSettings.intervalInvalid": "轮询间隔必须为整数分钟（或留空）。",
  "userSettings.intervalHint": "适用于新商品以及未单独设置间隔的商品。",
  "userSettings.saved": "已保存。",
  "userSettings.saving": "保存中…",
  "userSettings.submit": "保存设置",

  // Admin settings
  "adminSettings.loading": "正在加载全局设置…",
  "adminSettings.loadError": "加载全局设置失败。",
  "adminSettings.saveError": "保存全局设置失败。",
  "adminSettings.intervalLabel": "默认轮询间隔（分钟）",
  "adminSettings.intervalInvalid": "轮询间隔必须为整数分钟。",
  "adminSettings.intervalHint": "实例默认值；用户和商品可单独覆盖。",
  "adminSettings.botTokenLabel": "Telegram 机器人令牌",
  "adminSettings.botTokenPlaceholder": "留空以保留已存储的令牌",
  "adminSettings.botTokenStored": "已存储令牌：{token}",
  "adminSettings.botTokenNone": "未存储令牌。",
  "adminSettings.clearToken": "清除令牌",
  "adminSettings.clearTokenConfirm": "清除已存储的 Telegram 机器人令牌？在设置新令牌前提醒将被跳过。",
  "adminSettings.saved": "已保存。",
  "adminSettings.saving": "保存中…",
  "adminSettings.submit": "保存全局设置",

  // Product edit form
  "editForm.intervalLabel": "轮询间隔（分钟）",
  "editForm.intervalPlaceholder": "留空 = 使用默认值",
  "editForm.intervalHint": "后台调度器检查该商品的频率。",
  "editForm.intervalInvalid": "轮询间隔必须为整数分钟（或留空使用默认值）。",
  "editForm.anyChange": "价格任何变动都提醒",
  "editForm.risePct": "涨幅阈值（%）",
  "editForm.fallPct": "跌幅阈值（%）",
  "editForm.riseAbs": "涨幅阈值（绝对）",
  "editForm.fallAbs": "跌幅阈值（绝对）",
  "editForm.thresholdsHint": "阈值为方向性配置。阈值留空且“任何变动”关闭 = 不提醒。",
  "editForm.thresholdInvalid": "阈值必须为正数（或留空）。",
  "editForm.silent": "当前没有生效的提醒规则 — 该商品的价格变动不会发送通知。",
  "editForm.saveError": "保存商品设置失败。",
  "editForm.updateError": "更新商品失败。",
  "editForm.saved": "已保存。",
  "editForm.saving": "保存中…",
  "editForm.saveChanges": "保存更改",
  "editForm.pause": "暂停追踪",
  "editForm.resume": "恢复追踪",

  // Price chart
  "chart.empty": "所选时段内没有价格变动。",
  "chart.emptyHint": "只有在价格变化时才会记录读数。",
  "chart.range": "范围",
  "chart.rangeAria": "图表范围",
  "chart.ariaLabel": "每日价格走势图",
  "chart.7d": "7 天",
  "chart.30d": "30 天",
  "chart.all": "全部",
  "chart.price": "价格",
  "chart.priceWithCurrency": "价格（{currency}）",
  "chart.lowTag": "历史最低 {price} · {date}",
  "chart.aboveLow": "高于历史最低 {percent}",
  "chart.atLow": "正处于历史最低",
  "chart.alertAt": "提醒价 {price}",
  "chart.now": "当前 {price}",

  // Auth gate
  "authGate.loading": "加载中…",

  // Login
  "login.emailLabel": "邮箱地址",
  "login.emailPlaceholder": "you@example.com",
  "login.emailEmpty": "请输入你的邮箱地址。",
  "login.sendError": "发送登录链接失败。",
  "login.sent": "我们已向 {email} 发送登录链接。请查收收件箱 —— 如果一分钟后仍未收到，请检查垃圾邮件文件夹。",
  "login.resend": "重新发送链接",
  "login.differentEmail": "使用其他邮箱",
  "login.sending": "发送中…",
  "login.sendLink": "发送登录链接",
  "login.brand": "Iris",
  "login.heroTitle": "好价格，也许比想象中更近。",
  "login.goodPrice": "交给我们帮你留意",
  "login.goodDeal": "好价，刚好遇见。",
  "login.signInTitle": "喜欢的商品，我们替你盯着",
  "login.tagline": "轻松关注喜欢的商品，遇到更好的价格，我们会提醒你。",
  "login.instruction": "输入邮箱，我们会发送登录链接。",
  "login.projectLinks": "在 GitHub 上开源",

  // Settings page
  "settings.title": "设置",
  "settings.signedInAs": "已登录：{email}{admin}。",
  "settings.adminSuffix": "（管理员）",
  "settings.alertChannels": "提醒频道",
  "settings.yourSettings": "你的设置",
  "settings.globalAdmin": "全局设置（管理员）",

  // Product detail
  "detail.loading": "正在加载商品…",
  "detail.loadError": "加载商品失败。",
  "detail.back": "← 返回商品列表",
  "detail.currentPrice": "当前价格：{price}",
  "detail.priceNow": "此刻售价",
  "detail.noPrice": "暂无价格记录",
  "detail.lastChecked": "上次检查：{time}",
  "detail.active": "活跃",
  "detail.paused": "已暂停",
  "detail.checking": "检查中…",
  "detail.checkNow": "立即检查",
  "detail.priceChanged": "价格已变动：{prices}{alert}",
  "detail.alertSent": "（已发送提醒）",
  "detail.checkError": "执行价格检查失败。",
  "detail.priceUnchanged": "价格未变动（{price}）。",
  "detail.unavailable": "页面可访问，但未能提取到价格。",
  "detail.checkFailedUnknown": "未知错误",
  "detail.checkFailed": "检查失败：{reason}",
  "detail.priceHistory": "价格历史",
  "detail.historyEyebrow": "价格走势一目了然",
  "detail.settings": "设置",

  // Global error boundary (render-path errors)
  "errorBoundary.title": "出错了",
  "errorBoundary.description": "渲染此页面时发生了意外错误。你可以重新加载以重试。",
  "errorBoundary.reload": "重新加载页面",
  "errorBoundary.backProducts": "返回商品列表（不刷新）",

  // Not-found route
  "notFound.title": "页面不存在",
  "notFound.description": "你访问的页面不存在或可能已被移动。",
  "notFound.backHome": "返回商品列表",
};

const dictionaries: Record<Lang, Dictionary> = { en, zh };

/**
 * Translate a key. `vars` interpolates `{name}` placeholders in the template.
 * Unknown keys are compile-time errors (`DictKey`); missing vars render empty.
 */
export function t(lang: Lang, key: DictKey, vars?: Record<string, string | number>): string {
  const template: string = dictionaries[lang][key];
  if (!vars) {
    return template;
  }
  return template.replace(/\{(\w+)\}/g, (match, name: string) => {
    const value = vars[name];
    return value === undefined ? match : String(value);
  });
}
