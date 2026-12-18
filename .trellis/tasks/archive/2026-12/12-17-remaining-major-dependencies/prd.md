# Upgrade Remaining Major Dependencies

## Goal

Upgrade remaining major dependencies in separate, independently reviewable child tasks, with compatibility and full workspace gates checked for each one.

## Requirements

- Keep each major bump isolated; do not combine unrelated upgrades.
- Do not weaken strict TypeScript checks or raise the production Node engine floor implicitly.
- Record blockers and revisit triggers for upgrades whose current peer or runtime constraints are incompatible.
- Track each child's PR and merge outcome in this parent task before marking the parent complete.

## Planned Children and Current Outcomes

- TypeScript 5.9.3 → 7.0.2: **blocked; investigation archived** in `.trellis/tasks/archive/2026-12/12-17-upgrade-typescript-7/`. Current `typescript-eslint@8.76.0` peer range is `>=4.8.4 <6.1.0`; revisit when compatible tooling is available.
- jsdom 30.0.1 → 31.3.0: **blocked; investigation archived** in `.trellis/tasks/archive/2026-12/12-17-upgrade-jsdom-31/`. jsdom 31.3.0 requires Node `^22.22.2 || ^24.15.0 || >=26`, while the project promises Node `>=22.22.0`. Do not change the runtime floor without explicit review.
- `p-limit` 6.2.0 → 7.3.3: **merged** via PR #94 (`00701d1`); child record archived at `.trellis/tasks/archive/2026-12/12-17-upgrade-p-limit-7/`. Node engine `>=20` is compatible with the project floor.
- `@types/node` 22.20.1 → 26.6.12: **merged** via PR #95 (`e70b92f`); child record archived at `.trellis/tasks/archive/2026-12/12-17-upgrade-node-types-26/`. Runtime engine stays `>=22.22.0`.
- `@types/better-sqlite3` 7.6.13 → 9.6.0: **merged** via PR #96 (`4798522`); child record archived at `.trellis/tasks/archive/2026-12/12-17-upgrade-better-sqlite3-types-9/`. Runtime better-sqlite3 remains 13.2.x.

## Acceptance Criteria

1. Each implemented child has its own PR and passes its documented validation gates.
2. Blocked children retain explicit technical evidence and revisit conditions, without unsupported version overrides.
3. The parent records merged PRs and a final full-workspace verification after integration.

## Integration Verification (2026-12-18)

All three implemented children are merged into `main`. Post-merge gates were
run on `main` after PR #95 (`e70b92f`) and are recorded in the parent task notes:

| Gate | Result |
| --- | --- |
| `pnpm install --frozen-lockfile` | pass (lockfile consistent) |
| `pnpm -r typecheck` | pass (6 packages) |
| `pnpm -r lint` | pass (6 packages) |
| `pnpm test` | pass (224/224, 22 files) |
| `pnpm -r build` | pass (incl. `apps/web` vite build) |
| `pnpm audit --prod` | no known vulnerabilities |

Resolved versions now coexisting in `pnpm-lock.yaml`: `@types/node@26.6.12`,
`@types/better-sqlite3@9.6.0`, `p-limit@7.3.3`. `engines.node` remains
`>=22.22.0`; no runtime floor change was introduced.

## Out of Scope

- Patch/minor dependency updates (handled by `12-17-patch-minor-dependencies`).
- Unrelated refactors or runtime-engine changes not explicitly reviewed.
