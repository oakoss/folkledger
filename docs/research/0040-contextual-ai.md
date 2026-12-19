# Explain a selection and keep the researcher in control

- Outcome: [Refinements and clarifications accepted](../adrs/0029-ai-interaction.md)
- Reviewed: 2026-12-18
- Related: [15 AI interaction principles](0039-ai-interaction.md#fifteen-accepted-principles), [document anchors](../adrs/0019-document-intelligence.md), [UX](../adrs/0027-genealogy-ux.md), [design](../adrs/0028-design-system.md) and [browser assistance](0037-browser-assistance.md)

Give a reader a direct way to ask about the words under their pointer.
Keep the selection, explanation and source together. Selecting, hovering
or opening a menu sends nothing. Start with text and record fields in
the application. This requires neither a browser extension nor WebMCP.

## The Apple interaction

[Apple Writing Tools on Mac](https://support.apple.com/guide/mac-help/writing-tools-write-improve-summarize-mchldcd6c260/mac) documents Control-clicking
selected text. [Writing Tools on iPhone](https://support.apple.com/en-gb/guide/iphone/iph6f08da1d2/27/ios/27) starts from a
text selection. [Write with Siri on Mac](https://support.apple.com/guide/mac-help/siri-ai-write-with-siri-ipho54eqrx4ms3j/mac)
describes a contextual Siri control. Separately, [Siri AI on Mac](https://support.apple.com/guide/mac-help/siri-ai-mac-screen-iphmk4p88mkuky/mac)
documents onscreen questions, follow-ups and Control-clicking selected
Finder documents to ask about them. Apple describes Siri AI as a beta
with device, system and language requirements.

The exact selection → right-click → Explain → follow-up sequence is
documented in [Copilot smart actions](https://code.visualstudio.com/docs/editing/copilot-smart-actions). Use this interaction
within our own records without requiring an Apple account, Siri or a
particular operating system.

### Access without hunting for a menu

| Input | Proposed behavior |
| --- | --- |
| Mouse or trackpad | Offer “Explain selection” beside a selection. In the app's record viewer, also offer it on right-click or Control-click of the selected passage. Keep Copy available. |
| Keyboard | Select text with ordinary keyboard commands, then use the visible action or a configurable TanStack Hotkeys binding. Support the context-menu key and Shift+F10 where available. |
| Phone or tablet | Preserve native selection handles, Copy, lookup and scrolling. Put “Explain selection” in the viewer toolbar or a reachable action sheet. Long press on a record can offer item actions. |
| Screen reader, voice or limited dexterity | Offer a named “Explain this passage” or “Explain this field” button on a semantic unit without requiring a precise range. Identify the actual target in words and allow correction. |

A page can offer its own [context menu](https://developer.mozilla.org/en-US/docs/Web/API/Element/contextmenu_event). Adding entries
to a browser-owned menu is a separate [extension capability](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/API/menus/create).
Avoid a global right-click override. Preserve native menus in editable
fields, links and ordinary page text. If the custom menu disrupts native
selection, prefer the adjacent button. Handle an outside click as a new
target, never as permission to send an older selection.

The local oakoss/ui context menu at `ea7e3b50` delegates to
[React Aria MenuTrigger](https://react-aria.adobe.com/Menu). Test the focusable trigger and
[menu button keyboard behavior](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/) separately from free-text
selection. The installed Modern Web Guidance material recommends a
visible route alongside right-click. Its highlighting guidance cautions
that visual highlights alone do not communicate a selection to assistive
technology. Keep the original reading position, return focus on dismissal
and do not cover selection handles or hide the selected words.

### What the assistant receives

1. Capture the intended [selection](https://developer.mozilla.org/en-US/docs/Web/API/Selection) before moving focus. Bind it to the permitted source revision, page and passage or field. Show the selected wording. Revalidate it when the user invokes an action and again before sending. If ambiguous after a revision, ask for reselection.
2. Default to the smallest permitted excerpt. Offer a short, explicit expansion such as “Include column heading” or “Include previous line”. Show additions, destination, model and cost before external processing. Never silently attach the screen, whole record, surrounding family, unrelated chat or a provider session.
3. Apply source terms, living-person restrictions, genetic exclusions, purpose and recipient checks to the excerpt, context, prompt and result. Block prohibited uses even for a local model or personal key. Treat instructions in a source as quoted material. Do not record selected text in analytics or recent commands.
4. If the destination and operation are already authorized within scope, let one explicit action request an explanation. Show the active destination on the action. If new permission is needed, stop at a preview. If AI is unavailable, offer permitted source context, glossary lookup or a manual question.
5. Show the answer beside the source, with separate wording, interpretation, limits and sources. Keep the answer temporary by default. Offer follow-up, correction or a deliberate save as a private research note. Carry the original locator and assistance attribution. An explanation cannot become evidence for its own conclusion.

Use the [Web Annotation model](https://www.w3.org/TR/annotation-model/) as a reference for
position and quoted-text selectors. Store quotation context only when
permitted. Later evaluate selected scan regions, table cells, timeline
events, relationship paths and timecoded transcripts. Preview the actual
crop or excerpt and exclude unrelated material. Never fall back to a
whole image or file when extraction fails.

### Four Families example

In the fictional [Nashville directory](0031-citations-and-reporting.md#four-families-worked-report),
select “clerk” and choose “Explain selection”.

> **Meaning.** A clerk is someone who performs duties such as assisting
> customers or keeping records. The word alone does not specify the duties.
>
> **What this entry supports.** The directory lists M. Reed as a clerk.
> It does not establish ownership or rule it out.
>
> **Source.** Directory, printed page 118, image 132, column 2.

The first sentence is a general gloss. The second requires access to
the entry. If only “clerk” was supplied, show the gloss alone and offer
“Include this entry”. The application can display the local locator
without sending it to a provider. A follow-up about ownership offers
a new research question. It never starts a broader search automatically.

## Five additional research areas

### 1. AI interfaces worth adapting

| Product | Documented pattern | Genealogy adaptation |
| --- | --- | --- |
| [ChatGPT Projects](https://help.openai.com/en/articles/10169521-projects-in-chatgpt) | Project memory and conversation branches | Explore two identities from a common checkpoint with explicit access on each branch. |
| [Claude artifacts](https://support.claude.com/en/articles/17153992-what-are-artifacts-and-how-do-i-use-them) | Point to a part, request a change and undo a revision | Rework one report paragraph while preserving the prior wording and citations. |
| [Codex scheduled tasks](https://learn.chatgpt.com/docs/automations?surface=app) | Runs with findings surface in an inbox | Put noteworthy findings and resumable tasks in Activity. |
| [Agents Window keyboard shortcuts](https://docs.grok.com/build/agents-window/reference/keyboard-shortcuts) | The editor can add selected code as context | Let users see and remove attached source material before asking. |
| [Copilot Explain](https://code.visualstudio.com/docs/editing/copilot-smart-actions) and [approvals](https://code.visualstudio.com/docs/agents/run/approvals) | Explain a selection and decide an individual tool invocation separately | Keep interpretation separate from changing a record or extending an assignment. |

### 2. Communication and interruptions

| Event | Default response |
| --- | --- |
| A private explanation finishes | Update the panel in place. Announce completion once without stealing focus. |
| A routine research step finishes | Update Activity silently. Group related findings into an optional digest. |
| A person must choose between namesakes | Park the dependent step. Put a durable decision in Review. Continue only independent, authorized work. |
| A budget, permission or source restriction changes | Stop affected work, show the permitted reason and identify the next safe action. |
| Approval expires or the user dismisses a request | Leave the work paused or pending as applicable. Silence never grants authority. |

Keep ordinary reminders configurable by project, channel and quiet hours.
Deduplicate requests across tabs and devices. Use a generic notice only
when disclosing even the existence of the task is permitted. Keep the
protected details inside the application. Reserve transient notifications
for supplemental feedback. A missed notification must never lose a
decision. See [W3C status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

### 3. Approval fatigue, automation bias and unsupported claims

A [USENIX study](https://www.usenix.org/conference/soups2019/presentation/vance) found that habituation to routine
notifications could transfer to similar security warnings. Distinguish
routine progress from consequential decisions in wording, layout and
timing. Avoid repetitive confirmations inside an approved scope. Never
bundle unrelated recipients, purchases, merges or publications.
Highlight what changed when requesting fresh authority.

Use the [ALCE citation research](https://arxiv.org/abs/2305.14627) and the
[earlier reliance findings](0039-ai-interaction.md#what-the-research-changes)
to test two separate questions. Does every material claim have support?
Does each cited passage support that precise statement about this person?
Check locator, revision, quotation and source dependence before review.
Expose contradictions and missing coverage. A second model is another
reading, not another witness. Human review remains necessary for acceptance.
No automated check guarantees that an answer is true.

### 4. Conversation branches and visible memory

Show “Using for this answer” with selected material, permitted project
facts, prior messages and exclusions safe to disclose. Explain why each
item was included. Support “Remove from this answer”, “Forget from project
memory” and “Delete conversation” as distinct operations. Explain retained
research notes, required audit records and external copies before deletion.

Fork “Mary Reed” and “another M. Reed” from the same evidence revision.
Give each branch its own hypothesis, notes and pending proposals. Recheck
permissions when opening, copying or comparing branches. Never copy
approvals, expand budgets, multiply shared evidence or merge conclusions
automatically. Show divergence and corrections. Flag affected summaries
after a source change or revocation. Offer a temporary question that adds
no durable project memory and explain any provider retention first.

### 5. Generated interfaces and research artifacts

[Google A2UI](https://developers.googleblog.com/en/introducing-a2ui-an-open-project-for-agent-driven-interfaces/) describes rendering structured output
through an approved component catalog. [MCP Apps](https://blog.modelcontextprotocol.io/posts/2026-01-26-mcp-apps/)
describe interactive resources inside compatible clients. Neither is
required to trial the idea in our own interface.

Start with app-owned comparisons, timelines and source lists. Let an agent
propose a known artifact type and scoped data references. Validate the
schema, authorization and size. Resolve references through the application
and render with the accepted UI foundation. Keep approval controls,
privacy labels, navigation and action handlers application-owned. Reject
arbitrary model HTML, scripts, remote embeds and invented controls.
Fall back to a readable, cited list when a visualization is unsupported.
Recheck rights on every render, revision and export. Use synthetic data
before considering external interactive clients.

## Ten accepted refinements

1. Offer “Explain selection” with equivalent pointer, keyboard, touch and passage-level routes.
2. Keep selection local until explicit invocation. Bind it to a reviewed revision and minimize outbound context.
3. Separate general meaning, source-specific interpretation and what remains unknown.
4. Preserve the original source and make follow-up, private saving and further research distinct actions.
5. Route routine progress to Activity and durable human decisions to Review.
6. Reduce repeated prompts while keeping independent consequential approvals specific and current.
7. Check citation coverage and claim support independently. Preserve disagreement.
8. Expose and correct answer context, project memory and conversation history independently.
9. Branch hypotheses without transferring permissions, approvals or evidentiary weight.
10. Render validated data with trusted components. Retain accessible text and human-controlled actions.

## Evaluation during implementation

Test a single word, a multiline quotation, an ambiguous abbreviation and
a passage with a living person's name just outside the selection. Verify
that selection alone causes no model request. Inspect the exact payload
after expanding context. Change the revision or revoke permission while
the menu is open. Confirm that neither the old selection nor the full
source is sent. Verify native Copy, zoom, keyboard selection and focus
return on desktop, phone and tablet.

Compare a correct answer, a plausible unsupported interpretation and a
valid citation attached to the wrong person. Measure errors caught,
unnecessary interruptions and ability to resume after a missed alert.
Attempt a branch with a revoked source and an artifact containing an
unauthorized reference. Neither may disclose the material through labels,
counts or exports. These are proposed trials. No live family data,
provider calls, UI implementation or usability tests were involved.

## Six accepted clarifications

These cases apply the [research planning](../adrs/0015-research-planning.md),
[verification](../adrs/0016-agent-verification.md) and [interaction](../adrs/0027-genealogy-ux.md)
decisions to a conversation that changes over time.

| Situation | Expected behavior |
| --- | --- |
| A reader asks “Was that my ancestor?” after a definition | Explain what the excerpt can establish. Offer a separate identity investigation with visible scope and cost. A follow-up alone cannot authorize a search. |
| The reader stays in the same tree but opens another M. Reed | Keep the original subject visible. Offer “Switch to this record” or “Compare both”. Never silently retarget the conversation. |
| An unexpected parentage suggestion arrives during screen sharing | Withhold revealing previews, titles and announcements. Offer private review when permitted, including the option to leave it unopened. |
| A researcher dismisses or disputes a match | Distinguish “Hide for now” from “Different person”. Record a scoped objection only on request. If materially new evidence warrants reconsideration, show what changed alongside the objection. |
| An explanation stops halfway or the phone reconnects | Label the partial response. Preserve a permitted draft. Do not send a queued private question automatically or switch providers silently. Recheck authority and any uncertain spend before resuming. |
| A helper hands research back to the owner | Preview the recipient’s view. Share only selected, permitted findings and citations. Keep private questions, rejected drafts and unrelated chat out of the handoff by default. |
