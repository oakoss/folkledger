# Folkledger dependency version review

20 December 2026 UTC · Proposed, pending approval. Start with the
[Reed candidate set](dependencies.md#reed-readiness-review) for the
current recommendation. The comparisons below record earlier samples.

Keep the accepted Drizzle pair. Prioritize the matched Vitest and coverage
upgrade, then the React types and Query patch. Test Storybook 11 separately
before relying on the Doop bridge. Leave the lint hook unchanged for now.
No change to the [native service worker proposal](service-worker.md).

## All 25 differences

The [register](dependencies.csv) includes reference projects and alternatives.
These are the rows where the recorded version differs from the npm latest
tag, rechecked against both manifests. The two Drizzle tags would move
backwards. The [RC release](https://github.com/drizzle-team/drizzle-orm/releases/tag/v1.0.0-rc.6)
and [ArkType integration](https://orm.drizzle.team/docs/arktype) matter
more here than tag order.

Package links give upstream context. Version links give candidate metadata.
Δ KiB is the change in npm unpacked size rounded to the nearest KiB.
It excludes dependencies. Zero can hide a small difference. Runtime speed
is unmeasured except for the specific process comparisons below.

### Tooling, persistence and execution

| # | Package | Recorded → latest | Δ KiB | Recommendation and risk |
| ---: | --- | --- | ---: | --- |
| 1 | [markdownlint-cli2](https://github.com/DavidAnson/markdownlint-cli2/blob/main/CHANGELOG.md) | 0.24.2 → [0.25.0](https://registry.npmjs.org/markdownlint-cli2/0.25.0) | +2 | Keep the current hook pin through review. The candidate adds module controls and inherited overrides and strips ANSI output. Check output consumers and update hook and instructions together. Both passed lint and share the advisory below. |
| 2 | [drizzle-kit](https://github.com/drizzle-team/drizzle-orm/releases/tag/v1.0.0-rc.6) | 1.0.0-rc.6 → [0.31.11](https://registry.npmjs.org/drizzle-kit/0.31.11) | +2664 | Keep RC.6. Moving back to 0.x drops the ./cli and ./api-* export paths. Keep schema generation paired with the ORM and rehearse interrupted migrations on both hosts. |
| 3 | [drizzle-orm](https://orm.drizzle.team/docs/relations-v1-v2) | 1.0.0-rc.6 → [0.45.4](https://registry.npmjs.org/drizzle-orm/0.45.4) | +5411 | Keep RC.6. The default tag predates the selected Relations v2 and integrated ArkType path. Recheck generated schemas, SQL and query plans with the adapter before upgrades. |
| 4 | [knip](https://github.com/webpro-nl/knip/releases/tag/knip%406.57.0) | 6.56.2 → [6.57.0](https://registry.npmjs.org/knip/6.57.0) | +9 | Try 6.57 in report mode after the release-age window. Reporter and markdownlint discovery changes can move the unused-file baseline. Check generated routes and translations before enforcing. |
| 5 | [syncpack](https://github.com/JamieMason/syncpack/releases/tag/15.6.0) | 15.5.0 → [15.6.0](https://registry.npmjs.org/syncpack/15.6.0) | +1 | Prefer 15.6. Catalog handling changed. Both detect explicit drift below. Repeat with pnpm catalog references before enforcing. |
| 6 | [playwright-core](https://playwright.dev/docs/release-notes) | 1.64.0 → [1.66.1](https://registry.npmjs.org/playwright-core/1.66.1) | +485 | Let @playwright/test 1.66.1 select its core and browsers. Rerun all three engines with retries off first. Browser revisions and retry behavior can change outcomes. Earlier service-worker evidence used core 1.64.1. |
| 7 | [vitest](https://vitest.dev/guide/migration.html) | 4.1.12 → [5.1.2](https://registry.npmjs.org/vitest/5.1.2) | +971 | Prefer 5.1.2 with matching coverage on Node 26 and Vite 8. Drops Node 20 and exports including ./suite and ./reporters. Check custom reporters, workspace projects and mutation runner separately. |
| 8 | [@oakoss/oakum](https://github.com/oakoss/oakum/releases) | 0.12.0 → [0.21.0](https://registry.npmjs.org/@oakoss/oakum/0.21.0) | +56 | Trial 0.21 only at release rehearsal. Invalid --from now fails, installer distribution changed and JSON diagnostics may affect scripts. Check dry runs and review optional agent integration separately. |
| 9 | [openai](https://github.com/openai/openai-node/releases/tag/v7.80.0) | 7.79.0 → [7.80.0](https://registry.npmjs.org/openai/7.80.0) | +317 | Keep as an alternative. If needed, prefer 7.80 and test HTTP error timeouts, interrupted streams and cancellation separately. Upstream CPU improvements lack local confirmation. |

### Integrations and UI

| # | Package | Recorded → latest | Δ KiB | Recommendation and risk |
| ---: | --- | --- | ---: | --- |
| 10 | [@tanstack/react-query](https://github.com/TanStack/query/releases/tag/%40tanstack%2Freact-query%405.108.9) | 5.108.8 → [5.108.9](https://registry.npmjs.org/@tanstack/react-query/5.108.9) | +33 | Prefer 5.108.9. Numeric page parameters infer more precisely. Type-check stored cursors and mixed pagination before adoption. Identical sample bundle size. |
| 11 | [effect](https://github.com/Effect-TS/effect-smol/blob/main/MIGRATION.md) | 3.22.6 → [4.2.1](https://registry.npmjs.org/effect/4.2.1) | +50602 | Leave out. Moving to 4 requires an ESM and API migration across services. The larger distribution alone says little about runtime cost. |
| 12 | [@better-auth/mcp](https://better-auth.com/docs/plugins/mcp) | 1.7.30 → [1.7.31](https://registry.npmjs.org/@better-auth/mcp/1.7.31) | 0 | Keep optional. If evaluated, use 1.7.31 with matching auth and core peers (^1.7.31). Check authorization and token handling independently of the MCP server choice. |
| 13 | [vite-plus](https://github.com/voidzero-dev/vite-plus/releases/tag/v1.11.1) | 1.11.0 → [1.11.1](https://registry.npmjs.org/vite-plus/1.11.1) | +295 | Keep standard Vite. For a separate trial use the patched 1.11.1. Check configuration side effects under static extraction before comparing cold builds. |
| 14 | [better-call](https://github.com/better-auth/better-call/releases) | 1.4.6 → [1.4.9](https://registry.npmjs.org/better-call/1.4.9) | +32 | Leave indirect. The combined fixture resolves 1.4.6. Before taking 1.4.9 through Better Auth, test cookie serialization and Node error hooks on both hosts. |
| 15 | [@better-auth/core](https://github.com/better-auth/better-auth/releases/tag/v1.7.31) | 1.7.30 → [1.7.31](https://registry.npmjs.org/@better-auth/core/1.7.31) | 0 | Keep indirect with Better Auth 1.7.31. The patch touches API-key session cookies and SQLite diagnostics. Exercise session separation, passkeys and migrations on both hosts. |
| 16 | [lucide-react](https://github.com/lucide-icons/lucide/releases/tag/1.94.0) | 1.17.0 → [1.94.0](https://registry.npmjs.org/lucide-react/1.94.0) | +7041 | Historical comparison only. All prior export names survived. Sample grew 758 gzip bytes. [Tabler](adrs/0028-design-system.md#interface-icons) supersedes this upgrade. |
| 17 | [tailwind-merge](https://github.com/dcastil/tailwind-merge/releases/tag/tailwind-merge%403.7.3) | 3.6.0 → [3.7.3](https://registry.npmjs.org/tailwind-merge/3.7.3) | +95 | Follow the UI component dependency. Check 3.7.3 class conflicts and screenshots at responsive widths. Auto-column behavior changed and the sample grew 558 gzip bytes. |

### Types and test infrastructure

| # | Package | Recorded → latest | Δ KiB | Recommendation and risk |
| ---: | --- | --- | ---: | --- |
| 18 | [@types/better-sqlite3](https://github.com/DefinitelyTyped/DefinitelyTyped/tree/master/types/better-sqlite3) | 7.6.13 → [9.6.0](https://registry.npmjs.org/@types/better-sqlite3/9.6.0) | 0 | Trial 9.6 only if needed. Installed index.d.ts files were byte-identical. Type acceptance leaves native 13.2.0 loading, transactions and throughput unproven. |
| 19 | [@types/node](https://github.com/DefinitelyTyped/DefinitelyTyped/tree/master/types/node) | 25.9.1 → [26.6.12](https://registry.npmjs.org/@types/node/26.6.12) | +190 | Match 26.6.12 to Node 26 tooling. New ffi and vfs declarations can hide host mistakes. Compile Workers separately with their own globals. |
| 20 | [@types/react-dom](https://github.com/DefinitelyTyped/DefinitelyTyped/tree/master/types/react-dom) | 19.2.3 → [19.3.0](https://registry.npmjs.org/@types/react-dom/19.3.0) | +3 | Use 19.3.0 with the next row. Requires React types ^19.3.0. Check server rendering and hydration signatures in the actual Start build. |
| 21 | [@types/react](https://github.com/DefinitelyTyped/DefinitelyTyped/tree/master/types/react) | 19.2.16 → [19.3.4](https://registry.npmjs.org/@types/react/19.3.4) | +1 | Prefer 19.3.4 for React 19.3.1. Wider Usable and new FragmentInstance declarations warrant strict checks on refs and wrappers. Types add no runtime code. |
| 22 | [storybook](https://storybook.js.org/docs/migration-guide) | 10.6.10 → [11.0.7](https://registry.npmjs.org/storybook/11.0.7) | -5897 | Prefer the 11.0.7 trio for a trial. Core removed internal/babel. Audit presets and measure cold start and static build before adopting. |
| 23 | [@storybook/react-vite](https://storybook.js.org/docs/migration-guide) | 10.6.10 → [11.0.7](https://registry.npmjs.org/@storybook/react-vite/11.0.7) | +221 | Align to 11.0.7. Vite 8 and TypeScript 7 fit peers. Optional docgen was absent. Verify prop tables, Doop imports and the audit again if enabled. |
| 24 | [@storybook/addon-a11y](https://storybook.js.org/docs/migration-guide) | 10.6.10 → [11.0.7](https://registry.npmjs.org/@storybook/addon-a11y/11.0.7) | 0 | Align to 11.0.7. The ./postinstall export disappeared. Run a known failing accessibility story and its corrected control in the browser and CI. |
| 25 | [@vitest/coverage-v8](https://vitest.dev/guide/migration.html) | 4.1.12 → [5.1.2](https://registry.npmjs.org/@vitest/coverage-v8/5.1.2) | +7 | Pair exactly with Vitest 5.1.2. Both versions covered the tiny Node rule. Compare branch maps and thresholds on representative files before enforcing coverage. |

## Combined resolution

The original sample included Lucide. The [Tabler repeat](#tabler-repeat)
uses the accepted library.

Repeat the [testing sample](dependencies.md#testing-tool-follow-up) with
Storybook 11 and no Stryker. Use the proposed versions in rows 7, 10 and
25. Add rows 16–17 as dependencies and 18–21 as development dependencies
for this comparison. Retain both Drizzle pins. Use strict peers, a
1,440-minute minimum release age and disabled install scripts.

The 38 direct entries resolved to 465 package records excluding pnpm.
`pnpm install --ignore-scripts --frozen-lockfile --lockfile-only` printed
“Lockfile passes supply-chain policies”. `pnpm audit --json` reported zero
advisories. `pnpm why better-call --lockfile-only` showed 1.4.6 under
@better-auth/core 1.7.31. This checks resolution only.

In the earlier paired comparison without Stryker, Storybook 10 → 11
reduced the count from 559 to 470 and moderate findings from four to zero.
With Stryker, six remained on 11. Keep the mutation trial separate.
The smaller graph gives no measurement of build time.

### Tabler repeat

20 December 2026 UTC · Repeated the 38-entry trial in a fresh directory
with [@tabler/icons-react 3.60.0](https://registry.npmjs.org/@tabler/icons-react/3.60.0)
in place of row 16. Kept the 19 runtime and 19 development entries
separate. With pnpm 12.30.1 and the same policies, the lockfile contained
466 application package records, including both Tabler packages and no
Lucide. The frozen lockfile-only install printed “Lockfile passes
supply-chain policies” and `pnpm audit --json` returned zero advisories.
`pnpm outdated --format json` listed only drizzle-orm and drizzle-kit.
The pnpm report displayed 1.0.0-rc.5-5935859 for both. Separate
`npm view drizzle-kit dist-tags.latest` and `npm view drizzle-orm dist-tags.latest`
checks returned 0.31.11 and 0.45.4 respectively. Keep the accepted
1.0.0-rc.6 pair. Neither comparison justifies a downgrade.

This disposable resolution excludes generated registry code. Verify
[S28.3](specs/experience.md#s28) on the actual build. The earlier
Phosphor stories do not establish Tabler behavior there.

## Paired trials

Two disposable installations used Node 26.15.1 on macOS arm64, pnpm
12.30.1, React and React DOM 19.3.1, Vite 8.4.4, TypeScript 7.1.2,
@cloudflare/vitest-plugin 1.13.0 and esbuild 0.28.2. Change rows 1, 5,
7, 10, 16–21 and 25 together from recorded to candidate versions.
Use the same peer, age and script settings as above.

Both tool audits reported one low [KaTeX advisory](https://github.com/advisories/GHSA-238p-pmpm-9mq7)
through markdownlint-cli2, markdownlint and micromark-extension-math.
Upgrading the CLI alone did not remove it. Recheck the dependency path
before changing the hook. Reachability was not assessed.

### Behavior and controls

- Run `vitest run` on all four boolean combinations of
  `grant && current`, expecting access only when both are true.
  Both runners passed in Node and local Workers. Node V8 coverage
  reported 1/1 statement and 2/2 branches. Replacing AND with OR failed
  both Node runs with “expected true to be false”. Restoring AND passed.
- Run `vitest run --config d1.config.mjs d1.test.mjs` using cloudflareTest,
  local Miniflare, compatibility date 2026-12-01, nodejs_compat and D1
  binding DB. Seed revision 1 with M. Reed. Batch a draft at 2 and a
  duplicate at 1. Both runs rejected the batch and retained only M. Reed.
  Changing the duplicate to 3 caused both rejection assertions to fail.
  Restoring 1 passed. Hosted D1 remains untested.
- In a two-manifest pnpm workspace, `syncpack lint` exited 1 for React
  19.3.1 at root and 19.2.0 in the app. Both versions exited 0 after
  alignment to 19.3.1.
- With initialPageParam 1, an async query returning pageParam and
  getNextPageParam returning undefined, emitted declarations for
  `data?.pageParams` changed from optional `unknown[]` to optional
  `number[]`. The strict consumer also referenced React server rendering,
  better-sqlite3 and node:sqlite types. No native driver ran.
- `twMerge("auto-cols-2 auto-cols-min")` retained both classes before and
  only `auto-cols-min` after. Lucide's CommonJS export count rose from
  5,879 to 7,565 with no missing old names. Check the rendered icons.

### Performance

One warm-up followed by five alternating process runs per set. Values
are median wall time in milliseconds with min–max. The spread overlaps
and eleven packages changed together. No speed improvement or regression
is established.

| Workload | Recorded | Candidate |
| --- | ---: | ---: |
| Node rule, Vitest with V8 text coverage | 457 (348–713) | 359 (317–392) |
| markdownlint-cli2, same 155 files, zero issues | 1,425 (1,383–2,251) | 1,600 (1,291–2,094) |
| Strict TypeScript consumer, no emit, NodeNext and ES2022 | 282 (239–304) | 295 (245–428) |

Minified browser ESM bundles from esbuild with React and React DOM
external, compressed with Node gzip. Individual bundles compress
independently. These are sample transfer costs.

| Named exports | Recorded bytes | Candidate bytes | Change |
| --- | ---: | ---: | ---: |
| BookOpen, UserRound, TreePine, FileText, Search | 1,575 | 2,333 | +758 |
| twMerge | 8,492 | 9,050 | +558 |
| QueryClient, useInfiniteQuery | 10,270 | 10,270 | 0 |
| Combined | 20,253 | 21,507 | +1,254 |

Measure route bytes and hydration in the production build when available.
Keep real host and native checks in the [existing audit](dependencies.md#what-still-needs-the-actual-build).

## Browser and component trial

20 December 2026 UTC · Recommend Playwright 1.66.1 and the Storybook
11.0.7 trio for the first workspace trial. Keep explicit controls and
separate captures for markup changes. Versions remain open.

### Playwright

In a disposable copy of the combined sample, install with frozen lockfile
and scripts disabled. Run `pnpm exec playwright install chromium firefox webkit`.
Point PW at playwright-core 1.66.1 for the [worker replay](service-worker.md).
Node 26.15.1 on macOS arm64 printed PASS for Chromium 161.0.8219.4,
Firefox 162.0.1 and WebKit 27.2. Repeat the two documented mutations in
each engine. Removing digest verification accepted the bad update
(“installed”). Caching the synthetic private response exposed
`PRIVATE /api/records`. Both mutated runs exited 1 with three failures each.
These are [Playwright browsers](https://playwright.dev/docs/browsers).
Physical devices and real account data were outside the trial.

### Storybook

Use Vite 8.4.4, React 19.3.1, the 11.0.7 core, React Vite framework and
[accessibility addon](https://storybook.js.org/docs/writing-tests/accessibility-testing).
The temporary stories imported Oakoss UI Button and Badge at 057a6ad
using the UI checkout's Tailwind plugin and CSS. Deduplicate React,
React DOM and React Aria Components. Supply Phosphor Search, Plus and
Check equivalents through IconResolverContext. See the [icon study](icon-study.md).
This exercised source imports. Registry installation and the entire
upstream Storybook were outside the sample.

- `pnpm exec storybook build --disable-telemetry` completed with docgen
  disabled and with react-docgen 8.0.5 installed. The nine-story disabled
  build took 4.0 seconds on its first run. Vite warned about large chunks
  including axe and the preview. This measures tooling only. The expanded
  disposable fixture including the icon candidates and docgen returned
  zero advisories from `pnpm audit --json`. Stryker was absent.
- Serve the generated directory on loopback. Read the served index to
  avoid mixing builds. Use three browser projects with zero retries.
  The final ten stories cover the seven captures below, an unnamed
  icon button, a French disclosure and a fictional Reed correction.
  `pnpm exec playwright test` reported “3 passed (27.7s)”.
- WebKit initially reported “Axe is already running”. Wait for the
  Storybook storyFinished event before the separate Playwright axe
  scan. Check the addon reporter on the nine component stories and
  scan the story root. All engines reported the expected addon error
  and button-name violation for the unnamed button. The same icon with
  the accessible name “Search sources” passed. The French control
  opened via the story play function, closed with Enter and reopened
  with Space.
- Open the correction dialog with Enter, submit blank, then fill
  M. Reed and submit. All engines found the alert, confirmation and
  return of focus to the trigger. No axe violations were reported in
  those three states. No persistence or manual assistive technology
  testing was involved.

### Local Doop bridge

Repeat the seven [capture cases](research/0083-doop-trial.md#hosted-verification)
in the network-isolated Doop container with Chromium 156.0.8078.149.
Use the static build, font directory and import stylesheet read-only.
Call acquireComponent then buildKit. This checks the capture and conversion
path locally. No hosted import, database write or desktop sync was attempted.

The first capture without controls produced no editable size property.
Declaring a select with md and sm in argTypes exposed size on the four
Inputs/Button stories. Installing docgen did not expand the captured
controls. Doop warned that size changes markup and preserved only root
class changes for that variant. Separate captures retained all three
expected SVGs, seven story references and 14 tokens. Building twice
from the same captures produced matching component hashes.

Replay each generated root with its CSS, token CSS and import stylesheet
on an HTML page from the same origin as the fonts. Check Inter loads
and await font readiness. An initial replay with no matching loaded
Inter face shortened six text crops by 1–6 px. A JSON document also
invalidated the comparison by rendering markup as text. With the proper
HTML and font origin, these light crops matched in dimensions and had
zero pixels differing by more than 32 in any RGB channel. Black control
images differed in every case. This is a local crop comparison, separate
from the hosted editor's fidelity score.

| Capture | Width × height in pixels |
| --- | ---: |
| Default Button | 108 × 36 |
| Small Button | 108 × 32 |
| Button with icon and text | 121 × 36 |
| Icon-only Button | 38 × 36 |
| Disabled Button | 55 × 36 |
| Default Badge | 46 × 20 |
| Badge with icon | 87 × 20 |
