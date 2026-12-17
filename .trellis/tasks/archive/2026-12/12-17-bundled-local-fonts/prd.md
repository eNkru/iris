# Bundle Local Fonts for Consistent Typography

## Goal

Render the Iris frontend with the same sans, serif, and monospace families across browsers and self-hosted deployments, rather than relying on different OS-installed fallback fonts.

## Background

The UI follows `docs/design-md/anthropic/DESIGN.md`: Inter substitutes for Anthropic Sans, Source Serif 4 for Anthropic Serif, and JetBrains Mono for Anthropic Mono. Previously `apps/web/src/index.css` only listed these family names followed by platform fallback stacks; the fonts were not present in the repository or Docker image. The price chart's SVG labels also relied on its browser-default font family.

## Requirements

- Bundle local variable WOFF2 files for Inter, Source Serif 4, and JetBrains Mono in the web app's public assets.
- Define local `@font-face` rules and map the app's existing Tailwind sans/serif/mono utility roles to those bundled files.
- Set the price chart SVG to use the app's sans role so chart labels match the interface.
- Include each font's SIL Open Font License notice and source attribution alongside the files.
- Keep the implementation self-hosted: no external font requests, API changes, runtime dependency, or server behavior change.

## Acceptance Criteria

1. A production web build contains all three WOFF2 files under `dist/fonts/` and generated CSS references the local assets.
2. CSS role mappings consistently resolve to bundled Inter, Source Serif 4, and JetBrains Mono before system fallbacks.
3. Chart SVG labels explicitly inherit the UI sans family.
4. License/source notices are present for all bundled font files.
5. Typecheck, lint, all unit/component tests, and web production build pass.

## Out of Scope

- Changing typography sizes, weights, spacing, text, or other visual styling.
- Using proprietary Anthropic font files or any remotely hosted font service.
- Re-exporting the Docker image or changing NAS deployment in this task.

## Decisions

- Use the substitute font families named by the design analysis because the proprietary Anthropic families are unavailable.
- Self-host the font binaries to make rendering consistent across target browsers and offline NAS deployments; retain OFL license texts.
