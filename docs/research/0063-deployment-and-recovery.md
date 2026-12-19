# Deploy one family installation and recover it on another host

- Outcome: [Accepted deployment and recovery decisions](../adrs/0041-deployment-and-recovery.md)
- Follow-up: [Seven provisioning, release and recovery refinements](0064-distribution-and-recovery.md)
- Reviewed: 2026-12-18
- Related: [Hosting and media](../adrs/0024-family-media.md), [database](../adrs/0036-database-architecture.md), [testing](../adrs/0040-testing-and-preferences.md), [recovery](../adrs/0009-recovery-and-succession.md) and [jobs](../adrs/0013-durable-execution.md)

## Starting point

Run the invitation-only installation on Cloudflare. Give the family a
single writable installation. Home equipment can pull independent copies
and restore service after an incident. A power cut at home should interrupt
backup freshness only. No Oakoss service, permanent development server,
paid AI subscription or public registration is required.

| Role | Primary installation | Independent recovery or self-host |
| --- | --- | --- |
| Web and API | TanStack Start on Workers with static public assets | Same apps/web source built for Node in Docker Compose |
| Authoritative data | D1 with transactional job and audit state | Local SQLite volume for one host, PostgreSQL profile after validation |
| Managed originals | Private R2 with immutable object identifiers | Local media or private object storage, with verified copies on Unraid |
| Job dispatch | Scheduled wake-up and bounded work, optional queue | Local runner with the same durable claims and retry rules |
| Operator | Owner-controlled Cloudflare account | Direct Compose or Coolify in the Proxmox VM |

## Fifteen recommendations

### Runtime and operating cost

1. **Separate build targets.** Use the [Cloudflare Vite plugin](https://developers.cloudflare.com/workers/framework-guides/web-apps/tanstack-start/) for Workers and a separate Node build. Keep provider bindings in host adapters. Evaluate Nitro only for Node. Test both homepage modes and protect all nonpublic responses from shared caching.
2. **Keep Cloudflare small.** Put structured evidence in D1 and bytes in [private R2](https://developers.cloudflare.com/r2/buckets/public-buckets/). Authorize each transfer. Bound requests and retries. Keep derived indexes rebuildable. Add Queues, Durable Objects, external search or media processors only against measured needs. Report unavailable capabilities explicitly.
3. **Preserve a recoverable database.** [D1 SQL exports](https://developers.cloudflare.com/d1/best-practices/import-export-data/) block other requests and exclude databases containing virtual tables. Trial an independent, versioned export of authoritative records that omits FTS and other projections. Compare a separate rebuildable search database if native dumps are required. Never drop live search tables to make a routine backup. Include the lag and privacy cost of a second index in that comparison.
4. **Control spending per service.** Track Worker CPU and requests, D1 rows and size, R2 bytes and operations, backup growth, email and AI separately. Warn before limits, throttle optional work first and preserve recovery access. The [Workers spending limit](https://developers.cloudflare.com/workers/platform/pricing/) can interrupt other Workers in the same account and excludes other products. Avoid enabling it implicitly.
5. **Ship a portable Compose profile.** Use a small non-root image, explicit persistent volumes, runtime secrets and a single coordinated migration. Use [Compose dependencies](https://docs.docker.com/compose/how-tos/startup-order/) for successful migration completion and database readiness. Keep [SQLite WAL](https://sqlite.org/wal.html) on local VM storage. Use Unraid for backup copies or managed media, never a network-mounted live WAL database. Start with one writer installation.
6. **Keep Coolify optional.** Consume the same [Compose definition](https://coolify.io/docs/applications/builds/docker-compose) and image digest. Expose only the web service through HTTPS. Configure [service health checks](https://coolify.io/docs/knowledge-base/health-checks) and verify volume identity after replacement. Back up [Coolify itself](https://coolify.io/docs/core/backup-and-recovery/instance-backup) separately. Its instance backup excludes application databases and volumes.

### CI, releases and updates

7. **Separate trust levels.** Pull requests run [the accepted checks](../adrs/0040-testing-and-preferences.md) on synthetic local resources without deploy credentials. Use one CI Summary with every required dependency. Keep any hosted preview isolated with expiring resources, independent auth and disabled outbound effects. Never run untrusted builds on the family host.
8. **Publish once per target.** Retain Oakum for release coordination. Trial a tagged release with source, Worker bundle and assets, OCI image, Compose file, migration list, checksums, dependency inventory and compatibility notes. Record commit, toolchain, Worker compatibility date, schema, sync and archive versions. Verify [artifact provenance](https://docs.github.com/en/actions/how-tos/secure-your-work/use-artifact-attestations/use-artifact-attestations) and [image digests](https://docs.docker.com/build/building/best-practices/). Offer a documented local build and offline recovery copy.
9. **Separate publishing from installation.** Let each operator choose a stable release. Make prereleases opt-in. Initially the operator starts deployment manually. Automate the ordered upgrade steps within that deployment. Use either a local owner-run deployment or an operator-controlled [GitHub environment](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments) where available. Pin [actions by commit](https://docs.github.com/en/actions/reference/security/secure-use), minimize token permissions and restrict [Wrangler credentials](https://developers.cloudflare.com/workers/ci-cd/external-cicd/github-actions/) to the deployment. Keep backup and release credentials separate.
10. **Upgrade in compatible steps.** Verify a restore point, pause dispatch, drain writes if needed, add compatible schema, deploy, backfill resumably and validate before removing old fields in a later release. Run [D1 migrations](https://developers.cloudflare.com/d1/reference/migrations/) during deployment and serialize self-host upgrades. Keep GEN-4 experimental. Preserve offline drafts across a required client upgrade. Reject unsupported replay safely.
11. **Test rollback before release.** Prefer a brief maintenance window for incompatible changes. Check readiness, sign-in, denied reads, authorized edits, media and pending jobs with synthetic records. Stop on privacy failures. A [Worker rollback](https://developers.cloudflare.com/workers/configuration/versions-and-deployments/rollbacks/) or previous image requires compatible bindings and data. If incompatible, hold writes and repair forward or restore in isolation. Keep an operator-accessible recovery path independent of the web UI.

### Backups and disaster recovery

12. **Capture a consistent recovery set.** For the first small installation, briefly pause all writers including jobs and uploads, finish in-flight operations, record a revision and capture authoritative rows plus a manifest of immutable media references. Protect referenced versions from cleanup until copied and verified. Resume writes after the snapshot is stable. Mark the set complete only after verification. Measure the pause before adopting this approach for large trees.
13. **Keep independent encrypted copies.** Prefer an outbound scheduled pull from home using narrowly scoped read access. The production account must lack permission to prune prior backups. Keep another disconnected copy and separately protected recovery material. Include permitted media, protected history, migrations, configuration, key references and restore instructions. Respect provider restrictions. Inventory missing external originals. Separate [family archives](../adrs/0010-portability-and-preservation.md) from private operational backups.
14. **Restore into quarantine.** Start with no public traffic, synchronization, credentials for outbound delivery or active jobs. Verify manifests, decryption, foreign keys, evidence links, original hashes and effective permissions. Reconcile later erasures, revocations and expiry from protected records outside the rollback boundary. If incomplete, keep affected data isolated. Invalidate sessions and stale claims. Review external effects, passkey domain continuity and account recovery before reopening.
15. **Practice recovery and control cutover.** Restore monthly samples and rehearse a full cross-host recovery quarterly and before risky upgrades. Fence the original writer before promoting a replacement. If exclusive ownership cannot be proven, stay isolated and read-only. Reconcile unsent device changes after reauthorization. Treat failback as another verified transfer. Record actual data loss, elapsed time, missing objects and corrective work.

## Cost and capacity

Illustrative US dollar list prices on the review date. No account usage,
billing tier or available allowance was inspected. Assume one private
installation and no other use of the relevant allowances.

| Resource | Workers Free | Workers Paid |
| --- | --- | --- |
| [Workers](https://developers.cloudflare.com/workers/platform/pricing/) | 100,000 requests/day, 10 ms CPU per invocation | $5 monthly base, 10 million requests and 30 million CPU ms included monthly |
| [D1 limits](https://developers.cloudflare.com/d1/platform/limits/) | 500 MB per database, 7 days of Time Travel | 10 GB per database, 30 days of Time Travel |
| [D1 usage](https://developers.cloudflare.com/d1/platform/pricing/) | 5 million rows read and 100,000 written daily | 25 billion rows read and 50 million written monthly, first 5 GB of storage included |

At 200 GB steady [R2 Standard storage](https://developers.cloudflare.com/r2/pricing/),
190 billable GB at $0.015 cost $2.85 monthly. With a new Workers Paid
subscription the illustrative total is $7.85. Existing Paid users within
allowances would add only the storage charge in this example. At the
announced $0.0185 rate those figures become $3.52 and $8.52. The change
starts January 1, 2027 for new or restarted pay-as-you-go subscriptions and March 15
for existing ones. Excludes backups, excess operations, domains, taxes,
email, AI and processing. See [media estimates](0028-media-integrations.md#cloudflare-cost-example).

## Personal recovery targets

Aim for at most 24 hours of lost server-confirmed work after account loss
and private read access to verified core records within one day of starting
recovery. Measure full media recovery separately. These are trial targets.
Unsent device work has its own recovery limits. Alert when the last
independent verified copy exceeds the target, including while home is
offline. If necessary add an independent offsite destination. A daily
schedule alone cannot guarantee a 24-hour recovery point.
The monitor location and delivery channel remain open. Disconnect the
home network, miss a backup and verify the operator receives a warning
independently of the home host. Record age, never family content.

| Incident | First response |
| --- | --- |
| Bad edit | Use the authorized revision history and undo the specific change. |
| Bad application version | Hold effects and return to the previous compatible artifact. |
| Database damage | Preserve current state and newer edits. [D1 Time Travel](https://developers.cloudflare.com/d1/reference/time-travel/) overwrites in place. Require explicit approval and isolation before using it. Reconcile media and later restrictions. |
| Cloudflare account loss | Recover from the independent set on a clean host. Verify alternative access if DNS and email share the outage. |
| Home outage | Keep Cloudflare serving. Warn about missed backups and resume with integrity checks. |
| Suspected compromise | Isolate systems, recover from a trusted release and verified clean copy, rotate exposed credentials and review access before reconnecting. |

For self-host backups compare [SQLite online backup](https://sqlite.org/backup.html)
and [PostgreSQL native backups](https://www.postgresql.org/docs/current/backup.html)
with the cross-host logical format. Evaluate [restic data checks](https://restic.readthedocs.io/en/stable/045_working_with_repos.html)
for independent storage. Set retention by data class, deletion commitments
and measured growth before scheduling pruning.

## Disposable recovery trial

With Node 26.15.1 and Miniflare 5.20261216.0, node restore.mjs copied
four synthetic D1 tables and a mock R2 scan into an in-memory recovery
exercise using native SQLite. The source had an FTS5 table. The trial
selected authoritative rows and rebuilt search at the destination.

- “good fk 0 index 2 grants 0 job held” preserved both years from one scan, removed a revoked grant and held pending work.
- “corrupt blocked media” and “missing blocked media” followed a changed byte sequence and absent object. The stale-history case stayed isolated.
- Bypassing revocation reconciliation produced “no-recheck fk 0 index 2 grants 1 job held”. Database integrity alone did not protect the guest boundary.

Docker Compose v5.5.0 accepted a disposable one-shot migration dependency
and shared volume with docker compose config --quiet (exit 0). The Docker
daemon was unreachable. No containers, Coolify deployment, hosted D1 export,
production backup, encrypted archive or real failover were tested. The
fixture had no concurrent writers. Next test interrupted copies, retained
media versions, an incompatible release and a restore without the original
domain or identity provider.
