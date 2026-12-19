# Deliver account mail and family updates without losing an invitation or decision

- Outcome: [Refinements and safeguards accepted](../adrs/0032-family-communications.md)
- Reviewed: 2026-12-18
- Related: [15 communication principles and AI translation](0045-family-communications.md), [recovery](../adrs/0009-recovery-and-succession.md), [authorization](../adrs/0008-authorization-and-privacy.md), [scheduled work](../adrs/0013-durable-execution.md) and [time](../adrs/0031-multilingual-access.md)

## 1. Real-time updates and synchronization

Keep a durable inbox per recipient. Start by refreshing on focus,
reconnect and a bounded interval while visible. Send replies with
ordinary authenticated requests. Use a client operation ID to reconcile
an offline draft sent twice. Persist a per-user change cursor and handle
a missing interval with a fresh authorized snapshot.

For faster updates trial [server-sent events](https://developer.mozilla.org/en-US/docs/Web/API/EventSource)
as a one-way prompt to refresh. Send only an opaque change signal when
permitted. Recheck rights on fetch. A stale tab must not restore a revoked
item or reverse a newer read decision. Reserve bidirectional sockets for
demonstrated needs like simultaneous editing. [Durable Object WebSockets](https://developers.cloudflare.com/durable-objects/best-practices/websockets/)
are an optional Cloudflare implementation. Keep ordinary refresh available.

## 2. Web Push

Offer [Web Push](https://developer.mozilla.org/en-US/docs/Web/API/Push_API)
per device after someone selects an alert category and requests it.
[WebKit's Home Screen guidance](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/)
describes installation and user interaction on iPhone and iPad. Detect
capabilities and retain the inbox when permission is declined.

Explain that a browser push service participates even when the app is
self-hosted. Protect subscription endpoints. Detach them on sign-out,
account change or device revocation. Remove invalid subscriptions.
Keep the payload generic and short-lived. Never include codes, family
names or private links on the lock screen. Suppress the push entirely
if the existence of activity is sensitive. Opening it requires current
access. Avoid a second alert for an item already handled in the app.

## 3. Transactional email and Cloudflare

### Separate delivery from authority

The account system owns every request, expiry, validity check and
result. Email transports the instructions. [Cloudflare Access PIN](https://developers.cloudflare.com/cloudflare-one/integrations/identity-providers/one-time-pin/)
is a separate login option for an Access-protected site. It does not
implement the application's membership, recovery or approval rules.

| Message | Recommended effect |
| --- | --- |
| Verify address | Confirm the pending address with a purpose-bound code or link. Do not grant tree access. |
| Invite a relative or helper | Bind the invitation to the installation, intended recipient, scope and expiry. Confirm identity, show the current grant and require explicit acceptance. Recheck inviter authority. A forwarded or revoked invitation cannot transfer access. |
| Reset a password | Only offer for accounts with a local password. Use a limited reset flow. Keep other factors in place, revoke affected sessions, notify the owner and require normal sign-in. Direct externally managed accounts to their identity provider through appropriate private guidance. |
| Sign-in or second-factor code | Prefer passkeys and enrolled backup authenticators. Do not ship email-only login, magic links or email as the second factor by default. Keep an authenticator-app code distinct from an emailed verification code. |
| Change address or recovery method | Require fresh authentication. Confirm the new address before switching and alert the previous verified contact without disclosing the new address. |
| Lost passkey, device or encryption key | Route to enrolled recovery options. A mailbox alone cannot replace authenticators or unlock client-protected data. |
| Security notice | Send a minimal event notice with a safe path to account settings. Never require an email reply, include a password or expose genealogy. |

[NIST SP 800-63B](https://pages.nist.gov/800-63-4/sp800-63b.html)
excludes email as an out-of-band authenticator and distinguishes address
confirmation and recovery codes. Use this as an assurance benchmark.
Follow [OWASP reset guidance](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html)
for consistent public responses and timing, rate limits, trusted origins,
expiry and single use.

Issue narrowly scoped single-use challenges. Limit attempts and resends
per recipient, requesting client and installation. Invalidate superseded
codes and reject stale queued sends. A link preview or GET must never
consume the challenge or perform the action. Require explicit confirmation.
Keep secrets out of subject lines, logs, analytics and general queues.
Use a protected short-lived delivery mechanism with an opaque job
reference. Never translate a populated security email through AI.
Use approved localized templates with a visible expiry and recovery path.

### Cloudflare capabilities and constraints

| Area | Finding and implication |
| --- | --- |
| Sending | [Email Sending](https://developers.cloudflare.com/email-service/get-started/send-emails/) supports a Workers binding, REST from another host and SMTP. Use a binding for Workers or REST from a self-hosted server. Offer standard SMTP for portability. |
| Domain | Cloudflare DNS is required. Prefer a dedicated sending subdomain. Review bounce MX, SPF, DKIM and DMARC before onboarding. Cloudflare documents adding a reject DMARC policy when missing. Verify all affected senders before changes. |
| SMTP | [Submission](https://developers.cloudflare.com/email-service/api/send-emails/smtp/) uses smtp.mx.cloudflare.net on port 465 with implicit TLS and an Email Sending Edit token. Keep credentials server-side and separate per installation. |
| Receiving | [Email Routing](https://developers.cloudflare.com/email-service/get-started/route-emails/) can forward incoming mail or hand it to a Worker. Outbound account mail does not require moving the family's existing inbox. Check MX conflicts before enabling inbound routing. Never authorize account changes from replies. |
| Plan | [Pricing](https://developers.cloudflare.com/email-service/platform/pricing/) restricts Workers Free to destination addresses verified in the host account. App verification is independent. Workers Paid includes 3,000 outbound messages per account per month, then $0.35 per 1,000. Verified destination sends are free on either plan. |
| Capacity | [Daily quotas](https://developers.cloudflare.com/email-service/platform/limits/) vary by account. Burst limits still apply. Exceeding daily quota can return REST 429 or SMTP 451. The monthly inclusion is not a daily delivery guarantee. |
| Eligibility | The [FAQ](https://developers.cloudflare.com/email-service/reference/faq/) limits sending to transactional messages. Prioritize requested account operations. Keep newsletters out and confirm eligibility before enabling optional family digests. |
| Feedback | [Activity logs](https://developers.cloudflare.com/email-service/observability/logs/) distinguish queued, accepted by receiving server, failed and rejected mail. [Event subscriptions](https://developers.cloudflare.com/email-service/reference/event-subscriptions/) use Queues and can contain address and subject. Verify coverage for unverified recipients before relying on events. Respect [suppressions](https://developers.cloudflare.com/email-service/concepts/suppressions/). |

### Deployment assumptions

Plan the owner's personal deployment around Workers Paid, pending account
verification. Trial Cloudflare first after confirming the sending domain,
remaining account allowance and daily quota. Reserve room for account
mail before optional summaries. A paid subscription alone does not
establish delivery readiness.

Keep Workers Free in the design and test matrix. Test with a verified
destination and an ordinary invited address separately. A successful
operator test must not imply that every relative can receive recovery
mail. Keep in-app updates and manual invitations usable without outbound
mail. Offer existing SMTP or [Resend](https://www.resend.com/pricing?product=transactional)
when the host needs broader delivery without a Workers upgrade.
[Resend idempotency](https://resend.com/docs/dashboard/emails/idempotency-keys)
covers 24 hours via API or SMTP. Keep independent local send records.
Evaluate [React Email](https://react.email/) for HTML and plain text
rendered from the same reviewed content. Test with images off and long
translations. Include no trackers or third-party assets.

Account requests take priority over family summaries. Reserve dispatch
capacity, deduplicate, stop on permanent failures and bound retries by
remaining validity. Reconcile uncertain handoffs. Never silently switch
senders or repeatedly email stale codes. When mail is unavailable show
a neutral service notice and existing recovery alternatives. Before
enabling any mail-dependent feature, test the operator's destination and
an independent recovery path. Allow in-person invitation handoff where
identity can be verified separately.

## 4. Family discussions, privacy and moderation

Begin with threads attached to authorized material. Show the audience
and separately check quoted content and attachments. Distinguish a
one-person request from a group reply. A new group member does not inherit
old messages automatically. Disable replies when access changes and
preserve a private draft only if still permitted.

Protect transport and storage under the existing security decisions.
Describe what administrators can read. Do not promise end-to-end
encryption for server-readable threads. Keep client-protected details
out of server search, previews and AI. A report previews the selected
excerpt, recipient and consequences. Block further direct contact without
silently changing evidence or tree rights. Offer a separate escalation
path when the designated moderator is involved. Defer standalone chat,
presence, cross-host messaging and new encrypted messaging protocols.

## 5. Internal delivery versus Novu

[Novu's model](https://docs.novu.co/platform/concepts/notification-event)
separates events, workflows, subscriber jobs and channel messages.
Compare those capabilities with the existing job and review model.
A separate service would still require per-recipient authorization,
revocation, identity mapping, operational support and deletion handling.

Start with the existing database and worker. Commit the originating
change and pending dispatch together. Keep notification state, channel
attempts and review state separate. Reconsider Novu if managing workflows
and channel preferences becomes a measured burden. Check self-hosted
features, licensing and privacy boundaries before adopting it.

## 6. AI summaries, translation and attention

Start with deterministic summaries grouped by operation and audience.
Show why each item arrived. Skip empty windows and respect mute and quiet
hours. Let the reader inspect the underlying changes. Preserve required
reviews and deadlines even if a summary misses them.

Offer optional AI drafts from authorized material only. Recheck rights
at generation and delivery, discard stale summaries and retain links to
supporting changes. Never infer an approval, invent a family relationship
or send on the user's behalf. Keep the [catalog translation workflow](0045-family-communications.md#ai-assisted-translation-workflow)
separate from runtime translation. Send only reviewed account templates
with validated variables filled locally.

## Twelve accepted refinements

Apply these alongside the [15 communication principles](0045-family-communications.md#fifteen-accepted-principles)
and [AI-assisted translation workflow](0045-family-communications.md#ai-assisted-translation-workflow).

1. Keep transactional mail independent of the delivery provider.
2. Evaluate Cloudflare Email Service first for the owner's deployment.
3. Evaluate React Email for reusable localized HTML and plain-text templates.
4. Apply separate policies to account requests, security alerts and family updates.
5. Prefer passkeys with independent recovery options.
6. Prioritize account mail and budget capacity for it.
7. Keep inbox synchronization durable, with optional real-time updates.
8. Make Web Push optional and configurable per device.
9. Attach family discussions to a clear context and audience.
10. Reuse the existing background job design for notification dispatch.
11. Offer optional AI drafts for summaries and translations.
12. Monitor delivery outcomes, respect suppressions and recover safely from outages.

## Six accepted safeguards

| Case | Expected behavior |
| --- | --- |
| A host tests mail to its own verified address | Show the actual recipient restrictions and recovery options before inviting anyone. Test a representative non-operator account with permission. Keep a recovery route independent of outgoing email. |
| A backup is restored or copied to staging | Start with outbound email, push and cross-host dispatch paused. Isolate test destinations. Reconcile pending sends, expiry, revoked grants and opt-outs before resuming. Invalidate restored challenges that may have been redeemed since the snapshot. |
| Someone changes their email or signs out of a shared phone | Cancel queued family deliveries to retired destinations. Recheck newly verified addresses and device ownership. Treat the deliberate security alert to the former address as a separate operation. |
| Two relatives reply offline after the audience changes | Show the current audience and ask for confirmation before sending to newly included people. Never silently expand access to quoted text, attachments or earlier messages. |
| A provider nears a quota or spending ceiling | Pause optional deliveries first. Show the host actionable status without message bodies or codes. Local prioritization cannot guarantee capacity on a shared provider account. Offer independent recovery when sending fails. |
| A translation or summary changes after review | Regenerate from current permitted inputs. Keep reviewed templates separate from AI drafts. Display required actions and deadlines from authoritative records even if a summary omits them. |

Workers Free is a deployment target to evaluate. [Workers limits](https://developers.cloudflare.com/workers/platform/limits/)
include CPU and request budgets in addition to the email restrictions.
Measure representative sign-in, synchronization and delivery workloads
before promising feature parity. Keep provider selection independent
of the decision to support self-hosting.

## Proposed evaluation

Use synthetic accounts and a test mail sink before any live trial.
Exercise duplicate requests, delayed codes, forwarded invitations,
scanned links, revoked helpers, full quotas, hard bounces and provider
outages. Verify that unsubscribing from family updates leaves requested
account operations available. Test a shared phone after logout, an
offline reply and a digest after access changes. Compare recovery time,
duplicate notices and missed reviews with and without summaries.

No service was provisioned, no mail or push was sent and no account plan,
deliverability, deployment or authentication behavior was verified live.
