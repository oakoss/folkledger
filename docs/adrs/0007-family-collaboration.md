# Collaborate across independent trees and preserve attribution

- Status: Accepted
- Date: 2026-12-18
- Research: [Family collaboration](../research/0010-family-collaboration.md)
- Related: [Human review](0001-research-and-review.md), [provider rights](0002-provider-data.md),
  [identity](0003-reversible-identity.md), and [kinship](0006-relationships-and-kinship.md)

## Context

Relatives can share evidence without agreeing on every conclusion or
merging private profiles. A person helping a tree owner acts in a different
capacity from a researcher contributing their own work.

## Decision

1. Preserve each researcher's ownership of their work and independent conclusions.
2. Organize incoming contributions by author, question, and branch.
3. Preview the material to share. Exclude living people and anyone whose status is unknown or disputed by default.
4. Authorize viewing, copying, editing, resharing, publication, and AI processing separately.
5. Scope external identifiers to their origin and preserve original authorship and provenance.
6. Compare only authorized material and keep identity links reversible.
7. Track receipt, review, and agreement independently for each contribution.
8. Stage imports, deduplicate retries, and recheck authority and revisions before applying changes.
9. Use a common review process for shared installations, portable exchange, and optional direct exchange.
10. Support authenticated, invitation-based connections without requiring Oakoss infrastructure.
11. Resume interrupted exchanges safely and recover from missing history without discarding local work.
12. Enforce revocation and explain which copies may remain outside the sender's control.
13. Give named helpers scoped, expiring access through their own accounts.
14. Offer role presets backed by granular permissions.
15. Require permission to transfer and retain material at the source and to import it at the destination.
16. Attribute delegated edits to the represented account with visible assistance credit.
    Preserve the actual actor, authority, original researcher, any approver, and reversible history.
17. Distinguish helper mode from contributor mode. Credit independent contributors directly.
18. Prevent privilege escalation, unauthorized redelegation, and self-approval where independent review is required.
19. Default to a snapshot of selected material. Require explicit authorization for dynamic sharing and check new inclusions.
20. Preserve provenance across generations and identify evidence repeated through dependent copies.
21. Support succession, transfer of stewardship, and archival continuity without automatically transferring credentials or restricted access.
22. Support shared plans, assignments, unsuccessful searches, and peer review. Keep research reservations advisory.
23. Bound agent delegation by authority, scope, time, and budget. Record the initiating user, agent, and run. Preserve human acceptance and publication gates.
24. Let owners preview access, inspect who can see an item and why, and manage grants throughout the UI.

## Consequences

An edit can read “Alex, assisted by Sam” even when Sam had direct editing
authority. Only a recorded approval supports an “Approved by Alex” label.
An independent submission carries Sam's own credit. A helper cannot widen
access by changing the family relationships used to calculate a branch.

The [release inventory](../research/0076-release-review.md#3-bound-the-first-release-by-capability)
places scoped review before automatic reconciliation. [A48](0048-product-defaults.md)
sets seven-day invitations, 30-day helper access and encrypted portable
copies by default. The policy engine, transfer format and succession
procedure remain open.
