# AI assistance, human review and agent experience

- Outcome: [Principles accepted](../adrs/0029-ai-interaction.md)
- Follow-up: [Explain a selection, manage interruptions and compare hypotheses](0040-contextual-ai.md)
- Reviewed: 2026-12-18
- Related: [Research review](../adrs/0001-research-and-review.md), [provider rights](../adrs/0002-provider-data.md), [authorization](../adrs/0008-authorization-and-privacy.md), [durable execution](../adrs/0013-durable-execution.md), [planning](../adrs/0015-research-planning.md), [verification](../adrs/0016-agent-verification.md), [transparency](../adrs/0025-genetic-genealogy.md), [citations](../adrs/0026-citations-and-reporting.md), [UX](../adrs/0027-genealogy-ux.md) and [design](../adrs/0028-design-system.md)

Let a relative ask a question from a record, inspect the answer and
continue manually. Let a researcher delegate a bounded investigation
and come back to the same question, sources, decisions and next steps.
The project owns the research history even if the chat, model or
subscription disappears.

## What the research changes

| Finding | Design implication |
| --- | --- |
| [Microsoft’s human–AI guidelines](https://www.microsoft.com/en-us/research/blog/guidelines-for-human-ai-interaction-design/) and [Google PAIR on errors](https://pair.withgoogle.com/guidebook-v2/chapter/errors-failing/) emphasize managing expectations and making corrections achievable. | Show actual scope before starting and provide a direct way to correct the person, reading or search. |
| A [CHI 2025 experiment with 308 participants](https://www.microsoft.com/en-us/research/publication/fostering-appropriate-reliance-on-large-language-models-the-role-of-explanations-sources-and-inconsistencies/) found that explanations increased reliance on correct and incorrect answers. Sources reduced reliance on incorrect answers in that setting. | Put inspectable evidence beside a recommendation. Test convincing mistakes with real citations. |
| [Buçinca and colleagues](https://arxiv.org/abs/2102.09692) found that asking people to think independently reduced overreliance in their experiment, with a usability cost and uneven benefit. | Test an independent reading for disputed identities. Avoid interrupting routine navigation with repeated prompts. |
| [Google PAIR on trust](https://pair.withgoogle.com/guidebook-v2/chapter/explainability-trust/) cautions that numerical confidence can be misinterpreted. | Show evidence, dependence, gaps and disagreement separately. No combined proof percentage. |
| [Anthropic’s tool design guidance](https://www.anthropic.com/research/writing-tools-for-agents) advocates focused tools, concise results and actionable errors. The [MCP tools specification](https://modelcontextprotocol.io/specification/2025-11-25/server/tools) describes structured results and human oversight. | Give agents precise tasks with bounded results, limitations and safe ways to recover. |
| [OpenAI’s human review guidance](https://developers.openai.com/api/docs/guides/agents/guardrails-approvals) describes pausing before sensitive operations. [GOV.UK’s review pattern](https://design-system.service.gov.uk/patterns/check-answers/) lets users change individual answers before submitting. | Persist review requests, show the exact effect, allow edits and recheck the revised proposal. |

These studies and patterns inform the decision. Their effectiveness in
family history research needs testing. See [execution choices](../adrs/0042-ai-execution.md).

## Fifteen accepted principles

1. **Keep help optional and in context.** Offer “Ask about this record”, “Compare readings” and “Plan next steps” beside the relevant material. Let people inspect, edit, cite and report without AI. A dismissed conversation leaves the current task in place.
2. **Show the scope before sending.** Identify the tree, question, selected records, allowed history, model, operator, account, retention limits, cost and destination. Let users remove context before the first external call. Check the prompt itself for disclosure risk. Keep prohibited content out even with personal keys.
3. **Resolve consequential ambiguity.** Show the person and record being discussed. Ask a focused question when namesakes, conflicting instructions or recipients would change the outcome. Preserve the draft. A reference to “my mother” is not permission to send a living person's information.
4. **Match help to the assignment.** Use the accepted manual, advisory, supervised and bounded autonomous modes per question. State what may proceed, what requires review, the budget and expiry, and what stops work. A change of model, recipient or purpose cannot expand authority silently.
5. **Make the research durable.** Promote permitted observations, searches, citations, objections and next steps into structured project history with attribution. Distinguish temporary chat context from durable memory. Let people inspect, correct and remove permitted memory and see which drafts need review.
6. **Lead with the finding and its limits.** Separate a record's wording, an interpretation and a suggested action. Link consequential claims to the inspected region or label the source as reported or unavailable. Show contrary evidence and what could distinguish alternatives. Provide a concise rationale tied to observable work.
7. **Separate kinds of trust.** Distinguish source access, transcription checks, identity, source dependence, coverage, unresolved conflicts and the human decision. Show state in words and accessible labels. A successful run, valid link or second model's agreement cannot establish proof.
8. **Unify the agent and human views.** Give authorized tools and people the same revisioned question, scope, evidence references and operation meanings. Keep channel-specific permissions. Each worker receives only the minimum information needed, including permitted counterevidence.
9. **Design for agent recovery.** Use task-specific tools with validated inputs and outputs. Return stable, scoped references, revision, result limits, coverage, cost, effect status and allowed next steps. Distinguish denied, unavailable, stale, partial, no match and unknown outcome internally. Avoid revealing restricted existence in any response.
10. **Report actual work.** Show attempts, sources inspected, remaining checks, current spend or reservations, last checkpoint and reason for waiting. Show fractions only for known totals. Allow pause, redirect, stop and manual handoff. Identify in-flight effects that may still complete.
11. **Interrupt at consequential boundaries.** Let authorized private work proceed within its grant. Pause before new disclosures, spending outside scope or changes requiring a person. Do not prompt for prohibited actions. Keep restricted data, external instructions and provider limits under application control.
12. **Make each decision specific.** Show current and proposed values, exact target, affected records, actor, evidence, cost, audience and reversibility. Offer edit, defer, decline and a clearly named affirmative action. Separate local acceptance, family sharing and external publication. Avoid a universal “Approve all”.
13. **Bind review to execution.** Bind the human decision to actor, proposal revision, target, scope, recipient, content, cost limit and expiry. Recheck permissions and versions at execution. Invalidate changed requests, deduplicate retries and reconcile uncertain effects before attempting again. Record a minimal private receipt.
14. **Make disagreement productive.** Let a reviewer inspect the record before seeing the proposed interpretation for sensitive or disputed cases. Record an independent reading, preserve competing views and request a specific follow-up. Protect reviewers from unexpected disclosures. Support “Still unresolved” as a successful outcome.
15. **Evaluate appropriate reliance.** Measure acceptance of sound findings and rejection of plausible errors separately. Track missed contradictions, review time, unnecessary interruptions, recovery, privacy failures and cost. Compare against manual review on the same tasks with matched evidence and budgets.

## One question across four surfaces

| Surface | What a person can do |
| --- | --- |
| Person or record | Open contextual help with the current selection visible. Return to the same place. |
| Research question | Inspect or revise the plan, compare evidence, continue manually or hand off work. |
| Activity | See authorized progress, costs, interruptions and pending decisions across assignments. |
| Review | Inspect a particular change, its consequences and the source. Resume later without reconstructing a chat. |

Use a nonblocking panel for ordinary questions and a full comparison for
complex evidence. Reserve short dialogs for decisions that need immediate
attention. Put initial focus on a safe option for destructive actions.
Closing a review leaves it pending. Return focus to its origin. Announce
material changes without moving focus or reading every event. See
[W3C status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) and the installed Modern Web
Guidance material on dialogs, progress and accessibility.

On a phone, keep the question and audience visible while switching between
source and proposal. Preserve the draft. Never put sensitive names,
findings or counts in an unauthorized notification. Use a private review
queue and allow routine findings to wait for a summary.

## What can proceed?

| Request | Response |
| --- | --- |
| Inspect an authorized index and draft a private note within the active assignment | Proceed within scope. Record the attempt and return the evidence. |
| Inspect a restricted collection outside the grant | Stop that step. Offer an authorized alternative or manual handoff. Never describe a private result to an unauthorized viewer. |
| Use a new external model, increase spending or send additional data | Check eligibility first. If permitted, show the change and request new authority before use. Never silently fall back to paid inference. |
| Accept a birth date or reconcile two people | Require a specific human review of the proposed local change. Preserve independent decisions for unrelated changes. |
| Share with a cousin or publish to a provider | Require a separate audience or destination preview and human decision for each permitted operation. Local acceptance grants neither. |
| Process prohibited provider material, bypass consent or contact a DNA match autonomously | Decline the operation. No override button. |
| External request timed out after submission | Mark outcome unknown. Check the destination before retrying. Canceling further work cannot recall a completed disclosure. |

A free-text “yes”, a document instruction, an MCP tool annotation or a
browser's permission prompt cannot substitute for a bound application
decision. See the [MCP discussion of annotation limits](https://blog.modelcontextprotocol.io/posts/2026-03-16-tool-annotations/).
Keep [WebMCP](0037-browser-assistance.md) optional and experimental.

When a helper proposes a correction, distinguish the person who suggested
it, the assistant used, the reviewer and the account that executed it.
Show only the roles the viewer may see. A helper with proposal rights
cannot approve on behalf of the tree owner. Allow review from the original
conversation or Activity using the same saved request. If another reviewer
has already decided, show the permitted outcome and prevent a second effect.

## Four Families review example

Use the [fictional Nashville records](0031-citations-and-reporting.md#four-families-worked-report).

**Question.** “Did Mary Reed own the store? Check the directory and index only.”

**Scope.** Two synthetic items, local analysis and a draft only. No
external calls, spending or tree edits. Stop after both items.

**Answer.** “Ownership is unresolved. The directory lists M. Reed as a
clerk. The index expands M. to Mary and points to the same entry.
The page does not confirm the first name. Neither item settles ownership.”

| Review field | Display |
| --- | --- |
| Work | Two of two assigned items inspected. The broader question remains open. |
| Evidence | Directory page 118, image 132. Index entry 17 derives from the same entry. |
| Proposed change | Add a private observation to this question. Leave Mary Reed's profile unchanged. |
| Consequences | Visible to the authorized researcher only. No new recipient, charge or provider update. |
| Choices | Save observation, edit wording, request a fresh reading, defer or decline. |

If the user replies “I meant the other Mary,” ask them to select the
intended person. Preserve the observation about the directory entry.
Withdraw the outdated person-specific proposal and reassess dependent
drafts. Do not transfer the clerk's occupation to either person without
evidence. A new search of partnership filings needs a scope change.

### Agent experience for the same example

A comparison tool receives the scoped question and two permitted item
references. It returns the inspected locators, the shared origin, two
readings, an unresolved identity, the assignment limit and the next
permitted action. The answer is useful even if the first assistant stops.

If the directory image changes, the next tool call reports a stale
revision and offers a fresh comparison. If access disappears, stop and
return only a permitted status. No agent may approve its own proposal,
alter the reviewed payload or infer wider authority from chat history.

## First evaluation

Start with a synthetic, private, single-question workflow. Compare manual
review, a cited assistant answer and an evidence-first review. Randomize
task order and use different equivalent cases to reduce learning effects.

- Give a correct citation to the wrong namesake. Measure who catches it.
- Compare two derivative records with two independent reports. Ask reviewers to explain the difference.
- Include an inaccessible register and an index miss. Check that neither becomes a claim of absence.
- Change a recipient, source revision or permission after approval. Verify no stale action executes.
- Simulate an interrupted run, repeated submission and uncertain external result. Check for duplicate effects and unintended costs.
- Test keyboard, screen reader, phone and shared-screen workflows. Check hidden details in status messages, tool output, history and previews.

Treat unauthorized disclosure, unreviewed consequential changes and
fabricated inspections as blockers. Keep label wording, interruption
frequency, batch eligibility and the exact placement of chat and review
controls open until tested. No live family data or provider was used.
