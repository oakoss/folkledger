# Make the development environment reproducible across hosts

- Outcome: [Accepted workflow and combined web architecture](../adrs/0039-developer-workflow.md)
- Follow-up: [Four-package comparison and seven workflow refinements](0057-workspace-boundaries.md)
- Reviewed: 2026-12-18
- Related: [Database](../adrs/0036-database-architecture.md), [offline recovery](../adrs/0037-offline-sync.md), [API contracts](../adrs/0038-api-architecture.md) and [repository checks](../../AGENTS.md#repository-checks)

## Starting point

Use one pnpm workspace with an unpublished root package and a single
application with separate runtime entry points. Extract code when it
needs an import boundary or a second consumer. Keep research workflows together so a change to
a citation can be reviewed with its UI, persistence and agent consequences.

In the local Oakoss checkouts, UI and Telemachus declare pnpm catalogs
and Turbo tasks. Telemachus pins the same pnpm version in mise and its
package manifest. UI uses separate apps, packages and tooling directories.
Claude Plugins declares package skill permissions. These are examples
of configuration, not evidence that every workflow ran successfully.

## Original project direction

This section records the initial toolchain choice. The
[later owner decision](../adrs/0039-developer-workflow.md#decision)
supersedes the mise requirement.

The shared conversation “Choosing Genealogy Tools” and GENEALOGY-HANDOFF.md
set a baseline of pnpm workspaces with Turborepo, native ESM and TypeScript.
The handoff is external to Git and its relevant findings are recorded here
and in the database notes.
It proposed Varlock for environment schemas, ArkType for domain validation
and Oakum for releases. The accepted mise setup adds runtime provisioning.
[Defer Varlock for Reed](../adrs/0039-developer-workflow.md#decision)
and validate configuration on the server.

Follow Oakoss UI conventions where appropriate. Use package-local
`#/` imports, explicit exports, single quotes, function declarations,
descriptive generic names, `Array<T>`, inferred returns, type-only imports
and native fetch. Carry forward Vitest, Storybook accessibility checks,
generated theme tokens, Fumadocs and registry-based component consumption.

The original assistant proposed separate public web, authenticated app,
docs, MCP and CLI entries. The deployment count and package list varied
across sketches. The current [shared web project](0057-workspace-boundaries.md#one-web-project)
keeps the landing page and authenticated workspace in apps/web.
Preserve the modular monolith. Keep domain logic independent of React,
TanStack and Drizzle. Route MCP through services, isolate providers and
check for cycles and imports that bypass package exports.

## Twelve recommendations

The original toolchain recommendation is preserved below.
The [owner’s toolchain decision](../adrs/0039-developer-workflow.md#decision)
supersedes the mise guidance. Use the Node and pnpm pins in A39.

1. **Toolchain.** Use [mise](https://mise.jdx.dev/dev-tools/) to provision exact Node and pnpm versions. Match the packageManager declaration and use [pmOnFail: error](https://pnpm.io/settings/cli) to surface drift. Change both pins together. Keep project tasks in pnpm scripts so contributors with matching tools can run them without a second task interface.
2. **Repository.** Choose a [pnpm workspace](https://pnpm.io/workspaces) with one root lockfile. A single package would have less setup but would leave browser and server boundaries to directory conventions. Multiple repositories would require coordinated releases for each shared contract change.
3. **Boundaries.** Start with the four units below. Use workspace:* for internal dependencies and explicit package exports. Check forbidden imports and inspect the actual client bundle. Keep features such as people, sources and citations as modules until extraction serves a concrete consumer.
4. **TypeScript.** Share strict checks, noUncheckedIndexedAccess and exactOptionalPropertyTypes. Give browser, Worker and Node entry points separate environment types. Keep portable contracts free of ambient host globals. Start with direct source imports through public exports for bundled consumers. Add [composite project references](https://www.typescriptlang.org/docs/handbook/project-references.html) when declaration builds or measured incremental checks justify them. Verify unbundled Node consumers separately.
5. **Versions.** Use a default [catalog](https://pnpm.io/catalogs) for shared dependencies and coupled versions. Keep Drizzle ORM and Kit at the accepted exact release. Keep single-consumer dependencies with their owner. Review catalog and lockfile changes together.
6. **Supply chain.** Retain a [one-day release delay](https://pnpm.io/settings/dependency-resolution) for new resolutions. Review urgent exceptions individually and remove them after use. Review [dependency builds](https://pnpm.io/settings/build) and agent skills independently. Group compatible updates, test database upgrades on copies and use [frozen installs](https://pnpm.io/cli/install) for verification.
7. **Shared tooling.** Keep the existing Lefthook, Oxlint, Oxfmt, supplementary ESLint and markdownlint-cli2 choices. When a package manifest exists, move JavaScript tool versions into devDependencies and have hooks and CI call the same checks. Keep a single source for each version. Compare Oakoss presets for uncovered TypeScript, React and accessibility rules before adopting anything. Require no private registry or Oakoss service.
8. **Orchestration.** Keep pnpm for package scripts and Turborepo for task dependencies and parallel checks. [Turbo caches logs and task outputs](https://turborepo.com/docs/crafting-your-repository/caching). Cache only deterministic checks, builds and synthetic tests. Exclude deployments, migrations, credential checks and live integrations. Defer remote caching.
9. **Local hosts.** Offer the same synthetic family workflow in [local workerd](https://developers.cloudflare.com/workers/local-development/) with simulated D1 and R2, and in Node with native SQLite. Keep remote bindings off. Use Docker for self-host packaging and optional PostgreSQL trials. Test a real Worker separately before claiming parity.
10. **Secrets.** Validate a narrow public configuration and separate server-only settings at startup. Keep local secrets out of Git, logs, bundles and caches. Pick one [Wrangler secrets file](https://developers.cloudflare.com/workers/configuration/secrets/) per environment. The current ignore rules cover .env files. Cover .dev.vars variants before using them. Allow optional 1Password injection. Use [Docker build secret mounts](https://docs.docker.com/build/building/secrets/) only for build-time needs. Keep family credentials and AI keys out of development fixtures.
11. **Agent workflow.** Keep tm as the task record and AGENTS.md as the entry point. Provide narrow, noninteractive checks with concise failure output, stable exit codes and synthetic fixtures. Treat package-supplied skills as separately reviewed instructions. Keep networked integrations and production writes outside ordinary checks.
12. **Onboarding.** Document one fresh-clone path for tool verification, frozen install, hook installation, local startup and checks. Keep pnpm scripts canonical. Make reset target only a named disposable fixture. Verify onboarding from a clean checkout without cloud credentials, external AI or a running Docker daemon.

## Dependency boundaries

| Unit | Owns | Can import |
| --- | --- | --- |
| apps/web | Public, authentication and signed-in layouts, TanStack Start UI, server functions, HTTP and MCP adapters, deployable host entry points | Contracts and portable core exports, server package only in server modules |
| packages/contracts | Portable ArkType schemas, serializable operations, safe errors and fixtures for compatibility checks | Portable dependencies only |
| packages/core | Portable evidence rules, identity, kinship, dates and conflict comparison | Pure domain code without framework or host dependencies |
| packages/server | Research operations, access rules, jobs, Drizzle tables, migrations and host adapters | Core, contracts and server dependencies behind runtime-specific exports |

Keep Drizzle schema generation on the server. Verify that its permitted
projections match portable contracts. Importing a database table into a
browser schema would defeat this separation. Check that the Worker entry
does not load native SQLite or Node-only adapters. Split out a local MCP
launcher when it needs independent installation.

## Isolated trials

Temporary files outside the repository exercised a two-package workspace.
The versions below describe this trial only.

| Check | Observation |
| --- | --- |
| Shared Node pin, isolated macOS trial | With Node version files enabled, mise listed `.nvmrc` as the source of 26.15.1. Passing the file value to `pnpm runtime set node` with `-g` in a disposable home installed that version. `node -v` returned v26.15.1. |
| Alternative devEngines.runtime follow-up, disposable macOS project | pnpm 12.30.1 downloaded Node 26.15.1. A frozen install passed and a script reported the Node executable in the pnpm store. Invoking 12.30.1 directly against a 12.29.0 declaration failed with ERR_PNPM_BAD_PM_VERSION. The machine’s shim selected 12.29.0 automatically. |
| mise x node@26.15.1 pnpm@12.30.1 -- pnpm --version | Reported 12.29.0 with a mismatched packageManager. Adding pmOnFail: error produced ERR_PNPM_BAD_PM_VERSION. Matching the pins returned 12.30.1. |
| pnpm install with minimumReleaseAge set to 1440 | ArkType 3.0.11 was too new at trial time. The install reported ERR_PNPM_NO_MATURE_MATCHING_VERSION. Using 3.0.10 succeeded and left its skills awaiting approval. This was a fixture change only. |
| pnpm install --frozen-lockfile --offline | Passed with a warm store. Changing only the catalog to 3.0.9 produced ERR_PNPM_LOCKFILE_CONFIG_MISMATCH. Restoring the catalog passed. |
| pnpm --filter @fixture/app run check | The app imported a workspace contract backed by catalog-managed ArkType. It accepted a two-field reading and rejected an extra private field. |
| TypeScript 7.1.2, tsc -p tsconfig.json | With ES2023 libraries and no ambient type packages, an unchecked array access, document and process failed compilation. Removing host globals and handling an absent element passed. |

## First end-to-end check

Use two conflicting birth readings and one restricted scan. From a fresh
clone, run the same operation through Start and MCP on each host. Confirm
permitted fields, preserve both citations, retry a lost response and verify
one effect. Scan the client bundle, logs and cache for a synthetic private
marker. Change a contract and confirm that affected consumers fail until
updated. Record install time, cold startup and repeat checks before
deciding on remote caching or additional packages.

The trials did not build the application, compare host performance,
exercise production secrets or establish cold offline installation.
