# Rights, contributions and preservation

A family member can help with a specific question, see who did the work and withdraw access without losing independent evidence.
Evaluate every destination separately. No provider approval, inherited living-person identity or cross-installation trust is assumed.

Apply the [shared contract](README.md#shared-contract) to each operation.

## S08

**Decide who may see or change a record** · [A08](../adrs/0008-authorization-and-privacy.md) · Demonstration B

Resolve account, effective actor, installation, tree, grant, purpose, action, record status, rights and destination. Treat living, unknown and disputed status as private. Require evidence or accountable human determination of death.

Deny absent or expired authority. Apply restrictions to derivatives and pending work. Offer a neutral unavailable state. Only an authorized human may relax privacy.

- **S08.1** — Grant a contributor Brooks interview F, then revoke. Remove F, N, A and W from visible results, counts, citations and caches. Independent Q remains.
- **S08.2** — Run the same check as owner, reviewer and agent with mixed permissions. A guessed age, changed client role or inherited access to a parent cannot authorize release.
- **S08.3** — Use a temporary grant for F distinct from the ordinary contributor role. Revoke it with the contributor offline, a search pending and a disclosure queued. Reconnect and reject the disclosure and stale result, including export metadata. Another viewer with an independent grant still sees F.

Related requirements — No prerequisite feature.

## S02

**Compare a provider revision** · [A02](../adrs/0002-provider-data.md) · Demonstration B

Keep provider namespace, remote ID, permitted baseline, remote version, local revision and allowed uses separate. Compare each value against both sides and preserve provenance.

For unchanged, incoming, outgoing, matching edits and conflict show the appropriate comparison. Without a baseline require reconciliation. Recheck provider terms and revision immediately before sending.

- **S02.1** — Exercise all five 1842 comparison rows and a missing baseline. Verify distinct living profiles remain distinct. Continue local work disconnected.
- **S02.2** — Change a remote value after review or restrict reuse. Block the pending update and every disallowed AI, cache or export destination despite approval.

Related requirements — [S08](collaboration.md#s08), [S45](foundation.md#s45).

## S07

**Invite help and import a contribution** · [A07](../adrs/0007-family-collaboration.md) · Demonstration B

Bind a named helper to a tree, permitted actions and expiry. Default invitations to seven days and helper grants to 30 days from acceptance. Require explicit renewal and support immediate revocation.

Show actual actor, assisted account and original author where permitted. Preview selected changes with dependencies. Across installations stage an import for review and retain source IDs separately.

- **S07.1** — Accept one photo annotation, decline an unrelated link and resend the same contribution. Show one contribution with complete attribution. Keep the trees independent.
- **S07.2** — Expire an unused invitation and revoke an active helper mid-edit. Neither can write. Never attribute a helper’s action solely to the owner or silently extend access.
- **S07.3** — Share a selected snapshot, then add a record. The recipient sees no addition. Require explicit authorization for dynamic sharing and evaluate each new inclusion. Check transfer and retention rights at origin and import rights at destination.
- **S07.4** — Submit a comment, citation and proposed change to the review inbox. Filter by author, branch and question. Accept just the citation. Receipt and discussion do not imply agreement. Deny self-approval under the contributor grant. Revoke access and remove the thread from that viewer’s inbox and notifications.

Related requirements — [S08](collaboration.md#s08), [S34](platform.md#s34).

## S21

**Preserve testimony with consent** · [A21](../adrs/0021-family-oral-history.md) · Demonstration B

Record narrator, interviewer, recording permissions, permitted audiences, time-coded excerpt and independent transcription consent. Separate permission to import from permission to record.

Show active recording, skip, stop, off-record and withdrawal controls where enabled. Gate short notes on device and consent checks. Defer dedicated recording. Protect interrupted takes.

- **S21.1** — Import a permitted interview and withdraw one excerpt. Rebuild the family handoff without it while retaining independent notes.
- **S21.2** — Deny transcription and interrupt capture. No unauthorized transcript, partial publication or hidden restart occurs. Manual testimony remains possible.
- **S21.3** — Where capture is enabled, record two fictional takes. Offer Delete take for the selected recording. Delete one and check it cannot be replayed, transcribed or included in the draft. Preserve the other take. Verify off-record pauses both capture and processing.

Related requirements — [S08](collaboration.md#s08), [S24](collaboration.md#s24).

## S24

**Resume and protect an original** · [A24](../adrs/0024-family-media.md) · Demonstration C

Track stable media ID, original digest, source version, upload receipt, verified parts, rights, storage location and derivative lineage. Default to Standard. Offer Minimal and Preservation. Preview storage and cost before Preservation processing begins, as specified in [A48 item 12](../adrs/0048-product-defaults.md#product-defaults).

Let the user leave the page, inspect progress, pause, resume or cancel. Explain browser and lock limits. Verify bytes before completion. Keep identification proposals and restorations separate.

- **S24.1** — Interrupt a mixed batch at device lock, retry a part and resume. Verify original digests and references after a storage migration. Confirm before removing originals.
- **S24.2** — Corrupt a part and remove a redacted derivative. Block completion and withhold the original from the recipient. Verify no AI processing without opt-in.

Related requirements — [S08](collaboration.md#s08), [S36](platform.md#s36).

## S10

**Transfer a portable family copy** · [A10](../adrs/0010-portability-and-preservation.md) · Demonstration C

Stage GEDCOM and optional GEDZIP records, unknown tags, media paths, provenance, mappings and losses. Distinguish a recipient subset from a preservation archive. Encrypt portable family copies by default.

Show compatibility, missing items and recipient preview. Approve before import or release. Warn about irrevocable downloads. Keep a reversible import batch and independently readable manifest.

- **S10.1** — Round-trip supported fields and one unknown tag. Open the permitted archive independently. Undo the batch after a later edit without losing that edit.
- **S10.2** — Reject unsafe archive paths and out-of-scope media before extraction. Disable GEDZIP and verify plain exchange still reports omissions. Recheck permission after preview.
- **S10.3** — Require GEDCOM 7 import and export and 5.5.1 import. Keep 5.5.1 export gated on round-trip results. Test GEDZIP import and export enabled and disabled. Record supported versions, directions, media paths and losses in the compatibility matrix.
- **S10.4** — Compare the authorized operator’s loss report with the recipient package after excluding a private person. Neither manifest, omission report, filenames nor dangling references may reveal the withheld person to the recipient.

Related requirements — [S08](collaboration.md#s08), [S24](collaboration.md#s24).

## S09

**Recover or erase a record** · [A09](../adrs/0009-recovery-and-succession.md) · Demonstration C

Record original deletion, expiry, lawful restrictions, affected derivatives and actor. Default to 30 days in restricted trash with shorter mandatory deadlines taking priority. Separate recovery material from everyday sign-in.

Preview consequences and remaining recovery time. Restore only after current authorization. Preserve the original deadline. Explain irreversible erasure, backup limitations and key loss. Defer succession and client-encrypted trees.

- **S09.1** — Delete and restore a permitted record, then repeat near expiry. Verify grant changes survive and no new retention window appears.
- **S09.2** — Restore an old backup after erasure or revocation. Reconcile before access, prevent reappearance and refuse expired recovery. A successor gains no automatic rights.
- **S09.3** — Check delete, restore and permanent erasure separately. Require human approval for destructive changes to accepted work and fresh authentication for permanent purge, mass destruction and key destruction. A delete grant alone cannot purge.
- **S09.4** — Pause cleanup after deletion. Ordinary reads, derivatives, jobs, sharing and AI lose access immediately. Restore while still eligible and reject stale cleanup. Refuse restoration once irreversible removal starts. Report remaining backup expiry and external copy limits.

Related requirements — [S08](collaboration.md#s08), [S36](platform.md#s36).
