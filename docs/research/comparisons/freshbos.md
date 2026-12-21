# Freshbos compared with Folkledger

**Reference study.** Reviewed [Freshbos at 081fa2c](https://github.com/wesbos/freshbos/blob/081fa2cf7a79391f4101c30ead561abfda7b4945/README.md) against
[the Reed investigation](../../specs/reed.md) and our [dependency inventory](../../verification/evidence-review.md#versions-checked).
This is a source and documentation comparison. No installation, runtime
test, dependency selection or change to a release commitment took place.

## Reporting and PDF delivery

A separate source review at `da29429` found two paths. The
[report screen](https://github.com/wesbos/freshbos/blob/da29429d268fea513823fe3fd5f12e026ce53465/src/client/pages/reports.tsx#L1307-L1310)
calls `window.print()` for Print / Save as PDF. Its
[print stylesheet](https://github.com/wesbos/freshbos/blob/da29429d268fea513823fe3fd5f12e026ce53465/src/client/pages/reports.tsx#L986-L1008)
expands collapsed rows and switches wide tables to landscape. CSV is a
separate export.

For [email attachments](https://github.com/wesbos/freshbos/blob/da29429d268fea513823fe3fd5f12e026ce53465/src/server/ops/domain-reporting.ts#L289-L325),
the server rebuilds the report, applies sorting, flags omitted rows and
generates CSV or PDF. Its [PDF writer](https://github.com/wesbos/freshbos/blob/da29429d268fea513823fe3fd5f12e026ce53465/src/server/services/pdf-service.ts#L2495-L2566)
builds a structure tree and uses [script shaping](https://github.com/wesbos/freshbos/blob/da29429d268fea513823fe3fd5f12e026ce53465/src/server/services/pdf-shaper.ts)
for complex text. We did not run Freshbos or validate its PDFs.

Reed only needs the first path. Print the complete authorized edition
independently of which panels are expanded. Keep any future attachment
delivery subject to its own audience check and
[document requirements](../../dependencies/README.md#5-documents-and-citations).

## Adopted contributor practices

The owner accepted nine adaptations after reviewing the
[contributor workflow](https://github.com/wesbos/freshbos/blob/80f8fb8708a1c57531c58fffc216b6e64b59d199/CONTRIBUTING.md)
and [operation guide](https://github.com/wesbos/freshbos/blob/80f8fb8708a1c57531c58fffc216b6e64b59d199/docs/api-architecture.md).
The earlier comparison below retains its original revision. Adoption
records the work to do. No application checks have run.

| When | Deliverables |
| --- | --- |
| Before scaffold | [Contributing](../../../CONTRIBUTING.md), [PR template](../../../.github/pull_request_template.md), [operations](../../development/operations.md), [fixtures](../../development/fixtures.md) and [performance](../../development/performance.md) |
| During scaffold | [Tracked-file personal-data detection](../../development/fixtures.md#check-for-accidental-disclosure) in GEN-10 and [development and production smoke tests](../../development/testing.md#scaffold-smoke-tests) in GEN-9 and GEN-10 |
| Before publishing the repository | GEN-33 writes SECURITY.md and verifies a private reporting path. |
| Before distributing a build | GEN-34 writes RELEASING.md and rehearses the release and recovery steps. |

The [license deadline](../0012-licensing-and-costs.md#before-accepting-contributions-or-distributing-builds)
also applies independently. The two publication tasks are outside Reed.

## What overlaps

The [manifest](https://github.com/wesbos/freshbos/blob/081fa2cf7a79391f4101c30ead561abfda7b4945/package.json) declares 27 runtime and 18 development
dependencies. The table joins those 45 direct names against our 76
recorded npm entries, including alternatives and research tools. It
compares the app importer in the [lockfile](https://github.com/wesbos/freshbos/blob/081fa2cf7a79391f4101c30ead561abfda7b4945/pnpm-lock.yaml) with our
recorded versions, excluding peer suffixes. The package manager's own
importer is separate. Folkledger has no application lockfile yet.

| Package | Freshbos resolution | Folkledger trial or pin |
| --- | --- | --- |
| `@better-auth/cimd` | `1.7.30` | `1.7.31` |
| `@better-auth/oauth-provider` | `1.7.30` | `1.7.31` |
| `@tanstack/ai` | `1.15.0` | `1.15.0` |
| `@tanstack/ai-openai` | `1.5.0` | `1.5.0` |
| `@tanstack/react-query` | `5.101.0` | `5.108.8` |
| `@tanstack/react-router` | `1.171.0` | `1.171.0` |
| `@tanstack/react-start` | `1.170.1` | `1.170.1` |
| `better-auth` | `1.7.30` | `1.7.31` |
| `drizzle-orm` | `0.45.2` | `1.0.0-rc.6` |
| `react` | `19.2.7` | `19.3.1` |
| `zod` | `4.6.6` | `4.6.7` |
| `@cloudflare/vite-plugin` | `2.1.1` | `2.2.0` |
| `cf` | `1.1.0` | `1.2.0` |
| `tailwindcss` | `4.3.0` | `4.3.5` |
| `typescript` | `6.0.3` | `7.1.2` |
| `vite` | `@voidzero-dev/vite-plus-core@8.4.4000` | `8.4.4` |

Four of the 16 shared names match exactly. They are Start, Router, AI
and the OpenAI adapter. This does not establish compatibility with our
React, compiler, validation or storage versions. The other 29 Freshbos
names are absent from this particular inventory. Some are type packages,
plugins or familiar companions such as React DOM. Absence here does not
establish a missing requirement.

### Architecture implications

- **Server boundary.** The [API guide](https://github.com/wesbos/freshbos/blob/081fa2cf7a79391f4101c30ead561abfda7b4945/docs/api-architecture.md) and
  [operation executor](https://github.com/wesbos/freshbos/blob/081fa2cf7a79391f4101c30ead561abfda7b4945/src/server/ops/execute.ts) put access checks,
  parsing and dispatch behind thin routes. Keep that separation in
  [S45](../../specs/foundation.md#s45). Our services must also project results,
  errors and receipts for the current viewer. Keep ArkType as the primary
  validator. Their Zod path cannot verify ours.
- **Database.** The [deployment guide](https://github.com/wesbos/freshbos/blob/081fa2cf7a79391f4101c30ead561abfda7b4945/docs/deploy-cloudflare.md)
  targets Workers and SQLite-backed Durable Objects with R2. The
  [database object](https://github.com/wesbos/freshbos/blob/081fa2cf7a79391f4101c30ead561abfda7b4945/src/server/runtime/database-do.ts) checks pending
  migrations during startup and captures a recovery point. Preserve our
  deployment-time migrations on D1 and Compose/SQLite. Rehearse recovery
  with access closed. Keep [Drizzle and Kit RC.6](../../adrs/0035-drizzle.md)
  together and test Better Auth Relations v2 separately.
- **Build and routing.** The [workspace configuration](https://github.com/wesbos/freshbos/blob/081fa2cf7a79391f4101c30ead561abfda7b4945/pnpm-workspace.yaml)
  replaces Vite with Vite Plus core. The [build configuration](https://github.com/wesbos/freshbos/blob/081fa2cf7a79391f4101c30ead561abfda7b4945/vite.config.ts)
  uses Cloudflare lint rules and [virtual routes](https://github.com/wesbos/freshbos/blob/081fa2cf7a79391f4101c30ead561abfda7b4945/src/routes/route-config.ts)
  explicitly list UI paths. Keep the agreed pathless layouts, standard
  Vite and existing lint tools. Trial a compatible Cloudflare ruleset
  only if a failing Worker fixture demonstrates additional coverage.
- **Assistance.** [Better Auth integration](https://github.com/wesbos/freshbos/blob/081fa2cf7a79391f4101c30ead561abfda7b4945/src/server/auth/better-auth.ts)
  and the [MCP handler](https://github.com/wesbos/freshbos/blob/081fa2cf7a79391f4101c30ead561abfda7b4945/src/server/mcp/server.ts) address different layers.
  Compare [read-only consent](https://github.com/wesbos/freshbos/blob/081fa2cf7a79391f4101c30ead561abfda7b4945/docs/mcp.md) with actual tool enforcement.
  Keep the MCP SDK decision open. The [categorizer](https://github.com/wesbos/freshbos/blob/081fa2cf7a79391f4101c30ead561abfda7b4945/src/server/ai/categorize.ts)
  uses bounded choices and the [scanner](https://github.com/wesbos/freshbos/blob/081fa2cf7a79391f4101c30ead561abfda7b4945/src/server/ai/receipt-scan.ts)
  requests structured output. Trial such output as an unaccepted reading
  with a locator, contrary evidence and an abstention path. Never turn a
  model choice into an accepted identity.
- **Diagnostics and print.** The [Sentry integration](https://github.com/wesbos/freshbos/blob/081fa2cf7a79391f4101c30ead561abfda7b4945/src/server/observability/sentry.ts)
  filters multiple event types. Test our local-only defaults against
  every output before considering a sender. The [font notice](https://github.com/wesbos/freshbos/blob/081fa2cf7a79391f4101c30ead561abfda7b4945/NOTICE)
  documents the [PDF font implementation](https://github.com/wesbos/freshbos/blob/081fa2cf7a79391f4101c30ead561abfda7b4945/src/server/services/pdf-font.ts).
  Start with a printable Reed edition and check actual output for
  missing glyphs, RTL text, citation numbering and page breaks before
  choosing any PDF dependency.

## Trials worth prioritizing

| Order | Freshbos evidence | Folkledger check |
| --- | --- | --- |
| First build | [Route harness](https://github.com/wesbos/freshbos/blob/081fa2cf7a79391f4101c30ead561abfda7b4945/src/server/start-test-harness.ts) invokes operations through the real route handlers with simulated Worker boundaries. | For [S43 and S45](../../specs/foundation.md), submit valid, stale and unauthorized corrections. Check persisted rows and serialized errors. Repeat on both actual targets. Local simulation cannot prove host parity. |
| First build | [CI](https://github.com/wesbos/freshbos/blob/081fa2cf7a79391f4101c30ead561abfda7b4945/.github/workflows/ci.yml) specifies development and built preview smoke tests plus a [Worker size check](https://github.com/wesbos/freshbos/blob/081fa2cf7a79391f4101c30ead561abfda7b4945/scripts/check-worker-size.mjs). | Record bundle and browser chunk sizes separately. Seed a private marker and reject it even in a small bundle. Measure representative builds before choosing budgets. Keep CI Summary as the gate. |
| Reed review | [Playwright and axe](https://github.com/wesbos/freshbos/blob/081fa2cf7a79391f4101c30ead561abfda7b4945/e2e/a11y.spec.ts) cover interactive states. | Trial `@playwright/test` with `@axe-core/playwright` on the loaded comparison, open citation dialog, error and confirmation. Seed a missing accessible name. Check keyboard return, zoom, screen reader and touch separately. |
| Reed review | [Per-tab selection](https://github.com/wesbos/freshbos/blob/081fa2cf7a79391f4101c30ead561abfda7b4945/src/client/lib/tab-business.ts) and the [business guide](https://github.com/wesbos/freshbos/blob/081fa2cf7a79391f4101c30ead561abfda7b4945/docs/multiple-businesses.md) describe independent tab context. | Open two trees, withdraw access to one and resolve a late save. Keep the other tab intact. Never redirect a pending contribution into a fallback tree. A tab preference confers no authority. |

## Documentation patterns

Freshbos has 15 Markdown guides directly under docs at this revision.
Use their task orientation alongside our ADRs and specifications.
Write operator instructions from verified behavior when the paths exist.

| Reference | Useful adaptation | Boundary to preserve |
| --- | --- | --- |
| [API architecture](https://github.com/wesbos/freshbos/blob/081fa2cf7a79391f4101c30ead561abfda7b4945/docs/api-architecture.md) | Trace a Reed proposal from page through authorization, validation, commit and a rejected retry. List how to test each handoff. | Show the differences between a proposal, human acceptance and external release. |
| [Document inbox](https://github.com/wesbos/freshbos/blob/081fa2cf7a79391f4101c30ead561abfda7b4945/docs/receipts.md) | Explain what persists after scanning, declining, cancelling and retrying. Distinguish a file from the editable draft. | Preserve the original and prior reading when a suggestion is discarded. |
| [Repeat imports](https://github.com/wesbos/freshbos/blob/081fa2cf7a79391f4101c30ead561abfda7b4945/docs/importing-from-freshbooks.md) | Document what a repeat run skips, adds or stages and how to inspect the outcome. | A provider identifier belongs to its origin. Compare baseline, local and remote revisions before changing accepted research. |
| [Configuration](https://github.com/wesbos/freshbos/blob/081fa2cf7a79391f4101c30ead561abfda7b4945/docs/configuration.md) and [updating](https://github.com/wesbos/freshbos/blob/081fa2cf7a79391f4101c30ead561abfda7b4945/docs/updating.md) | Separate first install, routine upgrade, failure recovery and rollback instructions. Explain which data may be lost. | Document both hosts and verify grants, erasures and pending deliveries before reopening. |
| [Feature parity](https://github.com/wesbos/freshbos/blob/081fa2cf7a79391f4101c30ead561abfda7b4945/docs/freshbooks-parity.md) | Give operators a short capability view linked to [release checks](../0076-release-review.md#3-bound-the-first-release-by-capability). | Keep planned, implemented, independently verified and operator-enabled states distinct. |

No third-party code or assets were copied. Review the source
[license](https://github.com/wesbos/freshbos/blob/081fa2cf7a79391f4101c30ead561abfda7b4945/LICENSE) and asset notices separately before any reuse.
