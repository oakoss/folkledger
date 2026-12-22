# Combine the web experience and keep genealogy rules portable

- Status: Accepted
- Date: 2026-12-18
- Related: [Multilingual access](0031-multilingual-access.md), [offline work](0037-offline-sync.md) and [shared operations](0038-api-architecture.md)

## Context

One family may run an invitation-only site on Workers while another
runs a public landing page and a private workspace on Node. Both need
the same evidence rules, review process and protections for living people.
A contributor must be able to reproduce those workflows locally.

## Decision

Keep the landing page and application together in **apps/web**. Use one
TanStack Start deployment with pathless _public, _auth and _app layouts
and separate API routes. Give / a single owner and use /dashboard for
the signed-in home. Keep the shared root public-safe. Enforce permissions
on the server for every operation, including direct links and preloads.

**Owner decision, 2026-12-19 (local date).** The owner asked to use pnpm
for project dependencies and let contributors choose their Node manager.
This supersedes the mise guidance in R56 item 1 and R57 items 5 and 6.
The project adopted the following implementation in `b87b93e`.

Keep the Node version in the root `.nvmrc` and pin pnpm in the root
`package.json` via `packageManager`. Contributors choose how to install
Node. Use the same pins in CI and run project commands through pnpm.

Adopt all 40 items in the following groups with that toolchain revision.
Acceptance of an evaluation
commits us to the comparison. Library choices identified as candidates
remain open.

| Items | Scope |
| --- | --- |
| 1–12 | [Developer workflow](../research/0056-developer-workflow.md#twelve-recommendations) including pnpm, strict TypeScript, local Turbo caching and independent host development |
| 13–19 | [Workspace refinements](../research/0057-workspace-boundaries.md#seven-refinements-to-the-developer-workflow) including dependency checks, updates and Oakoss conventions |
| 20–23 | [Web release checks](../research/0057-workspace-boundaries.md#four-release-checks) for homepage routing, speculative loads, device changes and public output |
| 24–31 | [Finance Tracker patterns](../research/0058-finance-tracker.md#patterns-worth-adapting) covering access, commands, imports, providers and verification |
| 32–36 | [Five clarifications](#five-clarifications) |
| 37–40 | [Build and onboarding safeguards](#four-safeguards) |

**Reed baseline, accepted 20 December 2026.** Apply the
[24 decisions](../dependencies/README.md#accepted-decisions) and the
[version and ownership table](../dependencies/README.md#reed-versions-and-ownership).
Check the resolved workspace graph for duplicated runtime libraries in CI.
The single-directory trial cannot catch differences across package boundaries.

Defer Varlock and validate configuration on the server. The
[cf and Vite integration](https://github.com/dmno-dev/varlock/pull/1351)
was pending at review. Reconsider it only with a compatible release,
including cold-start and secret-isolation checks on Workers and Compose.

### Five clarifications

1. Organize [web and core by feature](../research/0059-feature-modules.md#one-feature-name-different-responsibilities). Use matching names where responsibilities overlap. Create only the modules a feature needs.
2. Keep the packages/core root pure and portable operation schemas in packages/contracts. Keep authentication, authorization and use cases in packages/server. Move persistence into packages/database before GEN-11 under the [20 December host and package decision](../dependencies/README.md#gen-9-host-and-package-decisions). Web server functions adapt requests to those operations.
3. Inspect the production client dependency graph including lazy chunks and re-exports. Test with a synthetic server-only marker.
4. Prefer an existing accessible Oakoss UI component, including toast feedback. Use the agreed React Aria fallback for gaps and avoid duplicate implementations.
5. Evaluate compiler, localization, logging and deployment candidates against [representative workflows](../research/0059-feature-modules.md#finance-tracker-technology-review) before choosing them.

### Application identifiers

On 21 December 2026 the owner chose UUIDv7 for all generated application
IDs, including operation and correlation IDs. One generator and one text
format simplify browser, Node and Worker interoperability. The
[comparison](../research/comparisons/ids-logging.md#identifiers) did
not establish a database speed advantage. UUIDv7 exposes generation
time. Keep IDs out of public reports and use independent correlation
references for diagnostics.

Isolate generation in `@folkledger/core/ids`. Keep the root deterministic.
Use purpose-specific ArkType brands and validate operations at the
boundary. Retain explicit revisions, predecessor checks and server times.
Use the [fictional cutover](../development/dev-environment.md#uuidv7-cutover)
for disposable fixtures only.

### Four safeguards

1. Enforce [dependency direction](../research/0056-developer-workflow.md#dependency-boundaries) and reject cycles. Cross feature boundaries through public exports even inside one package.
2. Assign generated files to an owner. Web owns routes and message output, database owns schema and migration output, and contracts owns published operation shapes. Document the source, regeneration step and tracking policy for each. Verify reproducibility and review drift.
3. Check production output for demo routes, development tools, synthetic fixtures and debug utilities. Keep them out of release builds.
4. Verify a clean checkout with a frozen lockfile and synthetic data. Require no private Oakoss dependency, external credentials, paid service or Docker daemon for the baseline.

## Consequences

Keep one deployable web project with core, contracts, server and database. Extract
additional units only when a consumer, runtime or release needs them.
Shared deployment makes public output and cache isolation release concerns.
Exercise both homepage modes and both hosts before claiming support.
These checks describe future implementation work. No application has
been scaffolded or deployment verified by this decision.
