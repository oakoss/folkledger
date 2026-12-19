---
name: genealogy-ux
description: Design or critique genealogy interfaces and workflows where presentation can change how people interpret evidence, kinship, identity, privacy or assisted research. Use for family trees, family history records, research workspaces and contribution flows. Skip general styling, backend-only work and historical research without a UI task.
---

# Genealogy UX

Start with the reader’s question. Identify who is acting, what they
can see and what they intend to change. Follow the same person, claim
or contribution through the next screen and back. Use the
[product brief](../../../PRODUCT.md) and
[workspace direction](../../../docs/adrs/0028-design-system.md#everyday-workspace)
for this project. Use fictional material for new examples.

## Choose the checks that affect this task

- **Evidence and uncertainty.** Separate the record’s words, the
  contributor’s interpretation and the family’s conclusion. Trace a
  claim back to its locator. Check whether position, emphasis, a default
  selection or a spoken label implies more certainty than the evidence
  warrants. A citation can support one detail without identifying a person.
- **Pedigree navigation.** Follow a branch from a named starting person.
  Test repeated names, multiple parent relationships and the same
  ancestor in two branches. Keep the relationship type and reference
  person clear when changing focus. Check the equivalent reading order
  without connecting lines and the return path after inspecting a record.
- **Historical context.** Preserve original names, scripts, dates,
  calendars and jurisdictions. Label modern equivalents and estimates.
  Check whether sorting, age calculations, map pins or shortened labels
  turn a range into a precise fact or hide a distinguishing name.
- **Identity and correction.** Distinguish selecting a profile, citing
  evidence, linking a record and merging people. Preview affected people
  and dependencies. Trace a mistaken link through timelines, reports
  and undo. Retain independent support and flag conclusions for review
  when their support changes. See [identity decisions](../../../docs/adrs/0003-reversible-identity.md).
- **Privacy and permissions.** Read the flow as the contributor, helper
  and recipient. Identify whose words will be kept, who can read them
  and who can act. Check living people, thumbnails, accessible names,
  notifications and exports. After revocation distinguish future access
  from copies already received. A privacy badge alone proves no enforcement.
- **AI and approval.** Where assistance exists, check what leaves the
  workspace, what is suggested, what changes on approval and what stays
  manual. Try a stale suggestion after a source change or permission loss.
  Require fresh review or denial as appropriate. See
  [AI interaction](../../../docs/adrs/0029-ai-interaction.md).
- **Progressive disclosure.** Try a first visit and a repeat task. Keep
  uncertainty, audience and consequences visible before commitment.
  Offer detail on demand without hiding the source, trapping keyboard
  users or imposing separate expertise modes. Compare narrow layouts
  and enlarged text with the original reading order.
- **Consistency and recovery.** Compare action names with their actual
  destinations. Test cancel, missing media, interrupted saving and return
  from detail. Distinguish a draft, an accepted change and a discarded
  edit. Explain what undo restores and what another reader still sees.

## Make the review testable

Prioritize a false identification, unintended disclosure or lost work
over polish. For each material finding, show the screen or transition,
what someone could reasonably infer, the smallest useful change and
how to check it. Preserve effective safeguards. For copy changes,
quote the proposed interface wording separately from the source text.

Distinguish an observed route from a prediction about a reader. Identify
prototype shortcuts and leave unshown behavior unverified. Do not invent
defects to cover every check. When designing a new flow, use the same
questions to specify success, failure and recovery before drawing it.
