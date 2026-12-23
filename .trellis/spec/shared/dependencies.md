# Dependencies & Versions

> Adjust versions to your project. These represent a known-working combination as of the time of writing. Pin or widen ranges to match your stability requirements.

---

## Runtime Environment

| Dependency | Version | Description |
|------------|---------|-------------|
| Node.js | >=20 | JavaScript runtime |
| pnpm | ^10.x | Package manager |

---

## Core Framework

| Package | Version | Description |
|---------|---------|-------------|
| vite | ^6.x | SPA build tool (replaces Next.js) |
| hono | ^4.x | Production HTTP server (replaces Next.js runtime) |
| react | ^19.x | UI library |
| react-dom | ^19.x | React DOM renderer |
| react-router | ^7.x | Client-side routing (replaces Next App Router) |
| typescript | ^5.x | TypeScript language |
| esbuild | ^0.28.x | Server and migration bundles; the workspace override must match this range |
| tsx | ^4.x | Dev-time TS execution for server.ts |

---

## Backend

### API Layer

| Package | Version | Description |
|---------|---------|-------------|
| hono | ^4.x | Lightweight web framework |
| @orpc/server | ^1.x | oRPC server implementation |
| @orpc/client | ^1.x | oRPC client |
| @orpc/zod | ^1.x | oRPC Zod integration |
| @orpc/openapi | ^1.x | OpenAPI schema generation |
| zod | ^4.x | Schema validation |

### Database

| Package | Version | Description |
|---------|---------|-------------|
| better-sqlite3 | ^13.2.x | SQLite native driver; 13.x bundles platform prebuilds (`prebuilds/*.node`) and drops the `bindings` / `file-uri-to-path` / `prebuild-install` dependencies |
| drizzle-orm | ^0.44.x | TypeScript ORM |
| drizzle-kit | ^0.31.x | Drizzle CLI tools |
| drizzle-zod | ^0.8.x | Drizzle + Zod integration |
| pg | ^8.x | PostgreSQL client |

### Authentication

| Package | Version | Description |
|---------|---------|-------------|
| better-auth | ^1.x | Authentication library |

### Caching & Queue

| Package | Version | Description |
|---------|---------|-------------|
| @upstash/redis | ^1.x | Redis client (Upstash) |
| @upstash/qstash | ^2.x | Message queue |

---

## AI Integration

| Package | Version | Description |
|---------|---------|-------------|
| ai | removed 2026-08-25 | Price extraction moved to the argus service |


---

## Frontend

### UI Components

| Package | Version | Description |
|---------|---------|-------------|
| @radix-ui/* | latest | Headless UI primitives |
| lucide-react | ^0.x | Icon library |
| cmdk | ^1.x | Command palette |
| sonner | ^2.x | Toast notifications |

### Styling

| Package | Version | Description |
|---------|---------|-------------|
| tailwindcss | ^4.x | Utility-first CSS (v4 config format) |
| @tailwindcss/postcss | ^4.x | PostCSS plugin |
| tailwind-merge | ^3.x | Tailwind class merging |
| class-variance-authority | ^0.7.x | Variant management |
| clsx | ^2.x | Class name utility |

### State Management

| Package | Version | Description |
|---------|---------|-------------|
| @tanstack/react-query | ^5.x | Data fetching & caching |
| @orpc/tanstack-query | ^1.x | oRPC + React Query bridge |
| nuqs | ^2.x | URL state management |
| react-hook-form | ^7.x | Form state management |
| @hookform/resolvers | ^5.x | Form validation resolvers |

### Internationalization

| Package | Version | Description |
|---------|---------|-------------|
| next-intl | ^4.x | Next.js i18n |

### Utilities

| Package | Version | Description |
|---------|---------|-------------|
| date-fns | ^4.x | Date utilities |
| es-toolkit | ^1.x | Utility functions |
| nanoid | ^5.x | ID generation |
| p-limit | ^7.x | Concurrency control |

---

## Monitoring & Logging

| Package | Version | Description |
|---------|---------|-------------|
| @sentry/nextjs | ^10.x | Error tracking |

---

## Development Tools

### Build & Bundling

| Package | Version | Description |
|---------|---------|-------------|
| turbo | ^2.x | Monorepo build system |
| tsx | ^4.x | TypeScript executor |

### Code Quality

| Package | Version | Description |
|---------|---------|-------------|
| @biomejs/biome | ^2.x | Linter & formatter |
| husky | ^9.x | Git hooks |

### Testing

| Package | Version | Description |
|---------|---------|-------------|
| vitest | ^5.1.x | Unit/component/acceptance test runner (paired with @testing-library/jest-dom 8) |
| @testing-library/jest-dom | ^8.0.x | DOM matchers for vitest 5+ only |
| jsdom | ^31.x | Component test DOM environment (requires `engines.node >=22.22.2`) |
| @playwright/test | ^1.x | E2E testing (not currently wired) |

---

## Important Notes

1. **React 19**: Major version with breaking changes from React 18
2. **Next.js 15**: App Router is the primary routing pattern
3. **TailwindCSS 4**: Uses the new v4 configuration format (not `tailwind.config.js`)
4. **Zod 4**: Latest version with improved TypeScript support
5. **Monorepo**: Use `@your-app/*` for internal workspace package references

---

## Updating Dependencies

When updating dependencies:

1. Check compatibility with React 19 and Next.js 15
2. Update pnpm overrides in `pnpm-workspace.yaml` when changing pinned dependencies (e.g. `vitest`, `esbuild`)
3. Run `pnpm install` from the root directory and verify `pnpm install --frozen-lockfile`
4. Run `pnpm -r typecheck`, `pnpm -r lint`, `pnpm test`, `pnpm -r build`

### Vitest 5 + jest-dom 8 binding

`vitest` (root devDependency and `pnpm-workspace.yaml` override) and
`@testing-library/jest-dom` must be upgraded together: jest-dom 8 supports
only vitest >=5, and jest-dom 7 does not support vitest 5. Never merge one
side alone. Verify `pnpm test` (224 tests) and the acceptance preflight (`exit 2`
without `ARGUS_API_TOKEN`) after changing either.

---

## better-sqlite3 13 packaging note

`better-sqlite3` 13.x ships prebuilt addons inside the package (`lib/binding.js`
loads `prebuilds/<platform>-<arch>.node`), has no install script, and declares
only `node-addon-api` (compile-time). The Docker runner must copy ONLY the
`node_modules/.pnpm/better-sqlite3@*/node_modules/better-sqlite3` directory;
copying `bindings` or `file-uri-to-path` fails because those packages are no
longer in the dependency graph. An SQLite 3.53 DB created with v12 opens
cleanly under v13 (SQLite 3.54.1) with no pending migrations.

---

## Dependabot and automated security fixes

Two independent GitHub controls are in play — `.github/dependabot.yml` cannot
toggle the second one:

| Control | Where | What it does |
| --- | --- | --- |
| Dependabot version updates | `.github/dependabot.yml` (repo file) | Weekly npm + GitHub Actions updates: minor/patch grouped into one PR, majors individual, max 5 open PRs. |
| Dependabot security updates (`automated-security-fixes`) | GitHub repository setting (Settings → Code security) | Opens Dependabot PRs for advisories in Dependabot alerts. Not configurable from YAML. |

### Current state (2026-12-16)

- `automated-security-fixes`: **enabled** (`{"enabled":true,"paused":false}`).
- Enabling it does not change the lockfile or current dependency versions; it
  only lets GitHub open security PRs when an advisory matches.
- Known open alert at the time of enabling: GHSA-rfgr-cjwv-66j6 (`semver`
  ReDoS, moderate) reached via `better-sqlite3 → prebuild-install → node-abi`.
  Review any Dependabot PR it produces like any other dependency PR.

### Verify / change the setting

Requires repo admin (the maintainer token has `repo` scope and admin on
`eNkru/iris`). No body is accepted by the PUT endpoint.

```bash
# inspect current state
gh api repos/eNkru/iris/automated-security-fixes
# enable
gh api -X PUT repos/eNkru/iris/automated-security-fixes
# rollback / disable
gh api -X DELETE repos/eNkru/iris/automated-security-fixes
```

Check the governance state after changing it:

```bash
gh pr list --state open
gh api 'repos/eNkru/iris/dependabot/alerts?state=open'
gh run list --branch main --limit 5
```

Version-update behaviour (weekly schedule, grouping, PR limit) stays in
`.github/dependabot.yml`; do not move that policy into API calls or vice versa.

---
