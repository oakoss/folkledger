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
- [ ] Record results for each affected host. Review the staged diff,
  update related guidance and verify links and relevant tests.

For documentation changes, follow the repository checks in
[AGENTS.md](../../AGENTS.md). Add application command examples after
the workspace provides them and a clean checkout verifies them.

## Before closing Reed

| Reviewer | Evidence |
| --- | --- |
| Codex · GEN-31 | Rehearse A.1–A.6 in sequence and A.7 separately on both local hosts. Provide a reproducible fixture, build, histories, negative results and printed sample. |
| Project owner · GEN-32 | Repeat A.2–A.6. Compare D and I with the printout, inspect reversal and resumption, and record acceptance or discrepancies. |

GEN-31 checks the [replacement map](../verification/replays/README.md#replacement-map)
against the actual tests and recorded controls. A research run cannot
satisfy a missing Reed result.

Return a discrepancy to the affected task and repeat the case. Keep
the [exposure checks](../adrs/0011-phased-security.md) separate.
Completing fictional Reed alone grants no permission to handle real
family data, invite relatives, distribute a build or publish externally.
