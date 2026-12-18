# Upgrade p-limit to 7

## Goal

Upgrade `p-limit` from 6.2.0 to 7.3.3 while preserving the price-check pipeline's concurrency behavior and supported Node runtime.

## Background

`p-limit` is used by `packages/prices` to bound concurrent price extraction. The repository requires Node >=22.22.0; p-limit 7 requires Node >=20.19.0, so the declared runtime satisfies its engine requirement. This is a major dependency bump and remains independently reviewable.

## Requirements

- Upgrade only `p-limit` to major 7 and refresh the lockfile.
- Preserve the existing concurrency limit, scheduling, retry and error-propagation behavior.
- Do not bundle unrelated package upgrades or opportunistic refactors.

## Acceptance Criteria

1. The manifest and lockfile resolve p-limit to 7.x, with no p-limit 6 resolution remaining for the workspace dependency.
2. The Node engine requirement is compatible with the repository's declared minimum.
3. Typecheck, lint, unit/component tests and workspace build pass.
4. The price pipeline still enforces its configured concurrency and existing failure behavior; add or adjust a focused test only if the current tests do not cover the changed import/API boundary.
5. Production dependency audit is clean or any pre-existing finding is documented.

## Out of Scope

- Other major upgrades (tracked separately under `12-17-remaining-major-dependencies`).
- Changes to concurrency values or price-check product behavior.

## Decisions

- Upgrade this package alone because it is a small runtime dependency with a compatible Node engine floor and can be verified independently.
