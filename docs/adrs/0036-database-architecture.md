# Preserve evidence and access across database changes

- Status: Accepted
- Date: 2026-12-18
- Related: [Drizzle](0035-drizzle.md), [account access](0034-account-access.md) and [family media](0024-family-media.md)

## Context

A family may start on Cloudflare, move to a private host or restore an
older backup. The same claims, access boundaries and pending work must
survive each transition. A successful migration and valid foreign keys
alone cannot establish that evidence survived.

## Decision

Adopt all 36 requirements in the following sections.

| Scope | Requirements | Application |
| --- | ---: | --- |
| [Architecture](../research/0049-database-architecture.md#fifteen-principles) | 15 | One authoritative database per installation, tree-scoped evidence, conditional writes, atomic pending work and portable recovery. |
| [Database trials](../research/0050-database-trials.md#eight-refinements) | 8 | Enforce scope in relationships, separate operation and attempt IDs, coordinate upgrades and measure whole workflows. |
| [Performance and privacy](../research/0051-database-performance-and-privacy.md#apply-the-vendor-guidance-selectively) | 10 | Minimize reads and diagnostic data, keep access checks current and commit critical effects before acknowledging success. |
| [Acceptance checks](../research/0051-database-performance-and-privacy.md#acceptance-checks) | 3 | Check evidence preservation, isolation on reused connections and privacy after restore. |

Start with D1 on Workers and built-in node:sqlite on a single Node host.
[Node 26.15.1](https://github.com/nodejs/node/blob/v26.15.1/doc/api/sqlite.md)
classifies node:sqlite as stability 1.2 (release candidate). The macOS
trial cannot establish Linux deployment support. Verify client identity,
persistence, concurrency, backup and latency on Linux before relying
on this driver in deployment. Repeat on runtime upgrades.
Keep better-sqlite3 as a fallback. Apply the [Reed performance decisions](../dependencies/README.md#accepted-decisions)
and compare [query plans and costs](../research/0051-database-performance-and-privacy.md#reed-performance-follow-up)
before adding indexes beyond the generated schema. Maintain a
separate PostgreSQL dialect with the same behavioral requirements.
Deployment support waits for [parity](../research/0076-release-review.md#3-bound-the-first-release-by-capability). Move
between engines by verified transfer. Run reviewed migrations at D1
deployment or coordinated self-hosted startup.

## Consequences

A restored installation must reconcile deletions and revoked access
before resuming sharing or queued delivery. An upgrade must account for
changed evidence links. A retried edit must preserve its original identity
without repeating notifications or other effects.

Acceptance sets the requirements. Backend parity, hosted D1 behavior and
production pooling still need validation. Never migrate on an ordinary
request in a release. GEN-4 is an isolated first-request D1 spike.
Interrupt a deploy-time upgrade, retry without duplicating effects and
reject [changed SQL under an applied name](../research/0049-database-architecture.md#gen-4-migration-findings)
before serving incompatible traffic.
