# Upgrade Node.js Type Definitions to 26

## Goal

Upgrade workspace `@types/node` from 22.20.1 to 26.6.12 while preserving the repository's actual Node runtime support and behavior.

## Background

The repository's engines currently require Node >=22.22.0. `@types/node` 26 describes newer Node APIs than the declared minimum runtime, so type-only compatibility must be checked carefully. This change must not silently raise the runtime floor.

## Requirements

- Upgrade the workspace `@types/node` ranges/resolution to 26.x.
- Keep the declared runtime engine minimum unchanged unless the implementation discovers a concrete API requirement; any runtime-floor change requires a separately reviewed requirement update.
- Fix only verified type incompatibilities while preserving runtime behavior.

## Acceptance Criteria

1. All workspace manifests and lockfile resolve `@types/node` 26.x consistently.
2. `engines.node` remains >=22.22.0 unless an explicit design/PRD change is reviewed first.
3. Workspace typecheck, lint, tests and build pass.
4. Node 22 build/runtime-compatible APIs used by the project remain type-safe; no accidental dependence on Node 26-only runtime APIs is added.
5. Production dependency audit is clean or any existing finding is documented.

## Out of Scope

- Raising the production Node engine floor as part of a typing-only upgrade.
- Other major dependency upgrades.

## Decisions

- Separate the newer type surface from the runtime engine support contract; the type upgrade must not imply a Node runtime upgrade.
