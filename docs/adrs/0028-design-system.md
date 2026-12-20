# Keep family records recognizable across views and devices

- Status: Accepted
- Date: 2026-12-18
- Related: [Genealogy UX](0027-genealogy-ux.md), [privacy](0008-authorization-and-privacy.md), [preservation](0010-portability-and-preservation.md) and [reporting](0026-citations-and-reporting.md)

## Context

A photograph, tree, evidence table and printed report may all describe
the same person. Readers need a consistent way to recognize them, follow
relationships and distinguish recorded information from interpretation.
Names may be uncertain, records may disagree and some material may be
private even when the person is visible.

## Decision

Adopt the [15 design principles](../research/0036-design-system.md#fifteen-accepted-design-principles)
and [eight refinements](../research/0038-design-review.md#eight-accepted-refinements)
with the eight clarifications below. Keep oakoss/ui as the foundation,
shadcn React Aria as the fallback and TanStack Hotkeys for application
shortcuts under [ADR 0027](0027-genealogy-ux.md).

### Folkledger identity

Adopted 19 December 2026. Use **Folkledger** with the **Heritage** visual
identity, forest green (`#153E34`), custom serif lettering and the
simplified oak favicon. Use the same name on invitations, in the
installed app and on reports.

- The [open oak](../design/identity/open-oak.svg) joins the branching tree to the
  gutter of an open book. It suggests both family ties and the records
  behind them without repeating the initial beside the name.
- Use the [wordmark](../design/identity/folkledger.svg) with its redrawn F and
  adjusted spacing. Keep the custom lettering for the name. Use ordinary
  text for headings, records and controls.
- Use the [simplified oak](../design/identity/oak-small.svg) for the favicon.
  [Study 06](../research/0084-name-screen.md#folkledger-study-06) shows
  the reduced branches at 16, 20 and 24 px and the full drawing at 32 px
  and above. Verify these sizes on installed devices and check the full
  mark on printed reports.

### Everyday workspace

On 19 December 2026 the owner accepted “Quiet, modern research desk with
subtle heritage details” across Home, Family tree, Person timeline,
Research, Sources and Family review. Use the [Bell workspace](../research/0083-doop-trial.md#bell-research-desk)
as the visual reference for desktop and phone layouts.

Keep navigation and controls understated. Use aligned values, clear
headings and restrained dividers so readers can follow a person or claim
across views. Give original records and photographs room to convey their
history. Reserve expressive typography for family stories.

For disputed identity, follow “Both cousins side by side with the source
one tap away”. Distinguish the candidates by parent and year. Keep the
source shared so its placement cannot imply a match. At larger text sizes
let comparisons reflow with repeated labels. Keep uncertainty explicit
and show what a save will change before anyone commits to it.

### Interface icons

On 20 December 2026 the owner adopted **Tabler as Folkledger's sole
icon library**. Use named imports from `@tabler/icons-react` and the
Tabler mapping for Oakoss UI controls. Keep the custom Heritage mark
and favicon separate. The [final comparison](../design/icon-study.md#tabler-and-nodo-linear)
found that the default stroke of 2 kept the tree and citation marks
distinct in small controls across both layouts.

Pair unfamiliar actions with words. Hide decorative SVGs from assistive
technology and give icon-only controls localized accessible names.
Check directional actions in right-to-left layouts. If a symbol is
ambiguous, use a text label. Adding another library requires revisiting
this decision.

### Eight clarifications

1. **Real records.** Design and test with missing names, dates and photographs, historical spellings, multiple names, long text, incomplete families, conflicting relationships and different languages and writing directions. Distinguish unknown information from an unresolved interpretation without revealing restricted data.
2. **Personal presentation.** Let users choose display names, date formats, relationship labels, photographs, orientation and density independently of recorded wording and conclusions. Keep changes to evidence explicit and separate.
3. **Density by task.** Give photographs space, keep stories readable, preserve orientation in trees, coordinate evidence comparisons and offer compact lists for repetitive review. Remember explicit preferences without moving familiar controls automatically.
4. **Application states.** Account for empty, populated, loading, partial, offline, reconnecting, read-only, editable, pending sync, conflicting, restricted, unavailable and failed states where applicable. Explain the next safe action, distinguish temporary from permanent failures and preserve permitted work.
5. **Print and preservation.** Design printable pedigrees, family group sheets, reports, books, archival documents and large trees. Keep headings, page breaks, continuation markers, citations, legends and relationships understandable in grayscale and without interactive controls. Recheck the edition and audience before export.
6. **Visual privacy.** Offer an optional presentation mode for shared screens, gatherings and public spaces. Mask identifiers, conceal living people and private research, suppress sensitive in-app notifications and preview the audience view. Protect accessible labels too. Explain the limits of screen privacy. Continue to enforce authorization independently.
7. **Writing.** Use familiar, neutral language for actions and explain specialist terms in context. Prefer “Compare people”, “Start research” and “Review competing changes”. Offer “Request access” only where disclosing the resource and requesting access are permitted. Retain precise research terminology and original quotations.
8. **Continuous inclusion.** Give each workflow accessibility checks for cognitive and motor needs, color vision, reading and spacing preferences, voice and keyboard control, assistive technology, bidirectional text, older devices and limited connectivity. Include people with varied experience in testing.

## Consequences

Keep the active person, evidence, audience and recovery options identifiable
as layouts change. Preserve ordinary controls when enhancements are absent.
Review pinned component updates against synthetic examples and full tasks.
Use the [reference scenes](../research/0036-design-system.md#reference-scenes-for-review)
and include a shared-screen preview and a printed multi-page pedigree.

The Bell trial uses Inter for controls, Source Serif 4 for records and
IBM Plex Mono for short references and values. Use those roles for design
comparisons. The interface typefaces, broader theme palette, density
and motion remain open. The [trial results](../research/0083-doop-trial.md#accessibility-and-responsive-design-follow-up)
leave usability and accessibility checks outstanding.

## Design editor

The owner chose self-hosted Doop on Coolify as the official design editor.
Use fictional content only. The [media access check](../research/0083-doop-trial.md#frame-image-access)
protects frame images at the proxy. Raw uploads need stronger isolation.
Maintain one primary editable canvas for the Bell prototype. The
[editor trial](../research/0083-doop-trial.md#editor-adoption-trial)
showed that designers and agents can share the workspace and refresh
components while preserving label overrides. Imported controls can lose
behavior. Use Storybook to verify implemented states and interactions,
review token changes in Git and keep Doop out of the application runtime.

The original comparison called for independent review before selection.
The owner chose the editor while that check was outstanding. The register
changed its timing in `21f9d46`. Keep the check open. Before relying on
shared library updates, have a second reviewer verify a nested component,
local overrides and rendered tokens after refresh. Two accounts used by
one tester establish separate permissions, not independent review.

Use the existing Proxmox backups of VMs and containers to the NAS for
this design workspace. A separate Coolify backup schedule is optional.
The [recovery rehearsal](../research/0083-doop-trial.md#recovery-rehearsal)
used a fresh copy. Coverage of the NAS backups remains unverified.
This decision applies only to the design workspace.
