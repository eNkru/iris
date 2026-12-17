# Journal - Howard Ju (Part 1)

> AI development session journal
> Started: 2026-07-31

---



## Session 1: Implement price tracker full-stack app

**Date**: 2026-08-01
**Task**: Implement price tracker full-stack app
**Branch**: `main`

### Summary

Implemented the price tracking & alert app end-to-end: 6-workspace monorepo (Next.js 15 + oRPC + Drizzle + better-auth + Vercel AI SDK), AI price-extraction pipeline, scheduler with Redis distributed lock, Telegram-first alert channel registry, web UI (login/products/settings), Docker Compose deployment. All quality gates passed (typecheck/lint/build). Updated .trellis specs with lessons: better-auth user.id is text not uuid, Drizzle numeric coercion, oRPC FetchHandler mount, instrumentation edge-runtime guard.

### Main Changes

- Detailed change bullets were not supplied; see the summary above.

### Git Commits

| Hash | Message |
|------|---------|
| `15b94e6` | (see git log) |

### Testing

- Validation was not recorded for this session.

### Status

[OK] **Completed**

### Next Steps

- None - task complete


## Session 2: Fix Playwright deployment: module resolution + glibc Docker base

**Date**: 2026-08-03
**Task**: Fix Playwright deployment: module resolution + glibc Docker base
**Branch**: `feat/playwright-page-fetch`

### Summary

Fixed two deployment bugs preventing Playwright from running in Docker: (1) the custom ignorePlaywrightPlugin in next.config.ts was generating a throw stub instead of externalizing the module — removed it and relied on serverExternalPackages; (2) node:22-alpine (musl) cannot run Playwright's glibc-linked chromium binary — switched to node:22-bookworm-slim with playwright install --with-deps. Also added playwright to apps/web/package.json for runtime module resolution. Updated the performance spec to reflect the Playwright architecture.

### Main Changes

- Detailed change bullets were not supplied; see the summary above.

### Git Commits

| Hash | Message |
|------|---------|
| `dc79974` | (see git log) |
| `2dd1c05` | (see git log) |

### Testing

- Validation was not recorded for this session.

### Status

[OK] **Completed**

### Next Steps

- None - task complete


## Session 3: Generic OpenAI-compatible AI config

**Date**: 2026-08-04
**Task**: Generic OpenAI-compatible AI config
**Branch**: `main`

### Summary

Replaced the 4-way AI provider enum (openai/gemini/anthropic/opencode) + per-provider SDK switch with a single generic OpenAI-compatible config (base URL + API key + model), all admin-editable in global_settings (key masked on read) with env fallbacks. Collapsed the 3 migrations into a single 0000_initial baseline. Unified the extraction pipeline on generateText + fetchPage tool (no generateObject branch). Fixed a schema-validation crash where DeepSeek's available:false + null price/name responses were rejected — priceExtractionSchema is now a discriminated union on available. Removed @ai-sdk/openai/google/anthropic deps. Updated .env.example, docker-compose, next.config, and the ai-sdk-integration spec. PR #4 merged to main. Also brainstormed (not yet implemented) a follow-up anti-bot-waf-bypass task for Akamai-protected retailers (Farmers serves a WAF deny page to headless Chromium).

### Main Changes

- Detailed change bullets were not supplied; see the summary above.

### Git Commits

| Hash | Message |
|------|---------|
| `074ddc1` | (see git log) |

### Testing

- Validation was not recorded for this session.

### Status

[OK] **Completed**

### Next Steps

- None - task complete


## Session 4: Anti-bot WAF detection (Farmers / Akamai)

**Date**: 2026-08-04
**Task**: Anti-bot WAF detection (Farmers / Akamai)
**Branch**: `feat/anti-bot-waf-detection`

### Summary

Shipped detection-only anti-bot WAF handling for the price pipeline after two Farmers spike rounds failed free/local stealth. Added blocked-signatures (akamai-waf, access-denied, behavioral-challenge), short-circuit in checkPrice, performance.md update, branch/PR #5, archived 08-04-anti-bot-waf-bypass.

### Main Changes

- Detailed change bullets were not supplied; see the summary above.

### Git Commits

| Hash | Message |
|------|---------|
| `bb15ab2` | (see git log) |

### Testing

- Validation was not recorded for this session.

### Status

[OK] **Completed**

### Next Steps

- None - task complete


## Session 5: Camoufox-only fetch transport (hard anti-bot bypass)

**Date**: 2026-08-05
**Task**: Camoufox-only fetch transport (hard anti-bot bypass)
**Branch**: `main`

### Summary

Replaced Playwright Chromium with a required Camoufox sidecar as the single page-fetch transport so DataDome (kogan), Cloudflare managed (noelleeming), and Akamai (farmers) PDPs can be added. Extended blocked-signatures for DataDome/Cloudflare (tightened to avoid Turnstile false positives on pbtech), rewrote fetch-page as a sidecar HTTP client with ok/blocked/null results, switched checkPrice AI extract to preloaded HTML (single generateText) to avoid DeepSeek multi-step reasoning_content failures, removed Playwright from the app image, and shipped camoufox/ + compose wiring. PR #6 merged to main.

### Main Changes

- Detailed change bullets were not supplied; see the summary above.

### Git Commits

| Hash | Message |
|------|---------|
| `f922440` | (see git log) |
| `99864f2` | (see git log) |

### Testing

- Validation was not recorded for this session.

### Status

[OK] **Completed**

### Next Steps

- None - task complete


## Session 6: Frontend UX/UI review fixes

**Date**: 2026-08-05
**Task**: Frontend UX/UI review fixes
**Branch**: `main`

### Summary

Applied the 2026-08-05 UX/UI review of the Iris web app (apps/web), pure-frontend. Fixed misleading states: per-row pending action state in the product list (R1), inline check-now error on product detail (R2), silent alert-config warning (R3). UX gaps: Paused badge + muted styling (R4), inline delete confirm replacing window.confirm (R5), relative last-checked times + 30s auto-refresh (R6), Telegram chat-id guidance (R7), transient 3s 'Saved.' feedback on all three settings forms (R8). Polish/a11y: Intl.NumberFormat formatPrice with try/catch fallback (R9), new dependency-free SegmentedControl for chart range (R10), chart currency context (R11), focus-visible rings on buttons + nav links (R12), detail title falls back to URL (R13), login copy + spam hint + resend path (R14), app/icon.svg favicon (R15). All AC1-AC16 pass; typecheck + lint clean. Updated frontend specs with transient-feedback and per-row-pending patterns.

### Main Changes

- Detailed change bullets were not supplied; see the summary above.

### Git Commits

| Hash | Message |
|------|---------|
| `8924b1f` | (see git log) |
| `3066e42` | (see git log) |

### Testing

- Validation was not recorded for this session.

### Status

[OK] **Completed**

### Next Steps

- None - task complete

---

## Session: Send product summary to Telegram from UI

**Date**: 2026-08-06
**Task**: 08-05-send-summary-to-telegram
**Branch**: `main`

### Summary

Added a "Send summary to Telegram" button to the Products page that dispatches a summary of all tracked products (active + paused) to the user's enabled Telegram channel(s). Refactored `packages/prices/src/notifications/telegram.ts` to extract the low-level `sendTelegramText(chatId, text, meta?)` sender (token resolution, p-limit, 10s timeout, error-swallowing, structured logging, `parse_mode: HTML` with plain-text 400 retry); added `format.ts` escaping/grouping helpers (`escapeTelegramHtml`, `formatTelegramLink`, `formatPriceGrouped`); added `summary.ts` (`formatProductSummaryMessage`, `formatRelativeTime`, `sendProductSummary`); new oRPC `channels.sendSummary` (POST /channels/summary, PRECONDITION_FAILED on no channel); `useSendSummary()` hook + button + SuccessBox/ErrorBox in product-list.tsx; shared `TelegramHelpTooltip` setup guidance. All typecheck/lint/build green.

### Main Changes

- Backend: telegram.ts extraction, format.ts HTML helpers, summary.ts module, channels sendSummary procedure + schema + router.
- Frontend: useSendSummary hook, product-list button + transient feedback, telegram-help-tooltip.tsx.
- Spec: added `.trellis/spec/backend/notifications-telegram.md` executable contracts + index entry.

### Git Commits

| Hash | Message |
|------|---------|
| `1c34af1` | feat(prices): send product summary to Telegram from UI |
| `950a801` | docs(spec): add telegram notifications code spec |
| `8dde1d9` | chore(task): archive 08-05-send-summary-to-telegram |

### Testing

- `pnpm --filter @iris/prices|api|web typecheck` pass; `pnpm lint` pass; `pnpm build` pass.

### Status

[OK] **Completed**

### Next Steps

- Dark/light mode + multi-language (en/zh) — new task.


---

## Session: Dark/light mode + en/zh internationalization

**Date**: 2026-08-06
**Task**: 08-06-theme-and-i18n
**Branch**: `main`

### Summary

Added class-based dark/light theme and en/zh UI + notification localization. Theme: `ThemeProvider`/`useTheme` (localStorage `iris.theme`, `.dark` class toggled on `<html>`, follows OS `prefers-color-scheme` when no stored choice, live OS changes) + `ThemeToggle` segmented control. i18n: dependency-free typed dictionaries in `lib/dictionary.ts` (`type Lang = "en" | "zh"`, `DictKey` derived from the `en` dict so a missing `zh` key is a compile-time error), `t(lang, key, vars?)` interpolation, client `LanguageProvider`/`useI18n` (localStorage `iris.lang` + `iris.lang` cookie), server `getLang()` cookie helper, `<html lang>` set. Localized app nav, pages, forms, lists, and settings sections. Backend: `formatPriceAlertMessage`/`formatProductSummaryMessage`/`formatRelativeTime` now take `lang: Language = "en"`; `sendProductSummary` groups channels by `alert_channels.config.language`, building one message per language and sending via `Promise.all` (no await-in-loop); channel create/update validate optional `language` via `languageZodSchema` (`LANGUAGE_VALUES = ["en","zh"]` in `@iris/utils`). Chart colors moved to `--chart-*` CSS variables defined in `:root` + `.dark` so Recharts stays visible in dark mode. Dispatched implement + check sub-agents. All typecheck/lint/build green.

### Main Changes

- Frontend: theme.tsx, i18n.tsx, dictionary.ts, theme-toggle.tsx, language-toggle.tsx, app/lib/get-lang.ts, providers wiring.
- Backend: localized formatters + per-language summary batching, channels create/update `language` validation.
- Spec: updated `.trellis/spec/backend/notifications-telegram.md` (lang contracts, batching, backward-compatible default), `.trellis/spec/frontend/state-management.md` (i18n context convention), `.trellis/spec/frontend/css-layout.md` (dark-mode vars + chart vars), index descriptions.

### Git Commits

| Hash | Message |
|------|---------|
| `b79fe57` | feat(web,prices): add dark mode and en/zh i18n |

### Testing

- `pnpm --filter @iris/prices|api|utils|web typecheck` pass; `pnpm lint` (6 projects) pass; `pnpm build` pass.

### Status

[OK] **Completed**

### Next Steps

- None - task complete


## Session 7: Camoufox sidecar diagnostic logging

**Date**: 2026-08-07
**Task**: Camoufox sidecar diagnostic logging
**Branch**: `camoufox-sidecar-diagnose`

### Summary

Added structured diagnostic logging to camoufox/server.py to capture the real page.goto failure when the shared browser degrades after hours of uptime: qualified exception class name (error_type) on every failure path, previously-silent response-is-None path now logged, module-level consecutive-failure counter with reset-on-success, and one rich 'browser degraded' summary (repr+traceback) at DIAGNOSE_THRESHOLD=3. Logging-only — no recreation/lock/teardown (self-heal task's scope); /v1/fetch and /health responses byte-identical. Spec updated in backend/performance.md.

### Main Changes

- Detailed change bullets were not supplied; see the summary above.

### Git Commits

| Hash | Message |
|------|---------|
| `7b3752b` | (see git log) |

### Testing

- Validation was not recorded for this session.

### Status

[OK] **Completed**

### Next Steps

- None - task complete


## Session 8: SPA price extraction: wait for JS-rendered content

**Date**: 2026-08-07
**Task**: SPA price extraction: wait for JS-rendered content
**Branch**: `spa-price-extraction`

### Summary

Root-caused woolworths create-rollback (status=unavailable): Angular SPA injects price after domcontentloaded, so page.content() snapped an empty shell and the AI reported available:false. networkidle experimentally still returned 0 body text. Added a generic content-stabilization wait in camoufox/server.py (RENDER_WAIT_SECONDS=8, RENDER_MIN_TEXT_LEN=200 floor to avoid chrome-stub false-stabilize, RENDER_STABLE_SECONDS=1). E2E: SPA PDP returns ok:true with product name + $39.99; paknsave still extracts. Spec updated in backend/performance.md. No host branching, no API change.

### Main Changes

- Detailed change bullets were not supplied; see the summary above.

### Git Commits

| Hash | Message |
|------|---------|
| `4ebc8bc` | (see git log) |

### Testing

- Validation was not recorded for this session.

### Status

[OK] **Completed**

### Next Steps

- None - task complete


## Session 9: Finish UI professional polish + repo/issues links

**Date**: 2026-08-08
**Task**: Finish UI professional polish + repo/issues links
**Branch**: `main`

### Summary

Completed the Professional UI polish task: heavier visual redesign (AppShell with sticky nav + bottom footer, PageHeader pattern, Card/Badge/StatusPill primitives, calmer slate surfaces + subtle cool accent tokens in light+dark), dependency-free monogram brand mark, and app footer with i18n'd repo + issues links (target=_blank, rel=noopener noreferrer) on all authenticated pages plus a compact equivalent on login. Final trellis-check verified AC1-AC10 (8 static criteria PASS, AC1/AC5 visual-only for human); typecheck + lint clean, en/zh dictionary parity 174=174. Working tree was already clean — code was merged via PR #9 (commit 534b1ca). Archived the task and recorded the journal.

### Main Changes

- Detailed change bullets were not supplied; see the summary above.

### Git Commits

| Hash | Message |
|------|---------|
| `534b1ca` | (see git log) |
| `9c3b195` | (see git log) |

### Testing

- Validation was not recorded for this session.

### Status

[OK] **Completed**

### Next Steps

- None - task complete


## Session 10: On-demand camoufox browser lifecycle

**Date**: 2026-08-12
**Task**: On-demand camoufox browser lifecycle
**Branch**: `main`

### Summary

Replaced the camoufox sidecar's always-on Firefox (eager lifespan launch, ~823 MiB idle) with a lazy lifecycle: browser launches on the first fetch via single-flight double-checked locking on an asyncio.Lock, and is torn down after a configurable idle timeout (BROWSER_IDLE_TIMEOUT_SECONDS, default 300s, env CAMOUFOX_IDLE_TIMEOUT_SECONDS) by an idle-watcher task when no fetches are in-flight. /health now returns 200 {status:ok, browser:ready|absent} so the entrypoint boot gate passes without a resident browser. Anti-detect capability unchanged (same AsyncCamoufox headless linux config). Verified on the 1.95GB image: idle RAM 823->310 MiB (~500 MiB saved), browser absent at boot, lazy-launched on fetch, reaped after idle, single-flight confirmed across two concurrent fetches. Also added the NAS footprint-reduction backlog cataloging all Tier A-D candidate improvements for later pickup, and a performance.md spec note documenting the lazy lifecycle contract.

### Main Changes

- Detailed change bullets were not supplied; see the summary above.

### Git Commits

| Hash | Message |
|------|---------|
| `d879392` | (see git log) |

### Testing

- Validation was not recorded for this session.

### Status

[OK] **Completed**

### Next Steps

- None - task complete


## Session 11: Throttle OpenCode Zen extraction (429 fix)

**Date**: 2026-08-13
**Task**: Throttle OpenCode Zen extraction (429 fix)
**Branch**: `main`

### Summary

Added a process-wide pLimit(1) + 2s min-interval + 429 exponential-backoff throttle around both generateText call sites in aiExtractPrice so free-tier Zen 429s stop failing scheduler ticks and add-product. Disabled the AI SDK default retries (maxRetries: 0 via generateTextThrottled) so they cannot burst the quota before our backoff runs. Introduced a thin ./ai-sdk re-export so unit tests can mock generateText (Vite externalizes packages/prices/node_modules/ai, making vi.mock('ai') a no-op). Added AI_EXTRACT_CONCURRENCY (default 1) and AI_EXTRACT_MIN_INTERVAL_MS (default 2000) env knobs in env.ts and .env.example. New tests/unit/ai-extract.test.ts asserts overlapping extracts serialize and a first-call 429 is retried then succeeds. vitest.config.ts moved resolve.alias to vite-level so @iris/utils etc. resolve in unit tests. Updated .trellis/spec/backend/ai-sdk-integration.md with a 7-section Scenario contract (signatures, env table, error matrix, good/base/bad, tests, wrong vs correct) plus the ai-sdk mockability gotcha, and added a cross-reference in performance.md. trellis-check passed all ACs; typecheck, lint, unit + sidecar-fetch tests green. Merged via PR #15.

### Main Changes

- Detailed change bullets were not supplied; see the summary above.

### Git Commits

| Hash | Message |
|------|---------|
| `377431c` | (see git log) |

### Testing

- Validation was not recorded for this session.

### Status

[OK] **Completed**

### Next Steps

- None - task complete


## Session 12: Image loading pipeline improvements

**Date**: 2026-08-16
**Task**: Image loading pipeline improvements
**Branch**: `feat/image-loading-improvements`

### Summary

Hardened the server-side product image pipeline: added a shared retryWithBackoff helper used by both fetch-page and extract-image; added magic-byte validation (JPEG/PNG/GIF/WebP/AVIF) so unknown or mismatched content types return null instead of silently writing .jpg; bounded image-download concurrency with a module-level pLimit(3); dropped SVG from both downloader and serve endpoint to close the same-origin XSS vector. 18 new unit tests; lint/typecheck/build clean. Branched, committed, and pushed as feat/image-loading-improvements.

### Main Changes

- Detailed change bullets were not supplied; see the summary above.

### Git Commits

| Hash | Message |
|------|---------|
| `d6f8877` | (see git log) |

### Testing

- Validation was not recorded for this session.

### Status

[OK] **Completed**

### Next Steps

- None - task complete


## Session 13: Dark-mode recolor gold/amber + PR

**Date**: 2026-08-18
**Task**: Dark-mode recolor gold/amber + PR
**Branch**: `feat/dark-mode-recolor`

### Summary

Completed 08-17-dark-mode-recolor: amber/gold accents, stone neutrals, accent-strong, rainbow-arc logo. Spec updated. Branch feat/dark-mode-recolor pushed; PR 21 opened. AC1-7 verified; AC8 manual visual remaining.

### Main Changes

- Detailed change bullets were not supplied; see the summary above.

### Git Commits

| Hash | Message |
|------|---------|
| `20d9551` | (see git log) |
| `aa65e19` | (see git log) |
| `52acdae` | (see git log) |

### Testing

- Validation was not recorded for this session.

### Status

[OK] **Completed**

### Next Steps

- None - task complete


## Session 14: Price chart daily gap fill

**Date**: 2026-08-18
**Task**: Price chart daily gap fill
**Branch**: `feat/price-chart-daily-fill`

### Summary

Committed and pushed feat/price-chart-daily-fill: expanded change-point history to a continuous daily series, switched to a stepped AreaChart with gradient fill, and added chart area CSS variables for light/dark themes.

### Main Changes

- Detailed change bullets were not supplied; see the summary above.

### Git Commits

| Hash | Message |
|------|---------|
| `1c46412` | (see git log) |

### Testing

- Validation was not recorded for this session.

### Status

[OK] **Completed**

### Next Steps

- None - task complete


## Session 15: Retry transient 503 from AI provider

**Date**: 2026-08-20
**Task**: Retry transient 503 from AI provider
**Branch**: `main`

### Summary

Kogan product creates were rolling back with 'Service Unavailable' on the preloaded-html AI extraction path. Root cause: Zen's DeepSeek free tier intermittently returns HTTP 503 under load (confirmed by replaying the exact Kogan request — 200 OK, correct $469 NZD extraction). The retry predicate in ai-extract.ts only matched 429/'rate limit', so 503 threw on the first attempt with no backoff. Broadened isRetryableError to cover 502/503/504 (on status and statusCode), honor the AI SDK's isRetryable flag, and match 'service unavailable'/'bad gateway'/'gateway timeout' in messages. Renamed the warn log to 'Transient AI provider error, retrying' and added the error message. Added 503-retry and 400-no-retry unit tests. Did not touch the firecrawl task — this was an incidental bugfix.

### Main Changes

- Detailed change bullets were not supplied; see the summary above.

### Git Commits

| Hash | Message |
|------|---------|
| `01a2191` | (see git log) |

### Testing

- Validation was not recorded for this session.

### Status

[OK] **Completed**

### Next Steps

- None - task complete


## Session 16: Migrate price extraction to argus /v1/extract-price

**Date**: 2026-08-25
**Task**: Migrate price extraction to argus /v1/extract-price
**Branch**: `main`

### Summary

Removed iris's entire AI extraction layer: checkPrice now calls argus POST /v1/extract-price (JSON-LD first, LLM fallback in argus). New extract-price.ts client (bearer auth, pLimit(5), per-reason retry policy); images now derive from the returned JSON-LD Product node; deleted ai-extract/ai-sdk/fetch-page + AI_* env vars + ai-sdk deps; dropped global_settings.ai* x6 and user_settings.aiModelOverride via migration 0003 (validated on old-shape DB); trimmed settings/admin API+UI. QA pass fixes: positive-price guard (Number('')==0 regression), 120s timeout for AI-fallback worst case, 4xx fail-fast, dead-code removal, +5 tests. Debugged live Docker setup: ARGUS_BASE_URL must use host.docker.internal from inside containers (added compose host-gateway extra_hosts).

### Main Changes

- Detailed change bullets were not supplied; see the summary above.

### Git Commits

| Hash | Message |
|------|---------|
| `898be53` | (see git log) |
| `6e51866` | (see git log) |
| `8c50395` | (see git log) |

### Testing

- Validation was not recorded for this session.

### Status

[OK] **Completed**

### Next Steps

- None - task complete


## Session 17: Batch of 10 low-priority fixes (single PR #45)

**Date**: 2026-08-26
**Task**: Batch of 10 low-priority fixes (single PR #45)
**Branch**: `main`

### Summary

Implemented all 10 low-priority tasks from .trellis/tasks/08-25-low-*/ and bundled them into one PR (#45, merged). Backend/infra: explicit return types in users.ts queries; dropped build-time ARGUS_API_TOKEN Docker placeholder; force-exit timeout on graceful shutdown (SHUTDOWN_FORCE_EXIT_MS); structured logging for SMTP send failures. API: allow clearing the Telegram bot token via null sentinel + Clear-token button; disambiguate check-now page-not-found message. Frontend: reset AddProductForm banner on submit; reset ProductDetailPage check-now state across :id changes; split ProductEditForm pause/resume pending from Save; make TelegramHelpTooltip touch + AT friendly (click/Enter/Space toggle, aria-describedby, Escape, outside-click). Added tests for the clear-token, pending-split, and tooltip behaviors. All 171 tests pass; typecheck and lint green across all packages.

### Main Changes

- Detailed change bullets were not supplied; see the summary above.

### Git Commits

| Hash | Message |
|------|---------|
| `985c684` | (see git log) |
| `405d619` | (see git log) |
| `0207cd6` | (see git log) |
| `07b6292` | (see git log) |
| `605c2f5` | (see git log) |
| `9c6c556` | (see git log) |
| `5c33dec` | (see git log) |
| `8941ff0` | (see git log) |
| `a9f3bb2` | (see git log) |
| `f002cd1` | (see git log) |

### Testing

- Validation was not recorded for this session.

### Status

[OK] **Completed**

### Next Steps

- None - task complete


## Session 18: fix(web): break infinite render loop in ProductDetailPage

**Date**: 2026-08-31
**Task**: fix(web): break infinite render loop in ProductDetailPage
**Branch**: `fix/product-detail-checknow-reset-loop`

### Summary

Diagnosed the 'Something went wrong' crash on the product details page (React error #185, infinite render loop) using the user's browser console stack trace. Root cause: commit 8941ff0 added useEffect(() => checkNow.reset(), [id, checkNow]) — MutationObserver.reset() always rebuilds a fresh result object and notifies subscribers, so the checkNow dep changed every render → effect → reset() → notify → … → React #185, caught by ErrorBoundary. Fix: depend on [id] only (checkNow.reset is a stable React Query method). Added a regression test using the real useMutation that asserts the fixed [id] deps stabilize (1 effect run) and the buggy [id, checkNow] deps loop (>10). jsdom does not throw #185 itself but the loop is fully observable via render/effect counts. Verified typecheck, lint, and full 173-test suite pass. Branch fix/product-detail-checknow-reset-loop pushed to origin.

### Main Changes

- Detailed change bullets were not supplied; see the summary above.

### Git Commits

| Hash | Message |
|------|---------|
| `d04086d` | (see git log) |

### Testing

- Validation was not recorded for this session.

### Status

[OK] **Completed**

### Next Steps

- None - task complete


## Session 19: Fix scheduler auto-refresh disabled by NODE_ENV in stack deploy

**Date**: 2026-09-07
**Task**: Fix scheduler auto-refresh disabled by NODE_ENV in stack deploy
**Branch**: `main`

### Summary

Iris prices hadn't auto-refreshed for 5 days. Root cause: the in-process scheduler only starts when NODE_ENV=production (apps/web/server.ts:startSchedulerSafely), but docker-compose.stack.yml injected env via env_file:.env with no NODE_ENV override, and the shipped .env defaults to NODE_ENV=development — so the NAS container booted healthy and served the UI while the scheduler silently never ticked. Verified schema/due-query logic (unix-seconds integer vs unixepoch()) was correct; the bug was purely the env gating. Fix: pin NODE_ENV=production in docker-compose.stack.yml (mirrors docker-compose.yml) and make the dev-skip path log a warn instead of returning silently. Noted operational fix for the NAS (.env NODE_ENV=production + recreate).

### Main Changes

- Detailed change bullets were not supplied; see the summary above.

### Git Commits

| Hash | Message |
|------|---------|
| `fa7a880` | (see git log) |

### Testing

- Validation was not recorded for this session.

### Status

[OK] **Completed**

### Next Steps

- None - task complete


## Session 20: Patch all known pnpm audit vulnerabilities

**Date**: 2026-09-08
**Task**: Patch all known pnpm audit vulnerabilities
**Branch**: `fix/security-vulnerabilities`

### Summary

Found and fixed all 17 vulnerabilities (8 high, 8 moderate, 1 low) reported by pnpm audit. Bumped direct deps: drizzle-orm ^0.44.0->^0.45.2 (SQL injection) across api/auth/database/prices, nodemailer ^6.9.0->^10.0.0 with @types/nodemailer dropped (v10 ships bundled types) fixing 7 SMTP/DoS/TLS advisories. Added transitive overrides to pnpm-workspace.yaml (pnpm 11 ignores pnpm.overrides in package.json): postcss ^8.5.23, sharp ^0.35.0, nanoid ^3.3.18, js-yaml ^4.3.1, esbuild ^0.25.3 (dedupes stale 0.18.20 from drizzle-kit's @esbuild-kit). Verified: pnpm audit clean, pnpm -r typecheck passes all 6 projects, drizzle-kit generate works with esbuild override. Pushed to origin/fix/security-vulnerabilities.

### Main Changes

- Detailed change bullets were not supplied; see the summary above.

### Git Commits

| Hash | Message |
|------|---------|
| `3be53fe` | (see git log) |

### Testing

- Validation was not recorded for this session.

### Status

[OK] **Completed**

### Next Steps

- None - task complete


## Session 21: ponytail-audit: apply dedupe + stdlib + drop dotenv cuts

**Date**: 2026-09-11
**Task**: ponytail-audit: apply dedupe + stdlib + drop dotenv cuts
**Branch**: `refactor/ponytail-audit-cuts`

### Summary

Repo-wide over-engineering audit; applied 5 of 6 ranked findings on branch refactor/ponytail-audit-cuts: (1) stdlib base64DecodedLength -> Buffer.byteLength; (2) dedupe sleep across retry/extract-price; (3) dedupe asRecord -> @iris/utils/lib/objects; (4) native dotenv -> process.loadEnvFile, drop dotenv dep, engines.node>=20.12; (6) consolidate formatRelativeTime -> @iris/utils/lib/format (Intl); web keeps em-dash wrapper, summary test updated to Intl output. Left finding #5 (NotificationChannel registry) as intentional R11/R12 extensibility. Net -82 lines, -2 deps. Opened PR #51. Gates green: typecheck, lint, 190 tests, vite build, esbuild server/migrate bundles.

### Main Changes

- Detailed change bullets were not supplied; see the summary above.

### Git Commits

| Hash | Message |
|------|---------|
| `784a8a1` | (see git log) |

### Testing

- Validation was not recorded for this session.

### Status

[OK] **Completed**

### Next Steps

- None - task complete


## Session 22: Align workspace esbuild version
<!-- trellis-session: v=2 fp=c8efdb878e465fb3 -->

**Date**: 2026-12-16
**Task**: Align workspace esbuild version
**Branch**: `fix/align-esbuild-override`

### Summary

Aligned the pnpm workspace esbuild override and lockfile to ^0.28.2, rebuilt server and migration bundles, and validated the workspace. Docker build succeeded but container boot is blocked by the pre-existing CRLF entrypoint issue; pnpm audit still reports a moderate transitive semver advisory. Archived the task per the requested finish-work flow.

### Main Changes

- Updated pnpm-workspace.yaml override and dependency spec; frozen lockfile now resolves esbuild 0.28.2.

### Git Commits

| Hash | Message |
|------|---------|
| `a3d743a` | fix(deps): align esbuild override with package ranges |

### Testing

- [OK] Frozen install, server/migrator bundles, typecheck, lint, 218 tests, workspace build, server HTTP smoke, Docker image build passed.

### Status

[OK] **Completed**

### Next Steps

- Address CRLF line endings in docker-entrypoint.sh so container can boot; separately evaluate existing semver audit advisory.


## Session 23: Add Docker runtime smoke test
<!-- trellis-session: v=2 fp=7f59b458afaae1de -->

**Date**: 2026-12-16
**Task**: Add Docker runtime smoke test
**Branch**: `main`

### Summary

Added scripts/docker-smoke.sh to verify container boot, migration, healthcheck, SPA assets, non-root user and restart idempotency; fixed the CRLF entrypoint bug on Windows checkouts via .gitattributes and Dockerfile normalization; documented the smoke flow. PR #81 merged and the task was archived.

### Main Changes

- Added scripts/docker-smoke.sh with cleanup, --build/--keep/--dry-run flags and throwaway smoke env.
- Pinned *.sh to LF in .gitattributes; Dockerfile strips CR from the entrypoint before chmod.
- Documented the runtime smoke flow in docs/qnap-deployment.md and the deployment spec.

### Git Commits

| Hash | Message |
|------|---------|
| `17eec49` | test(docker): add container runtime smoke script and LF-safe entrypoint |

### Testing

- [OK] sh scripts/docker-smoke.sh --image iris:2.0.0 --build (WSL) PASS; typecheck, lint, 218 tests, build pass; audit shows only pre-existing moderate semver advisory.

### Status

[OK] **Completed**

### Next Steps

- Pick the next maintenance child task (dependabot security fixes or Argus acceptance workflow).


## Session 24: Enable Dependabot security updates
<!-- trellis-session: v=2 fp=58459a82fe1dfc24 -->

**Date**: 2026-12-16
**Task**: Enable Dependabot security updates
**Branch**: `main`

### Summary

Enabled GitHub automated security fixes and documented the Dependabot governance split between repository settings and dependabot.yml. Dependabot opened PR #82 for the existing semver advisory. PR #83 merged and the task was archived.

### Main Changes

- Enabled repos/eNkru/iris automated-security-fixes (enabled=true, paused=false).
- Documented both Dependabot controls, verification/rollback commands and the known semver alert.

### Git Commits

| Hash | Message |
|------|---------|
| `5be2b5d` | docs(deps): enable Dependabot security updates and document governance |

### Testing

- [OK] GET automated-security-fixes enabled=true; typecheck, lint, 218 tests pass; no lockfile changes.

### Status

[OK] **Completed**

### Next Steps

- Start the last maintenance child task: argus-acceptance-test-workflow.


## Session 25: Add Argus acceptance preflight and docs
<!-- trellis-session: v=2 fp=27614f7c6358ab3b -->

**Date**: 2026-12-16
**Task**: Add Argus acceptance preflight and docs
**Branch**: `main`

### Summary

Added an Argus acceptance preflight runner with distinct failure exit codes and secret-safe output, unit tests for all failure/healthy paths, and documentation/spec coverage for local runs and future CI opt-in. PR #88 merged and the task was archived.

### Main Changes

- Added scripts/argus-acceptance-preflight.mjs and test:acceptance:check; test:acceptance now runs preflight before vitest.
- Added 6 unit tests covering missing token, invalid URL, unreachable, timeout, unhealthy and healthy paths without leaking the token.
- Added docs/acceptance-testing.md and .trellis/spec/shared/testing.md; updated README files and .env.example.

### Git Commits

| Hash | Message |
|------|---------|
| `f4f3bd5` | test(acceptance): add Argus preflight and document live test workflow |

### Testing

- [OK] pnpm test (22 files / 224 tests), typecheck, lint, build pass; preflight exits 2/3 for missing token/unreachable; live Argus run not executed and documented.

### Status

[OK] **Completed**

### Next Steps

- Review remaining Dependabot PRs (#82 semver security bump plus grouped majors) and decide whether to archive parent maintenance-backlog task.


## Session 26: Close maintenance backlog after Dependabot merges
<!-- trellis-session: v=2 fp=70b7472ff33d3ba9 -->

**Date**: 2026-12-16
**Task**: Close maintenance backlog after Dependabot merges
**Branch**: `main`

### Summary

Merged Dependabot PR #82 (semver 7.8.5 → 7.8.6, resolves the moderate ReDoS advisory) and #84 (hono 5.0.2, tsx 4.23.16). pnpm audit is now clean, Dependabot alerts are 0, and the parent maintenance-backlog task was archived after final integration checks passed.

### Main Changes

- Merged #82 and #84; left major Dependabot PRs #85/#86/#87 open for separate compatibility review.
- Ran final integration checks: frozen install, typecheck, lint, 224 tests, build, audit clean.
- Archived 12-16-maintenance-backlog (4/4 children done), leaving no active Trellis tasks.

### Git Commits

| Hash | Message |
|------|---------|
| `241d52b` | Merge pull request #84 from eNkru/dependabot/npm_and_yarn/minor-and-patch-0f517cc57c |

### Testing

- [OK] pnpm install --frozen-lockfile, pnpm -r typecheck, pnpm -r lint, pnpm test (22 files / 224 tests), pnpm -r build pass; pnpm audit reports no known vulnerabilities; open Dependabot alerts = 0.

### Status

[OK] **Completed**

### Next Steps

- Triage remaining major Dependabot PRs (#85 better-sqlite3 13, #86 vitest 5, #87 jest-dom 8) as separate compatibility tasks.


## Session 27: Upgrade majors: better-sqlite3 13 and vitest 5 + jest-dom 8
<!-- trellis-session: v=2 fp=66065338f7156e43 -->

**Date**: 2026-12-16
**Task**: Upgrade majors: better-sqlite3 13 and vitest 5 + jest-dom 8
**Branch**: `main`

### Summary

Merged Dependabot major upgrades via PRs #90 and #89; resolved lockfile conflict, verified main, closed Dependabot PRs, archived parent and child tasks.

### Main Changes

- better-sqlite3 12.11.1 -> 13.2.0; removed obsolete Dockerfile bindings/file-uri-to-path COPY lines
- vitest 4.1.12 -> 5.1.2 and jest-dom 7.0.1 -> 8.0.0; updated pnpm-workspace vitest override and regenerated combined lockfile
- Updated dependencies.md and deployment.md specs; archived 12-16-upgrade-vitest-5-jest-dom-8, 12-16-upgrade-better-sqlite3-13, and 12-16-upgrade-major-dependencies

### Git Commits

| Hash | Message |
|------|---------|
| `afc31b0` | chore(deps): upgrade better-sqlite3 to 13 |
| `844f639` | Merge branch 'main' into chore/upgrade-vitest-5-jest-dom-8 |
| `d979c41` | Merge pull request #90 from eNkru/chore/upgrade-better-sqlite3-13 |
| `2d57cf2` | Merge pull request #89 from eNkru/chore/upgrade-vitest-5-jest-dom-8 |

### Testing

- [OK] pnpm install --frozen-lockfile, pnpm -r typecheck, pnpm -r lint, pnpm test (22 files / 224 tests), pnpm -r build, pnpm audit (clean)
- [OK] WSL sh scripts/docker-smoke.sh --build -> PASS for iris:2.0.0
- [OK] Legacy v12 SQLite DB opens under v13 with no pending migrations and integrity_check ok

### Status

[OK] **Completed**

### Next Steps

- No active tasks; pick next backlog item or wait for Dependabot updates (jsdom 31, TypeScript 7, Node types 26 majors remain deferred).


## Session 28: Anthropic editorial design refresh
<!-- trellis-session: v=2 fp=d10e9a4a0d63e003 -->

**Date**: 2026-12-17
**Task**: Anthropic editorial design refresh
**Branch**: `feat/anthropic-design-refresh`

### Summary

Implemented the warm editorial frontend redesign, previewed signed-in pages across themes and mobile, and opened PR #91.

### Main Changes

- Archived upstream design analysis with attribution/license and applied its tokens to the Iris frontend; brand mark is monochrome.
- Updated frontend CSS/component specs and archived the completed task.

### Git Commits

| Hash | Message |
|------|---------|
| `a982b7f` | feat(web): refresh UI with editorial design system |

### Testing

- [OK] pnpm -r typecheck; pnpm -r lint; pnpm test (224); pnpm -r build.

### Status

[OK] **Completed**

### Next Steps

- Review and merge PR #91.


## Session 29: Bundle local fonts for consistent typography
<!-- trellis-session: v=2 fp=58e32d7845c03d91 -->

**Date**: 2026-12-17
**Task**: Bundle local fonts for consistent typography
**Branch**: `feat/bundled-local-fonts`

### Summary

Bundled local variable WOFF2 fonts for Inter, Source Serif 4, and JetBrains Mono, updated SVG chart typography and frontend specs, verified tests/build and opened PR #92.

### Main Changes

- Added three locally served fonts with SIL OFL notices and attribution; the design utility roles now load identical faces across devices.
- Opened PR #92 for review; did not rebuild/export the NAS image.

### Git Commits

| Hash | Message |
|------|---------|
| `ad62b0c` | fix(web): bundle fonts for consistent typography |

### Testing

- [OK] pnpm -r typecheck; pnpm -r lint; pnpm test (224); pnpm --filter @iris/web build; verified dist/fonts files and live font loading.

### Status

[OK] **Completed**

### Next Steps

- Review PR #92, then rebuild/export the NAS image separately if desired.
