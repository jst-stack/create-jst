# Migrating to JST enforceable contracts

This guide lists the typical repair for each contract category introduced in the major release. Every contract is enabled by default as a hard failure; there is no project-wide switch-off. The only permitted relief is a scoped exception record in `jst.config.ts` (or the file named by `contracts.suppressions.file`) carrying an owner, a reason, and an expiry date.

## 1. Data boundary (`jst/dto-contract`, `jst/transport-boundary`)

Symptom: a `.dto.ts` file exports a type without a schema, a transport shape has no mapper, or a repository returns the raw payload.

- Export a runtime schema next to the DTO: `export const orderSchema = schema({ id: schema.string() })`.
- Add `<name>.mapper.ts` to the owning slice's `model/` directory and return the mapper result instead of the payload.
- Never return the `fetch` payload directly; bind the parsed value and return the mapper result derived from it.

## 2. Effects and lifecycle (`jst/effects-at-boundary`, `jst/effect-lifecycle`)

Symptom: an object URL, subscription, timer, or listener is created inside a boundary module, or is created without a matching release.

- Create and release the effect in the same module, releasing on every exit path (`try/finally`).
- Call `URL.revokeObjectURL(url)` for every `URL.createObjectURL(blob)`.
- Move browser-global access out of boundary modules; inject the capability from the composition root.
- New effect pairs belong in `src/lib/effectCatalog.lib.mjs` (or the `effects` section of `jst.config.ts`), never in rule code.

## 3. Feature entry (`jst/import-contract`)

Symptom: a feature entry imports `@/shared/api` or `@/shared/cache`.

- Inject the client from the composition root; keep the feature slice transport-agnostic.
- To refresh server state, call the entity-published invalidation contract (`invalidate<Entity>()` exported from `<entity>.public.ts`) instead of importing the cache client.

## 4. Source maps and deploy artifacts (`lint:artifact`)

Symptom: `build/` contains `.map` files, or the artifact scan fails naming them.

- Source maps are off by default. Build without `JST_SOURCEMAP` for deployable artifacts.
- Use `JST_SOURCEMAP=1 npm run build` only for a local diagnostic build.

## 5. E2E completeness (`test:e2e`, `e2e/report-gate.mjs`)

Symptom: the smoke profile executed fewer than 5 tests, a smoke test was skipped, or the skip ratio exceeded 10%.

- Add or restore smoke coverage under `e2e/smoke/`.
- Environment-dependent profiles must report skipped-with-reason; do not delete the tests.
- Raising the thresholds requires a recorded decision in `docs/decisions/`.

## 6. Dead code and unwired slices (`knip`, `check:projects`)

Symptom: unused files, exports, or types are listed, or a generated slice is reported as unwired.

- Remove the dead file/export/type, or wire it into a consumer.
- Compose the generated slice, or regenerate it with `--standalone` to acknowledge it stays unwired.

## 7. Budgets (`lint:budgets`)

Symptom: a performance budget limit was raised without a decision record, or duplicated dependency versions are listed.

- Lowering a limit never requires a decision; raising it does.
- Record the raise in `docs/decisions/` and reference it in the limit's `decision`, `decisionOwner`, `decisionReason`, and `decisionReviewDate` fields.
- The committed baseline is a measurement reference only and never permits an overage.

## 8. Accessibility and suppressions (`quality/modal-dialog`, `jst/disable-directive`)

Symptom: a hand-rolled modal fails, or a suppression disables a mandatory rule.

- Use a native `<dialog>` or a focus primitive with Escape close, focus containment, and restoration, plus an accessible name.
- Replace an inline `eslint-disable` of a mandatory rule with a scoped exception record (owner, reason, expiry).
- Inline suppressions must carry `-- a concrete reason`.

## 9. SSR isolation (`jst-lint ssr`)

Symptom: a module-scope client or container, a browser global on the server entry, mutable shared state, or cross-request cache reuse.

- Create per-request containers inside the request scope.
- Guard browser globals behind a client-only check.
- Remove mutable module-scope state; keep caches request-scoped.

## 10. Project detection (`jst_check`)

Symptom: `INVALID_PROJECT` naming the nearest root and the missing marker.

- Move to the reported root with the printed command.
- Ensure the directory has `jst.config.ts`, a `@jst-stack/` dependency, the JST skill file, and the `check` and `create:slice` scripts.

## 11. Single source of truth (`check:policy`)

Symptom: the consistency check fails naming a consumer that hardcodes a default.

- Set the convention once in `jst.config.ts` and read it from the loaded policy in every consumer.
- Add the `check:policy` script so the consistency check runs in the gate.

## 12. Quality contracts (`quality/no-*`)

Symptom: an async component, an async effect race, a heavy render calculation, a dangerous HTML sink, a direct runtime effect, a module side effect, shared state mutation, flag-prop combinations, or an unexplained disable.

- Move orchestration out of components into actions, stores, view models, or services.
- Move heavy aggregation/sorting into a selector and memoize at that boundary.
- Sanitize HTML before rendering; never pass unsanitized markup to `dangerouslySetInnerHTML`.
- Prefer one explicit `variant` prop, slots, or composition over multiple boolean props.
- Give every suppression a concrete `-- reason`.
