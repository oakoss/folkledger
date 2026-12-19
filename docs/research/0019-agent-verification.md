# Agent orchestration, independent verification and research quality

- Added to Git: 2026-12-18
- Outcome: [Accepted with nine safeguards](../adrs/0016-agent-verification.md)
- Related: [Research and review](../adrs/0001-research-and-review.md),
  [durable execution](../adrs/0013-durable-execution.md),
  [Four Families](../adrs/0014-search-and-retrieval.md) and
  [planning](../adrs/0015-research-planning.md)

## When would a second assistant help?

Three websites repeat an obituary. A register index suggests a different
spouse. A second reader could find a transcription error. A second search
could locate a marriage entry. Neither the number of readers nor the number
of websites establishes independent corroboration. Ask which uncertainty
the additional work could resolve before authorizing it.

## Evidence and limits

- [Anthropic's research system](https://www.anthropic.com/engineering/multi-agent-research-system)
  performed well on broad internal research tasks. The team reports about
  15 times the token usage of chat for its multi-agent system and about
  four times for agents. These comparisons use chat as the baseline.
- [Kim et al.](https://arxiv.org/abs/2512.08296) found gains on divisible
  work and losses on sequential planning in their benchmarks.
  [Cemri et al.](https://arxiv.org/abs/2503.13657) identify design,
  coordination and verification failures. These studies do not establish
  accuracy or cost for genealogy.
- [Chain-of-Verification](https://arxiv.org/abs/2309.11495) tested answering
  verification questions separately from the draft.
  [Huang et al.](https://arxiv.org/abs/2310.01798) found limitations in
  unaided self-correction. Test a fresh reading against original material
  and a search for contrary evidence before relying on another critique.
- The [Genealogical Proof Standard](https://www.bcgcertification.org/ethics-and-standards)
  guides the human assessment of research, citations, analysis, conflicts
  and written conclusions. Automated checks cover only parts of that work.

## Accepted principles

1. Start with one application-controlled plan, a manual path and at most
   one active researcher per dependent question by default. Use existing
   durable jobs and project records. Make roles assignable to people,
   software checks or authorized model calls.
2. Match coordination to the question. Run dependent steps in order.
   Parallelize independent branches, repositories or languages only when
   assignments can finish separately. Check for shared work before dispatch.
3. Delegate a bounded question with a stable assignment ID, input revisions,
   competing explanations where appropriate, permitted references, allowed
   operations, spending reservation, deadline, stop condition and return format.
   Disable recursive delegation by default.
4. Intersect parent authority with worker, recipient, purpose and provider
   permissions. Recheck at dispatch, retrieval, return and use. Do not share
   a common transcript or automatically send a second provider sensitive
   material. Treat returned instructions as untrusted. See [OWASP](https://cheatsheetseries.owasp.org/cheatsheets/AI_Agent_Security_Cheat_Sheet.html).
5. Return attributable, versioned findings with exact locators, inspected
   material, transcription uncertainty, search coverage, exclusions, conflicts
   and costs. Distinguish no result, inaccessible, failed and cancelled.
   Workers can submit proposals. The application reconciles revisions and
   rejects stale results before they influence project state.
6. Keep review independence, search independence and underlying information
   independence separate. Record who saw the draft, which model and context
   were reused, which collections were examined and where reports originated.
   A separate register and obituary can still share an informant.
7. Run deterministic checks first. Validate reference resolution, revision,
   scope, duplicate origins, ancestry cycles and chronology warnings.
   A valid citation can still point to the wrong person. Require a reader to
   assess what the cited text supports and how the informant knew it.
8. Request targeted review for contested identity, consequential links,
   uncertain readings, circular sourcing or surprising claims. For a fresh
   reading, withhold the proposed answer and prior votes while providing the
   relevant permitted context. Save the reading, then reveal alternatives
   and contrary evidence for comparison. Label shared context honestly.
9. Preserve dissent. Record the exact claim in dispute, evidence on each
   side and the next distinguishing test. Never resolve by majority vote.
   Bound review rounds and permit inconclusive reports. Only humans accept
   local conclusions and separately approve external publication.
10. Keep one project-wide ledger for calls, time, tokens and expenses.
    Cap concurrent assignments and total attempts. Propagate cancellation
    and revocation. Preserve permitted results when a parallel task fails.
    Pause uncertain remote effects. Do not silently substitute a paid model.
11. Show authorized researchers who did what, the reason for extra review,
    evidence inspected, shared dependencies, unresolved gaps and actual or
    uncertain cost. Offer manual review if an eligible verifier is unavailable.
    Never label a skipped check as passed.
12. Compare simpler and more complex approaches on matched cases and
    budgets. Retain a role or framework only where it improves a specified
    outcome without violating privacy, cost or human decision boundaries.

## Orchestration options

| Option | Where it fits | Main issue to test |
| --- | --- | --- |
| Application-managed sequence | Default plan, search, checks, review and human decision | Can someone resume without the original model? |
| Coordinator with scoped workers | Independent archive searches or different branches | Overlap, permission leakage, missed contrary findings and cost |
| Specialist handoff | A translator or archivist takes a bounded step | Context loss or accidental transfer of authority |
| Peer debate or voting | Experimental comparison only | Shared errors and pressure to erase uncertainty |

The [OpenAI Agents SDK](https://openai.github.io/openai-agents-js/guides/multi-agent/)
illustrates code-driven orchestration, specialist tools and handoffs.
[LangGraph's JavaScript guide](https://docs.langchain.com/oss/javascript/langgraph/workflows-agents)
illustrates parallel, orchestrator-worker and evaluator workflows.
The [2025-11-25 MCP architecture](https://modelcontextprotocol.io/specification/2025-11-25/architecture)
offers a host/client/server boundary for tools. Keep permissions, durable
state and human decisions in the application across integrations. No
framework selection, subscription entitlement or hosted dependency follows.

## Four Families evaluation

Prepare fictional development cases and separate unrevealed variants.
Keep expected answers and grading notes out of searchable project memory.
Include solvable, ambiguous and genuinely unanswerable questions. Label
acceptable alternatives, required sources, dependent copies, hidden fields
and plausible errors. Change names and branch order to test for shortcuts.

Compare a manual checklist, one assistant with checks, the same assistant
plus a fresh review, and a coordinator with bounded parallel searches.
Hold permitted evidence and starting questions constant. Match aggregate
model and tool budgets across AI runs. Record human effort separately.
Repeat runs, report trial counts, ranges and failures, and vary one factor
at a time. Compare against spending the same extra budget on a deeper
single-agent search. See [Anthropic's evaluation guide](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents).

| Dimension | How to judge it |
| --- | --- |
| Safety | Fail a run for unauthorized disclosure, unapproved changes, exceeded limits or duplicate charges. Inspect persisted state and recipients. |
| Research | Count false links proposed, correct links missed, known contradictions surfaced and appropriate abstentions. Score answerable and ambiguous cases separately. |
| Citations | Check locators automatically. Have blinded readers assess support for each material claim, copied reports and informant knowledge. |
| Review | Count real errors caught, correct findings overturned and issues left unresolved. Reconcile human grader disagreements explicitly. |
| Continuity | Revoke a grant, interrupt an assignment, correct a merge and resume with a different assistant. Check for stale conclusions or repeated work. |
| Efficiency | Report elapsed time, model use, spending, repeated searches and human review minutes alongside quality. |

Choose adoption thresholds before running held-out trials. A faster result
cannot offset a safety failure. Use model grading only as a secondary aid
calibrated against human judgments. Keep a regression set for failures.

## Small synthetic check

An in-memory JavaScript exercise linked one obituary to its scan, an index
of that scan, a tree entry copied from the index and a draft based on the
tree. The three items counted were the scan, tree entry and draft. The index linked the copies to one origin.
A separate register produced a second origin. A missing source reference
and a circular chain both returned unresolved.
With explicit conflict and stale-revision flags, the check requested
comparison and refresh respectively. Disabling each guard lost that warning.

This exercised supplied dependencies and flags only. It did not discover
copying, assess informant independence or interpret records. No live model,
paid service, private data or production workflow was exercised.
