# Keep offline work private and recoverable

- Status: Accepted
- Date: 2026-12-18
- Related: [Family media](0024-family-media.md), [diagnostics](0012-operational-diagnostics.md), [device keys](0009-recovery-and-succession.md) and [database recovery](0036-database-architecture.md)

## Context

At a courthouse a researcher may close a tab, share a device or lose
connectivity during a recording. A visible edit can disappear before
storage confirms it. A shared retry queue can expose another account's
draft before the server receives a request.

## Decision

Use a [native service worker](../verification/replays/service-worker.md) for the public
offline fallback. Keep private responses out of its cache. Offline
research packs and queued edits retain their own access and storage rules.

Adopt the [15 offline recommendations](../research/0052-offline-sync.md#fifteen-recommendations),
the following ten refinements from the [comparative review](../research/0053-offline-trials.md)
and the [five acceptance checks](../research/0053-offline-trials.md#five-checks-before-enabling-offline-writes).

1. Use a database-independent sync protocol across D1, SQLite and PostgreSQL. Use TanStack DB for interactive views.
2. Give each operation one authoritative retry queue. Validate the storage adapter before relying on it.
3. Coordinate tabs through one active offline writer per workspace. Preserve input on ownership loss.
4. Confirm storage of the specific operation before showing “Saved on this device”. Distinguish host confirmation and verified backup.
5. Provide selective research packs with a pre-trip check for access, coverage, capacity and offline readiness.
6. Compare the base, local proposal and current revision. Retain competing evidence and recheck identity, relationships and grants before combining changes.
7. Preserve eligible unsent work across cache replacement, storage migrations and interrupted upgrades.
8. Recover expired multipart uploads using verified source bytes and the same logical media identity.
9. Separate scoped, time-limited device access from the online session. Explain delayed revocation and reauthorize before replay.
10. Refresh on meaningful activity and reconnect. Keep live updates optional and retain HTTP recovery for every installation.

Before enabling offline writes, verify account isolation before restoration,
reconciliation after host restore, cancellation after uncertain responses,
interrupted local saves and diagnostic privacy.
Use [A48's trial values](0048-product-defaults.md#technical-directions-to-verify) to test
receipt retention, offline duration and pack size together. Protect
expired drafts until reauthorized. Reconcile uncertain outcomes after expiry.

### Privacy-conscious telemetry

Adopt the [private feedback recommendations](../research/0052-offline-sync.md#private-feedback-about-sync-failures).
The following ADR rules also govern session replay and support reports.
Keep operational measurements local by default. Disable external analytics
and crash delivery by default. Prohibit session replay. Require explicit
approval for agent feedback and each shared support report. Show exact
fields and destination, allow local download and keep optional reports
out of automatic replay. Let users inspect and delete retained optional
reports. Keep required security auditing separate.

Exclude family content, conversations, raw errors, credentials, stable
identifiers, precise timestamps and sensitive feature labels from shared
diagnostics. Verify reconnect and opt-out behavior across clients and hosts.

## Consequences

A disconnected copy cannot be recalled instantly. Browser storage can
be lost. Offer online use when protected storage cannot be guaranteed.
The [browser trials](../research/0053-offline-trials.md#two-tab-browser-trial)
used synthetic records. Production replay, device encryption, mobile
recovery and cost limits still need verification. No separate sync service
or central telemetry collector is required.
