# Use Drizzle ORM and Kit 1.0.0-rc.6

- Status: Accepted
- Date: 2026-12-18
- Related: [Better Auth](0033-better-auth.md), [database-backed access](0034-account-access.md) and [compatibility trials](../research/0049-database-architecture.md#drizzle-release-and-better-auth-compatibility)

## Context

The project needs a typed data layer and reviewed SQL migrations.
Local tests exercised the same Drizzle release with Better Auth on
SQLite, Miniflare D1 and PGlite. The default Better Auth generator
emitted the older relations API.

## Decision

Use exactly 1.0.0-rc.6 for drizzle-orm and drizzle-kit. Use Better Auth's
Relations v2 adapter for the tested integration. Keep schema generation
and runtime on the same relations API.

Apply the [six Reed refinements](../dependencies/README.md#accepted-decisions)
in packages/database per [A39](0039-developer-workflow.md#five-clarifications).
Generate the auth schema from the server configuration first, assemble typed
relations centrally and verify [query coverage](../research/0049-database-architecture.md#relational-queries-on-rc6)
after regeneration. Keep generated auth relations last, include tree
scope in local keys and select only permitted fields at every level.

## Consequences

Review subsequent upgrades together and rerun generation, value decoding,
account and migration checks. [Database architecture](0036-database-architecture.md)
defines backend support, migration timing and recovery requirements.
The repository remains in the research phase.
