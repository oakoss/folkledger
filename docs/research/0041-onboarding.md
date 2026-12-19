# Help people learn while doing family history

- Outcome: [Principles accepted](../adrs/0030-onboarding.md)
- Follow-up: [Command palette, guidance and eight accepted refinements](0042-guided-discovery.md)
- Reviewed: 2026-12-18
- Related: [UX and discovery](0035-ux-discoverability.md#5-onboarding-empty-states-and-recovery), [design](../adrs/0028-design-system.md) and [AI assistance](../adrs/0029-ai-interaction.md)

## The first useful action

A relative with a photograph, an experienced researcher with a GEDCOM
file and a person invited to inspect a transcription may all be new to
the application. Expertise varies by task. Let someone ask for guidance
on citations while using shortcuts everywhere else.

| Arrival | First useful action | What can wait |
| --- | --- | --- |
| Invitation to inspect a photograph | After access checks, open the photograph and show what the recipient can do. | Creating a tree or identifying relatives |
| Empty personal workspace | Offer “Add someone”, “Import a tree” and “Try an example”. Also make starting with a memory or question easy to find. | Entering living relatives, choosing a home person or connecting services |
| Existing tree file | Preview the import privately. Explain one unmapped field and show what would remain unresolved. | Applying changes or resolving all duplicates |
| Returning researcher | Offer to resume the last permitted question with the next unfinished step. | New feature announcements |
| New family helper | Open the assigned comparison and show who will receive a proposed correction. | Learning the owner's entire workspace |

Keep installation and administrator setup separate from joining a family.
After sign-in, preserve the intended destination only while authorized.
An expired invitation must not expose the person's name or the item title.

## Findings and limits

| Reference | What to borrow |
| --- | --- |
| [FamilySearch first steps](https://www.familysearch.org/en/gettingstarted/create-family-tree) | Teach through a concrete family task. Provide a route for people who know little or prefer to keep their own family private. |
| [Gramps example tree](https://blog.gramps-project.org/wiki/index.php/PseudonymTree.gramps) | Use predictable relationships to practice charts and filters. Create original fictional examples. |
| [Apple onboarding](https://developer.apple.com/design/human-interface-guidelines/onboarding) and [TipKit](https://developer.apple.com/videos/play/wwdc2024/10070/) | Attach optional instruction to the relevant control and respect dismissal. A web implementation can use simple local rules. |
| [W3C consistent help](https://www.w3.org/WAI/WCAG22/Understanding/consistent-help.html) and [context-sensitive help](https://www.w3.org/WAI/WCAG22/Understanding/help) | Keep repeated help mechanisms in a consistent relative order. Offer field-specific examples. These are separate criteria at levels A and AAA respectively. |
| [Microsoft Tell Me](https://support.microsoft.com/en-us/office/do-things-quickly-with-tell-me) | Match a description of a task to a command. Show where it lives so the next use is easier. |
| [VS Code settings](https://code.visualstudio.com/docs/configure/settings) | Distinguish personal preferences from choices that apply only within a workspace. Keep family members' layouts independent. |

These patterns inform the decision. Their effectiveness for genealogy
requires trials with people of different experience levels.

## Fifteen accepted principles

### Onboarding

1. **Honor the arrival.** Open the authorized destination directly. Never place a mandatory tour or expertise questionnaire in front of a shared item.
2. **Start with a useful result.** Let people save a private observation, ask a question, add a person or preview an import without configuring AI, billing or provider accounts.
3. **Offer safe practice.** Use a clearly labeled, resettable fictional family isolated from real trees, search, suggestions, exports and outbound actions. Allow immediate exit.

### Guided learning

4. **Teach the current task.** Explain one choice at a time beside the real control. Make guidance optional, resumable and available again from Help.
5. **Teach judgment.** Demonstrate why a record can support an observation while leaving identity unresolved. Treat an informed decision to defer as success.
6. **Respect interruptions.** Preserve permitted work when guidance closes. Resume from the actual task state after checking access. Never replay a completed action to advance a lesson.

### Contextual help

7. **Separate three needs.** “What does this mean?” opens a definition. “Show me how” points to an action. “Ask about this record” invokes the accepted AI controls. Keep definitions and instructions available without AI.
8. **Make help accessible.** Keep Help in a predictable position. Support touch, keyboard, screen readers, zoom and translated labels. Avoid hover-only instructions and preserve focus and reading position.
9. **Explain recovery.** Show safe prerequisites and what to do next. Distinguish unavailable, offline and incomplete results when permitted. Offer local essentials offline and avoid revealing restricted items.

### Feature discovery

10. **Find actions by intent.** Match ordinary terms and synonyms in command search. Separate actions, help and record results. Preview the destination, menu path and available shortcut.
11. **Share action definitions.** Use stable action identifiers, localized names and eligibility checks across menus, shortcuts and guides. Resolve the live control on each screen. Recheck permission when acting. Help cannot confer tool access.
12. **Keep tips quiet.** Offer at most one relevant optional tip at a time. Suppress it after successful use or dismissal. Provide “Hide tips” and a way to revisit features. Keep safety information independent.

### Personalization

13. **Let people choose.** Support pins, saved views, density and shortcut preferences while keeping navigation stable. Avoid assigning a permanent skill level or rearranging controls based on behavior.
14. **Scope preferences visibly.** Keep device layout and tip state local to the signed-in profile by default. Keep personal saved views private within the tree. Separate optional synchronization from sharing. Recheck access before displaying saved labels.
15. **Make reset predictable.** Offer separate resets for tips, layout and shortcuts with a preview of effects. Preserve research, access controls, consent and AI authority. Avoid storing sensitive help queries or inferring family interests.

## A first citation in the fictional Nashville directory

A reader types “Where did I find this?” in action search. Return
“Cite this entry” with its location and a “Show me” action. On a narrow
screen, reveal the equivalent action in the record menu. Do not submit
anything. Preserve the entry and the user's draft.

The reader sees “Printed page” and “Image number”. Help explains that
page 118 is printed on the directory and image 132 identifies the scan.
The reader saves a private citation to the M. Reed entry without deciding
whether this person is Mary. On the next entry, the same action remains
in place without the introductory tip.

## Evaluation and sequencing

Start with direct entry, local definitions, searchable actions, quiet
tips, one practice case and reset controls. Defer a course builder,
automatic personalization and cross-device lesson history until trials
show a need. No new service or behavioral tracking is assumed.

Compare a short guided task against the same task with ordinary labels
and on-demand help. Use a different entry for an unaided repeat visit.
Measure successful completion, wrong-person attachments, ability to
explain who can see a change, time to find the action again and unwanted
interruptions. Count a correct unresolved judgment as success.

Test a phone invitation, keyboard-only citation, screen reader navigation,
revoked access during guidance, reset on a shared device and offline
recovery with AI disabled. Check that practice data never appears in real
work and a dismissed tip stays dismissed. These trials have not run.
