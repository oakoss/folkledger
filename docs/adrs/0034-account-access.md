# Protect account access with database-backed controls

- Status: Accepted
- Date: 2026-12-18
- Related: [Better Auth](0033-better-auth.md), [authorization](0008-authorization-and-privacy.md), [recovery](0009-recovery-and-succession.md) and [communications](0032-family-communications.md)

## Context

Relatives can share devices, networks and recovery dependencies. A
change of host, login provider or cache must preserve each person's
identity and the current limits of their access.

## Decision

Adopt the [15 account principles](../research/0047-account-access.md#fifteen-accepted-principles),
[eight integration refinements](../research/0048-authentication-integration.md#eight-accepted-refinements),
[six safeguards](../research/0048-authentication-integration.md#six-accepted-safeguards)
and [database-first approach with optional Redis](../research/0048-authentication-integration.md#do-we-need-redis).

Use Better Auth with invitation-only enrollment, independent recovery
and revocable sessions. Verify passkey enrollment and sign-in with user
verification, MFA support and independent recovery before protected
personal use in alpha. Repeat before beta invitations and on both clean
stable installs. A verified passkey can satisfy ordinary sign-in.

Under [A48](0048-product-defaults.md), password plus TOTP is conditional on
equivalent assurance. Verify shared and absent email separately against
the adapter. Defer external identity providers. Follow the
[sign-in rules](../research/0047-account-access.md) on every enabled route.
Require explicit provider linking and fresh proof for consequential
actions. Keep actor identity, family permissions, protected data recovery
and delegated work distinct.

Use the application database as the initial authority for sessions and
shared limits. Disable Better Auth session cookie caching. Recheck the
current tree grant even when the session is valid. Enable database joins
only after authorization and [revocation checks](../research/0048-authentication-integration.md#session-revocation-with-joins)
pass on the target host. Keep Redis optional. Require equivalent revocation and
failure behavior before changing session storage or introducing a cache.

## Consequences

Test concurrent enrollment and recovery, shared devices, last-owner
access, restoration and outages across supported hosts. Verify adapter
behavior and operational limits before release. [ADR 0036](0036-database-architecture.md)
selects D1 and native SQLite for the initial hosts. Optional providers and
exact session lifetimes remain open.
