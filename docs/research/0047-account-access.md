# Sign in to an installation and recover access without changing family identity

- Outcome: [Better Auth selected](../adrs/0033-better-auth.md) and [account principles accepted](../adrs/0034-account-access.md).
- Follow-up: [Integration, recovery and delegation](0048-authentication-integration.md)
- Reviewed: 2026-12-18
- Related: [Authorization](../adrs/0008-authorization-and-privacy.md), [recovery](../adrs/0009-recovery-and-succession.md), [phased security](../adrs/0011-phased-security.md), [communication](../adrs/0032-family-communications.md) and [account mail](0046-communication-delivery.md#separate-delivery-from-authority)

## Framework decision and scope

Use Better Auth for authentication. Its [framework](https://better-auth.com/pricing)
can run independently of its hosted dashboard. Keep one account per
human actor per installation. A family tree profile is a research subject.
Matching an email, a name or an external record never connects those
identities automatically. An invited helper signs in as themselves.

For the first trial use one stable HTTPS origin, passkeys, an independent
backup method, server-side sessions and explicit invitations. Keep public
registration closed. Evaluate a password plus authenticator app as a
fallback where needed. Defer broad social login, external identity
infrastructure and remote agent access until each has a specific use.

## How the stack fits

| Layer | Documented behavior and proposed boundary |
| --- | --- |
| React and TanStack Start | [Better Auth's integration](https://better-auth.com/docs/integrations/tanstack) mounts the auth handler under /api/auth and places tanstackStartCookies last for server calls that set cookies. Use the React client with accessible application-owned screens. Keep session-dependent responses out of shared caches. |
| Application server | [Start middleware](https://tanstack.com/start/latest/docs/framework/react/guide/middleware) can cover routes and server functions. Load the actual actor on the server. Check current grants, target and action at the operation itself, including direct calls and background work. Route redirects are only navigation. |
| Workers and D1 | [Better Auth documents direct D1 support](https://better-auth.com/blog/1-5). Compare this with a [Drizzle adapter](https://better-auth.com/docs/adapters/drizzle) if shared schema management warrants it. Pick one migration owner. Test reset, invite acceptance and revocation across failures. Do not assume transactional parity. |
| D1 consistency | [Cloudflare D1 sessions](https://developers.cloudflare.com/d1/best-practices/read-replication/) address database consistency. For sensitive checks require authoritative reads and verify actual adapter routing. A database bookmark is unrelated to a user's login. |
| Self-hosting | Exercise the same flows on the chosen SQLite or PostgreSQL deployment, including trusted proxy configuration and restore. Verify [Worker CPU budgets](https://developers.cloudflare.com/workers/platform/limits/) separately before offering passwords on Workers Free. Preserve approved password protection regardless of cost. |
| Offline and TanStack DB | Sync only permitted data. A cached user is a display hint. Bind local data to the account, respect offline grants, clear protected views on logout and reauthorize pending writes on reconnect. Offline unlock and online sign-in are separate. |
| MCP and extensions | Give agents revocable grants restricted by client, installation, audience, operation and expiry. Never copy session cookies into clients. Evaluate [OAuth provider support](https://better-auth.com/docs/plugins/oauth-provider) separately before remote access. |

## TanStack Pacer and server functions

[The Pacer guide](https://tanstack.com/pacer/latest/docs/framework/react/guides/rate-limiting)
describes an in-memory limiter that runs in server JavaScript. A limiter
created inside each request starts anew. A reused instance sees only the
work reaching that instance and disappears on restart.

| Location | Suitable responsibility |
| --- | --- |
| Browser | Debounce suggestions, disable a pending submit and reflect the server's resend wait. Preserve accessible feedback and ordinary form submission. |
| Server instance | Optionally smooth noncritical bursts within a worker. Bound memory and isolate callers. Do not queue authentication attempts for automatic replay. |
| Start server functions | Enforce the shared request policy before calling auth.api. Apply equivalent protection to direct auth routes. Count each attempt once per applicable policy. |
| Shared storage | Atomically enforce challenge attempts, recipient resend windows and installation mail budgets across instances. Use the existing database first. Test concurrent updates and expiry. If the authoritative check fails, pause protected actions. |

[Better Auth rate limiting](https://better-auth.com/docs/concepts/rate-limit)
defaults to memory and excludes direct server-side auth.api calls. It
supports database and custom storage. Verify concurrency behavior before
depending on those counters alone. Use only trusted proxy address data.
Combine source, recipient and action limits so relatives on a shared
network are not treated as one person. Return consistent public responses
without disclosing membership. [Workers rate limiting](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/)
can absorb edge bursts with per-location counters. Keep shared limits
independent of the edge. Avoid a new service until measurements justify one.

## Fifteen accepted principles

### Accounts and invitations

1. **Bootstrap privately.** Allow a one-time installation-owner setup controlled by the operator. Close it after completion. Concurrent attempts must not create two owners. Provide a recovery path independent of outgoing mail.
2. **Enforce invitation-only enrollment.** Gate all creation paths, including password, passkey, OAuth callbacks and API routes. Require the intended recipient, explicit acceptance, valid grant and current inviter authority. A signed-in account without a grant sees no family material.
3. **Separate identity and permission.** Keep account, external identity, family person, installation role and tree membership distinct. Preserve the actual actor and represented owner. Never share credentials with a helper.
4. **Manage the lifecycle.** Offer a security page for names, verified contacts, credentials, linked providers, sessions and recovery readiness. Support suspension, transfer of ownership and closure. Prevent removal of the last owner or usable sign-in method. Preserve permitted contributor attribution when account data is removed.

### Passkeys and MFA

5. **Prefer verified passkeys.** Require user verification for registration and authentication. Use a stable, narrow relying party ID and explicit trusted origins. Plan domain moves before retiring the old host. Test platform passkeys and separate security keys. See [WebAuthn](https://www.w3.org/TR/webauthn-3/) and [Better Auth passkeys](https://better-auth.com/docs/plugins/passkey).
6. **Protect enrollment.** Bind first enrollment to a validated invitation or owner setup. An email lookup alone cannot add a passkey. Require a fresh existing factor for later additions or removal. Encourage an independently recoverable backup and explain when devices share the same sync account.
7. **Define the required proof per route.** A verified passkey can satisfy ordinary sign-in. If passwords are offered, require a verified authenticator-app code as well. Do not assume an OAuth response satisfies local MFA. Keep restricted enrollment sessions away from application data. [Better Auth 2FA](https://better-auth.com/docs/plugins/2fa) defaults to credential endpoints and does not automatically challenge passkey or social sign-in.
8. **Reauthenticate for consequences.** Require a fresh user gesture and verified proof bound to the same actor and action for authenticator changes, sensitive exports, recovery changes and broad grants. Present the actual effect for separate confirmation. Better Auth [session freshness](https://better-auth.com/docs/concepts/session-management) is based on creation time. That alone cannot demonstrate renewed intent.

### Sessions and providers

9. **Use revocable sessions.** Prefer host-only Secure, HttpOnly cookies, explicit origins and framework request-forgery protections. Start without cookie session caching. Enforce server-side idle and absolute lifetimes. Warn before expiry and preserve permitted drafts. Offer a shorter shared-device session. See [Better Auth security](https://better-auth.com/docs/reference/security).
10. **Make revocation visible.** List sessions with an approximate device label and last activity. Allow sign-out here, elsewhere or everywhere. Recheck grants separately on every protected operation. Stop live updates, detach push and re-evaluate delegated work when relevant authority ends.
11. **Keep providers optional.** Support local sign-in independently of Oakoss and cloud vendors. After stable, evaluate [generic OIDC](https://better-auth.com/docs/plugins/generic-oauth) for an existing household identity service. Use the validated [issuer and subject](https://openid.net/specs/openid-connect-core-1_0.html) as the external identity. FamilySearch access remains a separate research connection.
12. **Link deliberately.** Disable [implicit account linking](https://better-auth.com/docs/concepts/users-accounts) and automatic provider registration. Require a signed-in user to reauthenticate and prove control of the new provider. Notify the owner. An email change or recycled mailbox cannot merge accounts.

### Recovery and operation

13. **Prepare for device loss.** Offer a second independent passkey or security key and protected, one-use recovery material. Test a no-mail recovery path before relying on it. Limit recovery sessions to restoring access and alert existing contacts. Follow [OWASP guidance on changing factors](https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html).
14. **Keep recovery boundaries explicit.** Password reset must preserve other factors. Enable and verify [session revocation on reset](https://better-auth.com/docs/reference/options). Reconcile incomplete changes before resuming access. A recovered login cannot unlock client-protected archives, impersonate a relative or confer inheritance.
15. **Make protection portable.** Apply shared limits to routes and server functions, keep sensitive logs minimal and test equivalent protections across hosts. Provide accessible instructions, password-manager support and alternatives when a device lacks a compatible authenticator.

## Checks before deploying Better Auth

- Invite a parent using an independent account. Verify a revoked invitation, duplicate acceptance and an existing provider with the same email cannot grant unintended access. The [generated SQLite schema](0051-database-performance-and-privacy.md) declared email unique. Test [shared mailboxes](0048-authentication-integration.md) and absent email against the [core user schema](https://better-auth.com/docs/concepts/database) before promising support. Do not invent deliverable addresses.
- Demonstrate first passkey enrollment without public registration, and fresh verification for an existing account without changing the signed-in actor. Test each MFA route separately and preserve a draft across reauthentication.
- Submit equivalent resend requests through the auth handler and a server function across two instances. Restart one instance. Verify the shared allowance and single delivery survive. Repeat with the shared store unavailable.
- Revoke a helper during a live session, then reconnect a stale device. Test failed reset, lost phone, identity provider outage, owner recovery and a restored backup with pre-restore sessions.
- Compare Worker and self-hosted deployment using pinned stable packages. Check migrations, cookies, server rendering, CPU, consistency and accessible keyboard and screen-reader flows.

This review covered documentation only. The [database trial](0049-database-architecture.md)
later exercised a subset of Better Auth. Verify each provider, recovery
method and session policy on both deployment targets.
