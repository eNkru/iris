# Implementation Plan

- [x] Confirm runtime better-sqlite3 remains 13.2.x and type package is dev-only.
- [x] Upgrade only `@types/better-sqlite3` to 9.6.0.
- [x] Run frozen install, workspace typecheck/lint/tests/build and production audit.
- [ ] Commit and open an independent PR.

## Validation

All local gates passed; 22 test files / 224 tests. No database source, schema, runtime dependency, or migration changes were required.
