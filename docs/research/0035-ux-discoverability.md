# Finding the right action without losing your place

- Outcome: [Experience principles, criteria and UI foundation accepted](../adrs/0027-genealogy-ux.md)
- Reviewed: 2026-12-18
- Related: [15 UX principles](0034-genealogy-ux.md#fifteen-accepted-principles), [kinship](../adrs/0006-relationships-and-kinship.md), [privacy](../adrs/0008-authorization-and-privacy.md) and [citations](../adrs/0026-citations-and-reporting.md)

“I want it to feel almost second nature when using the app. I don't want
users having to do multiple clicks to explore to find what they are
looking for.”

Give people a direct route from what they see to what they want to do.
Test one activation for frequent exploration from a visible item, with
an equally direct return. Count taps, keyboard actions and wrong turns.
Keep deliberate review for consequential changes. These are design
targets based on published material. No user sessions, application trials
or benchmarks have been conducted.

## Ten accepted experience principles

1. **Progressive disclosure.** Show common actions first. Keep material uncertainty, scope, cost and audience visible at the decision.
2. **Discoverability.** Give every authorized action a labeled route using ordinary words. Explain prerequisites when safe to disclose.
3. **Sensible defaults.** Let someone record a memory or start a question without configuring views, integrations or automation.
4. **Contextual assistance.** Offer examples and explain unfamiliar terms in place. Keep the draft and position.
5. **Multiple interaction paths.** Offer visible controls, guided steps and shortcuts to the same operation with the same checks.
6. **Personalization.** Allow explicit pins, saved views and panel arrangements. Keep navigation stable and provide a reset.
7. **Forgiving interactions.** Preview changes, save permitted drafts, support undo and explain when reversal is limited.
8. **Consistency.** Give preview, open, edit, accept, share and publish distinct meanings throughout the application.
9. **Optional AI.** Keep a complete manual route for research, comparison, citation and reporting. Declining AI leaves work intact.
10. **Inclusive accessibility.** Design for different abilities, languages, familiarity, input methods and screen sizes without age-based modes.

## Six areas of research

### 1. Genealogy navigation

| Product | Documented pattern | Proposal to test |
| --- | --- | --- |
| [Ancestry](https://help.ancestry.com/hc/en-us/articles/53933347829779-Navigating-an-Ancestry-Family-Tree) | Tree orientation, person search and relationship labels | Keep “Find in this tree” and “How are we related?” visible. |
| [MyHeritage](https://www.myheritage.com/help/en/articles/12852432-what-are-the-myheritage-tree-views-and-how-can-they-be-useful-for-me) | Family, pedigree, fan and sortable list views | Find a namesake by place and date in a list and carry the selection into the tree. |
| [FamilySearch](https://articles.familysearch.org/hc/en-us/articles/41242469134875-The-new-landscape-and-portrait-views-in-Family-Tree) | A side sheet previews details. The full profile brings sources into editing. | Preview without recentering. Put evidence beside a correction. |
| [Family Historian](https://www.family-historian.co.uk/help/fh8/focuswindow.html) | The focus person anchors partners, children, parents, siblings, ancestors and descendants. | Show who is in focus and whose relationship is being described. |
| [Gramps Web](https://www.grampsweb.org/user-guide/tree/) and [RootsMagic](https://help.rootsmagic.com/RM12/history-view.html) | Relationship paths and recent people | Restore the branch and exact occurrence of a repeated ancestor. |

Ancestry observations use indexed text from the help article because direct
retrieval failed. The other products were also reviewed through documentation.

| Starting point | One direct action | Expected result |
| --- | --- | --- |
| Visible relative in a chart | Select their name | Preview family and key dates without moving the chart |
| Person overview | Select a listed parent | Open that parent with the previous person one Back action away |
| Supported claim | Choose “View source” | Show the referenced row or a chooser if several sources apply |
| Disputed claim | Choose “Compare readings” | Show alternatives and reasoning without opening a source first |
| Home contribution card | Select a parent's shared photo | Open the photo and attribution without reconciling tree IDs |
| Home resume card | Choose “Continue” | Restore the question, draft and last permitted evidence position |

Keep the same main action in a consistent place. Give distinct actions
distinct labels, including “Center tree” and “Set home person”. Avoid
icon-only menus for frequent tasks. On narrow screens keep the primary
action visible and let less frequent tools share a labeled menu.
Recheck authorization on every route including Back.

### 2. Research workspaces

- [Zotero](https://www.zotero.org/support/pdf_reader) links annotations in notes back to the PDF page. Give a transcription a “Show on record” action with a return to the same draft. Recheck the anchor if the scan changes.
- [Obsidian](https://help.obsidian.md/plugins/workspaces) saves layouts with open tabs and sidebars. Separate the question, selected evidence, draft and next check from device-specific panel widths. Restore only authorized material.
- [Notion](https://www.notion.com/help/views-filters-and-sorts) supports per-view properties and personal or shared filters. Default to “Save my view”. Preview recipients before sharing a view. A filter cannot grant access.

For the [Nashville example](0034-genealogy-ux.md#follow-the-nashville-evidence),
keep “Ownership unresolved” beside the finding. Put “View source” and
“Compare readings” directly on the claim. Use a focused page on a phone
or an adjacent pane on a wide screen. Let readers skip straight to the
depth they need. [Progressive disclosure guidance](https://www.nngroup.com/articles/progressive-disclosure/) cautions against
deep nesting and emphasizes descriptive controls.

### 3. Large trees and rendering

Authorize and bound the relationship query before layout. Keep hidden
relatives out of geometry, placeholders and counts. Give each visible
occurrence a path and a link to its person. Never create a second tree
record to draw a repeated ancestor. Keep equivalent list actions available.

| Candidate | Experiment | Key risk |
| --- | --- | --- |
| [family-chart](https://github.com/donatso/family-chart) and [D3 hierarchy](https://d3js.org/d3-hierarchy/hierarchy) | Compare a genealogy chart with an original pedigree. D3 hierarchy nodes have one parent in the displayed hierarchy. | Losing multiple paths or relationship roles in the projection |
| [ELK Layered](https://eclipse.dev/elk/reference/algorithms/org-eclipse-elk-layered.html) and [elkjs](https://github.com/kieler/elkjs) | Compute positions and routes in a browser worker for complex families. | Moving the focal person or changing reading order on expansion |
| [React Flow](https://reactflow.dev/learn/advanced-use/performance) | Evaluate branch collapse and [keyboard support](https://reactflow.dev/learn/advanced-use/accessibility) for interactive cards. | Forcing users to tab through every edge |
| [Sigma.js](https://www.sigmajs.org/) | Consider WebGL for dense association networks if needed. | Unreadable labels or failed graphics acceleration |

Start with a list and a bounded close-family view. Compare simple HTML
and SVG with a genealogy library before considering a general graph
renderer. No dependency selected.

Use the [release workloads](0075-first-release.md#11-set-measurable-operating-targets)
of 1,000, 10,000 and 50,000 people with identical visible branches.
Keep 100,000 people as a separate stress test outside the release criteria.
Separately vary visible occurrences, sibling count,
pedigree collapse, long names and conflicting links. Measure time to
first usable selection, expansion latency, memory, focus retention and
wrong-person selections on a modest phone and desktop. Revoke access
during layout and discard stale results. These sizes are test inputs.

### 4. Commands and efficient repeat work

[Obsidian’s palette](https://help.obsidian.md/plugins/command-palette) supports fuzzy search, pins and shortcut discovery.
The [CommandMaps studies](https://hci.cs.umanitoba.ca/assets/publication_files/2012-CHI-CommandMaps.pdf) found faster selection for experienced
participants in the tested spatial interface. Test stable placement and
user pins in genealogy. Keep visible controls available without shortcuts.

#### TanStack Hotkeys

Use TanStack Hotkeys for application shortcuts.
[A27](../adrs/0027-genealogy-ux.md) selects TanStack Hotkeys. Trial the [React adapter](https://tanstack.com/hotkeys/latest/docs/framework/react/guides/hotkeys). The [repository](https://github.com/tanstack/hotkeys) identifies an
MIT license. This review tested no package version. Record the adapter
version and binding conflicts alongside the first keyboard trial.

- Define each action once with a stable ID, plain label, synonyms, permitted context and handler. Use it for buttons, command search and shortcuts. Group search results by people, records and actions. Choosing “Merge people” opens comparison with the usual authorization and review.
- Use [scopes](https://tanstack.com/hotkeys/latest/docs/framework/react/guides/hotkeys-provider-and-scopes) for the tree, viewer, editor and dialogs. Give dialogs exclusive handling where needed. Escape closes only the active layer and returns focus. A selection behind a dialog must never change.
- The documented [automatic input behavior](https://tanstack.com/hotkeys/latest/docs/guides/inputs-and-browser-defaults) lets some modified shortcuts fire in text boxes. Explicitly exclude typing from unrelated commands. Limit tree keys to a focused tree. Test transcription, accented names, input composition, screen readers and dictation. Preserve native editing, undo, zoom and browser navigation.
- Offer a searchable shortcut reference with platform labels, [recording and conflict checks](https://tanstack.com/hotkeys/latest/docs/framework/react/guides/hotkey-recording), disable, remap and reset. Avoid global single-character shortcuts. Follow [WCAG shortcut guidance](https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts.html) and [keyboard interaction guidance](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/).
- Try a modifier shortcut for command search and scoped shortcuts for previous or next record, compare readings and return to draft. Check browser and assistive technology conflicts before choosing defaults. Do not bind direct merge, deletion, acceptance or publication. Clear stale commands and protected history on context changes.

#### Oakoss UI foundation

Reviewed the local `oakoss/ui` checkout at `ea7e3b50` on 2026-12-18.
Its README, ARCHITECTURE.md and `packages/ui/registry.json` describe a
shadcn registry of React Aria Components and Tailwind CSS v4 source.
Copy only needed items from a pinned release. Keep their
source, styles, assets and license notices with the application. Self-hosted
installations should work without contacting the registry at runtime.
Review upstream changes against local edits before updating.

| Reuse candidate | Responsibility in the genealogy application |
| --- | --- |
| Command dialog, search field and keyboard labels | Supply permitted results, action names, current bindings and focus return. |
| Sidebar, sheet, tabs and resizable panels | Preserve the selected person and draft across layouts. Keep private identifiers and research state out of layout cookies. |
| Data table, filters and contextual help | Provide people and evidence lists with direct links to records and understandable explanations. |
| Text and date fields | Preserve original wording, uncertain ranges and historical calendars even when a value cannot be entered as a single date. |

The local `packages/ui/src/components/ui/navigation/sidebar-provider.tsx`
defines a Command+B or Ctrl+B listener. If TanStack Hotkeys owns this
action, set `keyboardShortcut={false}` on the provider. Render the active
binding from the shared action definition. Leave widget navigation to
React Aria. Test that one press toggles once, remapping removes the old
binding and typing or opening a dialog never toggles the sidebar.

Keep pedigree layout, relationship semantics and evidence review in the
genealogy project. Test composed workflows with keyboard, screen readers,
forced colors and reduced motion. This was a source review only.

### 5. Onboarding, empty states and recovery

Offer the next useful step where someone encounters a problem. Draw on
[Carbon empty states](https://www.carbondesignsystem.com/building-blocks/core/patterns/empty-states), [GOV.UK question guidance](https://design-system.service.gov.uk/patterns/question-pages/),
[form error guidance](https://design-system.service.gov.uk/components/error-message/) and [W3C guidance on going back](https://www.w3.org/WAI/WCAG2/supplemental/patterns/o4p02-back-undo/).

| Situation | Message | Action |
| --- | --- | --- |
| Empty tree | “Start with someone you know.” | Add a person or import a tree |
| Invitation | “You can view this photograph.” | Open the shared item without a tour |
| Filtered list | “No people match these filters.” | Review or clear filters |
| Offline search | “Results include only records on this device.” | Retry online |
| Ambiguous date | “Does 03/04/1904 mean March 4 or April 3?” | Choose or preserve the wording as unresolved |
| Interrupted upload | “Two photos arrived. One is waiting to resume.” | Resume only the pending transfer |
| Conflicting edit | “Another change was saved while you were editing.” | Compare both versions and retain the permitted draft |
| Revoked or invalid link | “This item is unavailable.” | Return to authorized work without confirming private content |

Preserve entries through correctable errors. Distinguish search failure
from an empty result and both from negative genealogical evidence.
Explain limits on recalling an external copy before sending it.

### 6. Older adults and less experienced relatives

[W3C’s older user guidance](https://www.w3.org/WAI/older-users/) covers vision, dexterity and memory.
Test readable names and dates, plain-language kinship, generous spacing,
persistent labels, visible focus, predictable Back, captions and alternatives
to dragging, hovering and fine pointing. Offer text and spacing preferences
independently of age and technical experience.

Try 44 CSS pixel targets for frequent touch actions as a product goal.
[WCAG 2.2 AA target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum) specifies 24 by 24 CSS pixels with exceptions.
Test [reflow at 320 CSS pixels](https://www.w3.org/WAI/WCAG22/Understanding/reflow) for forms, lists and controls. Provide
an equivalent relationship list for two-dimensional diagrams.

## Five accepted success criteria

Use fictional families. Invite first-time relatives and frequent researchers,
including older adults and people using assistive technology. Record results
by experience and device. Include keyboard, touch, voice and high zoom.

| Question | Trial | Evidence to collect |
| --- | --- | --- |
| Can someone discover it? | Find a parent's shared photo without a tour or command search. | First choice, actions, wrong turns and assistance |
| Can someone understand it? | Explain who can see a correction and what the source establishes. | Correct explanation of audience, uncertainty and consequences |
| Can someone use it without prior training? | Record an approximate birth date with original wording and a citation, with AI off. | Unaided completion, lost wording and incorrect certainty |
| Can an experienced user perform it efficiently? | Cite a household, change one locator and revisit the record with and without shortcuts. | Time, repeated entry, unintended edits and accuracy |
| Can someone recover from a mistake? | Undo a batch after a separate contribution, then resume on another device. | Later work preserved, no duplicates, restored context and no privacy leak |

Treat unauthorized disclosure, unannounced publication and silent loss
of evidence as blockers. Establish timing and completion targets after
observing a baseline. Keep labels, chart renderer and shortcut bindings
open until tested.
