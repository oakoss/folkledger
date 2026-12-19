# Follow a disputed identity through twelve family history journeys

- Added to Git: 2026-12-19
- Status: [Workspace direction accepted](../adrs/0028-design-system.md#everyday-workspace). The alternative navigation and journey details remain proposals.

**Proposed for review.** [Open the interactive wireframes](0079-wireframes.html)
in a browser. Use fictional entries only. The file runs locally with no
dependencies. Reset study or reload to discard changes. Actions opens a
searchable list of all twelve tasks. Start with ordinary navigation when
testing discovery.

[Product experience](../adrs/0047-product-experience.md) sets the goals.
[Release scope](../adrs/0046-first-release.md) controls delivery. These
screen groupings, labels and trials are proposals. This file is a research
artifact, separate from the application.

## One case, three people using it

A fictional 1910 Nashville census lists Thomas Bell as head and Alex Bell
as a boarder at 14 Pine Street. A copied tree describes Alex as a son.
Ruth's son Alex (1891) and Henry's son Alex (1893) are cousins. Their
grandmother is Rose. Jo recognizes the store in a family photo. Nothing
in that observation identifies the boarder.

- A new researcher wants to preserve a record without guessing.
- A frequent researcher wants to compare alternatives, revisit a failed
  search and repair an incorrect link.
- Jo wants to answer one question without creating a tree or sharing
  unrelated family details.

**Success** means a reader can retrieve the address and citation, see
the original role, explain what remains unknown and identify who supplied
the photo note. A justified unresolved finding is a valid endpoint.

## Proposed screen architecture

This is an open alternative to the [accepted five destinations](0076-release-review.md#4-organize-navigation-around-tasks).
In the wireframes, Family maps to Tree, Memories to Sources and Review
to Home for pending work and Family for contributions. Research stays
Research. Start maps to Home unless an invitation opens a permitted item.

Compare both sets in unaided sessions. Ask participants to locate a
person, find a photo and review a relative’s correction. Record first
choice, wrong turns and completion. Use the results to decide whether
to propose changing the accepted set.

| Destination | Owns | Keep in context |
| --- | --- | --- |
| Start or authorized invitation | Empty state, first person, import, practice or shared item | An invitation goes straight to its permitted item. Never require a tour or provider connection. |
| Family | Close family, equivalent people list, selected profile and timeline | Keep the selected person, branch and view when opening a record. Distinguish preview, open, recenter and change home. |
| Research | Question, plan, log, record viewer, citation and comparison | Keep source wording beside the proposed interpretation. Bring assistance to the current question. |
| Memories | Album, original, derivative, attribution and upload progress | Keep the original addressable. Show who may see each copy. |
| Review | Incoming contributions, identity decisions, changes and conflicts | Group related items by source or contributor. Preview each consequence and leave exceptions pending. |

Keep the active workspace, acting role, current subject and save state
visible. Actions finds commands. Person search finds permitted people.
AI runs only from an intentional request. Keep account preferences,
accessibility and help available from the shell. Show relationship research
from a profile and the optional manual FamilySearch handoff from the path.

On wide screens, keep source and proposed edits side by side. On a phone,
show source first and a clear route back from editing. A tablet should
preserve the active row through rotation and text enlargement. In the
working app, Back should restore focus, reading position, chart selection
and filters after rechecking access. The wireframe demonstrates stacked
panels and basic Back navigation only.

## Twelve journeys

The first column matches the Actions menu. A means personal alpha,
B private family beta and S stable-release verification. These are the
earliest useful trials. Optional paths remain optional. These labels identify trial stages.
R75 uses A–D for fictional families and A–E for release demonstrations.

| Task | Walkthrough | Wrong turn or interruption | What to verify |
| --- | --- | --- | --- |
| 1. Start a tree · A | Start a blank tree → enter a fictional first person with an approximate date → save a draft | Try saving without a name, then switch to the sample | Keep the first-person preview separate. Production must isolate practice and real trees. |
| 2. Review an import · A/S | Import a tree → inspect missing media → acknowledge the loss → review candidates | Cancel before accepting or try continuing without review | No automatic merge. Later test actual GEDCOM 7 and 5.5.1 files, original preservation and retry after interruption. |
| 3. Add a relative · A | Family → Add relative → existing Thomas or new person → private draft | Select an existing person and enter another name | Resolve ambiguity first. A tentative parent stays outside confirmed kinship. Later edit and undo a saved role. |
| 4. View a timeline · A | Open Alex → distinguish birth, family note and tentative address → check census → Back | Switch cousins before opening evidence | Dates and parent identify the selected cousin. The address cannot silently move with selection. |
| 5. Explore family · A | Switch chart to list → choose Henry's Alex → return to Family | Use only keyboard or zoom, without dragging | Reach the same people and actions. Check focus, selected branch and reading order. |
| 6. Cite the census · A | Review record → compare boarder with son → cite address only → inspect log | Decline to choose either Alex | One household citation survives. No invented parentage or duplicate Alex. |
| 7. Compare identities · A/B | Tentatively link Ruth's son → inspect his timeline → undo the link → keep unresolved | Discover that the other cousin also fits | Preserve both profiles, the household citation and later contributions. Trial a dependent correction separately. |
| 8. Research a question · A | Log a missing issue → plan another search → optionally preview a suggestion → dismiss | AI is off, incorrect or its inputs have changed | Missing coverage differs from a failed match. Recheck any proposal before execution. |
| 9. Review a contribution · B | Review → try invitation → Jo submits a note → owner accepts only that note → revoke → retry invitation | Jo exits without submitting or the invitation expires | An unsent draft stays private. Previously retained material is explained. Verify server enforcement separately. |
| 10. Identify a photo · A/B | Memories → simulate a crop → inspect original → review sharing | A relative recognizes the building but cannot name the person | Retain the original and contributor. Do not infer identity from the building. |
| 11. Prepare a FamilySearch handoff · A, optional | Timeline → review relationship path → compare namesakes → preview summary | Provider unavailable or duplicate unresolved | Show evidence at each step. Keep private copies distinct. No inferred eligibility, reservation or automatic transfer. |
| 12. Continue on another device · B/S | Memories → check uploads → reconnect → inspect desktop preview → keep both captions | Phone loses signal and another user edits the caption | Distinguish local draft, transferred bytes, server receipt and outstanding review. Later verify actual file integrity and retry. |

### Transitions worth testing together

1. **Manual investigation.** Start with the sample. Cite the address,
   deliberately choose the wrong Alex and undo. Check both timelines.
   Ask a second reader to describe what is known without prompting.
2. **Contribution after correction.** Invite Jo directly to the photo.
   Accept only the note, revoke access and replay the old invitation.
   Verify separately that private names, previews and activity stay hidden.
3. **Interrupted assistance.** Start a suggestion, change the source or
   revoke access, then try to apply the old proposal. Require fresh review
   or deny access. Repeat manually, through a scoped assistant and through
   an unattended job only when enabled. These execution paths require
   implementation.
4. **Handoff.** Restore an authorized archive into an independent installation.
   Have another reader trace the finding to sheet 4. Compare omissions in
   the GEDCOM loss report. Keep the manual provider summary separate.

## Proposed design critique for the Bell case

The [first identity studies](0083-doop-trial.md#three-visual-identities)
hold layout constant to compare brands. On desktop and phone the heading
asks which Alex lived at the address. The panel compares “Boarder” with
“Son” without showing either cousin. Those labels concern a relationship
to Thomas. They cannot identify the person on their own. “Save for review”
also leaves the reader guessing what will change.

### Direction for the next trial

The owner chose “Quiet, modern research desk with subtle heritage details”
and “Both cousins side by side with the source one tap away”. The
[six-screen trial](0083-doop-trial.md#interactive-bell-prototype) now
serves as the reference. The original brief below records the proposed
details and the behaviors to test.

**Which Alex Bell lived at 14 Pine Street?** Keep the address, Nashville,
1910 and “Identity unresolved” visible above the comparison. Use equal
columns with shared row labels. Distinguish the cousins by parent and year
even when the names match.

| Candidate detail | Alex Bell · Ruth’s son | Alex Bell · Henry’s son |
| --- | --- | --- |
| Birth year | 1891 | 1893 |
| Link to 14 Pine Street | Unconfirmed | Unconfirmed |

Give “View 1910 census” a single, visible control shared by both columns.
The highlighted entry is evidence about the household. Placing it under
one cousin would suggest a match. Show “Boarder” from the census and “Son”
from the copied tree with their sources. Neither term resolves identity.

- **Desktop.** Open the record beside the comparison if space allows.
  Keep both names visible and the census line, literal transcription
  and citation together. Closing returns focus to the source control.
  Show who supplied each claim and where the copied tree lacks support.
  [FamilySearch Source Linker](https://www.familysearch.org/en/help/helpcenter/source-linker-learning-center)
  illustrates in-place inspection. Follow the [Smithsonian transcription guidance](https://transcription.si.edu/instructions/transcribe)
  by preserving the original wording separately from interpretation.
- **Phone.** Start with the same two columns. Put the field label above
  each pair of values. At large text sizes, stack each pair with its
  parent and year repeated. Never truncate the distinguishing facts.
  One tap opens a full-width record at the relevant line. Return to the
  same comparison position. Preserve zoom when reopening the record.
- **Action.** Try “Cite address only” with “Neither cousin will be linked.”
  Preview the saved citation and offer undo. Ask what will change before
  the reader acts. [GOV.UK button guidance](https://design-system.service.gov.uk/components/button/)
  recommends describing the action in the label.
- **Visual hierarchy.** Start with system sans, aligned numerals, fine
  dividers and quiet navigation. Trial Stone and teal from the design
  research. Give the type, paper and handwriting of the actual source
  room to provide historical character. Keep simulated parchment out of
  the controls. Reserve expressive type for family narratives. Use a
  text label alongside any color that conveys status. Compare
  [Carbon’s two typography treatments](https://www.carbondesignsystem.com/building-blocks/foundations/typography/overview).

Keep the original screen as a baseline. Test journey 6 without revealing
button names. Can a reader distinguish the cousins, find “Boarder” in one
action, explain why identity is open and cite the address without assigning
it to either cousin? Include a missing image and a keyboard-only return.
The [desktop and phone trial](0083-doop-trial.md#bell-research-desk) exercises the interaction. Participant testing remains open.

### Eight questions for the next trial

Keep the fictional data and working brand fixed. Start with the comparison.
Test the closed, source-open and citation-preview states on desktop and
phone. Neither cousin starts selected. If the source is hard to find, test
a record-led alternative against the same missing citation and unresolved
outcome.

| Area | What to try | What to observe |
| --- | --- | --- |
| Visual hierarchy | Use [Carbon’s product and editorial typography](https://www.carbondesignsystem.com/building-blocks/foundations/typography/overview) to distinguish tools from stories. Give prose a [comfortable line length](https://practicaltypography.com/line-length.html). | Does the reader notice the disputed line before the brand, title or navigation? |
| Professional tools | Let navigation recede as in [Linear](https://linear.app/now/behind-the-latest-design-refresh). Show common actions beside the selection and expose the same commands through a [Raycast-style action panel](https://manual.raycast.com/keyboard-shortcuts). | Can a relative find the citation with a tap and a frequent researcher do it from the keyboard? |
| Dense information | Follow [USWDS tables](https://designsystem.digital.gov/components/table/). Align birth year, parent and supporting source. At narrow widths repeat the field labels alongside each value. | Can readers tell which cousin a date belongs to with long names, missing dates and enlarged text? |
| Research workspaces | Model a [Zotero annotation](https://www.zotero.org/support/pdf_reader). Make the cited quotation reopen the corresponding region. | Does returning restore the same row, zoom and working note? |
| Historical material | Separate the image, [literal transcription](https://transcription.si.edu/instructions/transcribe) and interpretation. Show a legible transcript when the image is unavailable. | Can readers distinguish the recorded word from a relative’s interpretation and see what they cannot verify? |
| Genealogy | Combine [Source Linker’s in-place details](https://www.familysearch.org/en/help/helpcenter/source-linker-learning-center) with a preview of which facts would survive a [merge](https://gramps-project.org/wiki/index.php/Merging_People). Keep merging outside the citation action. | Can the address be cited without identifying Alex or creating a relationship? |
| Interaction | Make [system status visible](https://www.nngroup.com/articles/ten-usability-heuristics/) and scope [undo](https://developer.apple.com/design/human-interface-guidelines/undo-and-redo) to the specific action. | Can the reader tell a local draft from a saved citation and reverse a wrong link without losing Jo’s note? |
| Distinctive design | Follow [Anthropic’s subject-led design guidance](https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/frontend-design/SKILL.md). Hide the logo and color. Keep the original line, quotation and competing claims visible. | Can someone tell what is being investigated and why? If only the title gives it away, reconsider the layout. |

Use the [design tool review](0083-doop-trial.md#design-skills-for-the-next-trial)
to prepare the brief and critique. A screenshot can reveal a missing
candidate. Only an interactive test can show whether someone can return
to the correct record after opening a cousin.

## Validation plan

Use goal-based prompts without giving participants button names, following
[moderated usability testing guidance](https://www.gov.uk/service-manual/user-research/using-moderated-usability-testing).
Withhold the Actions index as a facilitator hint until someone gets stuck.
Allow participants to discover it themselves. Rotate the starting screen
to avoid teaching every task through the same route.

| Prompt | Observe | Reject the design if |
| --- | --- | --- |
| “Save what this census tells us without guessing who Alex is.” | First choice, source wording, explanation of certainty | The flow requires a person match or adds a parent. |
| “You picked the wrong cousin yesterday. Fix it without losing Jo's note.” | Recovery path, preview, surviving evidence | Undo silently removes a separate contribution. |
| “Your relative asks if you know this building. What can they see when you reply?” | Predicted audience before sending, then actual recipient view | A draft leaks or sharing grants wider access. |
| “Your phone went offline. Can you leave the archive and finish at home?” | What the participant believes is saved and where | A local-only draft looks safely transferred. |

Recruit first-time relatives and experienced researchers, including older
adults and assistive technology users. Record unaided completion, first
wrong turn, assistance, error recovery and explanation of consequences.
Compare time only among correct outcomes. Test touch, keyboard, voice,
screen readers, enlarged text and narrow widths. Use the
[W3C reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) and
[dragging alternatives](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html)
guidance when evaluating charts and lists.

## What was exercised

Local Chrome automation using Playwright opened all twelve views at 320
and 1280 CSS pixels. Neither run detected document-level horizontal overflow.
Both exercised the missing-media warning, citation, tentative link and undo,
suggestion preview, invitation, submission, revocation and upload conflict.
The narrow run also covered the first-person preview, people list, relative
draft, timeline, manual summary and Escape in Actions. Temporary page
changes confirmed that forced overflow and an exposed guest Actions control
were detectable.

This verifies simulated transitions only. The study uses one in-memory
session, switches roles for demonstration, previews a sample import and
uses placeholders for media. It has no actual permissions, GEDCOM parser,
durable storage, AI, network transfer or provider integration. It cannot
establish real device continuity or usability. No participant trials,
screen-reader sessions or native mobile tests have been conducted.
