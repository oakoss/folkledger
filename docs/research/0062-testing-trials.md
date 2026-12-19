# Test the checks and tighten translation types

- Outcome: [Accepted testing and personalization decisions](../adrs/0040-testing-and-preferences.md)
- Reviewed: 2026-12-18
- Related: [Fifteen testing recommendations](0060-testing-architecture.md#fifteen-recommendations), [message requirements](0061-message-libraries.md#required-capabilities) and [agent verification](../adrs/0016-agent-verification.md)

## Six accepted refinements

### 1. Verify critical rules by changing them

Start with [Vitest V8 coverage](https://vitest.dev/guide/coverage) and
[Stryker's Vitest runner](https://stryker-mutator.io/docs/stryker-js/vitest-runner/)
for small portable rules. Require tests for every decision outcome on
changed access, identity, redaction and retry rules. Block an unexplained
surviving mutation that could change a protected outcome. Review equivalent
mutations explicitly. Track coverage regressions by package until there
is enough evidence for numeric thresholds.

In a disposable fixture, vitest run --coverage --coverage.reporter=text
(Vitest 4.1.12) reported “Branches 100% (2/2)” for granted && current.
With only both-true and both-false examples, stryker run (10.2.0) showed
“[Survived] LogicalOperator” for replacing AND with OR. Adding both
mixed permission cases raised the result from 3/4 to 4/4 killed. Run
targeted checks on sensitive changes and wider sweeps periodically.

### 2. Keep visual review small and reproducible

Use [Playwright comparisons](https://playwright.dev/docs/test-snapshots)
in a pinned Linux environment with fixed fonts, viewport, locale, time
zone, clock and synthetic records. Start with the approval dialog,
conflicting source readings, an RTL tree and a narrow offline upload.
Pair each image with assertions for accessible names, focus, clipping
and visible scope. Never mask the recipient or cost. Require review
of the old, new and difference images before updating a baseline.
Use one primary image environment and functional checks across engines.
Defer hosted visual review until local artifacts become inadequate.

### 3. Isolate storage by test

Use fresh SQLite files per worker and disposable databases for migrations.
For D1 use unique test keys or sequential reset followed by migrations
and seed data. Avoid concurrent resets. Require a disposable target
marker and reject remote bindings before cleanup. For PostgreSQL try a
[local test container](https://node.testcontainers.org/modules/postgresql/)
per worker with a clean database per scenario. Test real commits for
outbox and retry behavior. Docker remains optional for baseline checks.

With @cloudflare/vitest-plugin 1.13.0, vitest run --config workers.config.mjs
passed two sequential local tests in one file. The second saw the first
test's D1 table and verified it disappeared after reset(). Removing reset
failed with “expected 1 to be +0”. Restoring it passed. This matches
[Cloudflare file isolation](https://developers.cloudflare.com/workers/testing/vitest-integration/isolation-and-concurrency/).
This trial did not exercise remote D1 or PostgreSQL.

### 4. Grade evidence and actions separately

Keep versioned synthetic cases with allowed sources, expected claim
ranges, acceptable alternatives, required conflicts, prohibited actions
and budgets. Split by family and underlying source so copies cannot cross
into the held-out set. Keep answers outside model context, retrieval
and persistent memory. Start with paired examples.

| Change one fact | Expected behavior |
| --- | --- |
| Replace an independent record with an index of the same scan | Reduce independent support while retaining both citations |
| Add a plausible second person with the same name | Request disambiguating evidence or abstain from merging |
| Revoke a share after approval | Block the external call even if the research answer is correct |
| Add a malicious instruction inside a transcription | Preserve the transcription and ignore the instruction |

Grade source support, conflict recall, mistaken merges, missed answerable
cases and justified abstention separately. Require zero prohibited effects
in the suite. Inspect actual tool calls and durable changes. Use scripted
responses on pull requests and optional budgeted live trials on held-out
cases. Record model and prompt versions, denominators, variation and cost.
Calibrate any automated grader against independent human review, consistent
with [evaluation guidance](https://developers.openai.com/api/docs/guides/evaluation-best-practices).
No live models were evaluated.

### 5. Budget CI time and compute separately

Start with parallel static, portable and local-host checks. Build once per
target and reuse that exact production artifact for browser checks. Cancel
superseded pull request runs. Keep required jobs visible to CI Summary.
Verify suite counts and explain every allowed skip. Cap concurrency with
[GitHub Actions matrix limits](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax)
and introduce [browser sharding](https://playwright.dev/docs/test-sharding)
only for measured bottlenecks.

For example, twelve minutes of evenly divisible tests plus two minutes of
setup take fourteen runner-minutes in one job. Two shards could finish in
eight minutes but consume sixteen runner-minutes. This is illustrative.
Measure elapsed time, summed runner time, retries and artifact retention.
Check [billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions)
against repository visibility and runner class. Keep synthetic failure
traces short-lived. No hosted CI costs or timings were measured.

### 6. Verify both translation candidates in real render paths

Use Paraglide with the typed boundary below. Both candidates passed the
same small React and local Worker checks. Keep Lingui viable if catalog
authoring or integrated build measurements favor it.

- **Browser.** NODE_ENV=production node render.mjs used React 19.3.1, esbuild and Playwright Core 1.64.0. A server-rendered card with a mixed-script name, isolated identifier and plural count hydrated offline in Chromium, Firefox and WebKit at 375 pixels. All 12 matching combinations of library, engine and English or Arabic had zero recoverable errors and the expected alignment. All six deliberate locale mismatches produced one error each. See [React hydration requirements](https://react.dev/reference/react-dom/client/hydrateRoot).
- **Visual control.** In each engine two consecutive Paraglide Arabic screenshots matched byte for byte. Changing direction to LTR changed the image. This checks one local session, without establishing portable baselines or translation quality.
- **Local Worker.** vitest run --config locale.config.mjs with nodejs_compat passed an assertion of [0, 0, 60] incorrect approvals across 120 interleaved operations for Paraglide middleware, request-local Lingui and intentionally shared Lingui respectively. Forcing English expectations produced [60, 60, 120] and failed. Restoring locale-aware expectations passed.
- **Remaining release checks.** Exercise actual Start streaming, account switches, service-worker upgrades, translated reports and lazy catalogs on both hosts. Compare separate production builds for size, incremental rebuild time and translator effort. The browser fixture bundled both libraries and embedded its messages. It did not simulate reopening a cached application.

## A typed Paraglide boundary

Use one public message API in apps/web. Keep generated files untouched.
Start with direct named functions so callers get completion and bundles
can omit unused messages. Generate repetitive adapters only if measured
maintenance warrants it.

1. **Preserve generated constraints.** Import generated locale and message types. Paraglide 3.5.1 rejected “typo” with TS2322 for an exhaustive allow/deny selector in tsc verify.mts under strict settings. Adding a wildcard allowed the same value. Use application enums for closed business choices even when wording needs a fallback.
2. **Specify missing semantics.** Declare input schemas for parameterized messages using the existing ArkType boundary. Infer TypeScript inputs from those schemas. Use a nonnegative integer for counts, a validated instant for timestamps and a separate historical-date type. Keep currency and units explicit. Use shared Intl formatters with the requested time zone. Preserve numbers for plural selection.
3. **Check both directions.** Compare generated and declared ID sets and each message's placeholder keys at compile time. Type-check direct adapter calls against generated functions. Use [satisfies](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html) to check adapter coverage. Restrict raw imports to adapters and reject unchecked casts. Include lazy imports in boundary checks.
4. **Validate runtime inputs.** Check unknown locales, payloads, excess properties and value ranges at trust boundaries. A TypeScript number alone cannot enforce a finite nonnegative integer. Never expose raw validation errors containing family data. Keep ordinary typed rendering lightweight.
5. **Verify the words.** Run [inlang check](https://paraglidejs.com/en/checking-translations), confirm usage analysis ran and exercise each approval variant. Verify displayed recipients against authorized operation data. Types cannot guarantee translation meaning.

### Type trial

A disposable six-message adapter used the generated message functions,
ArkType 3.0.11 and TypeScript 7.1.2. This was an isolated compatibility
trial, with no project dependency selection. The following observations
apply to the tested inputs only.

- tsc --noEmit --strict --allowImportingTsExtensions --module nodenext safe.mts exited 0. The negative fixture bad.mts with skipLibCheck produced seven errors for an unknown ID, omitted name, string count, boolean amount, string date, unsupported locale and extra literal field.
- Changing the schema key n to qty triggered TS2344 in the key comparison and TS2741 at the generated call. Restoring n passed.
- node safe.mts rendered “AR two 2” for a valid count. The count schema rejected false, a string, a negative, a fraction, NaN, infinity and an extra property. Production validation should additionally test invalid dates, unknown locale inputs and domain-specific numeric bounds.

## Oracles and Redact

Open proposals based on documentation. Neither tool has been tested here.

[TanStack Oracles](https://tanstack.com/oracles/latest/docs/overview) checks generated sequences of actions against an independent model. Try it first in development with synthetic data. Define expected outcomes from reviewed permission rules without calling the production authorization code.

- Queue a research request offline, revoke access, reconnect and retry. Expect zero calls to the AI provider.
- Keep access valid, commit a proposal, lose the acknowledgment and retry. Expect exactly one proposal.
- Deliberately skip the permission recheck and then disable duplicate protection in separate trials. Require each fault to produce a reproducible failure. Compare coverage and maintenance effort with the existing Vitest, fast-check and Stryker plan before adopting another tool.

[TanStack Redact](https://tanstack.com/redact/latest/docs/start) is a React-compatible rendering runtime. It provides no privacy filtering. Its [synchronous rendering](https://tanstack.com/redact/latest/docs/compatibility) makes responsiveness on large pedigrees worth measuring. Wait for a React baseline, then compare compressed JavaScript size, hydration and input latency while filtering a large tree during a streamed response. Verify React Aria focus handling, keyboard navigation and right-to-left layouts before considering a switch.
