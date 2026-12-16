# Testing Guidelines

Iris separates hermetic tests from live external-service acceptance tests. Keep
that boundary intact when adding tests.

## Test layers

| Command | Scope | Requirements |
| --- | --- | --- |
| `pnpm test` | `tests/unit/**` + `tests/components/**` | Must stay hermetic: no Argus, no real network, no secrets. Runs in CI. |
| `pnpm test:acceptance:check` | Argus preflight (`scripts/argus-acceptance-preflight.mjs`) | Live Argus `/health` and `ARGUS_API_TOKEN`; never echoes or sends the token to `/health`. |
| `pnpm test:acceptance` | Preflight + `tests/acceptance/**` | Live Argus, valid token, network access to real storefronts. |

Never add tests that need external services, the network or secrets to the
unit/components projects. Put them under `tests/acceptance/` so they only run
through `pnpm test:acceptance`.

## Acceptance workflow rules

- **Preflight before vitest.** `pnpm test:acceptance` runs the preflight script
  first and fails with distinct exit codes: `2` config (missing token / invalid
  URL / invalid timeout), `3` unreachable (`/health` network error), `4` health
  timeout or unhealthy within budget. Error messages must be actionable and must
  never include `ARGUS_API_TOKEN`.
- **No silent skip.** Missing token or an unavailable Argus must fail loudly —
  never turn the suite into a skipped/passing run that hides an unverified
  integration.
- **Env only for secrets.** Read `ARGUS_API_TOKEN` from the environment; never
  pass it as a CLI argument, echo it, log it, or write it into artifacts. Tests
  for the preflight live in `tests/unit/argus-acceptance-preflight.test.ts` and
  assert the sentinel token never appears in stdout/stderr and is not sent to
  `/health`.
- **Bounded timeouts.** Keep the health poll bounded (`ARGUS_HEALTH_TIMEOUT_MS`,
  default 60 s; per-request timeout default 5 s), the extraction request timeout
  (60 s) and the per-test timeout (45 s). Do not introduce unbounded waits.
- **Assert contracts, not live content.** Acceptance tests verify the Argus
  `/v1/extract-price` contract (field types, `jsonld`/`ai` source, decimal price
  format, classified `blocked` result with `akamai-*` signature and `retryable`)
  and tolerate page/price/anti-bot variability. Never pin exact prices, product
  names or markup.
- **Documented opt-in for CI.** Ordinary CI runs only `pnpm test`. Any acceptance
  CI job must be manually triggered (`workflow_dispatch`), read-only
  (`permissions: contents: read`), bounded by `timeout-minutes` and
  `concurrency`, inject secrets through `env:` only, and fail (not skip) when the
  secret/service is unavailable. See `docs/acceptance-testing.md`.

## Test toolchain versions

- **vitest 5 + jest-dom 8 are coupled.** `@testing-library/jest-dom` 8 only
  supports vitest >=5; jest-dom 7 does not support vitest 5. Upgrade them in
  the same PR, including the root `pnpm-workspace.yaml` `vitest` override, and
  regenerate `pnpm-lock.yaml` (Dependabot's vitest PR may omit the lockfile).
- Keep `vitest.config.mts` on the `projects` shape (`unit`, `components`,
  `acceptance`) with per-project `resolve.alias`; `projects` do not inherit
  parent aliases.
- Current verified baseline (2026-12-16): vitest 5.1.2, jest-dom 8.0.0,
  22 test files / 224 tests.

## Related docs

- [docs/acceptance-testing.md](../../../docs/acceptance-testing.md) — local
  prerequisites, failure semantics, cleanup, CI opt-in design.
- [docs/argus-api-spec.md](../../../docs/argus-api-spec.md) — mirrored Argus
  `/v1/*` contract.
