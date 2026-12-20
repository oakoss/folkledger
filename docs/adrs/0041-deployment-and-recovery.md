# Deploy independently and restore without reopening revoked access

- Status: Accepted
- Date: 2026-12-18
- Related: [Recovery](0009-recovery-and-succession.md), [database](0036-database-architecture.md), [workspace](0039-developer-workflow.md) and [verification](0040-testing-and-preferences.md)

## Context

A family needs to keep working through a home outage and recover its
research after losing a hosting account. A valid database can still
contain revoked permissions. A new empty database can look like a
successful upgrade. Both failures require checks outside the application
version being installed.

## Decision

Adopt all 26 items. The tooling comparison settles the primary Cloudflare
path. A local build cannot verify account provisioning or a hosted install.
Optional integrations and verification trials retain their stated scope.

| Items | Accepted scope |
| --- | --- |
| 1–15 | [Runtime, costs, releases, backups and disaster recovery](../research/0063-deployment-and-recovery.md#fifteen-recommendations) |
| 16–22 | [Provisioning, images, Coolify, Oakum, operator experience, backup tools and infrastructure independence](../research/0064-distribution-and-recovery.md) |
| 23–26 | [Separate installs and upgrades, secure first boot, one migration authority and isolated environments](../research/0065-cloudflare-tooling.md#four-safeguards-before-distribution) |

### Hosting and installation

Run one writable installation. For the project owner's invitation-only
site, prefer Workers, D1 and private R2. Use the [pinned Cloudflare
CLI and Vite plugin](../dependencies/README.md#reed-versions-and-ownership)
with typed cloudflare.config.ts. Retain
Wrangler for verified fallback procedures. Keep Alchemy v2 optional for
future infrastructure automation. Require no shared Oakoss service.

Support Docker Compose independently with Node, Nitro and local SQLite. Keep
Coolify optional and PostgreSQL subject to parity tests. In the personal
recovery setup, use the Proxmox VM for local database storage and Unraid
for independent backup copies. Normal Cloudflare operation must continue
when the home network is down.

### GEN-9 host decision

On 20 December 2026 the owner accepted the [ten recommendations and five
refinements](../dependencies/README.md#gen-9-host-and-package-decisions).
Use [Nitro for Node](https://tanstack.com/start/latest/docs/framework/react/guide/hosting)
and Docker. Keep the native Cloudflare build for Workers. Nitro owns the
Node listener, static assets and shutdown hooks. Folkledger owns startup
validation, database lifetime and request policy. The [comparison](../development/performance.md#gen-9-host-comparison)
favored Nitro for fewer custom hosting responsibilities and connection
reuse during route edits. Its release candidate and generated output
require verification on upgrade.

### Installation safeguards

Prove guided installation before offering a self-contained Deploy to
Cloudflare template. Check released metadata for account identifiers.
Keep setup private until the operator provisions secrets, applies reviewed
migrations and enrolls the first owner. Never migrate on an ordinary
request. GEN-4 remains an isolated experiment. On upgrade, verify the
existing installation and storage identities before accepting writes.

### Releases and recovery

Coordinate a single application release through Oakum and GitHub Actions.
Verify both targets, attach all artifacts and recovery instructions, then
publish. Operators choose when to upgrade. Check migration compatibility
before rollback and preserve pending offline work.

Use consistent recovery sets with independent encrypted copies, separate
recovery material and a disconnected copy. Prefer restic for scheduled
snapshots. Keep Kopia an alternative and Litestream optional for local
SQLite. Rebuild derived indexes. Restore in isolation and reconcile
erasures, permissions, sessions and external effects before resuming work.
Prevent the previous installation from accepting writes before cutover.

The [D1 recovery path](../research/0063-deployment-and-recovery.md) with full-text
search remains open. Restore all authoritative rows and media references
from an independent export, rebuild derived indexes and verify search
without relying on SQL export of virtual tables.

## Consequences

Test the [personal recovery targets](../research/0063-deployment-and-recovery.md#personal-recovery-targets)
of at most 24 hours of lost server-confirmed work and private core access
within a day of starting recovery. Measure full media restoration separately.
Check monthly samples and rehearse cross-host recovery quarterly and before
risky upgrades. These targets remain unverified.

The [local trials](../research/0065-cloudflare-tooling.md#local-comparison)
do not establish hosted deployment or migration parity. Verify the button,
actual Start builds, native images, Coolify persistence and full recovery
before advertising support.
