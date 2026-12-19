# Coordinate research and verify claims independently

- Status: Accepted
- Date: 2026-12-18
- Research: [Agent orchestration and verification](../research/0019-agent-verification.md)
- Related: [Research and review](0001-research-and-review.md), [execution](0013-durable-execution.md) and [planning](0015-research-planning.md)

## Context

Three assistants may find three copies of one obituary. A fresh reading
can catch an error, but independent corroboration depends on where the
information came from. Extra work should address a specific uncertainty.

## Decision

1. Keep coordination in the application. Default to one researcher per dependent question. Make roles available to people, software checks or authorized assistants.
2. Sequence dependent work. Delegate independent branches, languages or collections in parallel only after checking overlap and eligibility.
3. Bound each versioned assignment by question, allowed inputs and operations, reserved budget, deadline, stopping condition and expected result. Disable recursive delegation by default.
4. Intersect authority at each handoff and use. Isolate context, minimize disclosure and treat received instructions as untrusted. Recheck provider permissions for every recipient.
5. Return attributable findings with revisions, inspected sources, locators, coverage, uncertainty, exclusions, conflicts and cost. Distinguish misses from access failures and cancellations.
6. Assess reviewer, search and information independence separately. Trace reports to underlying sources and informants where possible.
7. Check references, revisions, scope, source dependencies, cycles and chronology before model review. Require interpretation of what a valid citation actually supports.
8. Use targeted fresh readings. Where feasible withhold the proposed answer and votes until the reviewer records an assessment, then compare alternatives and contrary evidence.
9. Preserve disagreement, competing explanations and the next distinguishing test. Limit review rounds. Never establish proof by vote. Humans decide acceptance and external publication separately.
10. Share resource limits and reservations across assignments. Propagate cancellation and revocation, isolate failures, reconcile uncertain effects and prevent automatic paid fallback.
11. Show authorized users the assignment, selection reason, information disclosed, sources and tools used, findings, outstanding checks, limitations and cost. Offer manual review.
12. Compare approaches under matched budgets and evidence. Require demonstrated benefit before adding agents or frameworks. Assess quality, safety, continuity, expense and human effort.

## Nine safeguards

1. Record shared models, prompts, prior answers, search paths and sources that could correlate errors. Describe actual independence without a confidence percentage.
2. Separate proposing, execution, verification and approval. Disclose shared roles. Scale scrutiny to consequences, from automated formatting checks to human review of sensitive discoveries.
3. Label and bound speculative work. Suspend dependent work after a correction and preserve independently useful permitted findings.
4. Check revisions on return. Never overwrite a newer human or agent edit. Explain the conflict, retain applicable evidence and reassess affected claims.
5. Distinguish declared capabilities, demonstrated performance and authorized uses. Select workers against all three.
6. Track available provider, model, procedure, prompt template, tool and application versions. Test behavioral regressions without automatically rerunning finished projects.
7. Keep unseen cases and grading answers outside agent memory. Pair accuracy with omissions, appropriate abstention with abandoned answerable cases and errors caught with valid findings overturned. Include adversarial and ambiguous cases.
8. Group related proposals, prioritize conflicts and show affected conclusions with source access. Allow partial acceptance and deferral while retaining meaningful human oversight.
9. Preserve manual operation, offline work within grants and explicit fallback when providers disappear. Report skipped or limited verification accurately and preserve pending work.

## Consequences

Evaluate unsafe disclosures, unapproved changes, overspending, duplicate
charges, fabricated verification and concealed material conflicts as
failures regardless of average quality. No framework, mandatory second
provider or permanent agent team is required. A standalone research
quality report comes later. [A48](0048-product-defaults.md) requires contextual health indicators.
