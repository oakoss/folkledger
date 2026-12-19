# Make family exploration direct and research easy to resume

- Status: Accepted
- Date: 2026-12-18
- Related: [Kinship](0006-relationships-and-kinship.md), [privacy](0008-authorization-and-privacy.md), [mobile work](0024-family-media.md), [transparency](0025-genetic-genealogy.md) and [citations](0026-citations-and-reporting.md)

## Context

A relative viewing a shared photograph and a researcher investigating its
inscription should be able to work in the same interface. Users should
be able to follow the evidence without learning the application's data
model or losing their place.

## Decision

Adopt the [15 UX principles](../research/0034-genealogy-ux.md#fifteen-accepted-principles),
[ten experience principles](../research/0035-ux-discoverability.md#ten-accepted-experience-principles)
and [five success criteria](../research/0035-ux-discoverability.md#five-accepted-success-criteria).
Assess discoverability, comprehension, unaided use, repeated work and
recovery across experience levels, input methods and devices.

Use [oakoss/ui](../research/0035-ux-discoverability.md#oakoss-ui-foundation)
as the UI foundation. Copy the required React Aria and Tailwind components
from a pinned registry release. Retain source, styles, assets and notices
locally. Review upstream changes before adopting them. Keep installations
independent of Oakoss services at runtime. Own genealogy semantics,
authorization, chart layout and evidence workflows in this application.

Use [shadcn React Aria](../research/0036-design-system.md#starting-before-the-oakoss-components-are-ready)
as the fallback if oakoss/ui is not ready. Check person preview, source
comparison and command search before implementation. Fill isolated gaps
with upstream components. If several foundational controls block these
workflows, start with the upstream base. Keep one active implementation
per control and retest behavior and styling when adopting Oakoss equivalents.

### Seven interaction decisions

1. Target one action from a visible item for frequent exploration and a direct return. Preserve deliberate review for consequential changes.
2. Use TanStack Hotkeys for customizable application shortcuts. Let focused controls handle their own keys. Disable duplicate listeners, including the sidebar binding when centrally managed.
3. Define each action once across buttons, menus, touch, shortcuts and command search. Use the same underlying authorization, preview and recovery behavior.
4. Offer universal search and a command palette with plain-language synonyms. Separate people, records and actions. Keep visible manual routes and respect restricted scopes in results and history.
5. Preserve authorized navigation and research context across interruptions. Recheck access before restoring drafts, replaying work or opening shared links.
6. Benchmark visualization approaches before choosing a renderer. Compare equivalent branches across synthetic tree sizes, then vary visible complexity, devices and input methods.
7. Measure task completion, wrong turns, mistakes, recovery and efficiency. Record assistance and compare first attempts with repeated use. Treat private disclosure and silent evidence loss as blockers.

### Eight clarifications

1. **Direct navigation.** Link permitted mentions of people, places, events, relationships, citations and photographs to the relevant detail. Return to the exact source position.
2. **Spatial memory.** Keep controls predictable, avoid layout jumps, preserve selection, expansion, filters, scroll and zoom, and hold the focal person steady. Never rearrange navigation based on inferred expertise.
3. **Performance budgets.** Measure the provisional targets below before fixing thresholds. Separate feedback from completion and cold loads from cached operations.
4. **Concurrent investigations.** Support independent tabs and windows, comparison, pins, recently closed items, saved workspaces and permission-checked deep links. Keep drafts isolated. Restore only permitted state.
5. **Explanations.** Explain context, kinship, sources, disagreements, audience, unavailable actions and change impact in place. Work without AI and avoid revealing restricted information.
6. **Repetitive work.** Offer inline and continuous entry, multi-selection, keyboard workflows, previews and reusable document details. Show carried values and reset assumptions when people or sources change.
7. **Sensitive discoveries.** Provide private review, optional content warnings, neutral language and disclosure control for unexpected relationships, adoption, deaths, trauma and disagreements. Avoid celebratory alerts for sensitive findings.
8. **Consistent vocabulary.** Apply the meanings below across the UI, commands, APIs and MCP where applicable. Exposing an operation through one channel grants no other channel access.

### Provisional performance targets

| Interaction | Target |
| --- | --- |
| Visible feedback | Under 100 ms |
| Cached navigation | Under 200 ms |
| Local search suggestions | Under 200 ms |
| Tree branch expansion | Under 500 ms |
| Cached person details | Under 200 ms |

### Interaction vocabulary

| Action | Meaning |
| --- | --- |
| Preview | Inspect without leaving the current context |
| Open | Navigate to the full record |
| Link | Associate existing information |
| Copy | Create an independent copy of the selected information and identify any references still shared |
| Accept | Approve a proposed conclusion |
| Share | Grant authorized access |
| Publish | Release information to a destination |
| Remove | Detach an association |
| Delete | Apply the relevant deletion and retention lifecycle |
| Undo | Reverse a supported operation |

## Consequences

Target WCAG 2.2 AA and test whole journeys, including nonvisual alternatives
to charts. Validate the [reference journeys](../research/0034-genealogy-ux.md#three-journeys-to-test)
and [usability trials](../research/0035-ux-discoverability.md#five-accepted-success-criteria).
Navigation labels, exact layouts, style choices, key bindings, performance
thresholds and the chart renderer remain subject to validation. No
implementation or test results are implied.
