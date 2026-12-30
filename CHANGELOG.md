# Changelog

Notable changes to `create-jst` are documented here.

## 1.0.2

- Pin JST `v0.4.45`, which ships `@jst-stack/mcp` 1.0.1.

## 1.0.1

- Keep the generated policy exceptions and style module extension when migrating a project to `jst.config.ts`.
- Pin JST `v0.4.44`.

## 1.0.0

- Share project detection between the CLI and the migration guide.
- Add the end-to-end gate report and its regression test.
- Document migrating an existing project to the enforceable contracts.
- Pin JST `v0.4.43`.
- Scaffold standalone slices with `--standalone` in generated-project tests.

## 0.4.40

- Add `create-jst mcp setup` (and `--dry-run`) so a generated project registers `@jst-stack/mcp` with Pi instead of hand-editing `mcp.json` and `settings.json`.
- Pin JST `v0.4.40`.

## 0.4.39

- Pin JST `v0.4.39`, whose README documents how to upgrade an existing project.

## 0.4.38

- Enforce the Node.js contract of the generated project, warn about unsupported runtimes before scaffolding, and verify the pinned template compatibility manifest in the released canary.
- Require a changelog entry before publishing and smoke-test the published CLI from the registry.
- Pin JST `v0.4.38`.

## 0.4.37

- Pin JST `v0.4.36`.

## 0.4.36

- Re-arm dependency auto-merge whenever a Dependabot branch moves and review development advisories through the ledger gate.
- Pin JST `v0.4.35`.

## 0.4.35

- Keep Renovate-managed package versions in sync with the lockfile.
- Pin JST `v0.4.34`.

## 0.4.34

- Automate release validation and template promotion, and stabilize the Windows canary.
- Pin JST `v0.4.33`.

## 0.4.33

- Pin JST `v0.4.32` with the executable, workspace-confined MCP `0.1.4` and deterministic deferred dependency installation.

## 0.4.32

- Publish through npm trusted publishing without duplicating its automatic provenance submission.

## 0.4.31

- Pin JST `v0.4.31` with signed release archives and strengthened supply-chain metadata.

## 0.4.30

- Pin JST `v0.4.30` with transactional slice rollback and interruption coverage.

## 0.4.29

- Pin JST `v0.4.29` with split quality and architecture enforcement and the refreshed showcase pin.

## 0.4.28

- Pin JST `v0.4.27` with validated architecture-proof diagnostics across all supported platforms.

## 0.4.27

- Pin JST `v0.4.26` with the npm-version fix for Linux, macOS, and Windows architecture-proof jobs.

## 0.4.26

- Pin JST `v0.4.25` with structured architecture diagnostics and the cross-platform five-minute repair proof.

## 0.4.25

- Pin JST `v0.4.24` with the project-local `@jst-stack/mcp` server, task-sized agent context, guarded architecture workflows, and pnpm-compatible dependency ages.

## 0.4.21

- Repair showcase creation by pinning an available immutable commit.
- Verify the remote showcase source and its complete quality gate in CI and the released-artifact canary.

## 0.4.20

- Pin JST `v0.4.19` with safer Reatom guidance and a generated-slice reachability gate that stays red until composition.

## 0.4.19

- Pin JST `v0.4.18` and architecture policy `0.4.4`.
- Keep generated package names valid under adversarial directory input.
- Exercise CLI conflicts and migration termination with deterministic generated cases.

## 0.4.18

- Pin JST `v0.4.16` with the published `@jst-stack/eslint-plugin` `0.4.3` policy and sponsor-ready project documentation.

## 0.4.17

- Pin the reproducible JST `v0.4.15` template release.

## 0.4.16

- Pin JST `v0.4.14` with guided slice composition and a production dependency audit gate.
- Verify the CLI on its declared Node 22 minimum and on the template's Node 24 runtime.
- Exercise the latest published initializer in scheduled release canaries.

## 0.4.15

- Pin JST `v0.4.13` with portable Windows generators and a container-safe install.
- Keep pnpm trust checks without rejecting deliberately pinned, newly released dependencies.
- Pin JST `v0.4.12` with bounded-context modules, workspace extraction, deterministic npm/pnpm checks, and architecture-policy `0.4.0`.
- Pin the matching showcase architecture contracts.

## 0.4.4

- Pin the production-container-verified `v0.4.3` template release.

## 0.4.3

- Pin the npm 11/12-compatible `v0.4.2` template release.

## 0.4.2

- Execute Windows package-manager shims through the platform shell and emit a lint-clean pnpm workspace policy.

## 0.4.1

- Keep the seven-day pnpm release-age defense while explicitly trusting the ecosystem's own architecture-policy package.
- Make package-manager integration tests portable across POSIX and Windows runners.

## 0.4.0

- Establish the Node 24 runtime, npm/pnpm generated-project canary, cross-platform CI, and provenance-backed npm release workflow.
- Create projects transactionally with signal forwarding, visible child-process output, and package-manager-aware documentation.
- Pin compatible clean and showcase sources and expose explicit `--example showcase` creation.
- Add the versioned, dry-runnable, rollback-safe `jst migrate` command.
