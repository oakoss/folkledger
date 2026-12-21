# Oakoss UI readiness for genealogy

Reviewed 19 December 2026. [ADR 0028](../adrs/0028-design-system.md) accepts
Oakoss as the starting point and shadcn React Aria as the fallback.
Version, component choices and upstream priorities below are proposals.

**Proceed without waiting for a finished library.** All six Bell screens
have the basic controls they need. The main gaps are how people, evidence
and permissions behave together. No missing shared control currently
blocks the fictional investigation. Keep the [release gates](../adrs/0046-first-release.md#three-release-milestones)
for real accounts, sharing and recovery.

## 1. Implementation and release evidence

Use the [v0.10.0 registry](https://ui.oakoss.dev/v0.10.0/r/registry.json)
as the trial baseline. [Oakoss distributes source](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/ARCHITECTURE.md).
Copy only selected items, record their release and review updates as
diffs. A registry pin does not freeze npm dependencies. Keep the lockfile
and test the generated imports in the consumer.

- Retrieved all 77 published entries. The 64 UI entries sit alongside
  11 themes, base and the runtime themes item. All 148 distinct file
  contents matched the clean release checkout. All 185 registry dependency
  references resolved within that version. An in-memory cycle and missing
  item each triggered the checker.
- [Main at ea7e3b50](https://github.com/oakoss/ui/compare/v0.10.0...ea7e3b50ff5874708c9af2132202ec8f02f978f5)
  had the same names. The UI package's React and React DOM peer ranges
  changed from ^19.0.0 to ^19.2.0. Twenty-one release entries include at
  least one file touched by the change, including shared hooks. Avoid
  mixing individual files from these two snapshots.
- In the working checkout, `pnpm exec shadcn registry validate` reported
  “Checked 2 registry files and 77 items.” Working files subsequently
  changed during the audit. Use the isolated tag for reproducible results.
- On a local clone of the tag, `pnpm install --offline --frozen-lockfile --ignore-scripts`
  reused 1,036 packages. `pnpm --filter @oakoss/ui test` reported
  “632 passed” across 63 files and `pnpm --filter @oakoss/ui typecheck`
  exited successfully. The working checkout gave the same unit counts.
- `pnpm --filter @oakoss/storybook exec vitest run --reporter=dot --maxWorkers=4`
  reported “2838 passed” in Chromium on both checkouts. Each reported
  “480 passed | 260 skipped (740)” file runs. The four projects filter
  stories by forced-color tags. A skipped file is not coverage. The
  [project configuration](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/apps/storybook/vitest.config.ts)
  separates light, dark and two forced palettes.
- For a negative control, disabled Escape on the dialog in the temporary
  clone. Running the light dialog stories filtered to Escape and focus
  containment produced one failure at the dialog-closed assertion and
  one pass. Restoring the source gave “2 passed”, including trigger focus
  restoration. This exercises a real browser behavior missing in the Doop
  player. It does not prove focus recovery after a route change.

These runs exercised library sources and stories. The separate
[consumer trial](#consumer-trial) found an early editing failure.
No genealogy application was scaffolded.

### Tabler consumer check

Folkledger uses [Oakoss UI v0.11.0](https://github.com/oakoss/ui/releases/tag/v0.11.0).
Set `"iconLibrary": "tabler"` in [components.json](../../apps/web/components.json)
before adding the [eleven items](#8-recommended-order). From `apps/web`,
reproduce the install in a disposable copy with the registry files absent.

```sh
pnpm dlx shadcn@4.24.1 add @oakoss/base @oakoss/button @oakoss/badge @oakoss/dialog @oakoss/table @oakoss/command @oakoss/popover @oakoss/text-field @oakoss/form @oakoss/alert @oakoss/empty
```

GEN-42 produced 26 files (20 component files, two hooks and four library
files). Base added Lucide despite the Tabler imports. Check for imports
before removing the unused dependency. Review the CSS diff for a duplicate
reduced-motion rule. Follow the [placement guide](../development/forms.md#place-a-component).

Folkledger checks optional properties exactly. The v0.11.0 UI package
config leaves this option off and sets `noEmit`. With the same copied
files, both TypeScript 6.0.3 and 7.1.2 reported 48 errors with exact checking
and TS2883 when emitting declarations with exact checking off. Keep the
exception scoped to the registry declaration project. In
[report-value-missing.tsx](../../apps/web/src/components/ui/inputs/report-value-missing.tsx),
preserve the annotation `const own: T | null | undefined` so the inferred
return type of `useFieldRequirement` can be named.

On each upgrade, test the unmodified registry files directly under the
web app's strict settings. Once the app and its tools pass without the
workaround, remove the local annotation, declaration project, both project
references, declaration build step and Turbo output for `dist/oakoss`.
Verify a clean build and both hosts before retiring the exception.

#### Original v0.10.0 trial

In a disposable npm consumer, shadcn 4.24.1 added the eleven Oakoss v0.10.0
items to an existing Tabler configuration. It wrote 35 files and generated
Tabler imports but also installed lucide-react 1.94.0 through base.
After checking for remaining imports, I removed that dependency and built
a Vite 8.4.4 preview with the [four additional packages](../dependencies/README.md#oakoss-consumer-dependencies).
Chromium rendered an Oakoss Alert with `intent="info"` and the SVG class
`tabler-icon-info-circle`.

The pnpm workspace also installed Lucide through base. We removed it
after checking generated imports. Repeat that check on upgrades and run
the [isolated controls](../development/testing.md#isolated-controls)
for [S28](../specs/experience.md#s28).

### Consumer trial

**Recommendation.** Continue with the pinned source for the fictional
workflow. Protect draft entry during startup. No upstream fix is needed
to run the guarded trial. The unguarded failure remains reproducible.

**Historical installation.** Use Lucide only to reproduce this trial.
For Reed, verify the [Tabler mapping](../specs/experience.md#s28) in
generated controls. In a disposable TanStack Start project, set the
`@oakoss` registry to `https://ui.oakoss.dev/v0.10.0/r/{name}.json`,
use Lucide and map `@/*` to `./src/*`. With shadcn 4.24.1 run
`pnpm exec shadcn add` with the eleven [items below](#8-recommended-order),
each prefixed with `@oakoss/`. The original stylesheet and 35 new files
were present before adding `@oakoss/themes`. That added
`src/styles/themes.css` and imported it after Tailwind and before the
React Aria plugin. Use source-relative imports for the Bell fonts.
Tailwind failed to resolve the initial public-path CSS import.

The first clean replay requested a missing stylesheet. The server
referenced `style-DNlHZkKX.css` while the client emitted
`style-DbD7DK0a.css`. Restricting Tailwind discovery with `source(none)`
and explicit sources for routes, components, hooks and lib fixed the
replay. Check the HTTP responses for the linked CSS on a clean build.

The extracted trial archive passed `pnpm install --frozen-lockfile --ignore-scripts`,
`pnpm exec vite build` and `pnpm exec tsc --noEmit` using Node 26.15.1,
pnpm 12.30.1, Start 1.170.1, Router 1.171.0, Vite 8.4.4, Tailwind 4.3.5,
React and React DOM 19.3.1 and React Aria Components 1.23.0.
The trial used Start's `validator` after TypeScript rejected
`inputValidator`. See the [archive digest and replacement tests](../verification/replays/README.md#oakoss-consumer-replay)
for both browser checks. The trial uses 1871 and 1874 as input values,
independent of the Bell desk's 1891 and 1893 birth years.

**Early input loss.** Hold JavaScript requests, enter “Typed” in the
server-rendered fields, release scripts and read both value and node
identity. Chrome 159, Firefox 157 and WebKit 27.2 kept the native input
value. A plain React Aria field and the Oakoss optional, required and
form fields cleared it. An Oakoss field with a default reverted to
“Initial”. All six original nodes survived without a page error.
Checking node identity alone misses this failure.

A standalone Chrome replay without Start or Oakoss kept early text in
a native input. A React controlled input lost it on the next render.
React Aria reset it during startup. Text entered after hydration survived
the next render in all three controls.

**[Accepted integration](../adrs/0043-validation-and-hydration.md#form-readiness).**
Keep primary forms on Start's
[normal hydration path](https://tanstack.com/start/latest/docs/framework/react/guide/deferred-hydration).
Use [`useHydrated()`](https://github.com/TanStack/router/blob/main/packages/react-router/src/ClientOnly.tsx#L40-L71)
from `@tanstack/react-router` for the JavaScript readiness check. Replacing
the local effect flag with this hook passed the production build, type
check and guarded replay in all three engines. If local drafts load
separately, also wait for reconciliation before allowing edits. The
hook alone cannot tell whether draft recovery has finished.

In the guarded comparison, show a loading message, render the note
read-only and disable Save until the field is ready. All three engines
blocked early typing and retained the later value through simulated
submission. This delays entry and requires working JavaScript.

**Rendering and navigation.** All three engines retained nine tracked
nodes on the dark 390 px comparison. In Chrome, changing the heading
before hydration triggered React error 418 and replaced all nine.
The denied fixture omitted the two sample markers from its HTML and
the production browser chunks. It selects a synthetic response by path
and exercises no real authorization. Following a link from the census
dialog closed it. Focus landed on the body until the consumer focused
the destination heading on route changes, including Back.

**Theme and accessibility.** Stone and teal on the document root gave
5.14:1 for the sampled solid button and badge text in both modes.
Outlined cousin labels measured 7.54:1 in light and 10.59:1 in dark
using Chrome's computed colors converted to sRGB. Inter, Source Serif 4
and IBM Plex Mono loaded. At 320 px RTL, reducing horizontal padding
from 16 to 12 px let the 294 px table fit and removed an extra region
tab stop. Retest with longer translated names.

Keyboard checks covered the person preview, dialog tab containment and
focus return, command filtering, Escape to clear then dismiss, invalid
field focus and disabled confirmation. Axe 4.14.1 left some contrast
checks incomplete. A palette warning during transition did not repeat
after settling. Three forced-color warnings reported 1.04:1 while
Chrome's computed styles and sampled screenshots showed black on white.
Keep native contrast themes, assistive technology, mobile Safari,
authenticated navigation and both deployment targets open.

### Immediate entry and submission

[TanStack Start](https://tanstack.com/start/latest/docs/framework/react/guide/server-functions#progressive-enhancement)
documents posting a native form to a server function's `.url`.
[React Router](https://reactrouter.com/api/components/Form) lets the browser
submit a server-rendered form before JavaScript loads. In contrast,
[Next.js](https://nextjs.org/docs/app/getting-started/mutating-data)
queues Client Component form submissions to Server Actions while the
client loads. Neither submission strategy establishes that a field kept
unsent keystrokes. [React Aria](https://react-aria.adobe.com/forms)
recommends uncontrolled forms for many cases. Test the rendered control
even when the caller supplies no value prop.

The disposable `/immediate` route used a native input and standalone
Oakoss `Input` outside `TextField`, each with an explicit label and name.
A native multipart POST sent fictional values to a Start server function.
With scripts disabled, and again with typing before script release and
submission after hydration, Chrome 159, Firefox 157 and WebKit 27.2
returned 200 “Matched” for “Bell 1871” and “Bell 1874”. Changing the
second value to “Wrong” returned 422 “Different” in each engine.
Run `node immediate.mjs` against the trial preview to repeat.

Standalone `Input` is a candidate for simple immediate entry. The tested
endpoint only compares strings. It provides no evidence for persistence,
authorization, offline recovery or error handling in the real application.
Keep the guarded path for draft-dependent fields.

## 2. Coverage by workflow

These examples map the [first stable inventory](../research/0076-release-review.md#3-bound-the-first-release-by-capability)
to work the application must still perform. Earlier deadlines still apply.

| Surface | Oakoss starting point | Genealogy acceptance test |
| --- | --- | --- |
| Home and first visit | Item, Empty, Alert, Command | Offer blank, fictional, import and invite paths. A returning researcher resumes the exact authorized question. |
| Family tree and person timeline | Card, Avatar, Toggle Group, Breadcrumb, Sheet | Distinguish the same-named cousins by parent in tree and list. Traverse repeated ancestors and preserve uncertain dates. |
| Research | Table, Dialog, Popover, Resizable | Cite the address without choosing either person. Return to the invoking control. Reverse a wrong link without removing source evidence. |
| Sources and media | Button, Progress, Scroll Area, Slider | Resume an interrupted upload, retain the original and inspect the cited region by keyboard or touch. |
| Family review | Checkbox, Alert Dialog, Item, Badge | Show the author, helper, affected people and audience. Accept Jo’s words without expanding access. Revoke and recheck the preview. |
| Access and regional settings | Form, Select, Text Field, Input OTP | Test passkeys, MFA, session revocation, recovery and independent locale preferences before protected use. An OTP field provides no authentication policy. |
| Offline work and collaboration | Alert, Toast, Tabs, Data Table | Show queued versus synchronized changes, resolve a conflict after reconnect and retain undo after transient feedback expires. |
| Search and archival coverage | Search Field, Combobox, Data Table Filters | Test name variants, incomplete coverage and private counts. Offer manual catalog research without AI. |
| Assistance | Command, Context Menu, Dialog, Checkbox Group | Show evidence, outbound data, costs and individual consequences before approval. Permit refusal and manual continuation. |
| Exchange and preservation | Table, Alert, Progress, Alert Dialog | Preview GEDCOM losses and recipient exclusions. Restore the archive and verify provenance and permissions. |

## 3. Missing shared capabilities

- **File selection and drop.** No dedicated registry entry. Start with
  a labeled file input or [FileTrigger](https://react-aria.adobe.com/FileTrigger).
  Consider [DropZone](https://react-aria.adobe.com/DropZone) where desktop
  drag helps. Provide a non-drag path. Keep upload persistence, retry,
  deduplication, consent and deletion outside the picker.
- **Tree navigation.** A [hierarchical tree](https://react-aria.adobe.com/Tree)
  may help browse repository folders. Multiple parents and repeated ancestors need explicit links between
  paths. A folder hierarchy alone loses those relationships.
  Prototype a relationship list alongside the pedigree before proposing
  an upstream tree.
- **Document and text work.** The registry has no dedicated source viewer,
  region selector or rich text editor. Start with a transcript field and
  a read-only original. Evaluate rich text only when a concrete editing
  requirement exceeds plain text. Preserve verbatim source data.
- **Composite patterns.** Build person references, historical value entry,
  TimeDetails, evidence comparison, identity correction, audience previews,
  upload queues and agent approvals locally. Shared controls provide
  interaction mechanics without deciding identity or exposing private data.

## 4. Accessibility and internationalization

Use the account's locale and direction for React Aria and the document.
Use Paraglide for visible and spoken messages, including Dialog’s Close,
Command’s search and empty labels, chart states and table selection counts.
Keep language, region, calendar and time zone independent. Keep historical
text in its source script. Use bidirectional isolation for names and
archive references inside translated sentences.

The [Storybook preview](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/apps/storybook/.storybook/preview.tsx)
sets a locale provider and direction. Its accessibility checks treat errors
as failures but exclude the React Aria live announcer. Check spoken errors,
queued saves, approval results and focus on real devices. Stories include
Arabic, Hebrew, German and Japanese locale examples. The inventory below
identifies gaps in direct examples, without claiming universal coverage.

Before accepting a composed pattern, test ordinary and enlarged text,
long names and locators, RTL, keyboard-only operation, reduced motion
and system contrast. Validate activation around adjacent small controls.
Keep names, quotes and audience details available without hover. Test
the actual consent and correction workflows with unfamiliar readers.

## 5. Tokens and theming

The release's `theme-stone` item supplies a family palette. The separate
[`themes` item](https://ui.oakoss.dev/v0.10.0/r/themes.json) contains the
runtime family and primary selectors. Stone alone does not enable teal.
Use the Bell trial roles for comparison. The trial used Inter for controls,
Source Serif 4 for documents and IBM Plex Mono for identifiers. Compare the generated
tokens with a rendered sample. The [Folkledger identity](../adrs/0028-design-system.md#folkledger-identity)
settles the wordmark and brand green. The UI typefaces and theme remain open.

| Role | Measured evidence | Decision to test |
| --- | --- | --- |
| Essential text and focus | Stone plus teal primary text and ring against page measured 7.53 in light and 10.59 in dark. | Check the actual adjacent surface, including selected rows and photos. |
| Relationship connectors | Primary border against page measured 1.26 and 2.62. Bell line on white measured 1.36. | Reserve faint borders for decoration. Try Bell secondary text at 6.24 or sea at 7.05 on white, with weight and a written relationship. |
| Evidence and selection | A research state, a selected row and keyboard focus convey different information. | Keep separate labels and indicators in high contrast. Do not reinterpret a warning color as proof quality. |

Ratios use the release Stone values, teal overrides and Bell hex colors
with Culori's OKLCH gamut mapping and contrast calculation, following
the [original contrast trial](../research/0036-design-system.md#stone-and-teal-contrast-trial).
The base entry still forces transitions and animations to 0.01 ms for
reduced motion. Test dialog dismissal and determinate progress without
depending on animation events.

## 6. Storybook and Doop

Use Storybook for behavior and Doop for visual composition. The earlier
[hosted import](../research/0083-doop-trial.md#hosted-verification) scored
seven light Button and Badge examples at 100%. Individual crops matched
in dark mode with the right backdrop. A paired wrapper had different
insets, each variant was separate and static imports did not update
React Aria state. Those results cover the earlier trial only.

The isolated release resolved Storybook 10.6.10 and React Aria Components
1.23.0. Do not assume the Storybook 11 skills fit. The
[controlled Playground comparison](../research/0083-doop-trial.md#editor-adoption-trial)
preserved translated text across refresh and rollback. Four exposed
controls failed to update the nested button. Check the open dialog,
command filtering and disabled semantics in the running stories.
Keep the five [deferred design checks](../verification/README.md#design) open.

## 7. Ownership

| Owner | Responsibility |
| --- | --- |
| Oakoss UI | Generic input, focus and keyboard mechanics, labels, styling roles, theming hooks and reproducible stories. Upstream only defects that reproduce without genealogy data. |
| Genealogy UI | Pinned copies, translation bindings, responsive compositions and evidence-specific semantics. Keep one active implementation per control. |
| Application services | Authorize before rendering and again before mutations. Own evidence, privacy, storage, audit, synchronization and reversible history. Clear restricted data from caches and accessibility labels. |

Use one keyboard owner. The sidebar defaults to a B shortcut with a
modifier and remembers uncontrolled state in a cookie. Try
`keyboardShortcut={false}` and `persistKey={false}` when adopting it.
Use TanStack Hotkeys for application shortcuts. Avoid encoding person
identifiers in saved panel layouts. Table filtering and selection must
operate on authorized rows. Recheck all-matching selection after any
filter, permission or revision change.

## 8. Recommended order

1. **Consumer baseline.** The isolated trial requested
   `base`, `button`, `badge`, `dialog`, `table`,
   `command`, `popover`, `text-field`, `form`, `alert` and `empty`.
   Their registry dependency closure contains 18 items including theme.
   This is a manifest calculation. The trial added runtime themes separately.
2. **During implementation**, run the [five deferred checks](#implementation-checks)
   against the application as each workflow becomes available.
3. **Before bulk media work**, test file selection on a phone and desktop.
   Consider an upstream picker only if it solves a reusable interaction.
   Keep a normal browse button even if drop support is added.
4. **Before family beta**, verify audience and approval previews, revocation,
   offline conflicts and bulk selection. Defer folder trees, charts,
   carousels and rich editing until a task demonstrates the need.

### Implementation checks

The owner deferred the five checks below to implementation. The isolated
trial is sufficient to continue design research. The accepted
[form readiness rules](../adrs/0043-validation-and-hydration.md#form-readiness)
and existing release requirements still apply.

1. **Draft persistence and offline recovery.** Edit offline, reload,
   reconnect and compare the saved text with the original entry. Switch
   accounts and trees during recovery and check that drafts stay isolated.
2. **Failed downloads and interrupted upgrades.** Block a script and
   serve a stale page across a deployment. Verify that recovery preserves
   unsaved work and avoids repeated reloads or duplicate submissions.
3. **Physical devices and screen readers.** Try the comparison, dialog
   and note form on a phone and tablet. Check touch, keyboard focus,
   error announcements and system contrast with assistive technology.
4. **Component upgrades and regressions.** Review the registry and
   lockfile changes. Repeat the clean build, theme, keyboard and early
   input tests with the application's local adaptations.
5. **Cloudflare Workers and Docker.** On both deployed targets, verify
   server HTML, linked styles and scripts, hydration, access checks
   and submitted values with authenticated sessions.

## Component inventory

The suggested groups are 40 **Use** candidates, 22 **Adapt** candidates
requiring application-specific behavior or focused integration tests,
and two **Defer** candidates. Select components by task. The initial trial uses a smaller set.

Evidence counts are matching files under
[Storybook source](https://github.com/oakoss/ui/tree/3435bb81c47c25be8da7a32d99ae17e7113c1662/apps/storybook/src).
Match each basename to the longest component name followed by a hyphen
or the end of the name. This assigns 171 of 185 files. Shared tests and
foundations are outside those counts. Input and Calendar Month Year
Select appear in other components’ stories. **F** marks a literal
forced-colors tag string in a matched file (48 entries). **L** marks
a locale setting or RTL attribute (42 entries). Missing markers indicate
where to inspect further. These are source signals, not pass rates.
**Δ** marks items containing files affected by the later main revision. Each link opens
the first UI source file listed for that registry entry.

| Registry item | Fit | Evidence | First use or risk to verify |
| --- | --- | --- | --- |
| [button](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/inputs/button.tsx) | Use | 3 F L | Name the action and its object. Check that pending Save cannot submit twice. |
| [field](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/inputs/field.tsx) | Use | 2 | Associate source, description and validation messages with the right input. |
| [form](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/inputs/form.tsx) | Adapt | 5 Δ | Test commit-time errors, server errors and focus after an invalid multi-step submit. |
| [input](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/inputs/input.tsx) | Use | shared | Compose inside a labeled field. Preserve diacritics and input method composition. |
| [textarea](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/inputs/textarea.tsx) | Use | 2 F L | Let a transcript grow. Check line breaks, pasted text and a long unbroken reference. |
| [text-field](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/inputs/text-field.tsx) | Use | 2 L Δ | Default for ordinary labeled names. Keep verbatim and preferred forms separate. |
| [dialog](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/overlays/dialog.tsx) | Adapt | 3 F L | Use for citation preview. Test scroll, focus return, direct entry and undo in the actual route. |
| [alert-dialog](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/overlays/alert-dialog.tsx) | Adapt | 3 | Use for consequential confirmations. Start with Cancel and recover from rejection without losing the draft. |
| [contextual-help](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/overlays/contextual-help.tsx) | Use | 1 L | Explain research terms with a translated help label. |
| [hover-card](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/overlays/hover-card.tsx) | Adapt | 4 F Δ | Preview only permitted person details. Give touch and keyboard users a direct profile link. |
| [popover](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/overlays/popover.tsx) | Use | 3 F L | Show an anchored source summary with an explicit way to open the original. |
| [sheet](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/overlays/sheet.tsx) | Use | 2 F L | Phone source or filter panel. Preserve the question, reading position and return focus. |
| [tooltip](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/overlays/tooltip.tsx) | Adapt | 2 F Δ | Keep short hints optional. TimeDetails needs a tap and keyboard path for longer, selectable values. |
| [avatar](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/data/avatar.tsx) | Adapt | 4 F L | Use permitted images only. Test missing portraits, single names, script-aware initials and revocation. |
| [spinner](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/feedback/spinner.tsx) | Use | 1 | Give indeterminate work a label. Do not announce a new spinner per row. |
| [progress](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/feedback/progress.tsx) | Adapt | 2 F L | Show acknowledged bytes separately from processing or retry. Announce useful checkpoints. |
| [meter](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/feedback/meter.tsx) | Use | 1 F L | Display known storage usage with units. Unknown quota needs a separate state. |
| [skeleton](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/feedback/skeleton.tsx) | Use | 1 F | Reserve layout space. Provide one loading status outside the placeholder. |
| [card](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/surfaces/card.tsx) | Use | 2 F | Group a source or person. Avoid nesting controls inside a whole-card button. |
| [separator](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/layout/separator.tsx) | Use | 1 F | Separate sections. Do not use a decorative line alone to establish kinship. |
| [checkbox](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/inputs/checkbox.tsx) | Use | 2 F L Δ | Represent partial selection. A mixed state must never imply consent. |
| [empty](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/feedback/empty.tsx) | Adapt | 1 F | Distinguish no evidence, no matches and incomplete coverage without revealing restricted records. |
| [alert](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/feedback/alert.tsx) | Use | 1 F L | Explain blocked sync and offer retry. Choose polite or urgent announcements deliberately. |
| [toast](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/feedback/toast/toast.tsx) | Adapt | 11 F L Δ | Use as secondary feedback. Keep durable undo and failures in the destination view. |
| [item](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/data/item.tsx) | Use | 3 F | Show recent records with separate, named actions for each namesake. |
| [kbd](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/data/kbd.tsx) | Use | 1 F L | Render the actual shortcut from user settings. Registration belongs to Hotkeys. |
| [badge](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/data/badge.tsx) | Adapt | 2 F | Pair words with color for conflicting evidence. Check translated labels and narrow rows. |
| [tag-group](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/data/tag-group.tsx) | Use | 3 F L | Make active filters removable by keyboard. Confirm focus after the final removal. |
| [switch](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/inputs/switch.tsx) | Use | 2 F L Δ | Use for immediate preferences. Do not let a toggle silently grant access. |
| [radio-group](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/inputs/radio-group.tsx) | Use | 5 F L Δ | Choose one import policy with consequences beside each option. |
| [slider](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/inputs/slider.tsx) | Use | 3 F L | Source zoom with named controls and step buttons for users who cannot drag. |
| [tabs](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/navigation/tabs.tsx) | Use | 3 F L | Keep the active workspace section in the route and restore focus after navigation. |
| [toggle](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/inputs/toggle.tsx) | Use | 1 F | Optional persistent viewer control, such as highlighting. Expose its pressed state. |
| [combobox](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/inputs/combobox.tsx) | Adapt | 3 Δ | Return authorized candidates with parent and date context. Never confirm identity on first match. |
| [native-select](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/inputs/native-select.tsx) | Use | 2 F L | Small fixed choice lists. Verify platform labels and browser language. |
| [select](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/inputs/select.tsx) | Use | 5 F L Δ | Choose supported calendars or scopes with stable values and localized labels. |
| [input-otp](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/inputs/input-otp.tsx) | Adapt | 2 F L Δ | Test paste, autofill and expiry with the chosen auth flow. Keep codes out of storage and telemetry. |
| [input-group](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/inputs/input-group.tsx) | Use | 2 F L | Attach a search or locator action without losing the input label. |
| [button-group](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/inputs/button-group.tsx) | Use | 2 F L | Group viewer actions. Check adjacent enlarged hit areas at phone widths. |
| [toggle-group](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/inputs/toggle-group.tsx) | Use | 2 F L | Choose tree or list with a clear selected state and equivalent keyboard access. |
| [accordion](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/layout/accordion.tsx) | Use | 2 F L | Reveal optional provenance. Always expose material contradictions before approval. |
| [collapsible](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/layout/collapsible.tsx) | Use | 1 | Hide secondary explanations only. Restore the trigger after collapse. |
| [breadcrumb](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/navigation/breadcrumb.tsx) | Adapt | 2 F L | Represent navigation history without implying a biological path. Redact restricted ancestors. |
| [pagination](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/navigation/pagination.tsx) | Adapt | 2 F L | Page through authorized results with stable ordering. Preserve filters on return. |
| [carousel](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/layout/carousel.tsx) | Defer | 2 F L | Consider for album browsing after a permission-aware list works. Check slide announcements. |
| [resizable](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/layout/resizable.tsx) | Adapt | 1 F L | Research split panes need keyboard resizing and a stacked phone layout. Avoid persisting private identifiers. |
| [scroll-area](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/layout/scroll-area.tsx) | Use | 1 F | Make long transcripts keyboard-scrollable. Avoid nested traps in the phone viewer. |
| [dropdown-menu](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/overlays/dropdown-menu.tsx) | Use | 3 F L | Group secondary actions. Check return to the originating row after it changes. |
| [context-menu](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/overlays/context-menu.tsx) | Adapt | 1 | Expose Explain through selection and a visible action too. Preview the allowed text before AI use. |
| [command](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/overlays/command.tsx) | Adapt | 2 F | Use the palette shell and filtering. Check scope, shortcut conflicts and return focus. Do not index private names globally. |
| [number-field](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/inputs/number-field.tsx) | Use | 2 F L Δ | Localized numeric quantities. Keep archive numbers and identifiers as text. |
| [search-field](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/inputs/search-field.tsx) | Use | 2 L Δ | Search field and clear control. Clear stale suggestions when permissions change. |
| [checkbox-group](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/inputs/checkbox-group.tsx) | Use | 4 F L Δ | Named sets of export options. Explain disabled or excluded categories. |
| [calendar](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/inputs/calendar.tsx) | Use | 5 F L | Use for concrete scheduling dates. Never invent missing month or day. |
| [calendar-month-year-select](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/inputs/calendar-month-year-select.tsx) | Use | shared | Calendar heading aid only. Verify year navigation with the selected calendar. |
| [table](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/data/table.tsx) | Use | 7 F L | Prefer a semantic table for two cousins. Retain row and column context on phones. |
| [date-field](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/inputs/date-field.tsx) | Adapt | 2 F L Δ | Segmented exact dates only. Historical phrases and disputed dates need their own representation. |
| [time-field](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/inputs/time-field.tsx) | Adapt | 1 L Δ | Capture wall time with an explicit time zone where needed. Test ambiguous clock changes. |
| [date-picker](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/inputs/date-picker.tsx) | Use | 4 L Δ | Pick a definite review date. Do not convert date-only values into UTC instants. |
| [date-range-picker](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/inputs/date-range-picker.tsx) | Use | 3 F Δ | Filter by known bounds. Model open-ended and uncertain periods separately. |
| [sidebar](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/navigation/sidebar.tsx) | Adapt | 6 F L Δ | If used, disable its default shortcut and persistence until centrally coordinated. Check sheet focus on phones. |
| [data-table](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/data/data-table.tsx) | Adapt | 10 L Δ | For review queues, use server scope, stable keys and a reviewed selection snapshot. Reauthorize bulk writes. |
| [data-table-filters](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/data/data-table-faceted-filter.tsx) | Adapt | 1 Δ | Use facets and removable chips with permitted counts only. Check debounced requests after access changes. |
| [chart](https://github.com/oakoss/ui/blob/3435bb81c47c25be8da7a32d99ae17e7113c1662/packages/ui/src/components/ui/data/chart.tsx) | Defer | 7 F L | Optional coverage summary with a text equivalent. It cannot lay out repeated ancestors. |
