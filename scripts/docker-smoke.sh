#!/bin/sh
# Docker runtime smoke test for the Iris all-in-one image.
#
# Starts a throwaway container from the built image and verifies what an image
# build alone cannot:
#   - docker-entrypoint.sh runs the bundled migrator and creates a fresh SQLite DB
#   - the compose healthcheck endpoint makes the container report `healthy`
#   - GET /api/rpc/health/check returns the expected JSON contract
#   - GET / redirects unauthenticated users to /login?redirectTo=%2F
#   - GET /login returns the SPA shell and its fingerprinted /assets/*.js is 200
#   - the process runs as the non-root `node` user (uid 1000)
#   - /app/data is writable and a restart re-runs migrations idempotently
#
# Only throwaway values are used (per-run smoke BETTER_AUTH_SECRET, unreachable
# Argus URL, fake token). The script never reads .env, never calls a real Argus
# service, and never publishes a host port. The container and volume are
# removed on exit.
#
# Usage:
#   scripts/docker-smoke.sh [--image TAG] [--build] [--keep] [--dry-run]
#
# Run on a host with Docker reachable. On Windows run inside WSL:
#   wsl -e bash -lc 'cd /mnt/c/Works/iris && scripts/docker-smoke.sh --build'

set -eu

ROOT=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)

IMAGE=${IMAGE:-iris:2.0.0}
BUILD=0
KEEP=0
DRY_RUN=0

usage() {
  sed -n '2,25p' "$0" | sed 's/^# \{0,1\}//'
}

while [ $# -gt 0 ]; do
  case "$1" in
    --image)
      [ $# -ge 2 ] || { echo "--image requires a value" >&2; exit 2; }
      IMAGE=$2
      shift 2
      ;;
    --image=*)
      IMAGE=${1#*=}
      shift
      ;;
    --build)
      BUILD=1
      shift
      ;;
    --keep)
      KEEP=1
      shift
      ;;
    --dry-run)
      DRY_RUN=1
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "unknown option: $1 (try --help)" >&2
      exit 2
      ;;
  esac
done

CONTAINER="iris-smoke-$$"
VOLUME="iris-smoke-data-$$"
SMOKE_SECRET="smoke-only-not-a-real-secret-$(date +%s)-0123456789"
ARGUS_URL="http://127.0.0.1:9"
ARGUS_TOKEN="smoke-argus-token-not-real"
HEALTH_CMD="wget -qO- http://localhost:3000/api/rpc/health/check >/dev/null || exit 1"

if [ "$DRY_RUN" = "1" ]; then
  cat <<EOF
dry-run: no Docker commands will run
  image:      $IMAGE
  build:      $([ "$BUILD" = "1" ] && echo "docker build -t $IMAGE $ROOT" || echo "skip (use existing image)")
  container:  $CONTAINER (removed on exit$([ "$KEEP" = "1" ] && echo ", except with --keep"))
  volume:     $VOLUME (removed on exit)
  env:        NODE_ENV=production APP_URL=http://localhost:3000 DATABASE_PATH=/app/data/iris.db
              BETTER_AUTH_SECRET=<ephemeral smoke value> ARGUS_BASE_URL=$ARGUS_URL ARGUS_API_TOKEN=<fake>
  healthcheck: $HEALTH_CMD
  checks:     migration log + iris.db, healthy state, /api/rpc/health/check JSON,
              / redirect -> /login, /login HTML + /assets/*.js, uid 1000 node,
              /app/data writable, restart => no pending migrations and same count
EOF
  exit 0
fi

command -v docker >/dev/null 2>&1 || {
  echo "docker CLI not found on PATH (on Windows run this inside WSL)" >&2
  exit 1
}
docker info >/dev/null 2>&1 || {
  echo "docker daemon is not reachable" >&2
  exit 1
}

if [ "$BUILD" = "1" ]; then
  echo "==> building $IMAGE from $ROOT"
  docker build -t "$IMAGE" "$ROOT"
fi

if ! docker image inspect "$IMAGE" >/dev/null 2>&1; then
  echo "image $IMAGE not found; build it first (docker build -t $IMAGE .) or pass --build" >&2
  exit 1
fi

cleanup() {
  if [ "$KEEP" = "1" ]; then
    echo "==> --keep set: container $CONTAINER and volume $VOLUME left in place"
    return 0
  fi
  docker rm -f "$CONTAINER" >/dev/null 2>&1 || true
  docker volume rm "$VOLUME" >/dev/null 2>&1 || true
}
trap cleanup EXIT

fail() {
  echo "FAIL: $*" >&2
  echo "--- container logs ($CONTAINER) ---" >&2
  docker logs "$CONTAINER" >&2 2>&1 || true
  exit 1
}

wait_healthy() {
  elapsed=0
  while [ "$elapsed" -lt 90 ]; do
    state=$(docker inspect -f '{{.State.Status}}' "$CONTAINER" 2>/dev/null || echo gone)
    health=$(docker inspect -f '{{if .State.Health}}{{.State.Health.Status}}{{else}}none{{end}}' "$CONTAINER" 2>/dev/null || echo none)
    if [ "$health" = "healthy" ]; then
      return 0
    fi
    if [ "$health" = "unhealthy" ]; then
      fail "container reported unhealthy after ${elapsed}s"
    fi
    if [ "$state" != "running" ]; then
      fail "container exited (state=$state) before becoming healthy"
    fi
    sleep 2
    elapsed=$((elapsed + 2))
  done
  fail "container did not become healthy within 90s"
}

count_migrations() {
  docker exec "$CONTAINER" node -e 'const D = require("/app/node_modules/better-sqlite3"); const db = new D("/app/data/iris.db", { readonly: true }); const row = db.prepare("select count(*) as c from __drizzle_migrations").get(); console.log(row.c); db.close();'
}

docker volume create "$VOLUME" >/dev/null

echo "==> starting $CONTAINER from $IMAGE"
docker run -d --name "$CONTAINER" \
  -v "$VOLUME:/app/data" \
  --health-cmd "$HEALTH_CMD" \
  --health-interval 2s \
  --health-timeout 3s \
  --health-retries 15 \
  --health-start-period 5s \
  -e NODE_ENV=production \
  -e APP_URL=http://localhost:3000 \
  -e DATABASE_PATH=/app/data/iris.db \
  -e BETTER_AUTH_SECRET="$SMOKE_SECRET" \
  -e ARGUS_BASE_URL="$ARGUS_URL" \
  -e ARGUS_API_TOKEN="$ARGUS_TOKEN" \
  "$IMAGE" >/dev/null

wait_healthy

echo "==> checking entrypoint migration logs"
docker logs "$CONTAINER" 2>&1 | grep -q "applying SQLite migrations" ||
  fail "entrypoint did not run the migrator"
docker logs "$CONTAINER" 2>&1 | grep -q "applied .* migration" ||
  fail "migrator did not apply migrations to the fresh volume"

echo "==> checking non-root user, writable data dir and SQLite file"
uid=$(docker exec "$CONTAINER" id -u)
user=$(docker exec "$CONTAINER" id -un)
[ "$uid" = "1000" ] || fail "expected uid 1000 (node), got $uid"
[ "$user" = "node" ] || fail "expected user node, got $user"
docker exec "$CONTAINER" sh -c 'test -s /app/data/iris.db' ||
  fail "/app/data/iris.db missing or empty"
docker exec "$CONTAINER" sh -c 'test -w /app/data && touch /app/data/.smoke-write && rm /app/data/.smoke-write' ||
  fail "/app/data is not writable by $user"

migrations_before=$(count_migrations)
[ "${migrations_before:-0}" -gt 0 ] ||
  fail "no rows in __drizzle_migrations (got '$migrations_before')"

echo "==> probing health, auth redirect, /login and fingerprinted asset"
docker exec -i "$CONTAINER" node - <<'NODE' || fail "HTTP probe failed"
(async () => {
  const base = "http://127.0.0.1:3000";

  const health = await fetch(`${base}/api/rpc/health/check`);
  if (health.status !== 200) throw new Error(`health expected 200, got ${health.status}`);
  const body = await health.json();
  // oRPC's RPC protocol wraps the procedure output under `json`.
  const payload = body && typeof body === "object" && "json" in body ? body.json : body;
  if (payload.success !== true || payload.status !== "ok") {
    throw new Error(`unexpected health payload: ${JSON.stringify(body)}`);
  }

  const root = await fetch(`${base}/`, { redirect: "manual" });
  if (root.status !== 302) throw new Error(`GET / expected 302, got ${root.status}`);
  const location = root.headers.get("location") ?? "";
  if (!location.includes("/login") || !location.includes("redirectTo=%2F")) {
    throw new Error(`GET / unexpected redirect: ${location}`);
  }

  const login = await fetch(`${base}/login`);
  if (login.status !== 200) throw new Error(`GET /login expected 200, got ${login.status}`);
  const html = await login.text();
  const assetMatch = html.match(/\/assets\/[^"']+\.js/);
  if (!assetMatch) throw new Error("GET /login HTML has no fingerprinted /assets/*.js");

  const asset = await fetch(base + assetMatch[0]);
  if (asset.status !== 200) throw new Error(`GET ${assetMatch[0]} expected 200, got ${asset.status}`);

  console.log(`probe ok: health=ok redirect=302 asset=${assetMatch[0]}`);
})().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
NODE

echo "==> restarting container to verify migration idempotency"
docker restart "$CONTAINER" >/dev/null
sleep 1
wait_healthy
docker logs "$CONTAINER" 2>&1 | grep -q "no pending migrations" ||
  fail "restart did not report 'no pending migrations'"
migrations_after=$(count_migrations)
[ "$migrations_after" = "$migrations_before" ] ||
  fail "migration count changed after restart ($migrations_before -> $migrations_after)"

if [ "$KEEP" != "1" ]; then
  echo "==> removing smoke container and volume"
  docker rm -f "$CONTAINER" >/dev/null
  docker volume rm "$VOLUME" >/dev/null
  if docker inspect "$CONTAINER" >/dev/null 2>&1; then
    fail "container $CONTAINER still exists after cleanup"
  fi
  if docker volume inspect "$VOLUME" >/dev/null 2>&1; then
    fail "volume $VOLUME still exists after cleanup"
  fi
fi

echo "PASS: Docker runtime smoke test succeeded for $IMAGE"
