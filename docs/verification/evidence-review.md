# Documentation verification

19 December 2026 · Starting revision `c385502` · [Verification register](README.md)

The [replay instructions](replays/README.md) and [acceptance map](../specs/acceptance.md)
cover repeatability and traceability. This review covers citations, version
drift and consistency between decisions. It changes no accepted direction.

## Citation review

Extract distinct external Markdown destinations from the roadmap, audit,
83 research notes and 47 decisions before edits. Keep query strings and
fragments. Request each public destination, follow redirects and inspect
the final title and location. Retry incomplete requests and check ambiguous
results with a separate reader or a targeted search.

| Baseline result | Count | Interpretation |
| --- | ---: | --- |
| HTTP 200 | 1,081 | Includes 90 redirected destinations. A response can still be a generic page. |
| HTTP 403 | 72 | Direct retrieval refused. |
| HTTP 202 | 3 | No confirmed document from the direct request. |
| Transport failure | 6 | No final response for that attempt. |
| Total | 1,162 | 322 hosts. These are historical counts before replacements. |

Of the 81 exceptions, a second reader returned page titles for 73.
For the other eight, six references were redirected in the notes to
more specific or accessible sources. The Gramps pseudonym example and
Findmypast home page had search evidence only. Recheck these manually
before relying on either. Among the replacement targets the direct client
still received 403 for Louisiana vital records, USGS and Gramps features,
and 203 for PubMed. Preserve the access uncertainty.

Four apparent HTML anchor misses resolved to a named anchor, two GitHub
heading IDs and an unquoted Node.js ID. Page text confirmed paragraph 164
in the census instructions on page 18, the GEDCOM translation rules on
page 91 and 23andMe relative download conditions on page 7.
Sixteen destination changes include one URL already used elsewhere.
The scan measured reachability. Only selected claims received a content
review. It did not authenticate, inspect private accounts or validate every
quotation, price, license or community report.

### Decisions affected by changing sources

| Question | Evidence and remaining boundary |
| --- | --- |
| Can a family installation use FamilySearch with an agent? | The [application](https://www.familysearch.org/innovate/apply) and [compatibility review](https://developers.familysearch.org/main/docs/compatibility-review-process) do not establish eligibility for this deployment. The [AI addendum](https://developers.familysearch.org/main/docs/ai-disclosure-addendum) distinguishes notice for AI-assisted submissions from prior written permission to use FamilySearch content with AI. Keep provider access, MCP and AI use separately gated. |
| Can a subscription run unattended research? | [Sign-in terms](https://openai.com/policies/sign-in-with-chatgpt-terms/) address expressly authorized automation. [Preview limitations](https://developers.openai.com/siwc/token-sharing-open-source/preview-limitations) exclude the background request field and hosted MCP. Check [project eligibility](https://developers.openai.com/siwc/token-sharing-open-source) separately. GEN-1 tests a separate signed-in Codex CLI path. |
| What does CLI authentication establish? | [Codex CLI authentication](https://learn.chatgpt.com/docs/auth) is separate from integrating Sign in with ChatGPT. The [integration terms](https://openai.com/policies/sign-in-with-chatgpt-terms/) distinguish user-controlled execution from persistent token storage. Do not persist integration tokens on a remote VM. |
| Does the preferred license qualify? | The [Open Source Definition](https://opensource.org/osd) requires free redistribution and forbids field-of-use discrimination. A ban on selling the application conflicts with it. Keep licensing open and avoid relying on open-source eligibility. |
| Do the budget examples still apply? | Rechecked [Workers](https://developers.cloudflare.com/workers/platform/pricing/), [D1](https://developers.cloudflare.com/d1/platform/pricing/) and [R2](https://developers.cloudflare.com/r2/pricing/). [R76](../research/0076-release-review.md#5-estimate-cloudflare-capacity-and-cost) models both R2 rates and effective dates. The replay checks the calculation only. Verify subscription class and actual usage before deployment. |
| Which adapter should a trial exercise? | The [Better Auth guide](https://better-auth.com/docs/adapters/drizzle) distinguishes the default relations adapter from the explicit `@better-auth/drizzle-adapter/relations-v2` entry point. Inspect generated SQL and run enrollment, revocation and rollback before relying on either path. |

### External source checks

On 19 December 2026, the [FamilySearch security link](https://developers.familysearch.org/main/docs/compatibility-review-process#data-security-practices)
resolved to a page with the heading “Data Security Practices”. The HTML
contained exactly one matching ID. To repeat the fragment check, inspect
the returned markup independently of the displayed heading.

```sh
curl -fsSL 'https://developers.familysearch.org/main/docs/compatibility-review-process' |
  python3 -c 'import sys; print(sys.stdin.read().count("id=\"data-security-practices\""))'
```

The same day, the [Codex authentication guide](https://learn.chatgpt.com/docs/auth)
listed both ChatGPT sign-in and API keys for local CLI use. Check the
sign-in methods section when repeating this review. The guide describes
supported methods. It cannot verify a specific account, unattended
execution rights or billing behavior for GEN-1.

## Dependency drift

The [expanded dependency audit](../dependencies/README.md#resolution-trials)
rechecked the original entries and additional candidates. Use its
[register](../dependencies/register.csv) for the later tag snapshot. The figures
below preserve the original review.

The [Freshbos comparison](../research/comparisons/freshbos.md) distinguishes direct dependency
overlap from verified integration and identifies trials for the first build.

All 76 listed npm versions were present in the [registry](https://registry.npmjs.org/).
Compare the exact key in each package's versions with its distribution tags.
For a repeat, use `npm view package@version version peerDependencies` and
`npm view package dist-tags --json` with each entry below. Nine packages in eight
rows differed from the default tag. No packages were upgraded.

| Package | Recorded | Default tag at review | Repeat before changing |
| --- | --- | --- | --- |
| drizzle-orm / drizzle-kit | 1.0.0-rc.6 each | 0.45.4 / 0.31.11 | Both rc tags matched [the accepted pins](../adrs/0035-drizzle.md). Keep the pair together. |
| vitest | 4.1.12 | 5.1.2 | Run Workers integration, coverage and mutation controls. |
| playwright-core | 1.64.0 | 1.66.1 | Record browser build and repeat layout, hydration and two-tab isolation. |
| @tanstack/react-query | 5.108.8 | 5.108.9 | Recheck account switching and invalidation with DB collections. |
| syncpack | 15.5.0 | 15.6.0 | Inject conflicting workspace versions and expect failure. |
| @oakoss/oakum | 0.12.0 | 0.21.0 | Verify release artifacts, version calculation and rollback in isolation. |
| markdownlint-cli2 | 0.24.2 | 0.25.0 | Compare the full docs and staged checks with a deliberate violation. |
| effect | 3.22.6 | 4.2.1 | The [service comparison](../research/0074-service-trials.md) concerns v3. Repeat before reconsidering it. |

The registry metadata for `@better-auth/drizzle-adapter@1.7.31` admits
Drizzle ORM RC.6. The Workers Vitest plugin's peer range includes both
listed Vitest majors. Neither result proves integration. Similarly, the
Cloudflare CLI trial used `cf@1.2.0` while the local `cf --version` returned
`1.0.0-beta.9`. Record the actual executable when repeating the trial.

### Versions checked

These are selected direct tools, comparison candidates and trial inputs.
The grouping identifies research context. There is no application lockfile.
Transitive dependencies, OS packages, container digests, browsers and
remote service behavior require a separate capture for each repeat.

| Context | Exact npm entries |
| --- | --- |
| Repository checks | `eslint@10.17.0`, `lefthook@2.3.3`, `markdownlint-cli2@0.24.2`, `oxfmt@0.83.0` |
| [R49](../research/0049-database-architecture.md) | `@better-auth/drizzle-adapter@1.7.31`, `@cloudflare/workers-utils@0.67.0`, `@electric-sql/pglite@0.6.3`, `better-auth@1.7.31`, `drizzle-kit@1.0.0-rc.6`, `drizzle-orm@1.0.0-rc.6` |
| [R50](../research/0050-database-trials.md) | `miniflare@5.20261216.0`, `wrangler@4.176.0` |
| [R52](../research/0052-offline-sync.md) | `@tanstack/db@1.0.0-rc.1.10`, `@tanstack/offline-transactions@1.2.1` |
| [R55](../research/0055-api-contracts.md) | `@apidevtools/swagger-parser@13.1.0`, `@better-auth/cimd@1.7.31`, `@better-auth/oauth-provider@1.7.31`, `@modelcontextprotocol/client@2.6.0`, `@modelcontextprotocol/server@2.6.0`, `@tanstack/react-start@1.170.1`, `@tanstack/start-client-core@1.170.40`, `ajv@8.20.0`, `arktype@3.0.11`, `typescript@7.1.2` |
| [R56](../research/0056-developer-workflow.md) | `pnpm@12.30.1` |
| [R57](../research/0057-workspace-boundaries.md) | `@tanstack/react-router@1.171.0`, `@tanstack/router-generator@1.169.1`, `dependency-cruiser@18.9.1`, `knip@6.56.2`, `oxlint@1.98.0`, `sherif@1.13.0`, `syncpack@15.5.0`, `turbo@2.11.17` |
| [R61](../research/0061-message-libraries.md) | `@inlang/cli@3.9.1`, `@inlang/paraglide-js@3.5.1`, `@inlang/plugin-message-format@4.6.4`, `@lingui/cli@6.13.0`, `@lingui/core@6.13.0`, `@lingui/format-json@6.13.0`, `esbuild@0.28.2` |
| [R62](../research/0062-testing-trials.md) | `@cloudflare/vitest-plugin@1.13.0`, `@stryker-mutator/core@10.2.0`, `playwright-core@1.64.0`, `react@19.3.1`, `vitest@4.1.12` |
| [R64](../research/0064-distribution-and-recovery.md) | `@oakoss/oakum@0.12.0` |
| [R65](../research/0065-cloudflare-tooling.md) | `@cloudflare/vite-plugin@2.2.0`, `alchemy@2.0.0-beta.88`, `cf@1.2.0`, `vite@8.4.4` |
| [R66](../research/0066-ai-execution.md) | `@modelcontextprotocol/sdk@1.32.3`, `@tanstack/ai-mcp@1.5.0`, `@tanstack/ai-openai@1.5.0`, `@tanstack/ai@1.15.0`, `ai@7.1.15`, `openai@7.79.0` |
| [R67](../research/0067-validator-comparison.md) | `@ark/aot@3.0.11`, `@tanstack/form-core@1.33.6`, `zod@4.6.7` |
| [R68](../research/0068-personal-agent-trials.md) | `@tanstack/ai-harness@0.9.0` |
| [R69](../research/0069-validator-integrations.md) | `@internationalized/date@3.12.4`, `@internationalized/number@3.6.10`, `@tanstack/react-form@1.33.6`, `react-aria-components@1.23.0` |
| [R71](../research/0071-state-management.md) | `@tanstack/query-db-collection@1.5.5`, `@tanstack/react-db@1.0.0-rc.1.10`, `@tanstack/react-query@5.108.8`, `@xstate/store-react@2.1.0`, `@xstate/store@4.3.0`, `xstate@5.33.5` |
| [R74](../research/0074-service-trials.md) | `effect@3.22.6`, `neverthrow@8.2.0` |
| [R80](../research/0080-design-tools.md) | `@open-pencil/cli@0.18.0`, `@open-pencil/mcp@0.18.0` |
| [R82](../research/0082-penpot-trial.md) | `mcp-remote@0.19.0` |
| [R83](../research/0083-doop-trial.md) | `tailwindcss@4.3.5` |

### Additional version checks

On 19 December 2026, the following checks supplemented the original
inventory. Registry presence alone says nothing about which binary ran.

| Trial | Version evidence and limits |
| --- | --- |
| R49 | `npm view` found `auth@1.7.31` and `@better-auth/passkey@1.7.31`. The same query for `@better-auth/cli@1.7.31` returned E404. Use the recorded auth CLI name. |
| R50–51 | Distinguish [PostgreSQL 18.7](https://www.postgresql.org/docs/18/release-18-7.html) from PGlite. Repeat engine-specific locking and policy tests on the actual server. |
| R55, R66 | The R55 registry entry for the OAuth provider does not prove which module served MCP. R66 used SDK 1.32.3 for replay and server 2.6.0 for discovery with protocol 2025-11-25. Repeat against the [target profile](../research/0055-api-contracts.md). |
| R56–57 | `arktype@3.0.10` and `3.0.9` were controls for the age and conflicting catalog checks. Compare against the recorded 3.0.11 application trials. |
| R67, R72 | R67 tested Start client core 1.170.40. R55 separately lists React Start 1.170.1. R72 lacks the preview version. At 1.167.0 the optional `@tanstack/arktype-adapter` and `@tanstack/zod-adapter` report `>=2.0.0-rc <3` and `^3.23.8` respectively. Neither covers the validators used directly. |
| R68 | Registry versions matched `@openai/codex@0.179.0` and `@anthropic-ai/claude-code@2.1.353`. `opencode-ai@2.0.29` returned E404. Retain 2.0.29 only as observed CLI output. Help output verifies no account permissions. |
| R74 | The import check used `eslint@10.0.0`. Repeat with the repository inventory version 10.17.0 and the relative-path failure case. |

### Dated service checks

Reviewed 19 December 2026. Recheck each limit for the intended account
and region at deployment.

- [Vectorize Free](https://developers.cloudflare.com/vectorize/platform/pricing/)
  lists 5 million stored and 30 million queried dimensions per month.
  [Dynamic Workers](https://developers.cloudflare.com/dynamic-workers/pricing/)
  requires Paid. The [Workers limits](https://developers.cloudflare.com/workers/platform/limits/)
  distinguish 128 MB per isolate from 10 ms CPU per Free HTTP request.
- [Email Service](https://developers.cloudflare.com/email-service/platform/pricing/)
  lists 3,000 included outbound messages monthly on Workers Paid and
  $0.35 per additional thousand. Verify delivery and throttling independently.
- [Tailscale Personal](https://tailscale.com/pricing) lists up to six users.
  Keep a private network optional and check eligibility before relying on it.
- R20 cites EAD3 and IIIF Presentation 3.0 as format examples. Negotiate
  versions with each repository. R19 uses an earlier MCP architecture
  reference than the [2026-07-28 profile](https://modelcontextprotocol.io/specification/2026-07-28/basic/security_best_practices).

## Cross-document decisions

| Earlier wording or apparent conflict | Reading used for verification |
| --- | --- |
| Family as the first deployment | [A11](../adrs/0011-phased-security.md) now distinguishes first shared use from [A46](../adrs/0046-first-release.md) personal alpha. Five demonstrations support three audience milestones. |
| Account storage still open | [A34](../adrs/0034-account-access.md) now points to [A36](../adrs/0036-database-architecture.md). Start with D1 and native SQLite. A PostgreSQL dialect trial alone cannot establish host support. |
| GEDCOM 5.5.1 export in the portability comparison | [R14](../research/0014-portability-and-preservation.md) now separates initial import from later export after round trips under [R76](../research/0076-release-review.md#3-bound-the-first-release-by-capability). |
| Open message library and validator comparisons | [A40](../adrs/0040-testing-and-preferences.md) selects typed Paraglide and [A43](../adrs/0043-validation-and-hydration.md) selects ArkType. Keep earlier alternatives as comparison evidence. |
| Multiple Cloudflare deployment tools | [A41](../adrs/0041-deployment-and-recovery.md) selects cf with Vite. Wrangler is a fallback and Alchemy remains optional. |
| Accepted architecture versus enabled features | [A46](../adrs/0046-first-release.md) bounds availability. Semantic retrieval is optional, genetic intake remains disabled and external integrations require their own checks. |
| Conflicting editor recommendations | [R80](../research/0080-design-tools.md) and [R82](../research/0082-penpot-trial.md) now identify their comparison scope. [R83](../research/0083-doop-trial.md) remains a proposal pending independent component-library verification. |

This comparison resolves the listed overlaps. Other proposals stay open
unless explicitly accepted. A later experiment can challenge a decision
without silently superseding it.
