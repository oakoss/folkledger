# Dependency baseline for Folkledger

20 December 2026 UTC · The owner accepted all 24 decisions below and
the [exact versions](#reed-versions-and-ownership) for the fictional
[Reed milestone](../specs/reed.md). These pins govern the first implementation.
The [register](#reading-the-register) and [version comparisons](version-review.md)
preserve the earlier research, including versions we did not choose.
The [workspace lockfile](../../pnpm-lock.yaml) covers the packages used by GEN-7.

## Reed readiness review

The specifications, scope and reviewer split are ready for task planning.
Keep the following decisions distinct from the [unverified build checks](#build-and-test-boundaries).

### Accepted decisions

**Eight dependency decisions** under [A39](../adrs/0039-developer-workflow.md).

1. Use the original 46 pins plus the [GEN-9 Node adapter](#gen-9-host-and-package-decisions), the GEN-14 message plugin, the [GEN-16 ArkType compiler](../development/performance.md#gen-16-browser-bundles) and the [Oakoss consumer dependencies](#oakoss-consumer-dependencies). Add each at first use.
2. Keep Drizzle ORM and Kit together at 1.0.0-rc.6.
3. Start with node:sqlite on Node and D1 on Workers. Keep better-sqlite3 as a fallback.
4. Start Knip at 6.56.2. Keep the 24-hour age policy for updates.
5. Defer Varlock. Validate configuration on the server without its integration.
6. Use a [native service worker](../verification/replays/service-worker.md) for the public offline fallback. Exclude private data.
7. Hold Stryker. Retain targeted manual mutations and check that each test detects the fault.
8. Keep the isolated Markdown lint hook and track its [KaTeX advisory](#resolution-and-controls).

**Six [Drizzle refinements](../research/0049-database-architecture.md#relational-queries-on-rc6)** under [A35](../adrs/0035-drizzle.md).

9. Register the full relations map centrally in packages/database before GEN-11. Spread generated auth relations last.
10. Preserve inferred database and projection types across wrappers.
11. Join on tree and local identifier together wherever identifiers are tree-local.
12. Select permitted columns explicitly at every level of a nested query.
13. Enable Better Auth joins after authorization and revocation checks pass on the target host.
14. Test expected query keys and nested edges whenever the schema is regenerated.

**Four safeguards** for access and deployment.

15. Disable Better Auth session cookie caching. Verify [revoked cookies](../research/0048-authentication-integration.md#session-revocation-with-joins) against the database.
16. Check current tree permissions independently of session validity.
17. Use Nitro for Node and Docker following the [GEN-9 comparison](../development/performance.md#gen-9-host-comparison). Keep Workers on the native Cloudflare path.
18. Check the resolved dependency graph in CI for duplicate React, React DOM, Drizzle ORM, Better Auth and TanStack Router versions.

**Six [performance decisions](../research/0051-database-performance-and-privacy.md#reed-performance-follow-up)** under [A36](../adrs/0036-database-architecture.md).

19. Generate the Better Auth schema first. Review its SQL and verify later tuning survives regeneration.
20. Add performance indexes based on query plans and measured read and write costs. Preserve required constraints from the start.
21. Avoid per-row queries and unused columns. Compare bounded nested reads with bulk reads.
22. Prepare frequently repeated queries. Bind the current scope on each execution.
23. Keep write transactions short and paginate large collections.
24. Preserve authorization, privacy and revocation checks when optimizing. Keep sensitive values out of diagnostics.

### GEN-9 host and package decisions

The owner accepted these ten recommendations and five refinements on
20 December 2026. They update items 1, 9 and 17 above. The register and
original resolution counts describe their trial dates.

1. Extract packages/database before GEN-11. Own drivers, schema, relations, migrations and persistence there. Keep its exports server-only.
2. Keep Better Auth configuration, sessions and identity integration in a server feature. Generate auth tables into database without a reverse import.
3. Keep authorization separate from authentication. Recheck permissions in the application service for every entry point.
4. Share TypeScript, lint and formatting configuration through tooling packages when consumers need them. Keep host type environments separate.
5. Use Nitro for Node and Docker. Let Nitro start the server and serve public assets. Keep a small Start entry for request context and response policy.
6. Target a digest-pinned nonroot Distroless Node 26 production image. Keep build tools in earlier stages. Verify volume ownership on first boot and restart.
7. Use native Cloudflare tooling and bindings for Workers. Keep D1 initialization separate from serving requests.
8. Select build targets explicitly. Isolate outputs and cache keys. Check for stale server code in public assets after alternating builds.
9. Use Nitro lifecycle hooks to validate configuration and store identity before listening, drain requests and close SQLite. Keep the database handle private to the host.
10. Require a concrete consumer or isolation need before extracting more packages. Share application behavior across hosts.

The five refinements limit what the hosting choice enables.

1. Consider Croner only for Node wakeups. Claim scheduled work durably across processes. Test skipped and repeated local times.
2. Prefer native R2 pagination for media. Evaluate Unstorage per driver before relying on listing or expiration.
3. Allow shared caching only for explicitly public, anonymous content. Bypass requests with credentials and mark private responses no-store.
4. Map startup, request and job errors to safe diagnostics before either runtime logs them. Test synthetic secrets in URLs and exceptions.
5. Keep Nitro tasks, storage and caching optional. Adopt each separately after parity checks on Workers and Node.

### Reed versions and ownership

Pin Node 26.15.1 in [`.nvmrc`](../../.nvmrc). Set `packageManager` to
`pnpm@12.30.1` in the root package.json and `pmOnFail: error` in
pnpm-workspace.yaml. Retain strict peers and minimumReleaseAge 1440.
The table lists 19 runtime and 31 development packages once each.
Declare shared dependencies in every importing package at the same
version. Only the [ID entry point](../adrs/0039-developer-workflow.md#application-identifiers) in core uses uuid. Core imports ArkType for types only. The standalone
trial used one directory. Run `pnpm check:workspace` after each addition.

| Owner | Use | Package | Pin |
| --- | --- | --- | --- |
| apps/web | Runtime | `@inlang/paraglide-js` | 3.5.1 |
| apps/web | Runtime | `@tabler/icons-react` | 3.60.0 |
| apps/web | Runtime | `@tanstack/react-form` | 1.33.6 |
| apps/web | Runtime | `@tanstack/react-hotkeys` | 1.0.1 |
| apps/web | Runtime | `@tanstack/react-query` | 5.108.9 |
| apps/web | Runtime | `@tanstack/react-router` | 1.172.1 |
| apps/web | Runtime | `@tanstack/react-start` | 1.170.3 |
| apps/web | Runtime | `@xstate/store-react` | 2.1.0 |
| apps/web | Runtime | `@xstate/store` | 4.3.0 |
| apps/web | Runtime | `react-aria-components` | 1.23.0 |
| apps/web | Runtime | `react-dom` | 19.3.1 |
| apps/web | Runtime | `react` | 19.3.1 |
| apps/web | Runtime | `tailwind-merge` | 3.7.3 |
| packages/contracts | Runtime | `arktype` | 3.0.11 |
| packages/core | Runtime | `uuid` | 14.0.3 |
| packages/server | Runtime | `@better-auth/drizzle-adapter` | 1.7.31 |
| packages/server | Runtime | `@better-auth/passkey` | 1.7.31 |
| packages/server | Runtime | `better-auth` | 1.7.31 |
| packages/database | Runtime | `drizzle-orm` | 1.0.0-rc.6 |
| Workspace | Development | `@cloudflare/vitest-plugin` | 1.13.2 |
| Workspace | Development | `@types/node` | 26.6.12 |
| Workspace | Development | `@vitest/coverage-v8` | 5.1.2 |
| Workspace | Development | `eslint` | 10.17.0 |
| Workspace | Development | `fast-check` | 5.0.1 |
| Workspace | Development | `knip` | 6.56.2 |
| Workspace | Development | `lefthook` | 2.3.3 |
| Workspace | Development | `oxfmt` | 0.83.0 |
| Workspace | Development | `oxlint` | 1.98.0 |
| Workspace | Development | `syncpack` | 15.6.0 |
| Workspace | Development | `turbo` | 2.11.17 |
| Workspace | Development | `typescript` | 7.1.2 |
| Workspace | Development | `vitest` | 5.1.2 |
| apps/web | Development | `@ark/aot` | 3.0.11 |
| apps/web | Development | `@axe-core/playwright` | 4.14.1 |
| apps/web | Development | `@cloudflare/vite-plugin` | 2.2.3 |
| apps/web | Development | `@inlang/plugin-message-format` | 4.6.4 |
| apps/web | Development | `@playwright/test` | 1.66.1 |
| apps/web | Development | `@storybook/addon-a11y` | 11.0.7 |
| apps/web | Development | `@storybook/react-vite` | 11.0.7 |
| apps/web | Development | `@tailwindcss/vite` | 4.3.5 |
| apps/web | Development | `@types/react-dom` | 19.3.0 |
| apps/web | Development | `@types/react` | 19.3.4 |
| apps/web | Development | `@vitejs/plugin-react` | 6.4.0 |
| apps/web | Development | `cf` | 1.4.0 |
| apps/web | Development | `storybook` | 11.0.7 |
| apps/web | Development | `tailwindcss` | 4.3.5 |
| apps/web | Development | `nitro` | 3.0.26122300 |
| apps/web | Development | `vite` | 8.4.5 |
| packages/server | Development | `auth` | 1.7.31 |
| packages/database | Development | `drizzle-kit` | 1.0.0-rc.6 |

Upgrade `@ark/aot` and `arktype` together. The contracts package opts in
with `ark.aot` so the web build can precompile its linked schemas.

The scaffold used 23 of the original 46 pins, including Playwright and the Drizzle
pair. Additional development tools include `@commitlint/cli` and
`@commitlint/config-conventional` at 21.2.3, `miniflare` 5.20261217.1
for local D1 setup and `@cloudflare/workers-types` 5.20261217.1 for the
binding contract.

After updating `cf` or the Cloudflare plugins, run `pnpm -r why miniflare`
and `pnpm -r why workerd`. Check that the CLI, local database setup and
tests use the same runtime. Review `pnpm dedupe --check` for compatible
resolutions before considering an override.

The workspace pins [parse5 8.1.1](https://github.com/advisories/GHSA-wp8c-jm64-5g84)
only for `@formepdf/shared` 0.34.1. Its declared range (`^7.2.1`) excludes
the security fix. The application builds PDFs from React elements. The
shared package also exposes a markup parser, so the override covers
both Forme dependency paths. On the next Forme update, remove the
override and check `pnpm -r why parse5`, `pnpm audit` and the PDF tests
on both hosts. Keep the override only if the resolved parser still
needs a fix and the new parent is compatible.

Audit the Markdown hook separately from the workspace. On 24 December
2026, isolated installs of markdownlint-cli2 0.24.2 and 0.25.0 both
resolved KaTeX 0.16.47 through `micromark-extension-math`. Both reported
the same [low-severity advisory](https://github.com/advisories/GHSA-238p-pmpm-9mq7).

Use `pnpm lint:deps` for Syncpack detection of manifest drift in production
and development dependencies. The private packages have no release versions.
The [architecture tests](../../tests/architecture/workspace.test.ts) check
their dependency directions and use `pnpm why` to detect multiple resolved
versions, including aliases and transitive dependencies. Keep Knip advisory
and ESLint limited to demonstrated gaps. Keep the [Drizzle pins](../adrs/0035-drizzle.md).
Client code must never import the server package at runtime. If the web
client imports Better Auth directly, declare it there too.

Defer Sherif until a manifest rule catches a problem our current checks
miss. Defer Are the Types Wrong (ATTW) until we distribute a package.
The private packages expose TypeScript source directly. Verify those
[entry points](../../tests/architecture/exports.test.ts) from the web
consumer without packing or assigning release versions.

### Oakoss consumer dependencies

The [original v0.10.0 trial](../design/oakoss-ui.md#tabler-consumer-check) identified
four additional packages outside the original 46 pins. The web workspace
keeps these pins for the v0.11.0 registry controls and their styles.

| Consumer | Package | Tested version | Use |
| --- | --- | --- | --- |
| apps/web | cn | 0.5.2 | Runtime |
| apps/web | react-aria | 3.54.0 | Runtime |
| apps/web | tailwind-variants | 4.1.0 | Runtime |
| apps/web | tailwindcss-react-aria-components | 2.2.0 | Development |

Adding all four exact versions to the approved 46 in a separate directory
passed pnpm 12.30.1 install with scripts disabled, strict peers and
minimumReleaseAge 1440. The audit reported no known vulnerabilities.
The [isolated controls](../development/testing.md#isolated-controls) exercise
the workspace installation. Review generated imports and the lockfile on upgrades.

### Resolution and controls

The Node production build uses [Nitro v3](https://github.com/nitrojs/nitro/releases/tag/v3.0.26122300)
with the `node-server` preset and the SQLite lifecycle plugin. Workers
use the Cloudflare Vite plugin and D1. When updating Nitro, check static
assets, private responses and database readiness on both builds, then
run the [local host checks](../development/dev-environment.md).
The [GEN-9 comparison](../development/performance.md#gen-9-host-comparison)
measured the release candidate.

On macOS arm64, repeat the [Tabler sample](version-review.md#tabler-repeat)
in fresh directories with strict peers and minimumReleaseAge 1440.
Run `pnpm install --ignore-scripts --lockfile-only`, then
`pnpm install --ignore-scripts --frozen-lockfile` for the selected set.
Compare `pnpm audit --json` and `pnpm outdated --format json`.

- **48 entries.** Add turbo, lefthook, oxlint, oxfmt, eslint, knip,
  syncpack, cf, @tailwindcss/vite and markdownlint-cli2 0.24.2.
  Knip 6.57.0 and globster
  1.0.2 failed the age rule. With Knip 6.56.2 the lockfile passed.
  Production audit returned zero. The full audit flagged one low
  [KaTeX advisory](https://github.com/advisories/GHSA-238p-pmpm-9mq7)
  via markdownlint-cli2. Keep tracking this in the actual hook.
  Separating the hook does not remediate it.
- **44 entries.** Remove markdownlint-cli2, better-sqlite3, its types
  and the passkey plugin. The frozen install passed. The audit returned
  zero. This control lacks the passkey schema.
- **46 entries.** Restore @better-auth/passkey and add the auth CLI.
  The frozen install printed “Lockfile passes supply-chain policies”.
  The lockfile had 740 application package records. The full audit
  returned zero advisories. Only the two Drizzle entries appeared in
  the [outdated report](version-review.md#tabler-repeat). Repeat with
  the workspace lockfile, generated UI imports and any host adapter.
  No package scripts or bundled skills were approved by the trial.
- **47 entries, separate Node option.** Add only nitro 3.0.261211-rc
  as a development dependency to the 46. The same lockfile-only
  resolution reported 746 packages and the full audit reported zero
  advisories. This checked resolution only. The later
  [GEN-9 decision](#gen-9-host-and-package-decisions) selected this adapter.

### Host and database checks

Prefer built-in node:sqlite for the first Node trial. Keep better-sqlite3
13.2.0 as the fallback pending Linux, concurrency, backup and latency
checks. Both drivers reported SQLite 3.54.1 locally. Use Drizzle D1 for
Workers. The two local engines and the simulator do not prove Compose
or hosted D1 parity.

1. **Connection identity.** Create an in-memory DatabaseSync client
   and a marker table containing 77. With drizzle-orm/node-sqlite RC.6,
   `drizzle(client)` failed TypeScript with TS2345. In JavaScript its
   `$client` differed and reading the marker returned “no such table”.
   `drizzle({ client })` preserved identity and returned 77. Keep this
   control against accidental writes to another store.
2. **Generation.** Use the Relations v2 adapter, SQLite provider,
   passkey and twoFactor plugins. Run `pnpm exec auth generate` twice
   with the same configuration and distinct output paths. Compare
   the files and run Drizzle Kit generate into separate SQLite
   directories. The six-table schema and migration SQL matched byte
   for byte across generations, including the corrected connection.
   The corrected configuration and generated schema passed strict
   TypeScript with skipLibCheck. The temporary package warned about
   implicit ESM. Declare the module type explicitly. Generation alone
   did not catch the incorrect client. Repeat [S35](../specs/platform.md#s35)
   with enrollment and decoding. The [RC.6 query follow-up](../research/0049-database-architecture.md#relational-queries-on-rc6)
   checks the full relations map, Better Auth sessions and a cross-tree
   join control on Node and inside a local Worker.
   The [session revocation control](../research/0048-authentication-integration.md#session-revocation-with-joins)
   distinguishes joined queries from cookie caching. GEN-29 verified
   [joined reads with tree permissions](../development/performance.md#optimized-application-reads)
   on both local hosts. Repeat on each deployment target.
   Start with the generated Better Auth schema. Use the
   [read and session measurements](../research/0051-database-performance-and-privacy.md#reed-performance-follow-up)
   to guide later tuning and verify changes survive regeneration.
3. **Atomicity.** In a Node transaction or local D1 batch, advance one
   row from revision 0 to 1 only at 0. Immediately insert an effect with
   a unique operation key using `INSERT … SELECT … WHERE changes() = 1`.
   A retry and a different stale operation left one effect. Advancing
   again then duplicating its key rolled back. An unconditional insert
   after the stale update produced two effects. This guard describes
   only the immediately preceding statement. Test every dependent write,
   receipt and permission separately. Miniflare 5.20261216.0 rejected
   sqlite_version(), so keep that diagnostic Node-only.

### Build and test boundaries

- **Hosts.** Keep [A41](../adrs/0041-deployment-and-recovery.md). Test cf,
  typed Cloudflare configuration and the Vite plugin on Workers.
  Verify the Nitro production image against the minimal host controls. Do not
  infer a runnable Node server from Vite resolution. Require a clean
  Compose start, real cookies, revocation, shutdown, interrupted
  migrations and same-name drift controls. GEN-4 stays isolated.
- **Configuration.** [Varlock PR 1351](https://github.com/dmno-dev/varlock/pull/1351)
  was open at review. Use server-validated configuration without the
  integration. Reconsider a compatible release under [A39](../adrs/0039-developer-workflow.md).
- **Offline.** Use the [native public fallback](../verification/replays/service-worker.md).
  The unchanged replay passed Chromium 161.0.8219.4, Firefox 162.0.1
  and WebKit 27.2 with Playwright 1.66.1. Keep private research out
  of the cache. [Both local builds](../verification/replays/service-worker.md#built-worker-verification)
  now exercise the public fallback.
- **Tests.** Run cloudflareTest with local DB, nodejs_compat and
  compatibility date 2026-12-16. With retries off, two edits at
  revision 6 produced only effect a. Removing the guard added b
  and failed the assertion. The guarded file passed alone. An earlier
  2026-01-01 run warned about node:inspector despite passing. Neither
  date sets the deployment policy. Keep targeted manual mutations
  while Stryker is held. Repeat [Storybook and browser checks](version-review.md#browser-and-component-trial)
  with the installed Tabler controls, named and unnamed buttons,
  delayed hydration, localized forms and server-only import failures.

### Backlog readiness

The [specifications](../specs/README.md), [acceptance map](../specs/acceptance.md)
and [release matrix](../research/0076-release-review.md#7-verify-decisions-by-milestone)
cover the same 48 decisions. All stage labels matched. The check failed
with a missing row and with A01 moved to E in memory. All 138 named
specification cases had distinct IDs. All seven [walkthrough cases](../specs/reed.md#walkthrough-and-acceptance)
have a pass condition and failure control. Coverage does not establish
that an implementation passes.

Plan the reproducible build and authorized read first. Prove the
connection, schema, atomic writes and hydration before A.1–A.2.
Then exercise A.3–A.4 withdrawal, A.5 issuance and A.6 resumption.
Run the separate Bell regression A.7 once link withdrawal and comparison
exist. Preserve the approved sign-off split. Every task needs its
case, binding clauses, prerequisites, host, positive and negative
evidence and reviewer. Keep conditional packages out of unrelated tasks.
The [later gates](../specs/README.md#decision-audit) still apply before
personal data, invitations, assistance, outside contributions or distribution.

## Reading the register

The [historical dependency register](register.csv) contains 172 package-version
records for 168 distinct npm names. It includes every entry in the
[original 76](../verification/evidence-review.md#versions-checked), every direct name in
[Freshbos](../research/comparisons/freshbos.md) and additional comparison candidates. Two
Better Auth MCP versions distinguish its reference and our trial.
Three Storybook packages each have a prior version and a candidate.
Origin indicates the first inventory used. A package can appear in both
projects. Each row identifies one primary [specification](../specs/README.md),
a review point, evidence link and purpose. A–E indicate when to revisit
a choice, not a commitment to ship the package at that stage.

- Use the [Reed table](#reed-versions-and-ownership) for installation.
  The CSV freezes the comparison at `5f65600`, after several revisions.
  It predates final selection. **Pin** recorded the accepted Drizzle
  pair. **Keep** recorded a direction or existing tool.
- **Trial** calls for a discriminating test. **Alternative** compares
  approaches. **Hold** identifies a blocker. **Defer** needs a concrete
  use case first. **Indirect** avoids a direct dependency unless imported.
  **Tool only** excludes the package from the shipped application.
  **Fallback** retains a contingency. **Exclude** rejects this entry.
- The fixture column identifies the 17 runtime and 10 development
  entries in the first disposable manifest. It neither sets package
  ownership nor includes every tool needed to scaffold.
- Each row links to its npm version metadata. License is the declared
  value. Size is the unpacked package in bytes, excluding dependencies.
  Blank means unavailable. Neither size nor dependency count predicts
  shipped JavaScript, platform binaries, cold start or memory usage.
- Compare each recorded release with its registry default tag at review.
  Twenty-five differ, including 11 of the original 76 records. Sixteen
  records had a default release older than a year. Age prompts review
  of issue handling, ownership and support. It cannot establish neglect.
  Refresh registry data before upgrades. Never upgrade by tag alone.

## Review before planning

**Reconciliation.** The original CSV at `b56e585` had 160 rows, including
31 Keep and 61 Trial. Eight pinned versions supersede the snapshot for
React Query, tailwind-merge, Node, React and React DOM types, Vitest,
V8 coverage and Syncpack. Seven selected packages were still Trial there
(Better Auth passkey, axe for Playwright, three Storybook packages,
Vite's React plugin and Tailwind's Vite plugin). Nitro also moved from
Trial to selected in GEN-9. GEN-14 selected `@inlang/plugin-message-format`
to compile the English JSON catalog and plural rules. The
[Inlang project](../../apps/web/project.inlang/settings.json) loads the
installed plugin locally for both CLI and Vite builds. Its historical
Trial entry remains part of the frozen comparison. Use the
[ownership table](#reed-versions-and-ownership) and the four
[Oakoss consumer pins](#oakoss-consumer-dependencies) for current versions.

**Snapshot at 5f65600.** The register recorded 38 Keep entries, two Drizzle
pins, ten indirect entries, 14 tools, Wrangler as fallback, 20 alternatives,
18 deferrals, 11 holds, one exclusion and 57 trials. The review points
below describe the original comparisons. The accepted Reed decisions
above take precedence for milestone A.

The original register understated the accepted
[testing direction](../adrs/0040-testing-and-preferences.md) and
[workspace checks](../research/0057-workspace-boundaries.md). Keep Vitest
projects, local Worker tests, Playwright journeys, Knip in report mode
and the preference for Syncpack. Keep Storybook, property testing, V8
coverage and targeted mutation checks. Review their actual versions and
dependency paths separately. Continue to use the accepted manual and
accessibility checks even when a tool is on hold.

| Review point | Trial set | Decision test |
| --- | --- | --- |
| A · Build and runtime | Vite React plugin, Nitro, better-sqlite3 and its types, passkey integration | Prove rendering, cookies, migrations, revocation and decoding on the applicable hosts. Keep native SQLite as the comparison. Passkeys gate protected use. |
| A · Contracts and formatting | Inlang CLI and message-format plugin, internationalized date and number, Temporal polyfill, Citation.js | Inspect actual generated imports. Add only necessary companions or a measured advantage over Intl, built-ins and printable canonical citations. |
| A · Checks and diagnostics | dependency-cruiser, Cloudflare lint rules, Storybook 11 trio, axe, evlog and Pino | Require a caught regression, usable component workflow or operational signal without disclosing the synthetic private marker. |
| B · Family workflow | Table, Virtual, React Compiler, React Flow, D3 hierarchy, Dagre, Leaflet, MapLibre, React Email and Resend | Compare to an accessible list, SVG, text geography and the inbox. Measure interactions, rights, recipient checks and host cost before adding each. |
| C · Continuity | Offline Transactions, Query Collection, idb, Dexie, browser SQLite, read-gedcom, gedcom, fflate, zip.js, Sharp, exifr, tus, browser-image-compression and jpeg-js | Select storage and transport from recovery evidence. Test exchange, privacy and media independently. Do not install competing implementations together by default. |
| D · Assisted work | CIMD, Better Auth MCP, SDK v2 client and server, AI MCP adapter, OpenAI, OpenRouter and Gemini adapters, Pacer, Fuse and uFuzzy | Test one issuer and transport, a permitted provider and authorized retrieval. Keep manual work available and spend disabled by default. |
| E · Release | Oakum | Compare version and artifact reproducibility, interrupted upgrade and rollback against the existing release procedure. |

The [seven Freshbos comparisons](#seven-freshbos-candidates) still stand.
Treat Better Auth's OAuth provider as indirect unless a supported
integration requires its own import. Do not register a second issuer.
The [native worker trial](../verification/replays/service-worker.md) supports deferring
workbox-window as well as holding the build plugin.

## Testing tool follow-up

The original 27-package sample left out six testing packages. The nine
testing rows with origin review cover these names and a second Storybook version
set. Repeat the [resolution setup](#resolution-trials), adding fast-check
5.0.1, @vitest/coverage-v8 4.1.12 and the indicated Storybook,
@storybook/react-vite and @storybook/addon-a11y versions as development
dependencies. For runner rows also add @stryker-mutator/vitest-runner
10.2.0. The runner resolved its matching core. The original samples and
their counts below are unchanged.

| Storybook trio | Stryker runner | Packages excluding pnpm | Moderate advisories |
| --- | --- | ---: | ---: |
| 10.6.10 | Included | 704 | 8 |
| 10.6.10 | Omitted | 559 | 4 |
| 11.0.7 | Included | 623 | 6 |
| 11.0.7 | Omitted | 470 | 0 |

The first fixture's production-only audit reported zero. Its full audit
included four qs advisories through Stryker core and typed-rest-client
([one](https://github.com/advisories/GHSA-q8mj-m7cp-5q26),
[two](https://github.com/advisories/GHSA-x5fp-wj9c-mxmx),
[three](https://github.com/advisories/GHSA-4mjr-xmp4-gh2g),
[four](https://github.com/advisories/GHSA-6pq8-jhm2-2vcw)).
The runner and Storybook 10 shared two minimatch findings. The
Storybook 10 React Vite adapter pulled glob 13.0.7 via the docgen plugin,
with [two](https://github.com/advisories/GHSA-qxr8-q827-836c)
[findings](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g).
Counts overlap. These are dependency reports, not measurements of
exploitability. The 11.0.7 graph omitted the optional docgen plugin.
Recheck after choosing real addons.

The [browser and component trial](version-review.md#browser-and-component-trial)
covered source imports, local Doop conversion and accessibility.
Recheck registry installation and hosted updates during integration.
Hold the 10.2.0 Stryker pair for dependency review.
Use explicit broken-guard controls in the meantime. Keep the accepted
mutation-testing requirement and repeat resolution before selecting
versions. No upgrade or permanent replacement is approved here.

## Ten areas

### 1. TanStack and AI

Keep Start, Router and Query in the web layer. Use Form for editable
values, DB for synchronized views and [Hotkeys](https://tanstack.com/hotkeys/latest/docs/overview)
for commands. Verify that typing in the census transcription never invokes
a global shortcut. Keep mutable UI transitions with XState Store. Avoid
another direct store unless ownership changes.

Compare [Pacer](https://tanstack.com/pacer/latest/docs/overview) with timers,
request cancellation and deduplication on a rapid name search. Check the
last result after a tree switch. Server authorization, limits and receipts
still apply to direct callers. Use a native table and pagination first.
Trial Table for sorting and column controls and
[Virtual](https://tanstack.com/virtual/latest/docs/introduction) for measured
rendering pressure. Require preserved focus and a usable full printout.
Devtools belongs only in synthetic development builds.

Keep [TanStack AI and Harness](../adrs/0042-ai-execution.md) outside the
manual path. Compare one approved adapter at a time against the same
bounded reading, cancellation, abstention and cost checks. Exercise BYOK
both ways in D. Never send a real record to compare providers.

### 2. React and UI

Use the [Oakoss component checks](../design/oakoss-ui.md#implementation-checks)
before adding class utilities, wrappers or a second component library.
Inspect generated imports, icon labels, CSS, fonts and licenses.
Use [Tabler alone](../adrs/0028-design-system.md#interface-icons).
The [tested version](../design/icon-study.md#five-react-trials) is pinned at 3.60.0. Lucide remains
in the register for the Freshbos comparison only.
The [Pierre trials](../design/pierre-trials.md) compare optical icon sizes,
transcript review and archival tree navigation before version selection.
Retain the React Aria fallback. Prefer built-in hooks for component state
and Intl for presentation. Use Paraglide with typed arguments and test
separate locale requests for server-rendered forms.

Compare [React Compiler](https://react.dev/learn/react-compiler/incremental-adoption)
on and off for cousin comparison and tree expansion. Measure latency,
render counts, startup and build cost. Check keyboard focus and draft
submission. Keep React Doctor advisory pending network and license review.
The 0.9.23 tarball labels its license “Modified MIT License”. Review the
actual package terms before adoption. Do not classify it as ordinary MIT.

### 3. Genealogy and interchange

Keep identity, kinship and uncertainty in portable core operations.
Hand-check pedigree collapse, two parent roles, a loop and a hidden path.
A rendering library cannot establish relationships. Preserve dual dates
and original scripts. Use Temporal or a polyfill only for supported civil
operations. Compare exact names and safe full-text lookup with Fuse and
uFuzzy on short names, aliases and diacritics. Require unchanged visible
ranking when a hidden record is added.

Compare read-gedcom and gedcom with a small version-specific reader against
[GEDCOM 7](https://gedcom.io/specifications/FamilySearchGEDCOMv7.html)
and [S10](../specs/collaboration.md#s10). Require 7 import and export,
5.5.1 import, unknown tags, forward references, malformed input, source
locations and an honest loss report. A successful parse cannot certify a
writer. Keep GEDCOM X separate. Compare fflate and zip.js for bounded
GEDZIP handling, cancellation and exact paths. Reject genetic data before
general processing. No parser, writer or archive library is selected.

### 4. Visualization

Start Reed with the accessible list and side-by-side comparison.
Use SVG for a small pedigree and test a repeated ancestor without
duplicating the stored person. Compare [D3 hierarchy](https://d3js.org/d3-hierarchy/tree)
on a tree projection with Dagre on a directed graph. Consider
[React Flow](https://reactflow.dev/learn/layouting/layouting) only if
interactive graph editing earns its cost. Hold ELK pending license and
layout review. Require equivalent keyboard traversal, no hidden paths
and deterministic print positions.

For S22 compare Leaflet with [MapLibre](https://maplibre.org/maplibre-gl-js/docs/)
on a dated boundary and imprecise location. Test without a tile service,
check rights and prohibit private coordinate disclosure. Retain a text
history. Use a table for coverage before considering Recharts.

### 5. Documents and citations

**Decision for GEN-32.** The issued, versioned report remains the source
for the HTML reader, standalone HTML, [browser printing](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_media_queries/Printing)
and optional Letter or A4 PDF. The React edition sheet owns the wording,
order, rights, historical uncertainty and citation pairs. Exporting does
not issue another revision. Keep older or stale editions out of export.

Use Forme Core and React 0.34.1 only in an on-demand browser worker.
Project the authorized standalone article into text, headings, lists,
bookmarks and local links. Recheck access and compare the rendered edition
again before releasing the PDF. Reject incomplete citations, overflow
and renderer warnings. Keep the HTML controls available on render failure.
Never send the report to a conversion service.

The local builds emitted a 7.70 MB WebAssembly asset and about 1.14 MB
of Noto Serif and Sans fonts before compression. Load Amiri Bold (404 kB)
or Noto Sans SC (10.6 MB) only for matching scripts. Serve [the notices](../../apps/web/public/pdf-licenses.txt)
with these assets. Neither server output contained the PDF worker,
engine or these fonts. Recheck bundling, licensing and the
[edition controls](../verification/reed.md#accessible-editions) on upgrades.

#### Arabic names in PDF

Keep Arabic words with their marks, join controls and adjacent years in
one font run. Use nonbreaking spaces within short runs so a line break
cannot split the tested two-word name. The limit of 40 UTF-16 code units
is a layout heuristic. Longer passages retain ordinary wrapping. The
issued text and HTML keep their original spaces.

[Forme's shaping changes](https://github.com/formepdf/forme/blob/2c1a62a/CHANGELOG.md)
explain why a cluster can use both per-glyph Unicode mappings and a
replacement string. In the original Letter trial the Arabic font mapped
two glyphs to U+200B. Ignoring `ActualText` in PyMuPDF replaced duplicate
letters with embedded zero-width spaces. With Amiri the sample had no
such mappings and produced the same names with either extraction mode.
Keep the original Unicode, including marks. Avoid manual string reversal
or rewriting PDF streams. PDF.js is a test-only dependency.

Keep [Amiri Bold](https://github.com/aliftype/amiri) for Arabic.
In a local Forme comparison of 44 font files, Apple PDFKit found four
of five test strings with Amiri Bold. Only Noto Kufi Arabic Regular
matched مُحَمَّد, but it missed مريم, ليلى and مريم أحمد. In a separate
test of eight vocalized phrases, PDFKit found one with Amiri Bold and
two with Noto Kufi Arabic Regular. Adding a second font solely for
marked words would still leave most of these searches broken.

#### EPUB evaluation

Keep [EPUB 3](https://www.w3.org/TR/epub-33/) experimental. A local trial
packaged each host's issued HTML as reflowable XHTML with a contents
document, spine and private title. EPUBCheck 5.3.0 reported zero errors
or warnings for both files under EPUB 3.3 rules. Chromium at 320 CSS
pixels showed ten working fragment targets and no scripts or external
assets in the extracted chapter. This checks packaging and the chapter
in a browser. It leaves reading-system navigation, library sync privacy,
screen reader use and [accessibility metadata](https://www.w3.org/TR/epub-a11y-11/)
open. Test those in actual reading apps if offline book use warrants
another download format. No EPUB dependency ships.

#### Earlier renderer comparisons

The following results describe isolated trials. Their font selections,
transfer sizes and adoption recommendations predate the decision above.

The isolated React PDF 4.9.2 trial downloaded the two-page edition in
Chromium, Firefox and WebKit from local Node and Worker builds. A browser
worker kept the interface responsive on a longer sample, but needed a
separate build. The tested font subsets lost characters in names and
Arabic text extraction varied by reader. The downloads lacked a PDF
structure tree. Browser output also needs independent accessibility checks.

The isolated [Jasy](https://github.com/jasy-pdf/jasy) 1.0.0-rc.1 trial
on the GEN-32 private edition used a browser-only import after an access
check. Both Node/SQLite and Worker/local D1 blocked download on a failed
second check and retained HTML when fonts failed. The renderer chunk was
112 kB gzip plus 795 kB of uncompressed font assets. Keep the server build
guard. Lazy loading alone put the renderer and fonts in the Worker bundle.

Letter and A4 from both hosts and an isolated owner copy passed veraPDF
1.30.4 UA-1 checks. The longer eight-page case preserved 45 added searches.
The owner heard the report with VoiceOver on hover. Preview exposed the
four inline citations as links but grouped return labels with other text.
All ten logical links had internal destinations in the file. Numbered
entries lacked semantic list tags. A mixed Latin, Chinese and Arabic name
triggered the missing-glyph guard with DejaVu Serif and Liberation Sans Bold.

#### Client-side comparison

An isolated Chromium run on production Node/SQLite and preview Worker/local
D1 used the same issued Reed HTML, fonts and export permission checks.
Playwright's open walkthrough passed on each host. Interrupting the final
access check prevented each renderer's download. No renderer loaded before
the first export. No renderer is a project dependency.

| Trial | PDF/UA-1 | Citation targets | List tags | First Letter export, Node / Worker | Renderer gzip |
| --- | --- | --- | --- | --- | --- |
| Jasy 1.0.0-rc.1 | 4/4 | Eight precise destinations | Absent | 80 / 115 ms | 110 kB |
| [PDFJet](https://github.com/edragoev1/pdfjet-rust) 1.0.13 | 4/4 | Fragments emitted as URLs | Present | 64 / 84 ms | 1,761 kB |
| [Imprint](https://github.com/ruwadgroup/imprint-pdf) 1.0.0-alpha.5 | 0/4 | Bookmarks reached the page only | Present | 192 / 255 ms | 1,073 kB |

Counts cover Letter and A4 on each host using veraPDF 1.30.4.
Times are single local observations from keypress through download with
both access checks. Sizes sum gzip-compressed JS and WebAssembly in the
tested paths, excluding the common fonts (425 kB gzip). Imprint used a
browser adapter for Node imports and the React reconciler. Its tagged
output failed six rules including unmarked content and link descriptions.

All three ordinary reports had three pages. Jasy came closest to the
approved hierarchy and spacing. With 45 additional searches Jasy used
eight pages and PDFJet seven. Text overlapped on Imprint's search page.
PDFJet retained the Chinese and Arabic name in extracted text but
displayed replacement symbols. Imprint displayed boxes. Jasy refused
the export. Keep HTML available for unsupported scripts.

The trial used MIT packages for Jasy and PDFJet and Apache-2.0 packages
for Imprint. Each had one listed npm maintainer. PDFJet's npm package
was new despite its stable version. Review third-party and font notices
before distributing a renderer.

#### Forme and ReportWright

In a second isolated Chromium comparison, the Reed walkthrough passed on
Node/SQLite and Worker/local D1. All three renderers loaded on demand and
withheld the download when the final permission check failed. Each produced
three pages, eight distinct citation and return destinations and four
passing veraPDF PDF/UA-1 results across Letter and A4 on both hosts.

| Client renderer | List tags | First Letter export, Node / Worker | Renderer gzip | Pages with 51 attempts |
| --- | --- | --- | --- | --- |
| [Forme React](https://github.com/danmolitor/forme) 0.34.1 | Present with manual pagination | 128 / 221 ms | 3,476 kB | 10 |
| [ReportWright](https://github.com/MrArun005/reportwright-pdf) 1.1.1 | Present with explicit tagging | 62 / 116 ms | 95 kB | 9 |
| [Jasy](https://github.com/jasy-pdf/jasy) 1.0.0-rc.1 | Absent | 96 / 156 ms | 110 kB | 8 |

The same measurement limits apply. Each package listed one npm maintainer
and an MIT license. Forme uses a Rust engine compiled to WebAssembly.
ReportWright required custom wrapping, page breaks, link rectangles and
tagging. Jasy most closely matched the approved typography and spacing.

Forme's HTML trial lost the internal links. Its React API preserved them
with bookmarks on headings and paragraphs. In a separate automatic layout
test, veraPDF flagged all 51 list items as children of the structure root.
Grouping six searches on the first history page and up to seven thereafter
passed on both hosts. That count depends on line lengths. Poppler also
warned about multiple children of the structure root in the ordinary report.
Verify variable-length content and keyboard navigation with a screen reader
before relying on this output. VoiceOver was not retested in this round.

With the shared fonts, Forme substituted question marks for Chinese and
Arabic and failed validation. ReportWright silently omitted those characters
and passed validation. Jasy refused the export. In a separate Forme probe,
explicit Noto Sans SC and Arabic runs restored visible glyphs and passed
validation, but PyMuPDF extracted altered Arabic text. Require a font
coverage check and preserve the HTML edition when export is unsafe.

#### Forme follow-up

An isolated Forme React 0.34.1 trial used Chromium against production
Node/SQLite and Worker preview with local D1. The Reed walkthrough and
interrupted final access check passed on both. No project dependency changed.

- **Pagination.** On overflow, use the [layout API](https://docs.formepdf.com/layout)
  to measure the list at the selected paper width, reserve room for the
  footer and following text, then render numbered groups of whole items.
  Reject unexpected reflow. The ordinary report stayed at three pages.
  The 51-search case used nine. Thirty variable-length searches filled
  seven pages with different breaks on Letter and A4. The fourth extended
  note moved to page four with its citation target intact. An oversized
  entry stopped generation. Long prose and entries that span pages still
  need an HTML fallback.
- **Names.** The [font trial](https://docs.formepdf.com/fonts) used Latin
  subsets and loaded Noto Sans SC and Noto Naskh Arabic on demand.
  PDF.js extracted the tested Latin, Chinese, Arabic and mixed headings
  correctly. PyMuPDF split and reversed Arabic text. Treating renderer
  warnings as errors stopped the unsupported emoji sample. Check glyph
  coverage in every field before release. A requested font can reveal a
  script, so keep assets first-party and avoid requests that encode names.
- **Delivery.** Chromium resource timings showed 8.02 MB of uncompressed
  response bodies for the first Latin export with subset fonts. A gzip
  engine decoded in the browser reduced that to 3.76 MB on each local
  host. Repeat exports reused the engine and fonts. The Chinese and
  Arabic fonts added 10.55 MB and 0.20 MB respectively when requested.
  Latin subsets saved 303 kB gzip over full fonts. Binaryen size
  optimization saved only 2.4 kB gzip. Measure deployed HTTP compression
  and mobile performance before adding a custom decoder.

All ten generated samples per host passed veraPDF 1.30.4 PDF/UA-1 and
retained eight distinct internal targets. The two refused cases per host
are excluded. Poppler still warned about the structure root and PDF.js
reported embedded font table repairs. Verify reading order, list continuity
and keyboard return with assistive technology. Keep HTML available.

#### Forme readiness check

Keep the issued HTML edition and browser print available. In the isolated
trial, blocking the engine request still allowed a keyboard download of
the same HTML, byte for byte. The final permission check stayed in place.
Load the engine and Latin fonts only on export. Load additional fonts on
demand and reuse them for later exports in that session.

The numbered lists used 12 pt markers and 10.5 pt headings with a default
top margin. The first text baseline sat 14.44 pt below its marker. Set
the ordered list and heading to 10.5 pt, remove the item heading's top
margin and put 8 pt after the list item. Keep the native list and heading
tags. Measure the distance between consecutive item starts for pagination.
The item height alone excludes the gap. Check alignment from PDF text
coordinates after layout.

Playwright passed on Node/SQLite and Worker preview with local D1.
In Chromium at 390 × 844 with fourfold CPU throttling, the document fit
the viewport. One local Letter download took 358 ms on Node and 364 ms on
Worker, then 143 ms and 149 ms on repeat. These are simulated mobile
observations. All 20 generated files passed veraPDF PDF/UA-1 and retained
eight targets. All 386 markers aligned with the first line. Both hosts
refused the oversized entry and unsupported character controls.

A temporary Cloudflare static asset Worker served the original 7.70 MB
engine in 3.28 MB with Zstandard in Chromium and 3.34 MB with Brotli in
curl. Brotli transferred the Arabic and Chinese fonts in 92 kB and
6.36 MB respectively. All three decoded assets matched their originals.
Prefer ordinary HTTP compression. Only public assets and licenses were
deployed. The Worker was removed and the engine URL returned HTTP 404.

In PDF.js 6.5.438, Tab and Enter reached the first note. Returning scrolled
to the passage but left focus in the notes, so Tab jumped back to page
three. A Jasy control behaved the same way. The HTML round trip restored
focus. VoiceOver stayed off. Removing Latin font hinting eliminated a
TrueType instruction warning in the ordinary trial. PDF.js still repaired
glyph offset tables. One embedded font declared 136 bytes for 134 bytes
of offsets. Poppler still warned about multiple children of the structure
root. Avoid relying on automatic reader repairs for accessible delivery.

#### BonniePDF and modern-pdf-lib comparison

The isolated Playwright walkthrough passed on production Node/SQLite and
Worker preview with local D1. Each browser renderer loaded on demand and
withheld the download when the final permission check failed. Letter and
A4 took three pages. All three showed the private audience and separated
occupation from ownership. Forme kept references inline. BonniePDF placed
links on separate lines. The modern-pdf-lib report looked legible in
English even though copying it produced garbled text.

| Trial | veraPDF UA-1 regular | All generated | Distinct targets | Renderer gzip | First Letter, Node / Worker |
| --- | --- | --- | --- | --- | --- |
| Forme React 0.34.1 | 4/4 | 22/22 | 8 | 3,477 kB | 385 / 387 ms |
| [BonniePDF](https://github.com/bonniepdf/bonniepdf-typescript) 2026.11.23 | 4/4 | 20/24 | 2 | 262 kB | 280 / 334 ms |
| [modern-pdf-lib](https://github.com/ABCrimson/modern-pdf-lib) 0.40.9 | 0/4 | 0/26 | 8 | 112 kB | 204 / 222 ms |

Regular files are included in the totals. The 13 cases per host also
covered 51 and 201 searches, variable list lengths on both paper sizes,
long notes, an oversized item, Latin, Chinese, Arabic, mixed names and
unsupported characters. Forme refused the oversized and unsupported
samples. BonniePDF refused the unsupported sample. Refusals are excluded
from validation counts. Sizes exclude fonts. VoiceOver stayed off.

- **Pagination and links.** BonniePDF automatically flowed the oversized
  item and retained all 1,400 repeated words. Its SectionLink actions used
  page fit, so all four notes shared one destination. Forme needed measured
  groups and a measurement height scaled to the list length. The initial
  fixed height failed at 201 searches. The modern-pdf-lib adapter needed
  manual wrapping, pagination, tagging and destination dictionaries.
- **Reading and extraction.** All three ordinary reports had list tags.
  In PDF.js, returning from note one scrolled to page one but left keyboard
  focus on page three in every Letter file. BonniePDF's Arabic and mixed
  headings failed Unicode validation on both hosts. PDF.js corrupted the
  Arabic name. A second Arabic font also failed in a separate probe.
  Forme preserved the tested names in PDF.js with the previously observed
  PyMuPDF limitation. Both readers extracted garbled English from
  modern-pdf-lib. Its files also failed content and link tagging checks.
- **Font integrity.** For Letter and mixed-name files, FontTools found
  mismatched glyph offset table lengths in 16 of 16 Forme font instances
  and zero of 12 for each alternative. PDF.js reported repairs for Forme.
  Poppler flagged multiple structure root children for Forme and
  modern-pdf-lib. BonniePDF avoided those warnings.
- **Maintenance.** Each npm package listed one maintainer. Forme and
  modern-pdf-lib use MIT. BonniePDF was tested in evaluation mode under
  its Community License 1.0. Confirm production eligibility and distribution
  terms before considering it. No renderer was added to Folkledger.

The 201-search test produced 28 pages per renderer. Chromium used a
390 × 844 viewport and fourfold CPU throttling on both hosts. Values
below are single warm runs in Node / Worker order. The timer gap measures
how long a 10 ms browser timer went without running during generation.

| Renderer | Render time | Longest timer gap | Sampled JS heap increase |
| --- | --- | --- | --- |
| Forme | 926 / 963 ms | 927 / 964 ms | 14.4 / 14.3 MB |
| BonniePDF | 241 / 244 ms | 242 / 244 ms | 6.1 / 6.2 MB |
| modern-pdf-lib | 296 / 304 ms | 297 / 304 ms | 17.8 / 17.8 MB |

DevTools returned only four or five heap samples per run. These estimates
exclude WebAssembly linear memory and can miss short peaks. Before any
adoption, test generation in a browser worker and keep accessible HTML
available when PDF output is unsafe.

Verify keyboard return with a screen reader, semantic
lists, glyph coverage, embedded font licenses, RTL text,
accessible reading order, long notes, the unavailable register, page breaks
and shortened references. Reopen the file in independent readers and test
text selection. Recheck permissions before releasing a generated file.

Keep original source data independent of rendering. Compare Citation.js
for interchange and citeproc for formatting. Review the processor,
templates, locales and styles separately under
[the citation safeguards](../research/0033-citation-template-licensing.md).
Start with structured plain text. Trial Tiptap and ProseMirror only for
a demonstrated authoring gap. Sanitize any rich import and preserve the
literal reading. Gate [Tesseract](https://tesseract.projectnaptha.com/)
and other processing on rights, isolation, language assets, resource
limits and locator accuracy on both hosts. Manual transcription survives.

### 6. Media and storage

Use a private versioned original and verify bytes before citation.
Compare native previews and exifr with [Sharp](https://sharp.pixelplumbing.com/install/)
on Node. Measure memory on a rotated image and withhold location metadata
from a restricted copy. Never substitute a protected original for a
failed derivative. Check large images, interrupted transfers and duplicate
parts before adding a decoder or browser compression library.

Compare application-managed verified parts with
[tus](https://tus.io/protocols/resumable-upload). A client needs a
compatible server. Resume after a lock with the same logical object and
check the final digest. Start with local storage and
[R2 bindings](https://developers.cloudflare.com/r2/api/workers/workers-api-reference/).
Load an S3 client only on its server path after per-provider migration,
cost, authorization and rollback checks.

### 7. Infrastructure and services

Keep cf and the Cloudflare Vite plugin, with Wrangler for verified
fallbacks. Verify the selected Nitro entry on Compose.
Test cookies, streamed responses, cold starts and
shutdown. Compare built-in Node SQLite and better-sqlite3 with the
accepted Drizzle pair. The standalone Node probe below covers neither
Drizzle nor D1. [Varlock PR 1351](https://github.com/dmno-dev/varlock/pull/1351)
was open at review. Retain validated server configuration until a released
integration passes secret isolation and cold-start checks.

Start with allowlisted structured events. Compare evlog on Workers and
Pino on Node only for missing operational context. Inject private text
in nested errors. Keep audit events separate. Retain the database receipt
and job lifecycle under [S13](../specs/operations.md#s13). Compare polling
and [Cloudflare Queues](https://developers.cloudflare.com/queues/) with a
lost notification and a duplicate delivery. No mandatory Redis or external
queue. Keep in-app notices and recovery independent of email. Compare
[React Email](https://react.email/docs/introduction) templates and plain
messages independently of Cloudflare or Resend delivery. The registry marks
[@react-email/components 1.0.12](https://registry.npmjs.org/@react-email%2Fcomponents/1.0.12)
deprecated. Exclude that package from new work.

### 8. Security and privacy

Keep Better Auth, the Relations v2 adapter and local enrollment.
Verify passkeys, MFA, session revocation and independent recovery before
protected alpha. Avoid duplicating credential handling through a second
direct WebAuthn integration. Scope every evidence read at the application
service, including exports, attachments and offline replays.

Compare established [Web Crypto implementations](https://developers.cloudflare.com/workers/runtime-apis/web-crypto/)
on both hosts against the [recovery requirements](../adrs/0009-recovery-and-succession.md).
Check authorized operations, interoperable recovery, key separation,
rotation, erasure and restore after device loss. Hold additional cipher
libraries until a reviewed requirement justifies one. Keep BYOK disabled
pending independent key custody and verification. Provider storage
encryption alone cannot establish operator blindness. Use the
[OWASP storage guidance](https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html)
when reviewing that design.

### 9. Offline and PWA

Keep the responsive PWA and manual online path. Prefer the
[native worker pilot](../verification/replays/service-worker.md) for public assets. Check that private
HTML, API responses, media and approval data never enter a general
cache. Verify an interrupted upgrade, stale tabs and sign-out before
enabling offline access. Delaying a plugin leaves this requirement intact.

Compare [IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API)
alone, idb, Dexie and TanStack browser SQLite persistence using the
[S37 workload](../specs/platform.md#s37). Measure quota failure, encrypted
draft recovery, handoff between two writers, grant expiry, interrupted
reload and replay after restore. Evaluate [Web Locks](https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API)
for coordination, retaining server revision checks. The SQLite candidate
also resolved wa-sqlite 1.7.2. Its registry license field was absent.
The [package archive](https://registry.npmjs.org/@journeyapps/wa-sqlite/-/wa-sqlite-1.7.2.tgz)
contains an MIT license. Verify the actual shipped WASM and notices separately.

### 10. Dependency governance

Follow [A39](../adrs/0039-developer-workflow.md) and the
[workspace policy](../research/0056-developer-workflow.md). Keep Node and pnpm
pins aligned, one root lockfile, a one-day delay for new resolutions and
reviewed exceptions. Treat build scripts and packaged agent skills as
separate trust decisions. Reject cycles, duplicate ownership, unwanted
server imports and production devtools. Retain Oxlint, Oxfmt, limited
ESLint, markdownlint-cli2 and Lefthook. Compare new tooling by unique
defects caught. Verify failed and cancelled checks reach CI Summary.

For each update review the registry owner and repository, recent releases,
deprecations, provenance where available, license text, advisories and
the lockfile diff. Group related updates and test rollback on copies.
Follow [OWASP supply-chain guidance](https://cheatsheetseries.owasp.org/cheatsheets/Software_Supply_Chain_Security_Cheat_Sheet.html).
Generate separate inventories for the browser, Worker, Node image and
build tools from the actual artifacts. Include fonts, WASM, native
binaries and base images. Measure compressed output, cold starts and
memory on representative hosts. Keep distribution terms open under the
[licensing deadline](../research/0012-licensing-and-costs.md#before-accepting-contributions-or-distributing-builds).

## Seven Freshbos candidates

These are follow-ups to the [pinned source comparison](../research/comparisons/freshbos.md).
The suggestions below do not authorize a service, expenditure or install.

| Candidate | Recommendation and discriminating check |
| --- | --- |
| [axe with Playwright](https://playwright.dev/docs/accessibility-testing) | First trial. The fixture resolved axe 4.14.1 against playwright-core 1.66.1 via the matching test runner. Scan an open dialog, error state and confirmation. Remove a control name and require the check to catch it. Retain human testing. |
| [Cloudflare Oxlint config](https://github.com/cloudflare/oxlint-config) | Trial its root export independently. Metadata for 0.3.0 marks the Vite Plus peer optional. Verify a Worker-only error missed by the current rules and keep Node files outside that scope. |
| [Virtual file routes](https://tanstack.com/router/latest/docs/framework/react/routing/virtual-file-routes) | Defer. Compare only for a concrete file layout problem, preserving public ownership of the root and private preload protection. |
| [Better Auth MCP](https://better-auth.com/docs/plugins/mcp) | Trial the 1.7.31 suite before D. Use its JWT integration and one OAuth provider registration. Keep token roles separate. Prove read-only consent, audience checks and revocation through actual calls. Choose the MCP transport SDK independently. |
| [TanStack AI TypeSafe](https://tanstack.com/ai/latest/docs/evaluate/evaluate) | Defer. This is an HTTP provider for Jev decisions. ArkType validation and typed application contracts remain necessary. Require a permitted destination, consent, cost controls and a reason to use another provider. |
| [Vite Plus](https://viteplus.dev/guide/) | Keep standard Vite. Freshbos substitutes its Vite package. Reconsider only after comparing both host builds, checks, plugin behavior and maintenance cost. |
| [Sentry filtering](https://docs.sentry.io/platforms/javascript/guides/cloudflare/configuration/filtering/) | Test the pattern with a local sink across messages, errors, breadcrumbs and spans. Keep external telemetry off by default and session replay prohibited. No SDK required for that trial. |

## Resolution trials

Disposable, private package manifests outside Git, macOS arm64, Node
26.15.1 and pnpm 12.30.1. No application code or dependency lifecycle
scripts ran. The counts below exclude 17 package-manager entries from
the application package totals. Advisory counts are the result of
[pnpm audit](https://pnpm.io/cli/audit) at review time, not a certification.

| Fixture | Direct | Resolved package records | Reported advisories |
| --- | ---: | ---: | --- |
| Reed compatibility sample | 27 | 406 | 0 |
| Expanded comparison | 43 | 746 | 4 moderate |
| Expanded without vite-plugin-pwa | 42 | 449 | 0 |

The expanded manifest adds the following register entries to the Reed
sample as dependencies for comparison. This grouping does not indicate
production placement. Use the suite-matched MCP version.

- `@tanstack/db@1.0.0-rc.1.10`
- `@tanstack/offline-transactions@1.2.1`
- `@better-auth/cimd@1.7.31`
- `@modelcontextprotocol/client@2.6.0`
- `@modelcontextprotocol/server@2.6.0`
- `@tanstack/ai-mcp@1.5.0`
- `@tanstack/ai-openai@1.5.0`
- `@tanstack/ai@1.15.0`
- `@tanstack/ai-harness@0.9.0`
- `@tanstack/query-db-collection@1.5.5`
- `@tanstack/react-db@1.0.0-rc.1.10`
- `vite-plugin-pwa@2.0.0`
- `workbox-window@7.4.1`
- `@better-auth/mcp@1.7.31`
- `@tanstack/ai-typesafe@1.1.0`
- `@tanstack/browser-db-sqlite-persistence@1.0.0-rc.1.10`

To repeat, use each exact version from the register in a new private
manifest. Set packageManager to pnpm@12.30.1. In pnpm-workspace.yaml set
minimumReleaseAge to 1440, strictPeerDependencies to true and pmOnFail
to error. Use separate clean directories. Re-resolving transitives may
produce different results. Retain actual lockfiles when implementation
begins.

1. Run `pnpm install --lockfile-only --ignore-scripts` followed by
   `pnpm install --lockfile-only --ignore-scripts --frozen-lockfile`
   and `pnpm audit --json`. The Reed frozen run reported
   `Lockfile passes supply-chain policies`. The expanded frozen check
   also passed despite its advisories. Run both checks.
2. Change only Vitest from 4.1.12 to 3.2.4 in the Reed manifest. The
   frozen run failed with `ERR_PNPM_OUTDATED_LOCKFILE`. A fresh strict
   resolution failed with `ERR_PNPM_PEER_DEP_ISSUES` for the Workers
   Vitest plugin. Restoring 4.1.12 restored the frozen check.
3. In the expanded fixture, `pnpm why glob --lockfile-only` traced
   vite-plugin-pwa 2.0.0 through workbox-build 7.4.1 to deprecated
   glob 11.1.0 and its minimatch 10.2.6 dependency. The audit reported
   [glob cancellation](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4)
   and [glob ignore handling](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g)
   along with [minimatch resource use](https://github.com/advisories/GHSA-g3hv-75wg-m249)
   and [minimatch escaping](https://github.com/advisories/GHSA-c859-jr93-m5j4).
   Remove only the plugin and resolve again, retaining workbox-window.
   The four findings disappeared. This is a build dependency path.
   Exposure in a deployed application was not assessed. Prefer an
   upstream fix and repeat the audit before adoption.
4. In a separate built-in Node SQLite probe, an in-memory FTS5 table
   returned García for a search for garcia. Node also exposed Temporal,
   Intl.Segmenter and crypto.subtle. Repeat functional tests in Workers
   and supported browsers. This observation does not settle search,
   historical calendar handling or key custody.

### What still needs the actual build

The initial metadata screen covered all 746 distinct application package
records across the three original fixtures. The testing follow-up checked
direct metadata and advisory paths without repeating a transitive license
review. Zod 4.6.6 and 4.6.7 appeared transitively
even with ArkType primary. Miniflare brought Sharp into the tooling
graph. Review platform-specific libvips, Lightning CSS, axe and data
notices by shipped artifact. A development lockfile alone cannot identify
what reaches a browser or release image.

The critical unresolved checks are the actual registry-generated Oakoss
component imports, localized forms and server-only marker on both builds,
the Node driver and deploy-time migration failure cases, independent
backup recovery, and permission-safe storage and offline behavior.
Compare the [first-build checks](../verification/README.md#scaffold) and
[open decisions](../specs/README.md#decision-audit) before assigning related
work. Resolve later options only when their prerequisites apply.
