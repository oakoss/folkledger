# Use Better Auth for authentication

- Status: Accepted
- Date: 2026-12-18
- Related: [Account access](../research/0047-account-access.md), [authorization](0008-authorization-and-privacy.md) and [recovery](0009-recovery-and-succession.md)

## Context

An installation needs a way to authenticate people while preserving
independent family identities, scoped helper access and the ability to
self-host. The proposed stack includes TanStack Start and a Cloudflare
deployment alongside conventional hosting.

## Decision

Use Better Auth for authentication. Keep the application's existing
responsibility for genealogy permissions, evidence, delegated actions
and recovery of protected material.

## Consequences

Evaluate integrations against Better Auth. The framework choice leaves
the [15 account principles](../research/0047-account-access.md#fifteen-proposed-principles),
plugin set, providers, storage adapters and session policies open.
Verify the selected releases and deployment paths before relying on them.
No dependency has been installed.
