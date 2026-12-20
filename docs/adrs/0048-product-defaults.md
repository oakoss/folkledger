# Set product defaults and verify optional features

- Status: Accepted
- Date: 2026-12-19
- Scope: [First release](0046-first-release.md) and [capability inventory](../research/0076-release-review.md#3-bound-the-first-release-by-capability)

## Context

A relative may take several days to accept help. A researcher may lose
connectivity during an archive visit. In both cases the application must
limit stale access while preserving authorized work. The
[collaboration review](../research/0010-family-collaboration.md#transfer-decisions-and-remaining-tests)
and [offline trials to run](../research/0052-offline-sync.md#time-and-storage-trials)
identify these risks. The durations and sizes below are project choices.
The research did not establish optimal values.

## Decision

Adopt all 42 items. Items 39–41 define what ships in the first stable
release. Earlier deadlines in items 1–38 and the [exposure phases](0011-phased-security.md)
still apply. Follow the earliest applicable deadline. Accepting a technical
direction commits us to testing it. It does not establish compatibility
or authorize a live service.

## Product defaults

1. Prefer passkeys with user verification. Require passkeys and MFA
   support before protected personal use in alpha. Repeat verification
   before beta invitations and on both clean stable installations under
   [A34](0034-account-access.md). A password fallback must also require TOTP.
2. Give each person an independent account. Separate the account ID,
   authenticators, notification addresses, recovery methods and tree
   profiles. A shared address grants no shared authority.
3. Start with local authentication. Defer OIDC and social sign-in.
4. Invitations expire after seven days by default. Allow immediate
   revocation and explicit renewal.
5. Default named helper grants to 30 days with explicit renewal. Accepting
   an invitation starts a separate access period.
6. Distinguish living, deceased, unknown and disputed status. Treat living,
   unknown and disputed people as private by default, including for AI.
7. Require supporting evidence or an accountable human determination of
   death. Only an authorized human may relax privacy. Neither an estimated
   age nor an AI suggestion can publish a record.
8. Encrypt portable family copies by default. Preview the recipient and
   contents, explain what remains visible and warn that downloaded copies
   cannot be recalled. This is separate from client-side tree encryption.
9. Show expandable changes for individual and grouped approvals. Allow
   selective acceptance and flag dependencies on excluded changes.
10. Offer short voice notes subject to consent and device checks. Keep
    imported recordings distinct from permission to record.
11. Offer an optional S3-compatible adapter. Verify each provider separately.
12. Default to Standard media processing. Minimal keeps basic previews and
    metadata. Standard adds responsive previews, metadata extraction
    and selective derivatives. Preservation adds extensive processing
    after a storage and cost preview. All preserve originals, verify
    integrity and require opt-in for AI.
13. Monitor verified backup age independently of the backup destination
    and home network. Test a missed copy while the home host is offline.
14. Include GEDZIP import and export. Test safe extraction, permitted
    media, exact paths, round trips and loss reports before release.
15. Default to a readable full genealogy citation on first use and
    shortened subsequent references that resolve to it.
16. Require another reviewer to inspect the relevant source, confirm
    its locator and check the cited content before marking it independently
    reviewed. Preserve who did what and when. Track import, location,
    inspection, transcription verification, independent review, disputes
    and unavailable access separately from confidence in a conclusion.
17. Show contextual research health indicators with links to authorized
    issues. Defer a standalone quality report.
18. Offer generated answers only with inspectable evidence, citations,
    contrary findings, uncertainty and abstention. Keep acceptance human.
19. Enforce installation, account, project and job budgets. Default paid
    spending to zero. Never switch automatically to paid usage.
20. Default Web Push off. Require per-device opt-in, generic notifications
    and a usable inbox when delivery is unavailable.

## Technical directions to verify

21. Before restricted search, score only authorized records. Insert hidden
    records and require unchanged visible order, counts and suggestions.
22. Before beta, restore a versioned application export of authoritative
    D1 data and media references. Rebuild search indexes and compare
    permissions, revisions and results with the source.
23. Before beta, test seven days of offline authorization, 30 days of
    deduplication receipts and a 250 MB pack. These are trial values.
    Test storage pressure, delayed revocation and reconciliation after
    receipt expiry. The [trash default](0009-recovery-and-succession.md) is independent.
24. Before enabling BYOK, test per-owner encrypted credentials with
    independently managed keys. Verify retrieval authority, rotation,
    revocation, recovery and deletion on each host.
25. Before demonstration D, trial the official MCP TypeScript SDK v2 first.
    Compare advertised schemas with enforcement, cancellation and revocation.
26. Defer Varlock under the [Reed decision](0039-developer-workflow.md#decision).
    Use server validation. A future integration must pass the selected
    Cloudflare CLI, Vite and Compose paths and preserve secret isolation.
27. Before enabling a storage provider, verify the capabilities it claims.
    Migrate among local storage, NAS, R2 and supported S3 destinations
    with stable IDs, citations and relationships. Test cost previews,
    pause, resume, integrity and rollback. Confirm before removing originals.
28. Before stable, trial Cloudflare-hosted monitoring for the personal
    installation and an independent self-hosted alternative. Verify alert
    delivery without the primary backup host or Oakoss infrastructure.

## Safeguards

29. Test equivalent assurance on every sign-in and recovery route,
    including loss of all everyday owner devices and authenticators.
    Document limits when independent recovery material is also lost.
30. On shared devices, isolate drafts and notifications, lock automatically
    and clear the previous account's visible and cached private state.
31. On a more restrictive status or grant change, invalidate affected
    search results, model context, reports and pending work. Explain
    limits on recalling previously released copies.
32. Enforce expiry on future access, jobs and reconnect. Disclose offline
    revocation delay and preserve legitimate independent contributions.
33. Recalculate affected grouped approvals when evidence, permissions or
    people change. Require review of changed consequences before applying.
34. Obtain explicit recording consent, show recording state, recover
    interruptions safely and authorize transcription separately.
35. Preserve media identity and references through storage migration.
    Never silently replace a missing redaction with the original.
36. Reserve spending before dispatch across concurrent jobs, retries and
    delegated calls. Stop when an applicable limit cannot be enforced.
37. On offline expiry, protect eligible unsent work. Require reauthentication
    and current authorization before display or submission. A revoked grant
    cannot be restored by reconnecting.
38. Researchers and agents cannot independently verify their own work.
    Trace copied evidence to its origin before counting corroboration.

## Release placement

39. **Stable commitments.** Retain verified passkeys and MFA from protected
    alpha onward. Require independent recovery,
    living-status controls, grouped and individual approvals, citation
    history and research health indicators. Include GEDZIP and the three
    initial media profiles as options tested on and off. Preserve the
    other commitments in the inventory, including scoped MCP, BYOK,
    semantic and hybrid search.
40. **Conditional.** Gate password plus TOTP on equivalent assurance,
    shared or absent email on account compatibility, short voice notes
    on consent and browser trials, direct Amazon S3 on provider checks,
    Web Push on device privacy and generated answers on evidence quality,
    privacy and cost controls. Test the disabled path even if deferred.
41. **Later.** Defer dedicated interview recording, Research and Custom
    media profiles, standalone quality reports, broad social authentication,
    automatic cross-installation reconciliation, client-side encrypted
    workspaces and digital succession.

## Graceful degradation

42. Preserve permitted work, explain what is unavailable and give the next
    safe action. Never broaden access, spend unexpectedly or claim a save
    that has not been confirmed.

| Unavailable | Expected experience |
| --- | --- |
| AI provider or personal agent | Preserve the checkpoint and allow manual research. |
| Email or Web Push | Keep the authorized in-app inbox available. |
| Semantic search | Run conventional search and disclose reduced coverage. |
| External storage | Retain permitted metadata, identify missing media and offer retry. |
| Internet | Continue authorized offline work within its grant. |
| FamilySearch | Continue independent research without implying synchronization. |
| Home infrastructure | Continue normal Cloudflare operation and report delayed backups. |

## Consequences

The invitation and helper periods are accepted defaults. Expire an unused
invitation after seven days to allow a full week to respond while limiting
the life of a forwarded link. Give an authorized helper 30 days for several
research sessions before asking the owner to renew access. Immediate
revocation remains available throughout both periods.

Item 23 specifies a test workload. Before beta, measure the following
tradeoffs on representative devices and both hosts.

| Trial input | Reason for the starting value | Evidence to collect |
| --- | --- | --- |
| Seven days of offline access | Model a week away from connectivity and expose the cost of delayed revocation. | Time that restricted work remains accessible during disconnection and behavior at expiry. |
| 30 days of receipts | Let a late retry arrive well after the offline grant ends. | Storage growth, duplicate effects and reconciliation after receipt expiry. |
| 250 MB research pack | Exercise a media-heavy trip with a bounded transfer. | Download time, quota failures, interrupted saves and recovery on low-storage devices. |

Use the results to choose production limits. A receipt grants no access.
Expiring access must preserve eligible unsent drafts for authorized recovery.
