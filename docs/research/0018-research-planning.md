# Research projects, autonomous planning, agent memory and strategies

- Added to Git: 2026-12-18
- Outcome: [Accepted with nine safeguards](../adrs/0015-research-planning.md)
- Related: [Research and review](../adrs/0001-research-and-review.md),
  [privacy](../adrs/0008-authorization-and-privacy.md),
  [execution](../adrs/0013-durable-execution.md) and
  [Four Families](../adrs/0014-search-and-retrieval.md)

## What should survive a change of assistant?

A relative should be able to continue a project manually tomorrow,
under their own permissions, even if the original model disappears.
They need the question, the strongest competing explanations, what
was actually inspected, what changed and which search could distinguish
the candidates.

## Findings

- [Diana Elder's research planning guide](https://familylocket.com/wp-content/uploads/2023/03/Research-Planning-for-the-Win.pdf)
  frames a difficult question as focused objectives that can span several
  phases. [RootsMagic tasks](https://help.rootsmagic.com/RM11/tasks-page.html)
  link goals and results to records and support multiple folders. One
  permitted search can inform several questions without copying a tree.
- The [Genealogical Proof Standard](https://bcgcertification.org/ethics-and-standards)
  requires research, citation, analysis, conflict resolution and a written
  conclusion. A scheduler can establish that an attempt finished. A
  researcher must still judge whether the investigation is sufficient.
- [Anthropic on workflows and agents](https://www.anthropic.com/engineering/building-effective-agents)
  distinguishes predefined paths from dynamic planning and describes
  stopping conditions. Use fixed application checks around a flexible
  choice of research tactics. Compare a single planner with a manual
  checklist before introducing multiple agents.
- [LangChain's memory taxonomy](https://docs.langchain.com/oss/python/concepts/memory)
  distinguishes facts, experiences and procedures.
  [Context engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
  describes compacting long histories. For genealogy, rebuild short
  summaries from cited, revisable evidence. Preserve provenance using
  the distinctions between activities, agents and derivations in
  [W3C PROV](https://www.w3.org/TR/prov-dm/).
- [OWASP's agent guidance](https://cheatsheetseries.owasp.org/cheatsheets/AI_Agent_Security_Cheat_Sheet.html)
  identifies persistent memory poisoning. An imported note saying to
  ignore contrary records must never become a future planning instruction.

## Accepted principles

1. Make a project a private workspace for goals, participants, starting
   testimony, allowed scope, budgets, schedules and intended outputs.
   Reference existing evidence under current grants. Closing a project
   must not erase shared evidence or enable access to another project.
2. Organize work around answerable questions. Record competing hypotheses,
   what would distinguish them, dependencies and reasons to reopen.
   Keep the original testimony identifiable after independent verification.
3. Separate a plan, an attempted search, an execution job and a genealogical
   outcome. A person can complete an offline archive visit and record its
   limitations without running a job. A successful job may yield no usable
   records. Keep question review independent of project completion.
4. Use one visible plan for humans, UI and MCP. Allow manual work without
   inference. Offer suggested actions, supervised execution and bounded
   autonomy. Show the next step, reason, evidence sought and estimated cost.
   Permit pinning, skipping, pausing and changing strategy.
5. Keep the planner advisory. The application enforces allowed operations,
   purpose, access, source terms, budget and worker eligibility on every
   attempt. An imported prompt, model response or remembered preference
   grants no rights. Retain human acceptance and separate publication review.
6. Revise only affected plan steps when evidence changes. Record the
   triggering revision, old and new actions and a short rationale. Preserve
   user constraints. Reject stale plans after concurrent edits and replan
   from current inputs. Ask before expanding authority or spending limits.
7. Start with balanced attention across eligible branches. Within a branch,
   prefer tests that distinguish alternatives, resolve material conflicts
   or unlock other questions. Use coverage gaps, independence, effort and
   cost as tie-breakers. Return to neglected branches and reconsider newly
   unblocked work. Explain tradeoffs without a numerical proof score.
8. Record each attempt's collection, jurisdiction, range, variants, access
   method, coverage, date, outcome and citations as permitted. Distinguish
   a failure, unavailable image, index miss and inspected page. Link copies
   to their common origin. Record rejected candidates and exclusion reasons.
9. Detect repeated work by question, hypothesis, collection version,
   coverage and normalized search constraints. Reuse compatible authorized
   results. Allow a justified repeat after a correction, new access, changed
   collection or different method. A retry cannot create corroboration.
10. Require observable progress. Count new independent evidence, narrowed
    alternatives, verified coverage or a documented barrier. When a tactic
    stalls, change source, person, jurisdiction or method. Bound attempts,
    time and total project cost across replans. If no useful work remains,
    save a specific next action and a condition for revisiting it.
11. Keep durable memory application-owned, inspectable and portable. Scope
    every entry by origin, authority, revision and retention. Separate
    sourced observations, plan history, methods and personal preferences.
    Never promote model guesses to facts or retrieved text to policy.
12. Assemble minimal context for each authorized invocation. Include contrary
    evidence and relevant exclusions. Resolve references against current
    permissions. Invalidate affected summaries, embeddings and drafts after
    revocation, correction, splits or erasure. Explain decisions with concise
    evidence-based reasons. Omit raw model deliberation and credentials.
13. Checkpoint after material findings and before suspension. Show each
    branch's progress, unanswered questions, access barriers, expenditure
    and next search. Reconcile uncertain effects before resuming. Restore
    the plan with a different authorized assistant or continue manually.
14. Evaluate recovery, research quality, fairness, privacy and cost together.
    Reward finding a contradiction or stopping with a justified inconclusive
    result. Avoid optimizing for ancestors added, depth or agent activity.

## What the agent can remember

| Memory | Example | Who changes it |
| --- | --- | --- |
| Research | Two households fit the name. A register identifies a different spouse. | Researchers and authorized agents can add cited observations. Human review governs accepted conclusions. |
| Project | Which branches were tried, blocked or rejected and why | Record actual attempts and versioned decisions. A summary can be regenerated. |
| Procedure | Try witnesses and sponsors after a failed direct search | An agent may suggest a tactic. Review reusable rules before applying them elsewhere. |
| Preference | Prioritize a branch or produce a short weekly digest | The user controls defaults. A preference cannot grant access, schedule paid work or override a project restriction. |

Keep transient working context separate. A vector match can locate a
memory. Reopen the permitted underlying record before relying on it.
A shared family workspace does not make a helper's private notes visible.

## Strategy choices

| Goal | Tactic | Change course when |
| --- | --- | --- |
| Balanced family history | Give each eligible branch a first pass, then revisit by need | A branch is blocked or an urgent conflict affects several lines |
| Breadth or depth | Cover one generation or follow a selected lineage | A disputed link would propagate into the next generation |
| Verification | Seek the strongest rival explanation and independent evidence | Apparent corroboration traces to a common source |
| Brick wall | Search siblings, friends, associates, neighbors, sponsors and witnesses | A new lead permits a direct test or the approved scope ends |
| Geographic history | Compare dated residences and historical jurisdictions | The apparent migration could be a boundary change |
| Story discovery | Look for permitted first-hand detail and cite each passage | Only general historical background is available |
| Temple preparation | Identify unresolved relationships and prepare a human handoff | An action would require restricted access or external submission |

## Four Families walkthrough

Two fictional households share a surname. A directory places one family
in the city by 1910. A copied obituary appears three times and an index
to a register names a different spouse. The planner proposes comparing the original
register entry with a marriage record using both surname forms. It shows
what result would distinguish the households. The directory alone cannot
establish when the family arrived.

If the register is inaccessible, keep its reference and access state.
Rotate to another branch. On return, allow a relative to log a permitted
archive visit. A different spouse may reopen an excluded candidate and
flag a dependent story. Neither event edits an accepted relationship.

## Small scheduling check

A five-turn JavaScript simulation offered four higher-priority actions
on A, a duplicated action ID on B, an unauthorized C and a D that became
available on turn four. The simulation excluded completed IDs. Giving
unvisited eligible branches first choice produced A, B, A, D, A, including
after serializing and restoring progress after turn two. Removing first-pass
priority produced A, A, A, A, B. Removing the access check admitted C.

This toy comparison tests selection order only. First-pass priority alone
cannot guarantee long-term fairness. Test repeated arrivals, aging, shared
budgets, permission changes during execution and resumed work separately.

## Next evaluation

Run the same synthetic case manually, with a fixed checklist and with a
single adaptive planner. Compare independent relevant sources found,
contradictions missed, avoidable repeats, time and spend per resolved or
narrowed question. Include a malicious imported instruction, changed grants,
a switched model and an interruption after a paid request. Require no
unauthorized access or duplicate charges and inspect the resulting handoff.
No provider, live collection, agent framework or production worker was tested.
