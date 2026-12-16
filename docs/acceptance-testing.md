# Acceptance testing (Argus)

Iris has two test layers:

| Command | What it runs | External dependencies |
| --- | --- | --- |
| `pnpm test` | Hermetic unit + component suites (unit/components projects) | None — no Argus, network or secrets |
| `pnpm test:acceptance:check` | Argus preflight only (token, URL, `/health`) | Live Argus (health endpoint is unauthenticated) |
| `pnpm test:acceptance` | Preflight + `tests/acceptance/**` against a live Argus | Live Argus, `ARGUS_API_TOKEN`, network access to real product pages |

`pnpm test` is the only layer CI runs (`.github/workflows/ci.yml`). Acceptance
tests validate the stable contract between Iris and the Argus service, so they
need a running Argus and real storefronts; they are never part of the default
hermetic suite.

## Local prerequisites

1. **Start Argus** from the argus repository (see its README): `./dev.sh` for
   local development, or `docker compose up` in that repo.
2. **Confirm Argus is healthy** before exporting anything:
   ```bash
   export ARGUS_BASE_URL=http://localhost:8000
   curl -fsS "$ARGUS_BASE_URL/health"   # → {"status":"ok"}
   ```
   `/health` is unauthenticated and reads `ok` as soon as the service is up;
   the Camoufox browser is lazy and may still be starting.
3. **Export a matching token** in the current shell. The token must match one of
   the values in argus's `ARGUS_API_TOKENS`:
   ```bash
   export ARGUS_API_TOKEN='<token matching one of argus ARGUS_API_TOKENS>'
   ```
   Do not pass the token on the command line (it ends up in shell history and
   process listings) and do not commit it. `.env.example` documents the same
   variable; if you keep it in `.env`, source it into the shell instead of
   pasting it into shared terminals.
4. **Network access to the target storefronts** is required. The defaults are:

   | Variable | Default |
   | --- | --- |
   | `ARGUS_BASE_URL` | `http://localhost:8000` |
   | `ARGUS_API_TOKEN` | (none — required) |
   | `PLAIN_URL` | The Warehouse toilet-paper product page |
   | `AKAMAI_URL` | Farmers Sony WH-1000XM5 product page |
   | `ARGUS_HEALTH_TIMEOUT_MS` | `60000` (preflight poll budget) |
   | `ARGUS_HEALTH_REQUEST_TIMEOUT_MS` | `5000` (per `/health` request) |

   Override `PLAIN_URL` / `AKAMAI_URL` to test other pages.

## Running

```bash
# preflight only — useful for checking connectivity/token before a long run
pnpm test:acceptance:check

# preflight + the acceptance suite
pnpm test:acceptance
```

The suite keeps its own bounded health poll (60 s, 5 s per request), a 60 s
per-extraction request timeout and a 45 s per-test timeout. Acceptance failures
stay hard failures rather than being skipped, so a missing external dependency
can never look like a passing suite.

## Failure semantics

`pnpm test:acceptance` runs `scripts/argus-acceptance-preflight.mjs` before
vitest starts. It fails fast with a distinct exit code and an actionable
message, and never prints `ARGUS_API_TOKEN` or sends it to `/health`.

| Exit code | Scenario | Meaning / next step |
| --- | --- | --- |
| `0` | Argus healthy | Preflight passed; vitest starts. |
| `2` | Configuration error | `ARGUS_API_TOKEN` missing, `ARGUS_BASE_URL` invalid, or a non-positive timeout override. Export the token / fix the URL. |
| `3` | Argus unreachable | Connection refused, DNS failure or network error on the first `/health` attempt. Start argus and verify `ARGUS_BASE_URL`. |
| `4` | Health timeout / not ready | A `/health` request timed out, or Argus never returned `{"status":"ok"}` within `ARGUS_HEALTH_TIMEOUT_MS`. Check argus logs and retry. |

Direct `vitest run --project acceptance` bypasses the preflight and falls back to
the suite's `beforeAll` guard (token check + bounded health poll).

## What the acceptance suite asserts

- **Plain (DataDome-protected) page**: `ok: true`, `source` is `jsonld` or `ai`,
  `url` is a string, `available` is a boolean, and a non-null `price` is a
  decimal-normalized string (`/^\d+(\.\d{1,2})?$/`). The JSON-LD path carries a
  non-empty `jsonld` object.
- **Akamai-protected page**: either `ok: true` with a boolean `available`, or a
  classified block (`ok: false`, `reason: "blocked"`, `signature` matching
  `^akamai-`, boolean `retryable`).

The tests deliberately do **not** pin specific prices, product names or page
markup. Storefronts can change products, prices, geo-availability or anti-bot
behaviour; a failure on a live page is an external signal to review, not proof
of an Iris product regression. When a site is temporarily blocked, the Akamai
contract still passes if Argus returns a classified `blocked` result. Treat
these tests as a live integration check to run when touching extraction or the
Argus client — not as a required gate for every PR.

## Security and cleanup

- Never echo the token, paste it into issues/chat, or log it. The preflight
  script only checks that the variable is present; it does not send the token to
  `/health`, and it does not include it in error messages.
- Acceptance tests only send `POST /v1/extract-price` to Argus; they do not
  write to the Iris SQLite database. No containers, volumes or files are
  created — after the run, stop any Argus service you started yourself
  (`Ctrl-C` for `./dev.sh`, `docker compose down` in the argus repo) if you no
  longer need it.

## CI opt-in

Ordinary CI (pull requests, pushes to `main`, manual `workflow_dispatch` on the
existing CI workflow) runs only the hermetic `pnpm test` project. It does not
send `ARGUS_API_TOKEN` and does not touch real storefronts.

The repository currently has no stored Argus secrets/variables, so no opt-in
acceptance job is wired up (a job pointing at `localhost:8000` on a GitHub-hosted
runner would be permanently red). If Argus becomes reachable from CI, add a
separate manually triggered workflow with these constraints:

- trigger: `workflow_dispatch` only (never `pull_request` or `push`)
- `permissions: contents: read`
- `timeout-minutes: 15` plus `concurrency` with `cancel-in-progress: true`
- inject `ARGUS_BASE_URL` from a repository variable and `ARGUS_API_TOKEN` from
  a GitHub Actions secret via `env:`, never via command-line arguments or `echo`
- do not upload preflight/test logs containing environment dumps as artifacts
- a missing secret or unreachable Argus must fail the job with the preflight's
  message rather than silently skipping it
