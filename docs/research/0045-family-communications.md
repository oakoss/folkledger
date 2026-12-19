# Keep family updates useful, private and easy to revisit

- Outcome: [Communication principles and translation workflow accepted](../adrs/0032-family-communications.md)
- Follow-up: [Cloudflare, account email and six delivery questions](0046-communication-delivery.md)
- Reviewed: 2026-12-18
- Related: [Family collaboration](../adrs/0007-family-collaboration.md), [privacy](../adrs/0008-authorization-and-privacy.md), [jobs](../adrs/0013-durable-execution.md), [AI review](../adrs/0029-ai-interaction.md) and [multilingual access](../adrs/0031-multilingual-access.md)

## One family update

A parent shares a batch of photographs and asks which school appears
in one image. Someone with access sees one grouped update in Activity.
The relative asked to identify the school also gets one Inbox item
linked to the photograph. Other relatives can follow the album quietly.

A reply supplies a possible school name. Keep the reply in the thread.
The researcher can propose an attributed observation with permission.
Only that proposal enters Review. Reading a message, reacting to it or
marking it done cannot accept a claim or authorize sharing.

If the parent withdraws access before a weekly digest goes out, remove
the entry and recompute its count. Skip an empty digest. An earlier
email cannot be recalled. Its link must check current access.

## Patterns worth borrowing

| Reference | Implication |
| --- | --- |
| [FamilySearch following](https://articles.familysearch.org/hc/en-us/articles/41090559498523-How-do-I-follow-or-unfollow-a-person-in-FamilySearch) and [family group messages](https://www.familysearch.org/en/help/helpcenter/article/send-a-message-to-a-family-group) | Follow a relative's changes and coordinate research in a group. Keep each conversation attached to an explicit audience. |
| [GitHub notifications](https://docs.github.com/en/subscriptions-and-notifications/concepts/about-notifications) | Let readers save, clear or unsubscribe from a thread. Explain why each item arrived. |
| [Nextcloud Activity](https://docs.nextcloud.com/server/stable/user_manual/en/activity.html) | Separate chronological activity from email frequency and summaries. Prevent duplicate immediate and digest delivery for the same update by default. |
| [W3C status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) | Announce useful progress without moving focus or reading every event aloud. |

## Fifteen accepted principles

### Notifications and preferences

1. **Keep the work durable.** Start in-app. Preserve tasks and decisions when a notification is dismissed, muted, expires or fails to arrive. A transient banner is supplemental.
2. **Explain why.** Give each item a reason, permitted actor, time, affected work and safe next action. Link directly to the authorized context. Keep sensitive previews hidden by default.
3. **Offer simple controls.** Separate following a subject from choosing a channel. Support all activity in-app, mentions and replies, digests, snooze and mute. Offer per-tree defaults and narrower overrides with a preview of the effective setting.
4. **Respect attention.** Apply quiet hours in the recipient's chosen zone. Group repeated changes and suppress self-notices. Only narrowly defined urgent account protections can bypass quiet hours. An agent or sender cannot assign that privilege.

### Activity, Inbox and Review

5. **Use one inbox.** Provide Activity for browsing changes, Inbox for things addressed to the reader and Review for pending decisions. Expose Review as a filter or link to existing work. Avoid three independent unread counters.
6. **Group meaningful changes.** Combine a batch by operation and audience. Show a before-and-after summary where permitted. Retain links to individual changes. Never expose hidden counts, names, locations or activity through a summary.
7. **Keep states distinct.** Sync read, unread, saved and done per person. A new reply can reopen a thread unless muted. Keep delivery, acknowledgment, review outcome and audit history separate. Leave read receipts off by default.

### Messaging and family collaboration

8. **Start with contextual threads.** Support comments, replies, mentions and requests on a person, source, photograph, proposal or research question. Preserve drafts across interruptions. A mention never grants access or sends an invitation.
9. **Show the audience before sending.** Preview who can read the message and its attachments. Recheck each recipient and referenced item. New members receive no automatic access to earlier private conversations. Offer mute, block and reporting with a defined local recipient.
10. **Preserve attribution.** Distinguish contributor, helper, represented owner and AI assistance. A message becomes testimony or a proposed correction only through deliberate, permitted capture with provenance. Track edits and withdrawals under the applicable retention rules.
11. **Follow scoped work.** Follow a person, branch, collection or question by stable local reference. Let relatives compare changes without merging profiles. After a split or changed sharing boundary, pause ambiguous follows. Across installations, exchange only explicitly shared updates and keep local inbox state private.

### Email and delivery

12. **Make email optional.** Support a host-selected sender with no Oakoss relay. Keep subscription mail opt-in and separate from requested invitations and account operations. Provide a manual invitation handoff for installations without email.
13. **Minimize disclosure.** Use one recipient per message, generic subjects and bodies, opaque links and no tracking pixels, private attachments or family names. Suppress even a generic alert when the association itself is restricted. A normal update link requires sign-in and carries no approval authority.
14. **Recheck at delivery.** Resolve rights, visibility, channel consent, quiet hours, current state and suppression before dispatch. Deliver updates only to verified addresses. Keep initial invitations and address verification separate, minimal and rate-limited. Respect bounces, complaints and unsubscribe. Never use another provider silently.
15. **Recover safely.** Commit an event reference with the originating change. Derive one notification per authorized recipient and deduplicate sends by recipient, event or digest window, and channel. Reconcile uncertain results before retry. Preserve in-app access on failure and show operators minimal diagnostics.

## Event defaults to verify

| Event | In the application | Outside the application |
| --- | --- | --- |
| Routine edit or upload batch | Grouped Activity | Off |
| Change to followed material | Activity with optional Inbox subscription | Optional daily or weekly summary |
| Direct question or reply | Inbox with thread link | Optional generic alert after quiet hours |
| Research run | Progress in Activity, blocked decision in Review | Off unless explicitly requested and permitted |
| Sensitive discovery | Private review with concealed details | Off |
| Account protection | Dedicated account notice | Verified recovery channel when configured and appropriate |

Apply prohibitions before preferences. Within permitted choices use the
most specific explicit preference, then the tree default, then the
personal default. A channel opt-out or block wins over a mention. Mute
changes delivery while unfinished decisions stay available. Use a stable
cursor for new items and a “Show new updates” control to preserve reading
position. Recheck cached items when switching accounts or reconnecting.

## Email choices for a small installation

| Option | Consideration |
| --- | --- |
| In-app only | No outbound mail dependency. Use the accepted recovery and invitation paths and clearly indicate unavailable channels. |
| Host SMTP | Start with one portable sender adapter. Keep credentials on the host. Confirm sender authentication, provider terms and quotas. |
| [Cloudflare SMTP](https://developers.cloudflare.com/email-service/api/send-emails/smtp/) | Evaluate with the same adapter. [Pricing](https://developers.cloudflare.com/email-service/platform/pricing/) limits Workers Free to destinations verified in the host account. Workers Paid includes 3,000 emails per account per month and lists $0.35 per additional 1,000. [Transactional use only](https://developers.cloudflare.com/email-service/reference/faq/). Verify eligibility for each digest type. |
| [Resend](https://www.resend.com/pricing?product=transactional) | The published transactional free allowance is 3,000 per month with a daily limit of 100. Its [API idempotency keys](https://resend.com/changelog/idempotency-keys) last 24 hours. Keep local deduplication independent of transport. |

For 20 recipients, four weekly summaries each would mean 80 messages
before invitations and account mail. Count per recipient, cap optional
sends and reserve capacity for account recovery. Prices are a snapshot.
No plan, delivery service or account configuration was tested or chosen.

Check [sender authentication and subscription guidance](https://support.google.com/mail/answer/81126)
including SPF, DKIM, DMARC and unsubscribe support. Distinguish queued,
provider accepted, delivery reported, bounced and unknown. Treat
[provider suppressions](https://developers.cloudflare.com/email-service/concepts/suppressions/)
as an additional safeguard. No delivery signal proves a person read a
message. Keep recipient addresses and message content out of general logs.

## AI-assisted translation workflow

Use AI to draft missing catalog entries during translation work. Supply
approved source strings, glossary, locale, tone, placeholder descriptions
and fictional examples. Never include production messages or profiles.
Use an authorized local model or contributor-provided credentials. Save
drafts separately from released translations and reuse reviewed output
across installations without an AI call per email.

Validate placeholders, plural categories, links, markup, direction and
accessible text. Require human review before release, with fluent review
of permission, consent, spending, privacy and delivery language. Record
source revision and draft origin. Invalidate affected reviews when meaning
changes. Fall back to a complete reviewed message. [Weblate workflows](https://docs.weblate.org/en/latest/workflows.html)
illustrate keeping machine drafts separate from approved strings.

Translating a family message, record or testimony is a distinct operation.
Require rights for the exact material and destination, preserve the
original and label the interpretation. Never forward private text to
a translation service just because the recipient chose another language.

## Scope and verification

First evaluate in-app Activity, Inbox, linked Review, contextual threads,
basic controls and optional transactional email. Add scheduled summaries
after testing permission changes and missed windows. Defer standalone
chat, inbound email replies, SMS, native app push and live cross-host messaging.
Browser push is a separate option. Its release placement remains open.

Use synthetic families to test a revoked recipient during dispatch, a
blocked mention, a late reply after mute, duplicate offline sends, an
uncertain mail handoff, a repeated quiet hour and a missing translation.
Check screen reader announcements and shared-screen previews. Verify that
an agent cannot send a family message merely by suggesting a draft.
These are research scenarios. No messages were sent.
