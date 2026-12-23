# Definition of done

Use the applicable checks for each change. Record the reason for a
skipped check and leave its result unverified. A missing required result
blocks the milestone it protects.

## Who verifies what

| Responsibility | Evidence to bring to review |
| --- | --- |
| Developer | Map the change to the issue and accepted clauses. Reproduce the failure, inspect persisted effects and document remaining limits. |
| Automated checks | Report actual job results, host, case and failed assertion. Cover types, package boundaries, tests and affected builds. Keep skipped work visible. |
| Reviewer | Trace one input to its stored and displayed result. Challenge the denial or stale path, inspect the diff and confirm that the test would catch a regression. |

The author can record a self-review. Identify it as such. Keep the
owner's milestone verdict separate from implementation checks.

## Before review

- [ ] Identify the tm issue, specification, case and ADR clauses. Resolve
  changes to behavior or authority through [change control](../specs/README.md#change-control).
- [ ] Check package boundaries, generated output and dependency changes.
  Compare the production client graph with the intended public surface.
- [ ] Inspect the diff and review artifacts for personal data and secrets.
- [ ] Document changes to permissions, stored evidence, retries and
  configuration. Explain migration and recovery steps where applicable.
- [ ] Exercise a permitted and a denied or interrupted path. Inspect
  stored effects, safe errors and recovery. Verify a deliberate fault
  triggers the intended assertion.
- [ ] Check the original source, uncertainty, provenance and independent
  evidence after a change. Test stale approval and retry where applicable.
- [ ] If this change replaces a [research replay](../verification/replays/README.md#replay-retirement),
  record the permanent test and fault results in tm. Remove the covered
  replay, repair references and rerun without it. For partial coverage,
  identify what remains and when it will be checked.
- [ ] For interface changes, test keyboard, touch, assistive technology,
  narrow layouts, locale, focus and hydration. Inspect print when relevant.
  Cover reproducible [exploratory findings](testing.md#automate-repeatable-acceptance-checks)
  with regression tests and record any outstanding human judgments.
- [ ] Verify a clean start without imported data or optional services.
  Record development and production build results for each affected
  local host (Workers/D1 and Compose/SQLite).
- [ ] Compare [performance](performance.md) before and after changes to
  loading, queries or bundle size.
- [ ] Review the staged diff, update related guidance and verify links
  and relevant tests. Record remaining risks and required follow-up.

Use the [PR template](../../.github/pull_request_template.md) to summarize
outcomes and link supporting evidence. Aim for fewer than 40 lines.
Remove empty sections and comment prompts. Keep the checklist here.
Follow the [issue closure convention](workflows.md#review-a-change).

For documentation changes, report source and link checks and follow
[AGENTS.md](../../AGENTS.md). Add application command examples after
the workspace provides them and a clean checkout verifies them.

## Before closing Reed

| Reviewer | Evidence |
| --- | --- |
| Codex · GEN-31 | Rehearse A.1–A.6 in sequence and A.7 separately on both local hosts. Provide a reproducible fixture, build, histories, negative results and printed sample. |
| Project owner · GEN-32 | Use the [A.2–A.6 evidence](../verification/reed.md#owner-walkthrough). Judge correction, reversal and ease of resumption. Compare D and I with the printout and record acceptance or discrepancies. |

GEN-31 checks the [replacement map](../verification/replays/README.md#replacement-map)
against the actual tests and recorded controls. A research run cannot
satisfy a missing Reed result.

Return a discrepancy to the affected task and repeat the case. Keep
the [exposure checks](../adrs/0011-phased-security.md) separate.
Completing fictional Reed alone grants no permission to handle real
family data, invite relatives, distribute a build or publish externally.
