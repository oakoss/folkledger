# Test database changes against family research workflows

- Status: [Eight refinements accepted](../adrs/0036-database-architecture.md)
- Follow-up: [Vendor performance guidance and privacy checks](0051-database-performance-and-privacy.md)
- Reviewed: 2026-12-18
- Related: [Drizzle release](../adrs/0035-drizzle.md), [15 database principles](0049-database-architecture.md#fifteen-principles), [identity](../adrs/0003-reversible-identity.md), [jobs](../adrs/0013-durable-execution.md) and [access](../adrs/0034-account-access.md)

## 1. Drizzle RC.6 relations and values

Use [Relations v2](https://orm.drizzle.team/docs/relations) to express
read paths and explicit database constraints for integrity. Select only
the columns authorized for the current view. Keep joins on the tree key
even when production IDs are intended to be globally unique.

In a synthetic fixture, five trees reused person 412. In node bench.mjs,
a relation on the person key alone returned 50 mentions. Joining both
tree and person returned 10, all in the intended tree. A composite
[foreign key](https://www.sqlite.org/foreignkeys.html) additionally
protects writes. Neither mechanism enforces individual visibility rules.

The same script returned a JavaScript number for a raw count of 100000.
A raw integer of 9007199254740993 raised “Value is too large to be
represented as a JavaScript number” through the tested Node SQLite
db.get path. Preserve external IDs as text. Test typed columns, mapped
expressions and serialized JSON independently on each driver before
depending on a common decoding policy.

## 2. Schema organization

Use conceptual ownership boundaries first. [Drizzle Kit](https://orm.drizzle.team/docs/drizzle-config-file)
can discover schema files by glob. Require one complete entry point per
dialect so generated auth tables and cross-module constraints are reviewed
together. Avoid a second schema writer for Better Auth.

| Owner | Tables or responsibilities |
| --- | --- |
| Installation and access | Generated auth schema, memberships, grants and revocation |
| Family research | Trees, persons, relationships, identity decisions and revisions |
| Evidence | Sources, regions, mentions, claims, citations and competing interpretations |
| Collaboration and jobs | Proposals, operation receipts, job leases, pending delivery and review |
| Derived views | Rebuildable search entries, display summaries and index versions |

Use consistent snake_case physical names, named constraints and stable
application IDs. Keep relationships across independent installations
as explicit mappings with provenance. Use a scoped unique key for each
parent referenced by a child. Document any intentional cross-tree link.

## 3. Upgrade automation and GEN-4

Wrangler 4.176.0 discovered both RC.6 directories with migrations_dir
set to rc and migrations_pattern set to rc/*/migration.sql. Running
`wrangler d1 migrations apply fixture --local` twice printed “No migrations
to apply!” on repeat. A local ledger query returned the initial and
observations migration paths in order. See [D1 migration patterns](https://developers.cloudflare.com/d1/reference/migrations/).

In node workertrial.mjs the handoff guard ran inside a local Miniflare
Worker using generated SQL and two synthetic D1 bindings. Eight concurrent
cold requests and one warm request returned 200. A foreign-key failure
returned 503 twice in succession. The corrected manifest returned 200.
Each database ended with two ledger entries. This covers local request
boundaries, not separate production isolates, a process crash or cooldown.

Require a deployment step for D1 and one coordinated startup migration
on conventional hosts. Automate both for the operator. Verify immutable
release manifests, available space and recovery checkpoints. Block
incompatible writes. Deploy additive changes, backfill with checkpoints,
validate counts and references, then retire obsolete structures after
old writers are gone. An application rollback requires a compatible
schema. Restoring an older snapshot also requires reconciling newer work.
For release verification, interrupt the upgrade and retry. Check that
each step took effect once. Change the SQL of an applied migration while
retaining its name and require rejection before any new write. Keep
the first-request guard in GEN-4 outside release paths.

## 4. Concurrent edits and offline retries

Use a stable operation ID for a user's intent and a new server attempt
ID for each execution. Bind the receipt to actor, installation, tree,
target, expected revision and request content. Reauthorize before
returning any prior result. Constrain every dependent write to the
attempt that acquired the receipt in the same atomic operation.

- In node test.mjs, replaying the earlier receipt-only fixture hit a unique constraint on the observation or receipt. Revision stayed at 1. A later constraint failure had masked a replay risk.
- In node retry.mjs against Miniflare, eight concurrent submissions of one operation yielded one acceptance and seven duplicates. The changed request conflicted and a different stale operation was rejected. Final output was “{ rev: 1, jobs: 1 }”. This small trial used synthetic request text. Avoid retaining sensitive payloads in receipts.
- In node realpg.mjs two standalone PostgreSQL clients updated the same expected revision. Affected row counts were “[ 1, 0 ]”. Surface a stale revision for comparison. For multi-profile changes use a consistent [row locking order](https://www.postgresql.org/docs/current/explicit-locking.html) and recheck all inputs before committing.

Keep authorization and all dependent data changes in the same write
boundary. For conflicting offline claims retain both readings. Do not
resolve an identity conflict with last-write-wins. Test revocation during
an operation and two interdependent merges before adopting the pattern.

## 5. Portability

Node realpg.mjs used the earlier generated pg migration on a temporary
PostgreSQL 18.7 server over a private Unix socket. Better Auth 1.7.31
with Drizzle RC.6 printed “created, login and session lookup OK true”,
“passkey registration options OK” and “signed-out cookie rejected”.
Hardware passkey completion, MFA and deployed Worker behavior remain open.

Node round.mjs passed three person rows and three claim rows through
Node SQLite, local D1, PostgreSQL and back to SQLite. It compared values
after a JSON transfer including decomposed text, Arabic, an ambiguous
date and a large text identifier. Both sets printed “3 equal”. All three
source engines rejected a child whose parent existed only in another
tree. The final copy checked values only. This was not an archive restore.

For a host move, quiesce writers, take an independent backup, export a
versioned manifest, stream records in dependency order into a fresh
target and verify before cutover. Include media checksums and authorized
history. Separate credential migration from ordinary family export.
Keep delivery paused and sessions invalidated on restore. Retain the old
host read-only until reconciliation. Test interrupted transfer and
rollback without allowing two writable authorities.

## 6. Performance and capacity

Local observations from node bench.mjs, node perf.mjs and node more.mjs
used Node 26.15.1 in-memory SQLite and Miniflare 5.20261216.0 D1.
Reads are local D1 meta.rows_read. Bytes are SQLite pages in use.
The separate runs are synthetic diagnostics, not production latency,
remote billing or a forecast of family database size.

The fixture generated 100,000 integer-keyed mentions across five trees,
2,000 people per tree and ten mentions per person. IDs ran from 0 to
99,999. The lookup selected ID and region for tree 2, person 412,
ordered by ID. The baseline was 2,351,104 bytes.

| Lookup layout | Local D1 reads | SQLite bytes including table | Local D1 writes for one insert |
| --- | ---: | ---: | ---: |
| No secondary index | 100,000 | 2,351,104 | 1 |
| Tree and person | 11 | 3,588,096 | 2 |
| Tree, person and ID | 11 | 3,952,640 | 2 |
| Covering index including region | 11 | 5,054,464 | 2 |

The [SQLite query planner](https://www.sqlite.org/queryplanner.html)
can use the rowid as a tie-breaker. Repeat with real opaque IDs and
ordering before omitting the explicit ID. The covering plan did not
reduce reads here. A wider index may still change latency.

| Additional comparison | Observed result | Recommendation |
| --- | --- | --- |
| [Cursor pagination](https://www.sqlite.org/rowvalue.html) | With a tree and ID index, offset 19,000 read 19,020 rows. Continuing after ID 94,997 read 20. Both returned the same 20 rows. | Use a stable sort key and unique tie-breaker. Bind cursors to filters, tree and access scope. |
| Waiting jobs | With 1,000 waiting among 100,000 jobs, the next 20 took 100,901 reads unindexed. Both full and waiting-only indexes took 20. The indexes added 1,650,688 and 16,384 bytes respectively. | Trial a partial index for active work. Retest with a large backlog and actual update rates. |
| 25 people | Separate lookups returned 250 rows in 275 reads. One IN query returned the identical ordered rows in 300 reads. | Batch to reduce calls where latency warrants it. Measure reads separately and honor [D1 parameter limits](https://developers.cloudflare.com/d1/platform/limits/). |

[D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/)
counts rows read and written, including index maintenance. Compare total
work per family task. No exact cloud cost follows from these trials.

### Next performance trials

- Compare bounded pedigree traversal with a rebuildable ancestor summary under pedigree collapse, disputed parents and revocation. Include an altered relationship that must invalidate dependent results.
- Test search and citation lookup with skewed surnames, large notes, multilingual variants, text IDs and uneven tree sizes. Measure index growth, time to first page and memory.
- Replay an import alongside a family edit and background search. Vary batch size and checkpoint interval. Measure write waits, p50 and p95 latency, rows and bytes per operation, and time to resume.
- Compare query plans after bulk changes. Use [PostgreSQL EXPLAIN](https://www.postgresql.org/docs/current/sql-explain.html) with buffers on synthetic fixtures. Check SQLite WAL growth, checkpoint latency, backup duration and temporary space needed by table rebuilds.

## Eight refinements

1. Include tree scope in relationships, constraints, query filters and indexes.
2. Give each dialect one complete migration schema and a shared value contract.
3. Automate coordinated upgrades outside ordinary requests and verify rollback compatibility.
4. Distinguish operation and attempt IDs so retries cannot repeat dependent writes.
5. Require a verified transfer into an empty target before changing hosts.
6. Prefer cursor pagination for long lists and activity feeds.
7. Measure candidate indexes against both read savings and write costs.
8. Benchmark whole family tasks, including concurrent imports and permission changes.

All fixtures were isolated from the repository and used synthetic data.
The scratch probes are not installed project tests. No remote database
or production account was used.
