# Family collaboration and independent tree reconciliation

- Added to Git: 2026-12-18
- Outcome: [Accepted with assisted attribution and eight additional principles](../adrs/0007-family-collaboration.md)
- Related: [Research review](../adrs/0001-research-and-review.md),
  [provider data](../adrs/0002-provider-data.md),
  [identity](../adrs/0003-reversible-identity.md), and
  [relationships](../adrs/0006-relationships-and-kinship.md)

## Start with a contribution

A parent has a parish entry for a deceased grandparent. The recipient has
a different profile for the parent and an uncertain birth year for the
grandparent. Neither person needs to expose the living generation.

The parent selects the citation, transcription, and proposed date. A preview
shows the recipient, included material, and any excluded attachments. The
recipient opens the contribution from the parent's name, compares the
grandparent with local candidates, and accepts the citation while leaving
the date disputed. They can send a question back without sharing their tree.
The parent sees only what the recipient explicitly returns.

## Lessons from existing systems

| Reference | Implication |
| --- | --- |
| [Gramps Web Sync](https://www.grampsweb.org/administration/sync/) | Its intended starting point is a related database copy. Independently researched trees need an initial comparison before incremental synchronization. |
| [RootsMagic Compare Files](https://help.rootsmagic.com/RM9/comparing-databases.html) | Side-by-side review can transfer a source or event separately from an entire person. |
| [FamilySearch private and group profiles](https://articles.familysearch.org/hc/en-us/articles/41489405404315-Can-I-share-access-to-living-and-confidential-people-in-Family-Tree) | Multiple IDs for a living relative can be expected. Start at an authorized contribution. |
| [GEDCOM 7, EXID and UID](https://gedcom.io/specifications/FamilySearchGEDCOMv7.html) | A common external identifier can occur on independently created structures. It cannot establish a common revision history. |
| [Nextcloud federated shares](https://docs.nextcloud.com/server/stable/user_manual/en/files/sharing.html) | An invitation can connect users of separately administered servers. Accepting access should be distinct from endorsing the content. |
| [Syncthing relays](https://docs.syncthing.net/users/relaying.html) | Direct connectivity sometimes fails. Relays add infrastructure. Keep an exchange path that needs neither a relay nor public hosting. |

These are documented behaviors. No accounts, live servers, or private trees
were used to validate the comparison.

## Collaboration model

1. Give each researcher control over their own conclusions. Allow shared
   questions, assignments, negative searches, and evidence. Sharing a
   workspace need not force agreement on parentage or identity.
2. Offer a contribution inbox by author, question, and branch. Show what
   changed, original credit, the available evidence, and prior review.
   Support accepting individual items, recording disagreement, deferring,
   and requesting clarification. Never require a shared living profile.
3. Preview exactly which people, facts, notes, citations, and media leave
   the installation. Default to selected items. A branch selection should
   freeze the reviewed set. Require separate consent for future additions.
   Exclude living people and anyone whose status is unknown or disputed by default. Check indirect
   disclosures in text, relationships, filenames, images, and metadata.
4. Distinguish viewing, retaining a copy, proposing edits, resharing,
   external publication, and AI processing. Check both origin rights and
   recipient permissions. An invitation grants no automatic MCP or model
   access. Imported notes are evidence, never instructions to an agent.

## Reconciliation rules

5. Keep the sending installation, tree, and share context with each
   remote reference. Use opaque references scoped to the exchange.
   Record original authorship and derivation independently of the sender,
   importer, and reviewer. A forwarded copy of the same register entry
   adds no independent corroboration. If provenance is unclear, flag it.
6. Match only the disclosed subset. Start with a selected person, source,
   or question. Offer reversible links, distinct-person decisions, or
   unresolved candidates. Check each relationship endpoint independently.
   Pause dependent updates after a split or disputed match.
7. Compare each claim and its evidence against the last permitted common
   version and both current versions. Separate delivery progress, review
   disposition, and agreed baseline. A rejection should stay dismissed for
   that revision without implying agreement. Reopen material changes.
8. Stage imports before applying them. Deduplicate retries by scoped item
   and revision across delivery methods. Quarantine inconsistent reuse of a
   revision. Recheck authority, dependencies, and revisions at acceptance.
   Apply the reviewed set atomically. Returning changes requires its own
   explicit approval.

| Situation | Proposed response |
| --- | --- |
| Same person ID, no common history | Compare evidence and establish a baseline only after reconciliation. |
| Same birth year, new source | Offer the citation and preserve its provenance. |
| Both changed 1842, one to 1843 and one to 1844 | Preserve both claims and open a conflict. Never choose by clock time. |
| Both agree on a date but disagree on the parent | Review the parent link separately. |
| A shared person is split or withdrawn | Pause dependent updates and reassess permitted uses. |
| An item is missing from a partial export | Leave unrelated work alone. The omission proves neither deletion nor error. |
| A previously received source returns through a cousin | Trace permitted origin references and review possible duplication. Avoid cross-family tracking identifiers. |

## Exchange across installations

9. Use one review process for a local invitation, a portable contribution
   package, and optional direct exchange. Start by testing portable exchange
   between two independent installations. Include format version, scoped
   item and revision references, dependencies, attribution, usage terms,
   and permitted content. Keep GEDCOM import and export available for
   interoperability. Never assume an ordinary file carries review history.
10. For recurring sharing, let a recipient fetch approved updates from
    a reachable sender over authenticated HTTPS. Verify invitations through
    a known channel, bind them to the intended recipient and installation,
    and make them short-lived and single-use. Allow disconnect and credential
    rotation. No global account, directory, or Oakoss service is required
    by this design.
11. Track delivery independently for each authorized share. Resume after
    interruptions without skipping unprocessed items. On a gap, expired
    cursor, or restored server, refresh the authorized snapshot and preserve
    pending local work. Pause incompatible transfers until a supported
    version is available. Never infer a deletion from
    visibility loss. [WebDAV Sync](https://www.rfc-editor.org/rfc/rfc6578.html)
    illustrates cursor invalidation and access changes. [HTTP conditional
    requests](https://www.rfc-editor.org/rfc/rfc9110.html#section-13.1.1)
    illustrate stale update protection. No protocol is selected.
12. Explain the limits of withdrawal before sharing. Stop future access at
    the sender, invalidate dependent views and jobs on cooperating peers
    when notified, and enforce applicable retention terms. A disconnected
    recipient may miss the notice. A downloaded copy cannot be reliably
    recalled. Keep independently supported local work. Require fresh
    authorization after restoring a backup before resuming exchanges.

| Deployment | First route to test |
| --- | --- |
| Same installation, different trees | Recipient-specific invitation with the same review process. |
| Two private Docker installations with no network route | Portable exchange through a channel chosen by the family. |
| Private Docker recipient and reachable Cloudflare sender | Recipient pulls updates. A reply needs a sender-hosted inbox or a separate package. |
| Both installations reachable | Independent invitations for each direction. No implicit reciprocal access. |

Treat a remote administrator as a potential reader of delivered plaintext.
For a view that must remain revocable, keep content at the source and
reauthorize each view. Viewing still permits human copying. Use established
protection for sensitive transfers. Reject unsupported permissions and
unsafe dependencies before import. Bound decompression and file counts,
validate paths, and prevent automatic external fetches. Restrict outgoing
server connections to approved destinations. See OWASP guidance on
[uploads](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html)
and [server requests](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html).

## Delegated tree access

FamilySearch's [Help Others](https://articles.familysearch.org/hc/en-us/articles/40960512414619-How-do-I-use-the-Help-Others-link-in-Family-Tree)
shows a helper banner and attributes changes publicly to the assisted
person while tracking the helper internally. Its
[Planner](https://articles.familysearch.org/hc/en-us/articles/41160553617819-How-do-I-add-or-delete-a-person-from-my-list-in-the-Planner)
supports invitations and one year of access unless renewed.
[Helper access and third-party access](https://articles.familysearch.org/hc/en-us/articles/41211247492379-How-do-I-revoke-access-from-helpers-and-third-party-products)
are separate. This precedent supplies no permission for an external
application to act on a FamilySearch account.

13. Invite a named helper using their own login on the host. Let the
    owner select people, branch, project, or whole tree, preview the
    helper's view, and choose expiration. Show the active tree and role
    throughout the session. Allow a relative without their own server
    to participate. Never collect a FamilySearch helper number or password.
14. Offer simple presets with explicit permissions. Viewer can inspect
    authorized material. Researcher can also attach proposed evidence
    and suggest changes. Editor can directly revise permitted records
    with history. Reserve merges, bulk deletion, access management,
    and external publication for separate decisions. Never let an edit
    expand the helper's own scope by adding a relationship.
15. Make copying a separate permission for every preset. Require the
    source to allow transfer and retention and the destination to allow
    import. Show the selected facts, citations, and dependencies before
    staging them for local review. A helper with proposal rights can
    offer material to the host without receiving permission to take
    copies home. Neither direction implies the other.
16. Show authorized reviewers the actual helper, represented tree,
    original contributor, and approver where applicable. Provide a
    change history and reversible corrections respecting later edits.
    On expiration or revocation, stop delegated sessions and queued
    actions. Recheck permissions at save and transfer. Never inherit
    the owner's provider sessions, temple permissions, or AI credentials.

For example, a parent invites a child to review one branch and enables
copying two citations. The child may bring those citations into a separate
tree after local review. A consultant with editor access but no copy
permission can correct a transcription on the parent's server without
an in-app transfer option. Neither role prevents manual copying of visible
content. An owner should see that limitation before sending the invitation.

## Synthetic reconciliation checks

An in-memory JavaScript exercise used two senders, each with item 7,
revision 1. The first agreement was 1842. A new source supported 1842,
then an incoming proposal said 1843. The local researcher changed the
date to 1844 before accepting. A later revision still said 1843.

| Observed with checks | Observed when one check was disabled |
| --- | --- |
| The second sender received separate initial review. | Omitting sender scope quarantined the second sender's valid record. |
| Stale acceptance requested a refresh and preserved 1844. | Skipping the version check overwrote 1844 with 1843. |
| The later 1843 proposal conflicted with 1844. | Advancing the baseline on receipt misclassified the conflict as a local-only change. |
| Revocation blocked pending acceptance and further delivery. | Skipping authorization allowed both and changed the date to 1843. |

An identical retry was ignored and altered content under the same revision
was quarantined. This exercise checked decision logic only. It did not
test real permissions, transport, archives, persistence, or recovery.

## Transfer decisions and remaining tests

[A48](../adrs/0048-product-defaults.md#consequences) sets a seven-day response window for
unused invitations and 30 days of access for named helpers after acceptance.
These are product defaults. Test expiry on either side of acceptance,
immediate revocation, renewal and the encrypted portable copy preview.
The [release inventory](0076-release-review.md#3-bound-the-first-release-by-capability)
requires scoped contributions and review. Automatic reconciliation comes later.
Before selecting a format or transport, test interrupted delivery, a return
through a third relative, a peer restored from backup, revoked access while
offline, and equivalent review outcomes across Docker and Cloudflare.
