# Invite a relative, recover a login and delegate research with Better Auth

- Outcome: [Refinements, safeguards and database-first approach accepted](../adrs/0034-account-access.md)
- Reviewed: 2026-12-18
- Related: [Framework decision](../adrs/0033-better-auth.md), [15 account principles](0047-account-access.md#fifteen-accepted-principles), [family collaboration](../adrs/0007-family-collaboration.md), [recovery](../adrs/0009-recovery-and-succession.md) and [human review](../adrs/0029-ai-interaction.md)

## 1. Plugins, adapters and deployment

Start with Better Auth core, the React client, server-side sessions and
[passkeys](https://better-auth.com/docs/plugins/passkey). Add only the
plugins a deployment actually uses. Put the [TanStack Start cookie plugin](https://better-auth.com/docs/integrations/tanstack)
last. Exercise both direct auth routes and server functions.

| Choice | Recommended boundary |
| --- | --- |
| First passkey | Prefer a restricted invitation enrollment flow. Better Auth also documents sessionless registration using resolveUser. The server must validate an unexpired invitation and identify the intended new account. Never resolve to an existing account by supplied email alone. |
| Password fallback | Evaluate password plus TOTP and single-use recovery codes. The [2FA plugin](https://better-auth.com/docs/plugins/2fa) distinguishes passwordless factor enrollment from which sign-ins it challenges. Require fresh proof to modify factors. |
| Organization plugin | Defer unless installation membership warrants it. If used for mail invitations, explicitly [require verified email](https://better-auth.com/docs/plugins/organization). Tree branches, sources, private people and helper rights still require application checks. |
| Session cache | Start with database sessions. [Cookie caching](https://better-auth.com/docs/concepts/session-management) can delay revalidation. Require a current session and grant for sensitive actions and verify the active account again at commit. |

The initial comparison proposed [direct D1](https://better-auth.com/blog/1-5).
Use the [Relations v2 adapter selected in A35](../adrs/0035-drizzle.md)
for the integration trial. Keep direct D1 as a comparison only. Maintain
one migration path per backend with the enabled plugin schema. Keep
credentials and session tables out of TanStack DB sync and family exports.

[D1 batch semantics](https://developers.cloudflare.com/d1/worker-api/d1-database/)
cover statements submitted together. Verify what the pinned adapter
actually commits. If account creation succeeds and membership fails,
leave the account without access. A retry must resume the same enrollment
without creating a duplicate or using a revoked invitation. Verify CPU,
latency and concurrent writes separately for each host.

### Session revocation with joins

[Repeat the local trials](../verification/replays/README.md#reed-database-replay) with the checked-in fixtures.

20 December 2026 UTC · Partial evidence for [S34.1](../specs/platform.md#s34).
Use the [Reed pins](../dependencies/README.md#reed-versions-and-ownership)
and the [Relations v2 setup](0049-database-architecture.md#relational-queries-on-rc6).
Two Better Auth instances shared a secret and one database within each
test. Run on Node SQLite and in local workerd with D1. Enable
`advanced.database.joins` and omit Redis. Create two sessions for
one synthetic account, read both, then use the first to revoke the
second. Replay the original second cookie through the other instance.

| Session setting | Ordinary getSession after revocation | With disableCookieCache |
| --- | --- | --- |
| Cookie cache off | Null | Null |
| Cookie cache on, 300-second trial lifetime | Revoked session returned | Null |

Both runtimes produced these results. Only one session row remained and
the first session still worked. The cache-on case is a negative control.
Keep [cookie caching](https://better-auth.com/docs/concepts/session-management)
off for the initial database sessions. Joined reads still require current
grants. This test did not exercise separate processes, remote replicas,
an actual protected write or a grant revoked while the session stays valid.

## 2. Pacer and abuse prevention

Use [Pacer](https://tanstack.com/pacer/latest/docs/framework/react/guides/rate-limiting)
for resend feedback and optional local pacing. Its state lives in memory.
[Better Auth's limiter](https://better-auth.com/docs/concepts/rate-limit)
does not cover direct server auth.api calls. Put a shared policy at both
entry points and record one charge per intended attempt per policy.

| Limit | Where to evaluate it |
| --- | --- |
| Broad traffic bursts | Optional [Workers binding](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/). Counts are approximate and per Cloudflare location. |
| Challenge attempts, invitation resends, recovery and mail budgets | Atomic conditional updates in shared storage. Commit the send reservation and pending work together. Limit retries independently of issuance. |
| Highly contended keys | Evaluate a Durable Object per coordination key if measured contention warrants it. Keep a database path for ordinary self-hosting. |

Use trusted request metadata and short-lived counters. A shared family
network must not be the sole identity for a limit. Provide neutral feedback
and another enrolled recovery route. Test concurrent calls across two
instances and a restart. Reject further protected work when the required
authoritative check is unavailable.

## 3. Passkey portability and 1Password

[WebAuthn](https://www.w3.org/TR/webauthn-3/) distinguishes multi-device
and single-device credentials. An account may have several credentials.
A phone and laptop using one synced passkey can share a recovery dependency.

[1Password supports browser passkeys](https://support.1password.com/save-use-passkeys/).
Its [export guidance](https://support.1password.com/export/) documents
passkey transfer to compatible apps through iOS and Android. Desktop
exports currently omit passkeys. Offer “Add another passkey” and “Test
sign-in” while the old credential remains available. If replacing a
manager, register a distinct credential before retiring the old one.
Removing a credential from the site affects all synchronized copies.
Keep a separate backup outside the same vault where practical.

Choose a stable HTTPS hostname before enrolling family members. A move
to unrelated hosting under a different relying party ID needs a tested
reenrollment or recovery plan. Keep the domain when changing servers if
possible. A database backup alone cannot restore a user's authenticator.

## 4. Optional household identity providers

Keep Better Auth as the application login boundary. No extra identity
server is needed for the first family deployment.

| Existing installation | Integration to test | Reason to consider it |
| --- | --- | --- |
| [authentik](https://docs.goauthentik.io/add-secure-apps/providers/oauth2/) | Register a dedicated application and confirm its issuer mode. | Reuse household sign-in with an application-specific issuer. |
| [Authelia](https://www.authelia.com/configuration/identity-providers/openid-connect/provider/) | Configure an OIDC client and exact callback. | Reuse a host's identity service while keeping a local account for attribution. |
| [Keycloak](https://www.keycloak.org/docs/latest/server_admin/) | Test one realm and client, including brokered identities. | Useful if the operator already brokers multiple identity sources. |

Start with an existing account linking an explicitly configured provider.
[Generic OAuth](https://better-auth.com/docs/plugins/generic-oauth)
distinguishes disableImplicitSignUp, which still permits explicit signup
intent, from disableSignUp, which closes provider registration. Test the
latter for existing-account-only access. Disable [implicit linking](https://better-auth.com/docs/concepts/users-accounts).
Require fresh local authentication and proof of provider control. Map
the validated issuer and subject. A changed email, proxy header or group
claim cannot silently add a relative, elevate access or merge identities.
Test provider outage, identity suspension and local session revocation
separately. Keep an independently recoverable operator account.

## 5. Family onboarding and recovery

1. A relative opens an invitation. Show the installation and safe purpose. Offer “I already have an account” and “Set up access”. A wrong signed-in account can switch without accepting anything.
2. Check the intended recipient. Explain where a passkey will be saved. Offer phone, computer or security key choices supported by the device. On a shared computer, offer a personal-device route and avoid persisting the session by default.
3. Confirm the actual family access before acceptance. Return to the invited photograph or question. A helper can explain the process without seeing a code, choosing a credential or gaining access.
4. Offer an independent backup and a practice sign-in that leaves the original session available. On device loss, show existing alternatives. Make clear which protected archives still require separate recovery material.

Follow [accessible authentication guidance](https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum).
Allow paste and autofill, announce errors, preserve the destination and
offer an alternative to scanning a QR code. Test with a shared tablet,
keyboard, screen reader, interrupted invitation and no working email.
Validate the shared-mailbox scenario before promising distinct accounts
with one address. Never use answers about relatives as recovery secrets.

## 6. OAuth, MCP and delegated work

A household provider signs a person into the application. In remote MCP,
the application authorizes a client to act for that person. Keep those
directions and credentials separate. Internal scheduled work uses a
bounded assignment and never needs a user's browser cookies.

Evaluate the [Better Auth MCP plugin](https://better-auth.com/docs/plugins/mcp)
against the [MCP authorization specification](https://modelcontextprotocol.io/specification/latest/basic/authorization).
It already builds on the OAuth provider. Check compatible plugin and SDK
versions before adding it. Begin with approved clients, authorization
code with PKCE, resource-bound tokens, explicit consent and read-only tools.

For example, a user permits a client to read citations for a particular
question until tomorrow. The consent screen shows the client, question,
allowed operations, expiry and revocation action. On each request check
the token's issuer, audience, expiry and scope, then intersect those rights
with current user permissions, assignment, source terms and privacy rules.
Exclude unrelated private notes and living people. A tool scope alone
cannot authorize an export, merge, publication or external provider call.

Show connected clients separately from signed-in devices. On revocation,
deny subsequent requests and pause dependent work. Explain copies already
released. Test with the wrong installation, expired grant, narrower tree
access and revoked evidence before enabling remote clients.

## Eight accepted refinements

1. Start with a minimal plugin set and test interrupted enrollment on each adapter.
2. Enforce shared limits for both auth routes and server functions. Keep Pacer optional.
3. Test an independent backup while the original login still works.
4. Plan credential and domain migration before inviting relatives.
5. Require deliberate provider linking and close provider registration by default.
6. Give helpers a way to guide enrollment without receiving credentials or permission.
7. Keep remote client consent, application permissions and background assignments separate.
8. Test recovery, revocation and accessibility across hosts before enabling each optional path.

This review used documentation only. No runtime, provider, passkey,
recovery or MCP interoperability tests were performed.

## Do we need Redis?

Start with the application database and no Redis dependency. Choose a
store by the consequences of an outdated value. A stale public glossary
and a stale permission to read a living person's record have very
different consequences.

| Need | Cloudflare option | Proposed use |
| --- | --- | --- |
| Sessions and grants | [D1](https://developers.cloudflare.com/d1/best-practices/read-replication/) | Keep the database authoritative. If using replicas, verify a current primary read for revocation checks. A D1 database session controls read consistency, independently of Better Auth sessions. |
| Read-heavy, replaceable data | [Workers KV](https://developers.cloudflare.com/kv/api/write-key-value-pairs/) | Consider versioned public catalogs. Writes can be delayed across locations and concurrent updates can overwrite each other. Exclude session validity, one-time challenges and strict counters. |
| Strict shared limits | [Durable Objects](https://developers.cloudflare.com/durable-objects/) | If needed, route a specific limit key to one object and check and update it atomically. Separate objects and D1 do not share that transaction. Keep a mail reservation with its pending send in the database. |
| Early burst protection | [Workers Rate Limiting](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/) | Approximate per-location limits supplement shared enforcement. |
| Background delivery | [Queues](https://developers.cloudflare.com/queues/reference/delivery-guarantees/) | Optional dispatch for durable jobs. Expect possible duplicate delivery and keep a single effect per operation. |
| Redis API compatibility | [Upstash integration](https://developers.cloudflare.com/workers/databases/third-party-integrations/upstash/) | A third-party service for Workers if a future dependency needs Redis commands. Verify the required operations and data handling first. |

[SQLite-backed Durable Objects](https://developers.cloudflare.com/durable-objects/platform/pricing/)
are available on Workers Free and Paid. Check limits against actual
workloads. Keep database-backed enforcement available on conventional hosts.

[Better Auth session storage](https://better-auth.com/docs/concepts/session-management)
changes when secondaryStorage is configured. Sessions move there by
default. Even with storeSessionInDatabase enabled, lookups check secondary
storage first. Configure [rate-limit storage](https://better-auth.com/docs/concepts/rate-limit)
independently. Verify concurrency before relying on a particular adapter.

## Six accepted safeguards

1. **Revocation across devices.** Revoke a helper while a second device has an active session. The next protected operation must check current access even when the session remains valid for another tree.
2. **Concurrent recovery.** Two devices redeem the same recovery credential at once. Only one redemption succeeds. A failed response must not cause another credential change or duplicate notice.
3. **Shared-device switching.** When a relative switches accounts, clear the previous user's visible drafts, search results, push association and active requests. Ignore late responses belonging to the former session.
4. **Restoration and cloning.** Before opening a restored installation, invalidate potentially replayable sessions, challenges and delegated grants. Reconcile access changes since the snapshot. A test clone must never contact real users.
5. **Last-owner recovery.** Practice recovery with email and the household identity provider both unavailable. Confirm that restoring installation control grants no automatic access to another person's restricted material. Repeat for client-protected content if that later mode ships.
6. **Storage changes and outages.** Verify that introducing a cache or changing rate-limit storage leaves session authority intact. With the authoritative store unavailable, preserve permitted drafts, explain the interruption and pause protected operations.
