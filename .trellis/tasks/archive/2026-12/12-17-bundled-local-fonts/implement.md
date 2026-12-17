# Implementation Plan

- [x] Add Inter, Source Serif 4, and JetBrains Mono variable WOFF2 assets with individual SIL Open Font License files and source attribution under `apps/web/public/fonts/`.
- [x] Register local `@font-face` rules and point Tailwind's `font-sans`, `font-serif`, and `font-mono` roles to the bundled files.
- [x] Set the root price-chart SVG font family to the shared UI sans role.
- [x] Update frontend CSS/component specs with local font and chart-label conventions.
- [x] Verify in local preview: signed-in product list and settings; all three faces load and the product list roles match the design analysis.
- [x] Run `pnpm -r typecheck`, `pnpm -r lint`, `pnpm test`, and `pnpm --filter @iris/web build`; verify output fonts and license files.
- [ ] Commit and open a PR; do not rebuild/export the NAS image in this task.
