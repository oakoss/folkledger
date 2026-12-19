# Finding family, following evidence and resuming research

- Added to Git: 2026-12-18
- Outcome: [UX principles accepted](../adrs/0027-genealogy-ux.md)
- Follow-up: [Six UX comparisons, ten principles and five success criteria](0035-ux-discoverability.md)
- Related: [Kinship](../adrs/0006-relationships-and-kinship.md), [collaboration](../adrs/0007-family-collaboration.md), [research planning](../adrs/0015-research-planning.md), [mobile work](../adrs/0024-family-media.md), [transparency](../adrs/0025-genetic-genealogy.md) and [citations](../adrs/0026-citations-and-reporting.md)

A relative should be able to share a photograph without understanding
the evidence model. A researcher should be able to follow the inscription
to a disputed identity, inspect both readings and return to the same
photograph. Test whether both can use the same navigation.

## What informed the proposal

| Reference | Observation | Design question |
| --- | --- | --- |
| FamilySearch [landscape](https://articles.familysearch.org/hc/en-us/articles/57829641978651-How-do-I-use-the-Landscape-view-in-Family-Tree) and [descendancy](https://articles.familysearch.org/hc/en-us/articles/41007110810779-What-does-the-descendancy-view-do-in-Family-Tree) | A centered pedigree and an expandable descendant list support different directions of travel. | Can switching direction keep the same person and branch in view? |
| [FamilySearch family group trees](https://articles.familysearch.org/hc/en-us/articles/41489405404315-Can-I-share-access-to-living-and-confidential-people-in-Family-Tree) | A copied profile can have a different ID. | Can relatives find each other's authorized contributions without merging living people? |
| RootsMagic [People](https://help.rootsmagic.com/RM12/people-page.html) and [History](https://help.rootsmagic.com/RM12/history-view.html) | Person views update surrounding details. Recent people provide a way back. | Can Back restore the exact evidence, filter and scroll position too? |
| Gramps Web [charts](https://www.grampsweb.org/user-guide/tree/) and [tasks](https://www.grampsweb.org/user-guide/tasks/) | Charts share a center and can show a relationship path. Tasks can retain progress and attachments. | Can a question preserve the route, source and next action across sessions? |
| [TimeNets research](https://idl.uw.edu/papers/timenets) | Timelines depict changes in family structure over time. | Would a dated household view clarify who lived together without implying parentage? |
| [GOV.UK details guidance](https://design-system.service.gov.uk/components/details/) and [W3C navigation example](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/examples/treeview-navigation/) | Additional detail can be disclosed on demand. A tree widget adds substantial interaction requirements. | Can ordinary links and disclosure buttons handle most navigation? |

These sources describe patterns. The proposed labels, layouts and defaults
have not been tested with families or researchers.

## Proposed information architecture

**Superseded destination set.** Use the [accepted navigation](0076-release-review.md#4-organize-navigation-around-tasks).
The earlier labels below document the original proposal.

| Destination | First question | Further routes |
| --- | --- | --- |
| Home | Where did I leave off? | Resume, shared with me, recent people, contributions awaiting review |
| Family | Who is this and how are we connected? | People list, person, family groups, tree, timeline, relationship path |
| Research | What are we trying to establish? | Projects, questions, plans, evidence, conflicts, drafts, reports |
| Library | Where is the record or memory? | Sources, media, interviews, stories, collections, citations and permitted uses |
| Activity | What changed or needs attention? | Contributions, reviews, transfers, sync, assistant runs and recovery |

Keep the current tree, search, add action and account controls reachable
across destinations. Put access management in the tree menu and give
every share action a recipient preview. Home summarizes work in other
destinations. A report opened from a person and from Research is one
edition with two routes back. Test “Activity” against “Inbox” and whether
relatives look for photos under Library or Family.

## Fifteen accepted principles

1. **Start with intent.** Offer find a person, add a memory, import a tree or ask a question. An invited relative should land at the shared item with its contributor and allowed actions. Require no initial import, provider login or AI setup.
2. **Keep context visible.** Show the active tree, current person or question and acting role. Distinguish a private draft, a family contribution and an external change before editing. Label assistance and authorship.
3. **Make movement reversible.** Separate preview, open profile, center tree and set home person. Restore branch, zoom, filters, reading position and keyboard focus on Back. Reauthorize restored views and shared links. Keep names, sensitive questions and credentials out of URLs.
4. **Find people across views.** Search permitted names, variants, places, records and questions. Disambiguate namesakes with dates, places, relationships and tree labels. Explain the search scope and incomplete offline results. Offer recent items and optional shortcuts.
5. **Give each person a readable overview.** Lead with identity, family, life events and memories. Let readers follow a claim to its source and return. Separate family accounts, tentative identifications and reviewed conclusions. Offer a direct route to an unresolved question.
6. **Choose views by task.** Start with close family and a people list. Offer pedigree for ancestors, an expandable list for descendants and a path for connecting two people. Keep the selected person across views. Evaluate fan, hourglass, map and network views against specific tasks.
7. **Represent complex families faithfully.** Support multiple partners, parents and relationship types. Keep caregiving, adoption, biological, legal and sealing links distinguishable. Label the active path filter. Show households by date without inferring kinship. Keep optional temple actions scoped and authorized.
8. **Preserve orientation in large trees.** Expand a branch on demand, keep the focal person stable and offer return to focus. Distinguish repeated appearances of an ancestor from distinct people. Allow other authorized paths. Stop cycles, label truncated exploration and omit hidden path counts.
9. **Make charts optional.** Provide equivalent people, relationship and path lists with direct actions. Offer zoom, pan, expand and recenter controls without dragging. Use text as well as visual indicators. Keep focus visible and announce meaningful changes without reading the entire chart.
10. **Organize research around a question.** Show current finding, competing explanations, conflicts, work already attempted and the next useful check. Allow an inconclusive result. Keep scope, budget, permissions and stop conditions inspectable for delegated work.
11. **Keep evidence beside the decision.** Connect the claim, exact document region, reading, citation and reasoning. Compare alternatives without losing drafts. Separate acceptance, sharing and provider publication. Show changed evidence before approval.
12. **Disclose detail in layers.** Keep essential uncertainty, audience, consequential changes, costs and data transfers visible when relevant. Reveal evidence on request, then detailed provenance and editing controls. Allow pinning frequently used panels. Avoid permanent beginner and expert modes.
13. **Support interruptions.** Save permitted drafts, distinguish saved here from synced, and show paused or failed transfers in Activity. Resume at a meaningful step. Recheck access before replay and offer comparison when another person changed the same item.
14. **Keep control with the researcher.** Show assistant proposals separately from accepted work, with sources, actual progress, limits and what needs a person. Offer pause, stop, revise and safe undo where possible. Explain irreversible external effects before action.
15. **Protect the whole experience.** Apply permissions to counts, previews, recent items, labels, notifications, local caches and exports. Recheck on tree or account switch. Use a neutral unavailable state when identifying the cause would expose private work.

## Three journeys to test

### Find a parent's contribution

Open Shared with me, choose a parent's contributed photograph and inspect
its origin. The parent has a different identifier in another tree.
Offer to compare the permitted people or attach the photograph to a
local draft. Keep the source identity, attribution and disagreement.
Viewing, copying and editing are separate grants. If only viewing is
allowed, the relative can still enjoy the photo. No identity merge or
common deceased ancestor is required. This applies to contributions
shared with the application. It grants no access to private provider data.

### Follow the Nashville evidence

Use the [fictional directory](0031-citations-and-reporting.md#four-families-worked-report).
A family reader sees “M. Reed was listed as a clerk. Ownership is unresolved.”
“View source” shows the directory image and the index that expands the
initial. A separate “Compare readings” action reveals page and image numbers,
transcription, dependency, alternative identities and access history.

| Desktop workspace | Contents |
| --- | --- |
| Header | Current tree, question “Did M. Reed own the store?”, private draft and last save |
| Left | Plan, inspected sources, blocked license register and next check |
| Center | Directory image 132, printed page 118, highlighted row and accessible transcription |
| Right | Proposed wording, conflicting readings, citation and review actions |
| Return point | Resume the same row or return to the person and original branch |

On a tablet, keep the record and reasoning together where they fit and
collapse the plan. On a phone, show one step at a time with a persistent
question and a direct switch between record and draft. Preserve position
and unsaved permitted work. If the image fails, keep the transcription
available where authorized and show what could not be verified.

### Add a memory on a phone

Select photos, confirm audience and start a transfer. Return to Family
while it runs. When connectivity drops, show what was saved locally,
what arrived and what needs attention. If the browser suspends work,
offer resume on return. Recheck the destination and permissions before
retrying and avoid duplicate contributions. Uploading never implies
publication.

## Evaluation before choosing a layout

Use [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/) as the target. Check keyboard access,
reflow, visible and unobscured focus, alternatives to dragging, control
sizes and status announcements. Use native controls where possible.
The [ARIA tree view pattern](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/) describes hierarchical widgets.
A family with multiple paths may need a relationship list to convey the
same information. Test the experience with assistive technology.

1. Ask relatives and experienced researchers to group and name tasks such as finding a cousin, checking a citation, sharing a photo and reviewing access.
2. Give fresh participants a text-only menu. Observe first choice, backtracking and unaided completion before investing in a layout.
3. Test the three journeys on phone, tablet and desktop, including keyboard and screen-reader users. Ask who can see a draft, why ownership is uncertain and what changes after acceptance.
4. Repeat with two paths to one ancestor, a namesake, an empty tree, a stalled upload, a revoked invitation and a stale offline edit. Compare otherwise identical accounts with and without a hidden investigation. Treat disclosure as a blocker.

Start evaluation with close family, accessible lists, person preview,
one research question and the evidence comparison. Defer chart libraries,
default view, final labels and panel layout until the tasks are tested.
No prototype or participant evaluation has been conducted.
