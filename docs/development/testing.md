# Testing practices

## Start with the failure

Pick a [Reed case](../specs/reed.md#walkthrough-and-acceptance) and
its [requirement group](../specs/acceptance.md#assign-a-case). State what
must change and what must survive. Run each fault on a fresh copy of
the starting state. Fix clocks and reset storage between cases.

For A.2, the index still says Mary after the correction. Checking only
that the screen contains “M. Reed” could pass because the scan already
shows that text. Inspect the current reading, both revisions, index,
reason and stale dependencies from a separate authorized session.

## Choose the smallest test that catches the defect

| Layer | Positive case | Deliberate failure |
| --- | --- | --- |
| Core | D and I resolve to one origin. | Remove the derivation. Require unknown independence. |
| Contracts | A permitted correction passes validation. | Add an actor or private field. Require rejection. |
| Service | Approval creates one revision and one pending follow-up. | Fail a dependent insert and inspect all affected rows. |
| Database | Recover an interrupted upgrade on each local host. | Change SQL under the same name. Require a halt. |
| Component | A visible draft survives startup. | Delay scripts and use an unguarded control that loses input. |
| Browser | Return from a citation to the same draft. | Change trees during a pending read. Release the old result last. |
| Print | Page 118 and entry 17 identify the same source origin. | Withdraw access after preview. Reject issuance and inspect the rebuilt edition for leaked details. |

Use the [selected tools](../dependencies/README.md#reed-versions-and-ownership)
as the workspace lands. Prefer Vitest for focused rules and Playwright
for real browser transitions. Use Storybook to reproduce component
states in isolation. Repeat critical paths in fresh production builds
outside the harness.

## Run the tests

Run these commands at the workspace root. [Vitest](../../vitest.config.ts)
has separate source, worker and build projects. They limit discovery to TypeScript
tests in application and test directories. Research replays stay separate.

`pnpm check:workspace` checks the resolved dependencies, exports, workflow
structure and Vitest collection. It also checks [tracked text](fixtures.md#check-for-accidental-disclosure)
and [documentation layout](../README.md#adding-documentation), local paths
and Markdown heading fragments. Stage new documents and index links together.
Run from a Git checkout. External URLs and rendered HTML need separate review.

| Command | Scope |
| --- | --- |
| `pnpm test` | Run Node source tests and local workerd tests with a disposable D1 binding, without a production build. |
| `pnpm test:watch` | Rerun affected source tests while editing. |
| `pnpm test:coverage` | Report V8 coverage of application and package sources from source tests. Generated routes and test helpers are excluded. |
| `pnpm check:workspace` | Check declared dependency consistency, tool pins, package boundaries, public exports and resolved runtime versions. |
| `pnpm check:build` | Rebuild both hosts and run the output and Node response tests. |
| `pnpm test:build` | Rerun the build tests against existing outputs, including deliberate faults. |

Keep tests that need built files in `tests/integration`. A passing artifact
scan does not exercise the Worker runtime. Run the
[local host checks](dev-environment.md#exercise-each-host-in-gen-9) separately.
Playwright clears its output directory when a run starts. Run the host
suites in sequence as CI does, or give concurrent runs distinct
`--output` directories so one cannot remove another's PDF downloads.

## Place tests and choose substitutes

For every new package entry point, add its public name and browser policy
to the [consumer test](../../tests/architecture/exports.test.ts).
Run `pnpm test tests/architecture/exports.test.ts` to import the packages
from `apps/web`. Node's `browser` condition checks the export map. Keep
the separate client build checks for what actually reaches the browser.

Keep focused tests with the package that owns the rule. Exercise exported
contracts from a consumer. Test persistence through the server adapter and
navigation through the web application. Keep end-to-end cases tied to the
researcher's action so a component refactor does not invalidate the case.

Use a fixture factory for the smallest valid starting state. Give each
test independent storage and override only the fact under review. Supply
a controlled clock and deterministic identifiers. Stub an unavailable
external service at its boundary. Keep the permission check, transaction,
serializer or browser interaction under test real.

For a regression, reproduce the original failure first. Keep the smallest
test that distinguishes it from the corrected behavior. Track coverage by
case, host and outcome, including denial, stale review and interrupted
writes. A line percentage cannot demonstrate these outcomes. Record
untested paths beside the result.

## Scaffold smoke tests

Use [S39.1](../specs/foundation.md#s39) for the host matrix and expected results.

1. GEN-9 starts each run with a [fresh disposable store](fixtures.md).
   Apply deployment migrations before serving. Assert visible content
   and asset loads even when the root returns HTTP 200. Break an asset
   only in an isolated copy, then restore it and repeat.
2. [Private route smoke](../../apps/web/tests/smoke/private.spec.ts) uses
   the [opt-in preview](dev-environment.md#bootstrap-the-fictional-reed-owner).
   Check redirects, wrong credentials, cross-origin refusal, authorized
   references, HTML, hydration and denial. Hold the Reed response until
   the mill tree opens. Replay the old cookie after signing out.
3. [Open question](../../apps/web/tests/smoke/open.spec.ts) uses the `all` scenario
   on a separate blank research tree for each local production build.
   Drop the first response after commit. Retry from the same form, check
   the original ID and reopen the question after signing out and back in.
   Block outbound browser requests and corrupt the image in a read response.
   Interrupt the first retry and require a fresh authorized read on the next.
   Check that both manual leads, the citation and access boundaries survive.
4. Run [offline checks](../verification/replays/service-worker.md#built-worker-verification)
   against each production build. Use a fresh browser context per case.
5. The [CI workflow](../../.github/workflows/ci.yml) initializes independent
   local D1 stores and Compose volumes for development and production.
   GEN-31 repeats the checks on
   the reviewed build. Record unimplemented steps as unverified.

Local production builds do not establish a hosted deployment. Keep
the portable checkout checks independent of Docker and live credentials.

## Message catalogs

The [catalog tests](../../tests/architecture/catalogs.test.ts) compare each
configured locale with the base locale. They check file coverage, duplicate
keys, nested scopes and interpolation inputs. Plural categories may vary by
language. Extend the checks when introducing a new message format.
For the [typed adapters](forms.md#let-the-researcher-know-when-editing-is-safe),
check invalid inputs, regional formatting and matching output across server
rendering and hydration on both hosts.

## Isolated controls

Run `pnpm --filter @folkledger/web run test:controls` for the Chromium
check used in CI. With all three Playwright browsers installed, run
`pnpm --filter @folkledger/web exec playwright test --config tests/controls/playwright.config.ts --browser=all`
after generating messages with the first command or the web type check.

Both commands include `src/modules/*/hooks/*.spec.ts`.
The controls server substitutes [test functions](../../apps/web/tests/controls/research.ts)
for the research endpoint and draft key. Exercise denied reads, draft
recovery and retry identity in the browser. Use the host smoke tests
for real authentication, storage and server functions.

The [fixture](../../apps/web/tests/controls/fixture.tsx) renders on a local
Vite server and hydrates in the browser. Check Tree and Cite with hidden
icons, keyboard and touch input, long labels, RTL, reduced motion and
enlarged text. The reading field must protect input until hydration and
expose its validation error. Keep the CLI and Vite on physical message
modules so the fixture can also run after a build.

Role checks and axe cover the isolated example. Verify the integrated
form, physical devices and screen reader output separately.

## Build trustworthy fixtures

- Use the [fictional inputs](../specs/reed.md#question-and-fixture).
  Keep fixture labels separate from database keys. Start the full run
  with a blank fictional tree and create the question through the app.
- Follow the [Reed setup order](../specs/reed.md#question-and-fixture).
  On withdrawal, assert both the review flags
  and the survival of the independent residence and unrelated edit.
- For [private arguments](operations.md#review-a-private-reed-argument),
  change coverage between the snapshot read and the decision insert.
  Require a stale result with only the draft stored. Check that a
  superseded draft cannot overwrite a newer review, and that withdrawal
  hides the argument even when retrying a previously accepted decision.
- For [private editions](operations.md#issue-a-private-reed-edition),
  change a right after preview and withdraw a copy during issuance.
  Expect no edition row. Check the original snapshot after a correction,
  then switch actors and check that its private text and metadata disappear.
  The [browser walkthrough](../../apps/web/tests/smoke/open.spec.ts)
  checks keyboard return links, long text, print isolation and a multipage
  Chromium PDF. It substitutes the native print dialog. The owner still
  checks the printed references against the originals.
- For [Reed resumption](operations.md#resume-the-reed-question), sign
  out after losing a submission response. Verify a single retry restores
  the same question. Reopen the reviewed question by keyboard, filter
  the directory log and confirm the URL is unchanged. Restore an unsent
  draft with Forward. Withdraw the directory in another tab, navigate
  Back and try undo. Neither the leads nor the dependent review may return.
  In the two-tree fixture delay the Reed read until after opening Mill.
- Run [the Bell comparison](operations.md#compare-the-bell-cousins)
  in `bell.spec.ts` on the normal fictional store. The preview store in
  `private.spec.ts` exercises restriction during confirmation. Use fresh
  stores for repeat runs because both tests commit changes.
- Keep Bell separate. Use a second synthetic tree with a recognizable
  private marker. Check nested output, errors, HTML, preload data,
  lazy chunks, caches and print. Assert permitted evidence remains
  visible so a blank response cannot pass.

## Prove the check works

Change one guard or input at a time. Confirm the intended assertion
fails, restore it and rerun. A setup failure does not exercise the
guard. Preserve a focused regression test for a confirmed defect.
Track flaky critical checks with an owner even when a retry passes.

For CI Summary, verify required jobs actually ran. Exercise a failure
and a cancellation separately. Keep local simulations distinct from
hosted CI evidence. Follow [S40](../specs/foundation.md#s40).

## Replace a research replay

Check the [replacement map](../verification/replays/README.md#replacement-map) before writing
a regression test. For example, GEN-12 should alter previously applied SQL
without changing its filename. Verify deployment stops on both stores.
Then bypass digest comparison on a disposable copy. The test must fail
because the altered upgrade was accepted. Restore the guard and confirm
the test passes. Record the evidence and follow the
[retirement steps](../verification/replays/README.md#replay-retirement).

Keep application test discovery scoped to the workspace packages.
Inspect the collected test list for research files under `docs/verification/replays/`
and confirm a known application test is present. A zero-test run cannot
pass this check. Keep documentation lint and personal-data scanning active.

## Automate repeatable acceptance checks

Playwright is our only browser testing framework. Keep required CI checks
deterministic and independent of AI services. In the local GEN-32 trial,
both e2e agents completed the Reed goals but missed the scroll jumps after
linking and withdrawal. Playwright measured both directly. Reconsider
[e2e](https://e2e.com/docs) if we build native mobile apps.

For exploratory UX reviews, have Codex or Claude use Playwright against
a disposable fictional workspace. Give the agent a goal without naming
the suspected problem or prescribing clicks. For example, ask it to resume
an investigation and find the next searches. Check what it actually did
against the screen and saved records. Keep private research out of prompts,
screenshots and traces.

Turn reproducible findings into deterministic regression tests. Show the
test failing on the defect and passing after the fix. Ask the owner to
judge any remaining questions of clarity and comfort.

Map each observable requirement to a test at the lowest layer that can
prove it. Use Playwright on both hosts for browser behavior. Exercise
keyboard and pointer paths. After a decision, check the intended focus
target and its visibility before another action can scroll it into view.
For a local update, also check that the result stays near the action.
Force a jump to the top in a disposable run to prove the guard catches it.

Capture key views at narrow and wide sizes. Compare stable regions after
resizing or returning. For an approved layout, compare against reviewed
images in a consistent browser and font environment. Inspect differences
before updating a baseline. Generate print samples from the issued copy.
Keep synthetic evidence separate from the owner's working store.

Reserve manual time for clarity, confidence, reading comfort, unprompted
navigation and device or assistive technology behavior the tests cannot
reproduce. Record gaps and an explicit human verdict separately.

## Record the result

Use a separate entry for local Workers/D1 and Compose/SQLite. Include
the case and clause, build, fixture revision, actor, host, expected and
observed effects, failed control, reviewer and limits. Mark unrun paths
unverified. Keep screenshots, traces and logs synthetic and free of
credentials. See [review evidence](../specs/reed.md#evidence-for-review).
