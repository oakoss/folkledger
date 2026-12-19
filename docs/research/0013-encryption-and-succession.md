# Encryption, secure collaboration, recovery, and succession

- Added to Git: 2026-12-18
- Outcome: [Accepted with safeguards](../adrs/0009-recovery-and-succession.md)
- Related: [Privacy](../adrs/0008-authorization-and-privacy.md),
  [collaboration](../adrs/0007-family-collaboration.md), and
  [provider rights](../adrs/0002-provider-data.md)

## Decide who can read each collection

Imagine a researcher sharing a parish transcription with a cousin,
keeping an adoption interview private, and leaving the transcription to
a successor. The cousin, server operator, recovery contact, and successor
may all be different people. A grant to one conveys no other role.

| Architecture | Where plaintext is available | Consequence |
| --- | --- | --- |
| Trusted family server | Authorized clients and running server | Server-side matching and background work are possible. Anyone controlling the runtime could read processed records. |
| Client-encrypted collection | Unlocked, trusted endpoints and explicitly selected recipients | Server can store and deliver ciphertext. Search and analysis of content move to an authorized endpoint. |
| Entire tree client-encrypted | Trusted endpoints for every record | Reduces server exposure but complicates unattended work, recovery, cross-device search, and collaboration. |

Recommend testing the first two together. Use an owner-controlled private
server if maintained reliably. Allow client-encrypted collections even
there. Offer a clear choice before ingestion and fail closed if the
selected protection is unavailable. Never upload raw files for server OCR
before encrypting a protected import. A cloud host could store an entirely
client-encrypted tree if the family accepts the feature trade-offs.

Avoid a blanket “zero-knowledge” claim. [D1 manages storage keys](https://developers.cloudflare.com/d1/reference/data-security/).
A browser app delivered by the same host also trusts that host to supply
[honest client code](https://proton.me/blog/cryptographic-architecture-response).
Protection against an actively malicious host needs an independently
verified client and update path, trusted device enrollment, and protection
against substituted recipient keys. An unlocked compromised endpoint or
an authorized recipient can still disclose the records.

## Encryption and succession principles

1. Show who can decrypt a collection before import, sharing, or changing
   protection. Treat moving information to server processing as a new
   disclosure. Preserve prior restrictions on existing copies.
2. Encrypt private content and its derivatives together, including names,
   relationships, filenames, thumbnails, OCR, search indexes, and notes.
   Keep private links out of server-visible graph traversal. Disclose
   remaining metadata such as object sizes, timing, and account activity.
   Start with local search for protected material.
3. Separate authentication credentials, device keys, data encryption
   keys, recovery material, and backup keys. Use established libraries
   and [envelope encryption](https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html).
   A data key protects content. A separate key protects that data key.
   Avoid a universal administrator key for client-encrypted records.
4. Version the encrypted format and bind records to their intended
   collection, item, and revision. Check authorship separately from
   decryption rights. Detect stale history against a trusted checkpoint
   where available. A restored client without a checkpoint must disclose
   unverified freshness. Evaluate [streaming authenticated encryption](https://developers.google.com/tink/streaming-aead)
   for large media and archives before choosing a library.
5. Plan key generation, enrollment, rotation, compromise response,
   archival access, and retirement together. Replacing the key protecting
   an uncompromised data key can avoid rewriting media. If the data key
   leaked, issue a new one and reassess exposed content and backups.
   See [NIST key management guidance](https://csrc.nist.gov/pubs/sp/800/57/pt1/r5/final).
6. Verify each new device or recipient through an existing trusted device
   or an independent channel. Give each authorized recipient access only
   to the selected collection and history. A new device, changed key, or
   server migration must not silently inherit trust. Test a small group
   first. [MLS](https://www.rfc-editor.org/rfc/rfc9420.html) and its
   [architecture](https://www.rfc-editor.org/rfc/rfc9750.html) inform
   changing group membership. Durable shared records still need explicit
   history, authorization, backup, and recovery policies.
7. On removal, stop server access and jobs, refresh keys for subsequent
   revisions, and reject stale offline writes pending review. Do not send
   new material until membership is current. A former member may retain
   previously received keys and copies. Online-only viewing also permits
   human copying.
8. Keep protected matching and AI on an approved endpoint while unlocked.
   A remote MCP client or inference service receiving plaintext becomes
   another recipient. Never give a general server worker the family key.
   Local processing still requires source permission. A job should wait
   if no approved device is available.
9. Separate sign-in recovery from decryption. Enroll a backup authenticator,
   notify trusted channels of recovery, and invalidate lost sessions.
   Reauthorize devices separately. [NIST](https://pages.nist.gov/800-63-4/sp800-63b/events/)
   covers account recovery. [Proton](https://proton.me/support/set-account-recovery-methods)
   illustrates the separate problem of recovering encrypted content.
10. Before relying on client-only records, verify an offline recovery kit
    on a second device using a sample. Keep recovery material apart from
    the encrypted archive. Explain exactly which collections it unlocks.
    Losing every authorized key and recovery route can permanently lose
    the content. [Apple's Advanced Data Protection](https://support.apple.com/en-us/108756)
    illustrates this trade-off.
11. Rehearse a clean restore without the original host or Oakoss. Include
    versioned data, citations, permitted media, an inventory, integrity
    checks, format documentation, and a usable offline reader. Restore
    into isolation. Reconcile permissions before enabling shares or jobs.
    [Passkeys are scoped to a relying party](https://www.w3.org/TR/webauthn-3/).
    Test recovery after losing the old domain and enrolling fresh credentials.
12. Make succession opt-in by collection. Separate service administration,
    research stewardship, emergency assistance, and the right to decrypt.
    Exclude credentials, private correspondence, restricted sources, and
    living-person information by default. Preserve original credit.
13. Prefer an explicit handover while available or an independently
    recoverable, curated legacy archive. A successor uses their own account.
    Do not trigger release from inactivity, a tree death flag, or an AI
    inference. Distinguish incapacity from death. Review permissions,
    consent, and applicable estate requirements before any release.
14. Show when a successor could first read the archive. Giving someone
    the archive and its key grants immediate access. For deferred access,
    separate custody of the recovery material from the recipient until
    authorized release. Revisit custody after a change of successor.
    A replacement archive cannot recall a previously delivered one.

## Examples to borrow selectively

[Bitwarden emergency access](https://bitwarden.com/help/emergency-access/)
distinguishes viewing from taking over an account and can release access
after a waiting period. Borrow the distinction and owner notifications.
An offline family server makes silence a poor signal for consent.
[Apple Legacy Contact](https://support.apple.com/en-us/102631) combines
an access key with death documentation and excludes keychain credentials.
For self-hosting, start with designated human custody outside the app.
The app should neither adjudicate death nor require a central service.

## In-memory functional checks

With fictional strings, Node Web Crypto wrapped separate AES-GCM data
keys using AES-KW. Independently generated wrapping keys represented
different recipients. This exercised key availability only. No real
authentication, transport, group protocol, backup, or release process
was involved. These primitives have not been selected for production.

| Scenario | Observed outcome | Comparison |
| --- | --- | --- |
| A former collaborator retained the first revision's key | They read the old copy. Opening the next revision with that key returned OperationError. | Reusing the first key for the next revision made it readable. |
| A replacement login had no recovery key | Opening the recovery envelope returned OperationError. | The designated recovery key recovered the second revision. |
| A successor had a grant for the family record | They read that record. Opening the owner's private envelope returned OperationError. | The owner could read the note. Explicitly wrapping its key for the successor made it readable to them too. |

## Deletion and undo policy

Use the least destructive action that expresses the researcher's intent.
Show the affected records, other users' work, retention deadline, and
whether recovery is possible. Offer immediate Undo and a keyboard-accessible
history or trash view after the notification disappears.

| Intent | Effect | Recovery |
| --- | --- | --- |
| Correct a fact, mistaken match, or import | Record a compensating revision. Preview dependencies and preserve unrelated later work. | Review changes since the original operation. Resolve conflicting edits separately. |
| Detach a parent or citation | Remove that link. Keep the other person's profile and separately authorized uses of the source. | Restore the link after validation. |
| Delete ordinary local research | Default to 30 days in restricted trash where retention is allowed. Keep the original expiry across restores of older backups. | Restore at current permissions after checking references, conflicts, and ownership. |
| Remove a local copy or leave a shared tree | Remove local access and purge copies as required. | A new grant may be needed. Do not delete the originating tree. |
| Revoke a share, device, or credential | Block access and pending actions immediately at the authority. Rotate affected keys as needed. | Issue fresh authority. Undo never reactivates credentials. |
| Erase permanently or satisfy a required purge | Skip ordinary trash. Block use immediately and track removal from controlled storage. | No application undo. Explain retained exceptions, old backups, and unreachable copies. |

An account closure must distinguish membership, personal data, and
stewardship of shared research. Resolve authorized transfers separately.
Require fresh authentication and an impact preview for destructive bulk
actions and tree erasure. Keep local decisions separate from provider
deletions. Agents may propose destructive changes for human review.

Hide trashed material immediately from ordinary reads, sharing, search,
counts, media, jobs, MCP, and AI. Give recovery its own authorization.
Protect trash with the original encryption and any stricter current rules.
Never extend retention beyond provider or consent limits. Purge old
versions, caches, thumbnails, OCR, embeddings, and derived reports within
scope. Recompute surviving conclusions from independent permitted sources.
Audit only the minimal permitted action metadata.

Retain a minimal deletion marker where permitted, separate from the
restorable payload. Check offline changes and restored backups against
current deletion and revocation state held outside the rollback boundary.
If freshness cannot be established, isolate the restore and require
reconciliation before normal access. Expire obsolete sync state and require
a fresh authorized snapshot from long-offline clients.

[D1 Time Travel](https://developers.cloudflare.com/d1/reference/time-travel/)
retains prior database states for seven days on Free and thirty on Paid.
[R2 lifecycle expiration](https://developers.cloudflare.com/r2/buckets/object-lifecycles/)
is asynchronous. [SQLite deletion](https://www.sqlite.org/pragma.html#pragma_secure_delete)
also needs storage-specific review. Report active removal, pending cleanup,
and backup expiry separately. A downloaded copy or a successor's offline
archive cannot be recalled by deleting the original.

Test restoring a family after a later edit, purging one of two uses of
a document, revoking a helper before Undo, and reconnecting an old device
after erasure. Other retention periods and implementation details remain open.

## Acceptance checks across recovery and deletion

Use these scenarios to verify the accepted safeguards.

| Scenario | Expected result |
| --- | --- |
| A record enters trash while an agent is drafting a report | Invalidate the draft's access to the input. Check again before saving or sending. Undo cannot retract a prior transmission or authorize a new one. |
| A family shares a scan and one person requests erasure | Distinguish removing a citation from removing protected content in the scan itself. Restrict the shared original while reviewing affected uses. Preserve independent evidence and avoid destroying keys that protect unrelated records. |
| Someone restores an item while its purge is queued | Recheck the item revision, authorization, and deadline at execution. A successful restore cancels the stale purge. Once irreversible removal begins, disable restore. Retry incomplete cleanup without deleting a newer revision. |
| A server sleeps past the trash deadline | Deny normal recovery after expiry even before cleanup runs. Show pending removal until verified. A backup can still contain the item after the trash window ends. |
| A successor has only an old backup | Restore into isolation. Keep the separately prepared legacy archive usable offline within its terms. A disaster backup cannot establish current sharing authority or prove that later erasures were applied. |

Follow [OWASP's final authorization check](https://cheatsheetseries.owasp.org/cheatsheets/Transaction_Authorization_Cheat_Sheet.html)
for consequential actions. Distinguish application removal from
[media sanitization](https://csrc.nist.gov/pubs/sp/800/88/r2/final).
Show the recovery deadline, known backup retention, and unverified copies
separately. Do not promise complete erasure based on a successful row delete.

## Open questions

Should the host be trusted with ordinary records, or must every collection
be protected from its operator? Which devices can remain available for
authorized background work? Test a lost server and domain, a revoked
offline collaborator, a compromised device, a missing recovery kit, and
a successor restoring only the approved archive before selecting tools.
