# Protect genealogy rules within a small workspace

- Status: Open research recommendations
- Reviewed: 2026-12-18
- Related: [Original direction and twelve recommendations](0056-developer-workflow.md), [evidence](../adrs/0003-reversible-identity.md), [offline edits](../adrs/0037-offline-sync.md) and [API access](../adrs/0038-api-architecture.md)

## Layout comparison

| Option | What it buys | Cost or risk |
| --- | --- | --- |
| App, contracts and server | Few packages, clear separation of wire types | Genealogy rules live alongside host code or are duplicated in offline previews. An internal folder rule could protect them but provides no separately importable domain API. |
| Original domain-oriented packages and separate application entries | Independent consumers, tests and releases where needed | Premature boundaries between claims, sources, identities and conclusions complicate coordinated changes. Independent deployments add compatibility work. |
| App, contracts, core and server | A portable home for evidence rules with one deployable application | One extra export surface. Enforce folder boundaries inside core and server. |

Recommend the third option. Keep the original domains as modules with
colocated tests. A package is a dependency boundary. It does not require
a separate process, registry publication or service. Contracts describe
what a caller can exchange. Core decides what a change means.

For example, a phone can compare two authorized birth claims using core.
The server loads current evidence, checks the grant, reruns the comparison
and commits the revision. An incomplete pack yields a provisional preview.
Keep the only authoritative decision on the host. A shared calculation
never grants access to private facts.

| Unit | Contains | Permitted direction |
| --- | --- | --- |
| apps/app | TanStack Start, UI, server functions, HTTP and MCP entry points | Browser code can use contracts and selected portable core exports. Server entries call services. |
| packages/contracts | ArkType request and response definitions, stable errors and transport values | Portable schema dependencies. No Drizzle tables or server imports. |
| packages/core | Evidence, identity, kinship, dates, geography, provenance and conflict rules | Pure domain modules with explicit inputs. No UI, storage, network, authentication or transport dependencies. |
| packages/server | Use cases, current authorization, jobs, provider adapters, database and migrations | Maps contracts to core and coordinates side effects. Isolate Node and Worker entry points. |

Add documentation, CLI and standalone
MCP entries when their delivery requirements justify them. Extract provider,
database or UI packages when a second consumer, incompatible runtime or
independent release needs the separation. Preserve the Oakoss registry
boundary for reusable UI. Verify that a standalone Cloudflare release can
resolve all workspace dependencies without a private registry.

## One web project

Start with one TanStack Start project in apps/app. Keep the shared root
limited to document structure, theme and other public-safe defaults.
Use [pathless layouts](https://tanstack.com/router/latest/docs/framework/react/routing/routing-concepts)
to separate navigation, loading and error handling. The directory names
do not appear in URLs.

| Route under src/routes | URL | Purpose |
| --- | --- | --- |
| _public/index.tsx | / | Generic landing page with a link to the workspace |
| _public/about.tsx | /about | Public project information |
| _public/sign-in.tsx | /sign-in | Dynamic authentication UI, excluded from static output |
| _app/dashboard.tsx | /dashboard | Signed-in home |
| _app/trees/$treeId.tsx | /trees/$treeId | Tree with its own access check |

In an isolated fixture with router-generator 1.169.1, node check.mjs
generated the landing, about, dashboard and tree paths under their
respective route.tsx parents. Adding _app/index.tsx produced conflicting
paths for / and /. Removing it restored generation. The sign-in route
and runtime behavior were not tested.

Use [beforeLoad](https://tanstack.com/router/latest/docs/framework/react/guide/authenticated-routes)
in _app/route.tsx for navigation. Check the offline unlock and grant
before restoring private data without connectivity. Reauthorize each
server operation. Both layouts share an origin. Keep third-party
marketing scripts off that origin and personal data out of the shared
root, public HTML and public caches.

Explicitly [prerender](https://tanstack.com/start/latest/docs/framework/react/guide/static-prerendering)
only reviewed public pages. Disable automatic discovery and crawling
for this allowlist. Keep the landing page independent of sessions.
For an invite-only installation, / can lead directly to sign-in or the
workspace without serving a marketing page. Keep that response uncached.
Never expose family names, counts or open registration through the homepage.

Test public output, anonymous direct requests, signed-in and signed-out
transitions, offline unlock and cache isolation. Split the public site
only when it needs a separate security origin or release cycle.

## Seven refinements to the developer workflow

1. **Monorepo tools.** Keep pnpm and Turborepo. [Nx](https://nx.dev/docs/features/enforce-module-boundaries) offers tag-based constraints, but adding a second orchestrator has no demonstrated benefit. Prefer [Syncpack](https://syncpack.dev/) for catalog policy. Add [Sherif](https://github.com/QuiiBz/sherif) only for a distinct manifest check. Keep frozen lockfile checks.
2. **Unused code.** Start [Knip](https://knip.dev/features/monorepos-and-workspaces) in report mode. Register actual route, Worker, CLI, Storybook, migration and tooling entry points. Review false positives before blocking new issues. Never automatically remove a dynamic adapter or public export.
3. **Dependency boundaries.** Use explicit exports, package-local #/ aliases and [Oxlint restrictions](https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-restricted-imports.html). Keep [Turbo boundaries](https://turborepo.com/docs/reference/boundaries) advisory while experimental. Evaluate [dependency-cruiser](https://github.com/sverweij/dependency-cruiser) for cycles and indirect paths. Verify aliases, re-exports, dynamic imports and built client bundles independently.
4. **TypeScript performance.** Trial the [native TypeScript compiler](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/) against Start, generated routes, Drizzle and editor diagnostics. Begin with strict per-runtime checks. Measure cold builds, a core edit and a UI-only edit with caches identified. Introduce [project references](https://www.typescriptlang.org/docs/handbook/project-references.html) when the declaration boundary or measured speed merits the added composite configuration.
5. **Dependency updates.** Prefer [Renovate](https://docs.renovatebot.com/modules/manager/npm/) for catalog-aware updates following Oakoss UI and Telemachus. [Dependabot](https://docs.github.com/en/code-security/dependabot/ecosystems-supported-by-dependabot/supported-ecosystems-and-repositories) also lists pnpm 12. Use one updater. Group coupled packages, keep the exact Drizzle pin, review changes to authentication, migrations, build permissions and agent skills manually. Start without automatic merges. Verify mise and manifest pins change together.
6. **Development environments.** Keep pnpm scripts and Turbo as the common task interface. Use [mise tasks](https://mise.jdx.dev/tasks/) only for useful host setup. Keep [Dev Containers](https://containers.dev/overview) and [1Password Environments](https://developer.1password.com/docs/environments/local-env-file/) optional. Use synthetic secrets by default. An unlocked local 1Password file can be read by other processes. Limit exposure to the task that needs it. Declare [Varlock inputs for Turbo strict mode](https://varlock.dev/guides/monorepos/) per task and disable caching for secret-dependent operations.
7. **Oakoss conventions.** Retain Oakum for releases, generated tokens, Storybook accessibility and Fumadocs. The local UI manifests for @oakoss/oxlint-config, @oakoss/eslint-config and @oakoss/tsconfig declare private packages. Reuse the conventions locally and evaluate shared presets only when a clean independent checkout can resolve them. Keep ESLint focused on measured gaps. Verify Oakum on a disposable release before publishing.

## Reproducible failure cases

A disposable pnpm 12.30.1 workspace contained four synthetic packages.
The app consumed a strict ArkType contract and a server export that called
a core function. It checked two competing readings and rejected a private
field. These trials exercised simple JavaScript modules outside the repo.

| Trial | Observed result |
| --- | --- |
| pnpm exec turbo run check, Turbo 2.11.17 | The first run missed and the unchanged repeat hit the local cache. Changing a transitive core file invalidated the app check. One executable task ran. This is no estimate of production speed. |
| Node import of a private server subpath | ERR_PACKAGE_PATH_NOT_EXPORTED. A relative path across packages required another check. |
| pnpm exec turbo boundaries and pnpm exec depcruise with an explicit rule | Both caught a core import of a private server file. The functional check still passed with the bad import. |
| Provider A re-exported provider B inside server | Turbo reported no issue. A configured dependency-cruiser 18.9.1 rule and a targeted Oxlint 1.98.0 no-restricted-imports pattern each failed. Both passed after removal. |
| pnpm exec syncpack lint and pnpm exec sherif | A direct ArkType 3.0.9 declaration alongside catalog 3.0.10 produced DiffersToCatalog in Syncpack 15.5.0. Sherif 1.13.0 reported no issues. Removing the declaration cleared the catalog error. |
| pnpm exec knip --reporter compact | Knip 6.56.2 flagged disconnected fixture files and tools invoked only from the shell. Confirm entry points before enforcing failures. |

## Remaining checks

[Varlock PR 1351](https://github.com/dmno-dev/varlock/pull/1351) remained
open at review. The gh pr view result showed OPEN and a null merge date.
Exercise the released plugin against the intended cf and Vite build before
pinning it. Verify developer and deployment paths separately.

The trials did not run real Start bundles, deployment, automated updates,
container onboarding, release publishing or a TypeScript performance
comparison. Test the first application slice against the existing
[private evidence scenario](0056-developer-workflow.md#first-end-to-end-check).
