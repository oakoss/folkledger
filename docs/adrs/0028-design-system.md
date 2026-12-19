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

Stone and teal, the system type scale and Lucide are starting points for
comparison. Final branding, logo, typefaces, palette, density values and
animation specifications remain open until naming and realistic visual
review. Conformance still needs testing.
