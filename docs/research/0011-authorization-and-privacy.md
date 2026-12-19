# Authorization and privacy across family research

- Added to Git: 2026-12-18
- Outcome: [Accepted with additional safeguards](../adrs/0008-authorization-and-privacy.md)
- Related: [Collaboration](../adrs/0007-family-collaboration.md),
  [provider rights](../adrs/0002-provider-data.md), and
  [privacy questions](0004-provenance-and-privacy.md)

## A decision the owner can explain

Alex invites Sam to correct transcriptions on one branch. Sam can export
a different branch. When Sam opens a census page, the application should
explain which invitation permits editing. The export grant cannot travel
between branches. An unrelated living person on the same page may prevent
sharing the image even when Alex can share a reviewed excerpt.

## Architecture options

| Approach | Useful here | Limit |
| --- | --- | --- |
| [Better Auth organization roles](https://www.better-auth.com/docs/plugins/organization) | Accounts, invitations, membership, and role presets | A role alone cannot express which part of a source may reach a particular model. |
| [OpenFGA relationships](https://openfga.dev/docs/concepts) | Explicit grants connecting users, groups, and resources | Genealogical relationships are research conclusions. They confer no authority by themselves. A separate service adds deployment and consistency questions. |
| [NIST attribute-based access](https://csrc.nist.gov/pubs/sp/800/162/upd2/final) and [Cedar decisions](https://docs.cedarpolicy.com/auth/authorization.html) | Evaluate action, subject, resource, and circumstances. Give applicable prohibitions priority. | Required context must be validated. A missing restriction must never silently become permission. |

Start with one application policy module shared by Docker and Cloudflare.
Store grants and revisions with research data so a local mutation can
check both. Use the same policy for a single item and a filtered collection.
Compare an external engine only if policy complexity or measured load
justifies it. The policy engine remains open. [Better Auth](../adrs/0033-better-auth.md) handles authentication.

## Authorization principles

1. Authenticate the actual actor. Bind the represented account, client,
   installation, tree, operation, purpose, destination, and resource
   revision to trusted request context. Display credit separately. A
   helper never acquires the represented account's authority.
2. Use role presets for common actions, explicit grants for scope, and
   attributes for restrictions. Require a complete valid authorization
   path for each operation. Never splice the scope of one grant onto
   another's action. Intersect authority along delegation chains. Check
   transfer and import separately at their respective installations.
3. Deny by default. An applicable prohibition overrides permission.
   Reject missing required context, expired authority, unresolved policy
   errors, and unknown destinations. Check every operation on the server,
   including direct resource requests. See [OWASP authorization guidance](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html).
4. Snapshot the selected items and reviewed revisions by default, subject
   to current restrictions. Dynamic access needs a reviewed branch rule.
   A helper's own edit cannot admit new people. Hold scope expansion from
   disputed links, merges, or splits for independent review. A later
   restriction takes effect even on a snapshot.
5. Keep new research private. Exclude living people and anyone whose status is unknown or disputed
   from sharing and AI by default, including AI requested by the owner.
   Require explicit, purpose-specific authority and any necessary consent
   for exceptions. Death alone never makes a record public. Follow the
   [NGS sharing guidelines](https://www.ngsgenealogy.org/wp-content/uploads/NGS-Guidelines/Guidelines_SharingInfo2016-FINAL-30Sep2018.pdf)
   as ethical guidance. Jurisdiction-specific obligations remain open.
6. Evaluate individual claims, relationship endpoints, citations, media,
   and other people mentioned. Withhold an unsafe composite. Generate a
   fresh answer from independently permitted inputs when possible. Keep
   derivation links for summaries, excerpts, indexes, and embeddings.
7. Filter before traversal, scoring, pagination, counting, notifications,
   and retrieval for AI. Apply the same checks to thumbnails, downloads,
   errors, tool descriptions, and cached answers. Avoid confirming that a
   private person exists. Give detailed reasons only to authorized viewers.
8. Require installation opt-in for each external inference provider and
   explicit user authorization for the task and destination. Apply source
   restrictions to local inference, subscription agents, search queries,
   and MCP responses too. Treat an unknown MCP recipient as unable to
   receive protected material. A user key establishes no usage rights.
   [FamilySearch content](https://developers.familysearch.org/main/docs/ai-disclosure-addendum)
   requires express prior written permission for AI use.
9. Limit agent runs to approved tools, inputs, actions, time, and spend.
   Preserve human acceptance and publication decisions. Validate HTTP MCP
   token audiences and never forward client tokens to providers. Bind
   local stdio clients to a scoped identity as well. Treat documents as
   untrusted input. See [MCP authorization](https://modelcontextprotocol.io/specification/latest/basic/authorization),
   [MCP security](https://modelcontextprotocol.io/specification/latest/basic/security_best_practices),
   and [OWASP agent input guidance](https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html).
10. Recheck current authority at job execution, before external dispatch,
    and when applying results. Condition local writes on current grant
    and object revisions in the same transaction. Invalidate dependent
    caches, sessions, and queued work when access changes. A transfer
    already sent cannot be recalled. Reauthorize restored grants.
11. Support independent local Docker research without network access as
    a design goal. Keep online-only shares unavailable offline. Permit
    retained copies only under their own terms. Avoid relying on a stale
    replica for revocation. [D1 sessions](https://developers.cloudflare.com/d1/best-practices/read-replication/)
    can start at the primary, but this alone does not close a race between
    a permission check and a later write.
12. Record actor, capacity, action, scoped references, policy revision,
    decision, and reason with restricted visibility and bounded retention.
    Avoid raw prompts, credentials, and personal details in operational
    logs. Keep research attribution separate. See [OWASP logging guidance](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html).

## Operation defaults to verify

| Request | Initial result | What can change it |
| --- | --- | --- |
| Owner reads private local research | Allow within existing rights | Source restrictions still apply |
| Helper edits a transcription | Only within the active edit grant | A fresh invitation can extend scope |
| Helper copies that transcription home | Deny | Source permits transfer and retention, destination permits import |
| Researcher shares a deceased person's obituary naming living children | Withhold full text | Review a permitted excerpt separately |
| Assistant processes a private living profile | Deny even for the owner | Explicit exception, valid authority, permitted inputs and destination |
| Agent accepts its own draft or publishes autonomously | Deny | Separate human decisions remain required |

## Synthetic decision checks

An in-memory JavaScript exercise used view and AI grants for branch A
and an export grant for B. In A, observations 1 and 2 agreed on 1842.
Only the first of those two permitted AI use. Observation 3 had permissive
source terms but unknown living status.

| Observed result | Observed after disabling the relevant check |
| --- | --- |
| Export of A denied | Combining scopes and actions permitted export |
| Only observation 1 reached the simulated AI input | Ignoring living status also admitted 3 |
| Mixed summary blocked | Ignoring source rights admitted 2 and the mixed summary |
| Visible count was 1 | Counting before filtering exposed 3 |
| Dispatch blocked after grant removal | Reusing the earlier decision permitted dispatch |

These are decision examples. No database, live provider, access-control
library, or real agent was exercised. Before implementation approval,
compare single-object results with lists, counts, and search for the same
actor. Add an invisible relative and verify unchanged visible outputs.
Race revocation against writes and outbound requests on both deployment
targets. Test backup restoration and a disconnected recipient separately.

## Phased verification target

Treat a small invitation-only tree as sensitive. A compromised relative's
account, a curious helper, a lost device, a malicious import, or a leaked
backup can expose people who have never used the application.

Target all applicable [OWASP ASVS 5.0.0](https://owasp.org/www-project-application-security-verification-standard/)
requirements through [Level 3](https://github.com/OWASP/ASVS/blob/master/5.0/en/0x03-What-is-the-ASVS.md) across the [exposure phases](../adrs/0011-phased-security.md).
Track each versioned requirement, evidence, gaps, and reasons for exclusions
by deployment. No implementation has been assessed. Review privacy
separately using the [W3C Privacy Principles](https://www.w3.org/TR/privacy-principles/)
and [NIST Privacy Framework](https://www.nist.gov/privacy-framework).
For each data flow document affected people, purpose, minimum information,
recipients, retention, correction, withdrawal, and deletion.

| Risk | Proposed release check using synthetic records |
| --- | --- |
| Account takeover | Require phishing-resistant sign-in and fresh verification for exports, grants, and recovery changes. Verify an email invitation alone cannot restore access. Test lost-device recovery and revocation. |
| Silent disclosure | In local-only mode, open a tree, map, document, and imported remote image. Verify no unsolicited external requests from browser or server. Bundle assets, restrict outbound requests, and suppress referrers. |
| Shared devices | Sign out, switch accounts, and try history, media URLs, cached pages, and offline storage. Verify protected content stays inaccessible. Exclude private responses from shared caches and service-worker caches. |
| Inference | Insert a hidden adoption link. Compare visible paths, counts, search order, exports, notifications, and MCP results before and after. |
| Lost backup | Encrypt backups with keys kept separately. Restore with authorized recovery material and verify revoked access stays closed. Document what loss of all keys means. |
| Incident | Rehearse disabling a compromised helper, stopping pending exports and agents, and determining the affected scope without logging raw family records. |

Use [NIST authentication guidance](https://pages.nist.gov/800-63-4/sp800-63b.html)
to distinguish phishing-resistant sign-in from an AAL3 claim, which also
requires a non-exportable key and other controls. For browser checks see
[content security policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP)
and [referrer policy](https://developer.mozilla.org/en-US/docs/Web/Security/Practical_implementation_guides/Referrer_policy).

## Who can read the records?

For a family that trusts its own server, evaluate a private network and
local storage first. Plan for updates, device security, and backup recovery.
[Cloudflare D1](https://developers.cloudflare.com/d1/reference/data-security/)
uses provider-managed keys. Neither deployment alone protects plaintext
from an administrator controlling the running application.

If the server operator must be unable to read selected research, evaluate
client-side encryption with independently trusted client delivery and
user-controlled keys before settling search, sharing, and recovery. A
server controlling the browser code could change what it does with keys.
Server-side matching and background agents need a separate design for
protected records. Map what metadata remains visible in either case.

## Remaining decisions

Define who may classify a person as deceased, what evidence is enough
and how disputes return a record to review. Test unknown and disputed
cases against the private default. Review obligations for each jurisdiction.
Define who may authorize living-person exceptions, how consent is recorded
and withdrawn, which guest and agent sessions expire when, and how long
to retain audit records. A self-hosted administrator with access to
plaintext storage remains inside the trust boundary. Protection from that
administrator would require a separate design.
