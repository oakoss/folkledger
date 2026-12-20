# Accounts, storage and synchronization

A researcher can sign in, save one correction and resume on another device without inheriting another person's rights.
Use local authentication and one authoritative database per installation. No dependency on hosted identity, Redis or a central sync service.

Apply the [shared contract](README.md#shared-contract) to each operation.

## S33

**Enroll a local account** · [A33](../adrs/0033-better-auth.md) · Demonstration E

Better Auth connects credentials and verified factors to an account ID. Keep contact addresses and genealogical profiles separate. Prefer verified passkeys. Require TOTP with any enabled password fallback.

Show enrollment, verification, recovery and expired challenge states. Verify user presence and user verification as required. Replacing an authenticator changes no tree membership.

- **S33.1** — Before protected use, enroll and authenticate, lose the everyday device, recover through independent material and verify old credentials no longer work.
- **S33.2** — Try an unverified passkey and a password alone. Neither may complete the protected flow. An address collision must never link family identities.
- **S33.3** — Separate initial owner enrollment from invitation-only enrollment. After setup reject a second bootstrap, uninvited signup and a reused invitation. A passkey with user verification can satisfy ordinary sign-in. Require equivalent assurance before enabling password plus TOTP.
- **S33.4** — Repeat passkey, MFA and independent recovery checks before protected personal use, before invitations and on clean Workers and Compose installs. Test shared and absent email separately before enabling either.

Related requirements — [S35](platform.md#s35).

## S34

**Manage sessions across devices** · [A34](../adrs/0034-account-access.md) · Demonstration E

Persist revocations and shared limits in the database. Show permitted sessions and allow targeted or global sign-out. Recheck assurance for sensitive changes. Optional Redis cannot become the only record of revocation.

Lock shared devices and clear private content on account change. Fail closed on uncertain authority. Explain recovery limits if independent material is also lost.

- **S34.1** — With session cookie caching disabled, sign out a second session on one instance and repeat a private read through another instance without Redis. Require fresh authentication. Revoke a tree grant while the session stays valid and deny the next protected read and write for that tree. Repeat with joins enabled before enabling them outside the test.
- **S34.2** — Try recovery using a shared mailbox alone. Verify no session or tree rights issue. Attempt a protected write from the revoked device.

Related requirements — [S33](platform.md#s33), [S08](collaboration.md#s08).

## S35

**Generate compatible schemas** · [A35](../adrs/0035-drizzle.md) · Demonstration E

Pin drizzle-orm and drizzle-kit to 1.0.0-rc.6. Generate and consume Better Auth Relations v2 consistently. Review generated SQL before deployment.

Maintain equivalent logical identifiers, unique constraints and value decoding on D1 and SQLite. Stop the upgrade on an incompatible diff and retain the last known schema.

- **S35.1** — Generate twice from the same source, inspect the diff, enroll a synthetic account and round-trip timestamps, nulls and relations on both adapters. Repeat the [query controls](../research/0049-database-architecture.md#relational-queries-on-rc6) for missing relations, excluded fields and cross-tree links.
- **S35.2** — Use the older relations generator as a control. Reject incompatible output before applying a migration. Fail on a decoded value with changed meaning.

Related requirements — [S39](foundation.md#s39).

## S36

**Persist revisions safely** · [A36](../adrs/0036-database-architecture.md) · Demonstration C

Use a scoped ID, current revision and operation receipt. Condition dependent writes on winning the expected revision. Track ordered deployment migrations by identity and content digest. Never migrate during an ordinary request.

Return the winning revision to permitted readers. Let the losing editor compare before retrying. Close writes on uncertain schema state until recovery completes.

- **S36.1** — Race two edits based on revision 6. One advances to 7 and exactly its evidence rows survive. Interrupt an upgrade and retry without duplication.
- **S36.2** — Change SQL under the same name. Deployment stops. Load a normal page against an unready store and confirm no migration or hidden write occurs.
- **S36.3** — Compare a bounded page of family records with the [performance controls](../research/0051-database-performance-and-privacy.md#reed-performance-follow-up). Inspect queries, rows read and written, and returned fields. Remove the lookup index in a fixture and verify the comparison detects extra work. Reuse a prepared query across tree changes without leaking data.
- **S36.4** — Before enabling PostgreSQL, maintain a separate dialect and repeat the same behavioral checks for scoped reads, decoding, concurrent writes, retry and migration recovery. Reject parity if a stale write commits on any adapter. PostgreSQL remains conditional.

Related requirements — [S35](platform.md#s35).

## S37

**Reconnect a research draft** · [A37](../adrs/0037-offline-sync.md) · Demonstration C

Track account, tree, permitted scope, base revision, operation identity and expiry. Transfer retry ownership to the durable queue on submission. Keep eligible unsent work protected at expiry.

Show pending, conflicted, synchronized and locked states. Reauthenticate and reauthorize before revealing or replaying a locked draft. Offer online use when local protection is unavailable.

- **S37.1** — Verify the [native public fallback](../verification/replays/service-worker.md) separately from private storage. Reject modified offline content and confirm private responses stay out of the cache. Before beta, trial seven days of authorization, 30 days of receipts and a 250 MB pack under pressure. Interrupt and resume. Reconcile expired receipts before retry.
- **S37.2** — Replay revision 6 against 7 and revoke while offline. Require no overwrite or automatic renewal. Another account sees no draft. Explain disconnected revocation delay.
- **S37.3** — Open two tabs in one workspace. Only one may write offline. Transfer ownership, preserve unsent input and reject a late commit by the old writer. Retry an unchanged operation and confirm one effect.
- **S37.4** — Interrupt local persistence. Show “Saved on this device” only after the specific operation is durable. Distinguish host acknowledgement from verified backup. On authorized reconnect compare base, draft and current revision. Changed content requires a new reviewed intent.
- **S37.5** — Restore the host to before a delivered invitation. Detect the changed host generation, reconcile receipts and external effects before replay and verify no duplicate delivery. Resolve uncertain cancellation against the host before reporting a final outcome.

Related requirements — [S45](foundation.md#s45), [S34](platform.md#s34).

## S44

**Keep navigation and drafts isolated** · [A44](../adrs/0044-state-management.md) · Demonstration C

Route validated, shareable filters through TanStack Router. Keep sensitive terms out of URLs. Use scoped TanStack DB collections for working records and XState Store for appropriate local interactions. Keep one owner per value.

Distinguish an unsent edit from a submitted operation. Reset dependent state on scope change. Local undo cannot reverse a committed identity decision. Announce stale and offline results.

- **S44.1** — Filter by keyboard, navigate back and reopen the authorized tree. Restore context and eligible draft once. Verify one retry owner after submission.
- **S44.2** — Switch trees while a request is pending. Resolve it late, return after revocation and try undo. No old result, count or private text becomes visible.

Related requirements — [S37](platform.md#s37), [S43](foundation.md#s43).
