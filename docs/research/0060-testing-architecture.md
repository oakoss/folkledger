# Verify evidence, privacy and recovery across hosts

- Outcome: [Accepted testing and personalization decisions](../adrs/0040-testing-and-preferences.md)
- Follow-up: [Six refinements and verification trials](0062-testing-trials.md)
- Reviewed: 2026-12-18
- Related: [Workspace](../adrs/0039-developer-workflow.md), [interfaces](../adrs/0038-api-architecture.md), [offline recovery](../adrs/0037-offline-sync.md) and [translation trials](0061-message-libraries.md)

## First scenario

Two relatives independently transcribe a birth year differently from the
same scan. One works offline. An assistant suggests merging two people
with similar names. A reviewer loses permission to share before reconnecting.

Require both readings and their locators to survive. Count a single
underlying source. Keep the merge pending. Deny the share with no provider
call. Replaying a successful save after a lost response must produce one
revision and one required audit entry. A second account on the same device
must see none of the first account's protected material.

Run the same scenario through portable rules, the authorized service and
a short browser journey. Deliberately remove the permission recheck in a
disposable copy. Require the denied-share assertion to fail for that reason.

## Fifteen recommendations

1. **Organize by risk.** Give data loss, disclosure, fabricated evidence and irreversible external actions named failure cases. Link each critical rule to a failing example and a reviewer. Use coverage changes to locate gaps. Avoid a percentage as the sole release criterion.
2. **Match the workspace.** Use [Vitest projects](https://vitest.dev/guide/projects) for core, contracts, server and web. Colocate focused tests with their feature. Keep cross-package scenarios and browser journeys at the workspace level. Keep fixtures out of shipped exports.
3. **Make examples reproducible.** Use synthetic families, deterministic IDs, fixed clocks, seeded generators and disposable targets. Record the failing seed and minimized example. Deny unplanned outbound traffic. Keep live providers and personal trees out of routine CI.
4. **Test genealogy rules.** Combine hand-reviewed examples with [fast-check](https://fast-check.dev/docs/introduction/getting-started/) properties. Exercise pedigree collapse, conflicting parentage, uncertain dates and repeated imports. Merge and undo should restore prior conclusions while retaining history.
5. **Verify contracts.** Replay valid, invalid and older payloads through Start, HTTP and MCP. Compare authorized effects and caller-specific redactions. Include nested citations, unknown fields, stale revisions and optional WebMCP when enabled.
6. **Exercise real storage semantics.** Run common service scenarios against Node SQLite and [local workerd](https://developers.cloudflare.com/workers/testing/vitest-integration/) with simulated D1 and R2. Give each test unique records or reset and reseed sequentially. Cloudflare documents [isolation by file](https://developers.cloudflare.com/workers/testing/vitest-integration/isolation-and-concurrency/). Exercise PostgreSQL before claiming support and verify remote differences separately.
7. **Prove recovery.** Migrate a synthetic older installation, interrupt it and resume. Restore an export on the other host and compare evidence links, permissions, media checksums and deletion markers. Check documented GEDCOM losses independently of the full archive.
8. **Check privacy across surfaces.** Vary installation, account, tree, role, living status and consent. Plant distinct synthetic markers and inspect responses, search, caches, logs, notification previews, exports and production chunks. Verify an authorized reader can see each marker first.
9. **Break synchronization.** Simulate two devices, delayed responses, duplicate jobs, partial uploads, lost connectivity, quota exhaustion and revoked access. Check durable drafts, conflict review, bounded retries and exactly one accepted effect.
10. **Evaluate agents separately.** Use scripted model responses and fake tools for ordinary checks. Include unsupported citations, prompt injection in records, a changed approval and exhausted budgets. Score provenance and abstention against reviewed cases. Keep optional live evaluations consented, capped and separate.
11. **Check components and accessibility.** Use Storybook interaction tests and [axe checks](https://storybook.js.org/docs/writing-tests/accessibility-testing) for dialogs, tree alternatives and focus recovery. Add [manual keyboard and screen reader review](https://playwright.dev/docs/accessibility-testing), zoom and touch. Limit visual comparisons to stable, meaningful states.
12. **Test complete journeys.** Use [Playwright](https://playwright.dev/docs/browsers) for invite, sign-in, evidence review, undo and logout. Cover Chromium, Firefox and WebKit. Check physical phone and tablet suspension, resume and file selection before claiming mobile reliability.
13. **Verify localization.** Trial [Paraglide and Lingui](0061-message-libraries.md) under the same conditions. Guard recipient, scope and cost in rendered approvals. Exercise RTL, expanded text, plural rules, concurrent rendering, historical dates and DST transitions.
14. **Measure performance.** Establish repeatable baselines for large pedigrees, search, imports and media resume. Track latency, memory, client bytes and storage operations on named fixtures and hosts. Set limits after measurement. Investigate regressions on a consistent runner.
15. **Make failures actionable.** Include all required jobs in CI Summary. Verify expected suites ran and produced results. Block failures and cancellations. Flag [retry-only passes](https://playwright.dev/docs/test-retries), assign an owner and keep critical failures blocking. Limit trace access and retention. Use synthetic data even in screenshots.

## Execution schedule

| When | Checks |
| --- | --- |
| Local edit | Focused feature tests, types and lint. Keep a credential-free path. |
| Pull request | Frozen install, generated output, boundaries, core and contract checks, both local hosts, production bundle inspection and Chromium smoke journey. Include affected browser and accessibility tests. |
| Scheduled or release candidate | Expand to all engines, larger generated cases, PostgreSQL, archive restore, offline interruption and performance comparisons. Run affected high-risk checks before merging changes to those paths. |
| Before claiming host or device support | Review actual devices and assistive technology. Verify deployment differences on an authorized disposable installation with a cost limit. |

Start with the first scenario. Add a suite when it detects a distinct
failure. Keep browser tests short and put permutations in cheaper service
tests. Require no hosted QA service or paid AI key for baseline checks.
Only the linked localization experiments ran during this review.
