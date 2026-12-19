# Protect encrypted research and make ordinary mistakes reversible

- Status: Accepted
- Date: 2026-12-18
- Research: [Encryption, recovery, succession, and deletion](../research/0013-encryption-and-succession.md)
- Related: [Reversible identity](0003-reversible-identity.md),
  [collaboration](0007-family-collaboration.md), and [privacy](0008-authorization-and-privacy.md)

## Context

A lost device, an incorrect parent link, and a request to erase a private
interview need different remedies. A successor may inherit research that
excludes the interview. Restoring an older backup must respect that boundary.

## Decision

### Encryption, recovery, and succession

1. Explain who can decrypt each collection before import or sharing. Require approval for new disclosures.
2. Protect content and derivatives together. Minimize and disclose visible metadata. If client-side encryption is introduced [after stable](../research/0076-release-review.md#3-bound-the-first-release-by-capability), search that content locally.
3. Separate sign-in, device, data, recovery, and backup keys. Use established envelope encryption. In the later client-protected mode, exclude a universal administrator key.
4. Version encrypted formats, bind data to its context and revision, and verify authorship and freshness separately. Disclose unverified freshness.
5. Plan key enrollment, rotation, compromise response, archival access, and retirement together.
6. Verify devices and recipients independently. Grant only selected collections and history.
7. Revoke server access and jobs, refresh keys for future revisions, and review stale offline writes. Disclose limits on recalling prior copies.
8. Process protected research only on approved endpoints. Wait for an authorized device when necessary. Treat external AI and MCP recipients as disclosures.
9. Separate account recovery from decryption. Support backup authenticators, recovery notifications, and session revocation.
10. Verify offline recovery material separately from encrypted archives. Explain what it unlocks and when key loss would be permanent.
11. Rehearse restoration without the original host, domain, or Oakoss. Isolate restored data pending authorization checks.
12. Opt into succession per collection. By default, exclude credentials, private correspondence, restricted sources and information about living people or anyone whose status is unknown or disputed.
13. Use an explicit handover or curated archive. Distinguish incapacity from death. Never release records solely on inactivity, a tree entry, or AI inference.
14. Explain when successors gain access. Separate custody for deferred release and review custody whenever a successor changes.

### Deletion, undo, and recovery

15. Default to recoverable deletion for ordinary local research where retention is permitted.
16. Distinguish detaching a relationship or citation from deleting its subject or source.
17. Preserve revisions for meaningful changes within retention limits.
18. Offer immediate Undo and accessible history and trash views.
19. Default to 30 days in restricted trash. Honor shorter mandatory deadlines and preserve the original expiry through restoration.
20. Reverse imports, bulk changes, and agent runs as operations.
21. Preserve unrelated work and later edits. Surface ambiguous dependencies for review.
22. Preview dependencies and consequences before destructive operations.
23. Authorize deletion, restoration, and permanent erasure separately under current permissions.
24. Immediately exclude deleted material from ordinary reads, derived results, jobs, sharing, and AI.
25. Maintain encryption and privacy restrictions throughout retention.
26. Support permanent erasure and mandatory removal, including affected derivatives and revisions.
27. Prevent resurrection through synchronization or restoration. Reconcile deletion state outside the rollback boundary where permitted.
28. Revoke credentials and grants independently. Undo cannot reactivate them.
29. Require human approval for destructive changes to accepted research.
30. Report active removal, pending cleanup, backup expiry, and external-copy limitations separately.

## Safeguards

- Verify recovery during setup and support repeat tests, reminders, replacement, and warnings about a last recovery route.
- Scale confirmation to impact. Require fresh authentication for mass destruction, permanent purges, and key destruction.
- Scope keys and removal to preserve unrelated work. Restrict shared originals under review and check separately authorized uses.
- Recheck authority, revision, and deadline at execution. Cancel stale cleanup after restoration. Disable restore once irreversible removal begins. Retry safely after interruption.
- Separate recovery contact, emergency helper, research successor, administrator, and estate representative. None automatically grants another role.
- Preserve independent offline access to approved legacy material with readable records, provenance, permitted media, integrity information, and restoration instructions.
- Track storage by category, warn before quotas, and use incremental history and deduplication where safe. Never silently destroy research to free space.
- Keep expired items inaccessible even when cleanup is delayed. Treat a restored backup with uncertain deletion history as isolated until reconciled.

## Consequences

Recovery is bounded by authority, retention, and available keys. The
ordinary trash deadline cannot promise physical erasure on that date.
Libraries, exact key granularity, archive formats, other retention periods,
and the feasibility of encrypting an entire tree on clients remain open.
