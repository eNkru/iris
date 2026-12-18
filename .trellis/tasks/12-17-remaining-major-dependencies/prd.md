# Upgrade Remaining Major Dependencies

## Goal

Upgrade remaining major dependencies in separate, independently reviewable child tasks, with compatibility and full workspace gates checked for each one.

## Requirements

- Keep each major bump isolated; do not combine unrelated upgrades.
- Do not weaken strict TypeScript checks or raise the production Node engine floor implicitly.
- Record blockers and revisit triggers for upgrades whose current peer or runtime constraints are incompatible.
- Track each child's PR and merge outcome in this parent task before marking the parent complete.

## Planned Children and Current Outcomes

- TypeScript 5.9.3 → 7.0.2: **blocked**. Current `typescript-eslint@8.76.0` peer range is `>=4.8.4 <6.1.0`; do not upgrade until compatible tooling is available.
- jsdom 30.0.1 → 31.3.0: **blocked**. jsdom 31.3.0 requires Node `^22.22.2 || ^24.15.0 || >=26`, while the project promises Node `>=22.22.0`. Do not change the runtime floor without explicit review.
- `p-limit` 6.2.0 → 7.3.3: implemented separately; PR #94 open. Node engine `>=20` is compatible with the project floor.
- `@types/node` 22.20.1 → 26.6.12: implemented separately; PR #95 open. Runtime engine stays `>=22.22.0`.
- `@types/better-sqlite3` 7.6.13 → 9.6.0: implemented separately; PR #96 open. Runtime better-sqlite3 remains 13.2.x.

## Acceptance Criteria

1. Each implemented child has its own PR and passes its documented validation gates.
2. Blocked children retain explicit technical evidence and revisit conditions, without unsupported version overrides.
3. The parent records merged PRs and a final full-workspace verification after integration.

## Out of Scope

- Patch/minor dependency updates (handled by `12-17-patch-minor-dependencies`).
- Unrelated refactors or runtime-engine changes not explicitly reviewed.
