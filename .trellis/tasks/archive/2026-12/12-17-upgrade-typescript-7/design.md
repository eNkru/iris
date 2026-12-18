# Design: TypeScript 7 Compatibility Gate

## Boundary

Only TypeScript compiler and compiler-aware lint tooling are in scope. The task must not weaken `strict` settings or silence package peer constraints to force an upgrade.

## Current Constraint

- Workspace TypeScript resolves to 5.9.3; package manifests declare `^5.6.0`.
- Workspace `typescript-eslint` resolves to 8.76.0.
- Its published peer dependency is `typescript >=4.8.4 <6.1.0`.
- The candidate TypeScript 7.0.2 therefore does not satisfy the current linter peer range.

## Decision

Treat implementation as blocked until a stable TypeScript-aware lint toolchain declares support for TypeScript 7. No compiler manifest or lockfile changes should be made before this prerequisite is met. If a compatible toolchain becomes available, upgrade TypeScript and its direct toolchain dependencies together on this isolated branch, then run all workspace gates.

## Verification / Rollback

- Research package metadata with `pnpm view <package>@<version> peerDependencies` before implementation.
- Require frozen install without ignored/bad peer-dependency warnings, full typecheck/lint/test/build, and unchanged strictness.
- If typechecking or lint support is incomplete, revert the isolated dependency changes and retain this blocker note.
