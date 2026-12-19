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
The [account review](../research/0047-account-access.md) describes a self-hosted
framework with optional providers. That fits independent installations
without requiring a hosted identity service.

## Consequences

Evaluate integrations against Better Auth. [ADR 0034](0034-account-access.md)
defines account and session policy. [ADR 0035](0035-drizzle.md) selects
the Drizzle Relations v2 adapter. External identity providers remain open.
The [isolated account trial](../research/0049-database-architecture.md#local-account-checks)
used Better Auth 1.7.31 outside this repository. Verify the selected
releases and deployment paths together before relying on them.
