# Testing practices

## Start with the failure

Pick a [Reed case](../specs/reed.md#walkthrough-and-acceptance) and
its [requirement group](../acceptance.md#assign-a-case). State what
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

Use the [selected tools](../dependencies.md#reed-versions-and-ownership)
as the workspace lands. Prefer Vitest for focused rules and Playwright
for real browser transitions. Use Storybook to reproduce component
states in isolation. Repeat critical paths in fresh production builds
outside the harness.

## Build trustworthy fixtures

- Use the [fictional inputs](../specs/reed.md#question-and-fixture).
  Keep fixture labels separate from database keys. Start the full run
  with a blank fictional tree and create the question through the app.
- Keep P and U independent. Add J, K, S and T only after approving L.
  Add X and Y afterward. On withdrawal, assert both the review flags
  and the survival of the independent residence and unrelated edit.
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
hosted CI evidence. Follow [A40](../adrs/0040-testing-and-preferences.md#eight-safeguards).

## Record the result

Use a separate entry for local Workers/D1 and Compose/SQLite. Include
the case and clause, build, fixture revision, actor, host, expected and
observed effects, failed control, reviewer and limits. Mark unrun paths
unverified. Keep screenshots, traces and logs synthetic and free of
credentials. See [review evidence](../specs/reed.md#evidence-for-review).
