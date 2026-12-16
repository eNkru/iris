# Deployment & Background Scheduler Wiring

Covers running the Vite SPA + Hono server as a single production container with
an in-process background worker (price-check scheduler), Docker deployment, and
the `server.ts` lifecycle hooks that replace the former Next.js
`instrumentation.ts`.

## Architecture (Vite + Hono)

The web app is a **Vite-built SPA** served by a **Hono production server**
(`apps/web/server.ts`). There is no Next.js runtime, no edge runtime, and no
`instrumentation.ts`. The Hono server is the single entry point that:

1. Mounts the better-auth handler at `/api/auth/*`.
2. Mounts the oRPC `RPCHandler` at `/api/rpc/*` with `prefix: "/api/rpc"` and
   `context: { headers: c.req.raw.headers }`.
3. Serves Vite-built static assets from `dist/` (`/assets/*` + SPA fallback).
4. Enforces a server-side auth gate (cookie-presence check) for non-API GETs.
5. Starts the price-check scheduler on boot (production only).
6. Shuts down the scheduler + HTTP server on `SIGTERM`/`SIGINT`.

### server.ts lifecycle

```typescript
const server = serve(
  { fetch: app.fetch, port: 3000 },
  () => {
    logger.info("Server started", { port: 3000 });
    startSchedulerSafely();
  },
);

function shutdown(): void {
  stopScheduler();
  server.close(() => {
    logger.info("Server stopped");
    process.exit(0);
  });
}

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
```

Rules (verified on Vite 6 + Hono 4):

- The scheduler is gated by `NODE_ENV !== "production"` to avoid double-starts
  during dev (Vite HMR re-evaluates modules but `server.ts` is run by `tsx
  watch`, which restarts on save).
- Wrap scheduler startup in try/catch: the app must still boot if the DB is
  down; the loop logs per-tick failures instead of crashing the process.
- `import.meta.url` is **not** available in the esbuild CJS production bundle.
  Use `typeof __dirname !== "undefined"` as a guard to resolve the static root
  in both ESM (dev/tsx) and CJS (production) modes.

## Docker single-container (web + worker)

- One app container runs the Hono web server and the in-process scheduler —
  a single Node process on one volume-backed container. Page fetching runs in
  the external argus service (deployed from the argus repo; iris calls it over
  HTTP with bearer auth).
- The entrypoint runs `db:migrate` (idempotent, Drizzle) on every start so a
  fresh deployment needs only `docker compose up --build -d`.
- `pnpm install --frozen-lockfile` in the Dockerfile requires the lockfile to
  be committed and consistent; run `pnpm install` locally to keep it in sync.
- Pin the pnpm version via corepack matching `packageManager` in package.json:
  `RUN corepack enable && corepack prepare pnpm@<version> --activate`.
- `DATABASE_PATH` build arg and `ARGUS_BASE_URL`/`ARGUS_API_TOKEN` build-time
  placeholders may be required even though the connection is lazy: module-level
  env validation (`getEnv()`) can run during `esbuild` bundling. Compose passes
  them via `build.args`; no real connection happens at build time. The runtime
  token is injected via compose env, never baked into an image layer.
- Healthcheck: expose a public health procedure on the oRPC router and point the
  container healthcheck at its real path
  (`wget -qO- http://localhost:3000/api/rpc/health/check`).
- Build steps: `pnpm --filter @iris/web build` (Vite) +
  `pnpm --filter @iris/web server:build` (esbuild → `dist-server/server.cjs`).
- Entrypoint: `node dist-server/server.cjs` (via `docker-entrypoint.sh`).
  The entrypoint must be LF inside the image; a CRLF copy fails with
  `exec: /usr/local/bin/iris-app-start: not found`. `.gitattributes` pins
  `*.sh` to `eol=lf`, and the runner stage runs `sed -i 's/\r$//'` on
  `/usr/local/bin/iris-app-start` before `chmod +x` for tarball/zip contexts.

### Critical: do NOT `rm -rf apps packages` mid-build

> **Warning**: The Camoufox install step previously ended with
> `rm -rf apps packages` to "keep the layer lean". This **destroys pnpm
> package-level `node_modules` symlinks** (e.g.
> `packages/auth/node_modules/better-auth`). After `COPY . .`, the
> `.dockerignore` excludes `node_modules`, so the symlinks are gone. Vite's
> `resolve.alias` maps `@iris/auth/client` → `packages/auth/src/client.ts`, and
> Rollup then resolves `better-auth/react` from `packages/auth/` — which has no
> `node_modules`. The build fails with:
> `Rollup failed to resolve import "better-auth/react"`.
>
> **Fix**: Do NOT `rm -rf apps packages` in any layer before `COPY . .`. The
> few extra `package.json` stubs add negligible size; the symlinks must survive.

### Docker runtime smoke test

`scripts/docker-smoke.sh` is the repeatable runtime check for the built image
(no CI job, no production secrets):

```bash
scripts/docker-smoke.sh --image iris:2.0.0 [--build] [--keep] [--dry-run]
# Windows: wsl -e bash -lc 'cd /mnt/c/Works/iris && scripts/docker-smoke.sh --build'
```

It starts a throwaway container on a named volume with `NODE_ENV=production`,
`DATABASE_PATH=/app/data/iris.db`, a per-run smoke `BETTER_AUTH_SECRET`, an
unreachable `ARGUS_BASE_URL` and a fake `ARGUS_API_TOKEN`; it never reads
`.env`, never publishes a host port and never contacts argus. Checks:

- entrypoint migrator log + fresh `/app/data/iris.db`, writable by uid 1000
- container reports `healthy` through the compose healthcheck command
  (`wget -qO- http://localhost:3000/api/rpc/health/check`) and that endpoint
  returns `{ success: true, status: "ok" }`
- unauthenticated `GET /` → 302 to `/login?redirectTo=%2F`; `GET /login` → 200
  SPA HTML; one fingerprinted `/assets/*.js` → 200
- runs as non-root `node` (uid 1000)
- `docker restart` logs `no pending migrations` and keeps the
  `__drizzle_migrations` row count unchanged
- container and volume are removed on exit; failure prints `docker logs`

The [QNAP deployment guide](../../../docs/qnap-deployment.md#runtime-smoke-test-recommended-before-shipping)
documents the same procedure for operators.

## Compose topology

- `app` (build `.`), one `iris-data` volume mounted at `/app/data`. The
  argus service is NOT part of this compose file — it deploys from its own
  repo and is reached over the network.
- The entrypoint applies SQLite migrations, then starts
  `node dist-server/server.cjs`. It does not wait for argus; scrapes retry
  once argus is reachable.
- `DATABASE_PATH=/app/data/iris.db` is an internal container contract;
  `ARGUS_BASE_URL` points outside (default `http://localhost:8000`) and
  `ARGUS_API_TOKEN` must be provided via `.env`.

## Single-image SQLite deployment

Native `better-sqlite3` is a direct server dependency and is externalized from
the esbuild bundle (`--external:better-sqlite3`). Since better-sqlite3 13.x the
package ships its own platform prebuilds (`prebuilds/linux-x64.node`, etc.) and
no longer needs `bindings` / `file-uri-to-path`; the Dockerfile copies only the
`better-sqlite3@*` package directory into the runner's `/app/node_modules`, and
the builder keeps `build-essential`/`python3` only as a fallback for other
native deps. Validate the image with both health endpoints and a full container
restart (`scripts/docker-smoke.sh --build`).
Since the 2026-08-20 argus migration there is no supervisord and no in-image
browser — the container runs exactly one Node process.

### Measured footprint (2026-08-13)

| Metric | Next.js baseline | Vite + Hono | Delta |
|---------|-----------------|-------------|-------|
| Idle container RAM | ~823 MB | **187 MB** | -636 MB (77%) |
| Image size | ~1.95 GB | ~1.96 GB | +10 MB (negligible) |
