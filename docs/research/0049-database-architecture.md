# Keep family evidence portable across D1, SQLite and PostgreSQL

- Status: [15 principles accepted](../adrs/0036-database-architecture.md) with the [Drizzle release](../adrs/0035-drizzle.md).
- Follow-up: [Six database trials and performance findings](0050-database-trials.md)
- Reviewed: 2026-12-18
- Related: [Identity](../adrs/0003-reversible-identity.md), [preservation](../adrs/0010-portability-and-preservation.md), [jobs](../adrs/0013-durable-execution.md), [Better Auth](../adrs/0033-better-auth.md) and [account access](../adrs/0034-account-access.md)

## Deployment recommendation

Keep the handoff's one database per installation with tree-scoped
records. Start with the SQLite dialect for Cloudflare D1 and native
SQLite. Keep PostgreSQL as a deliberate second dialect with its own
migrations and the same behavioral checks. A host selects one authority.
Do not introduce dual writes or live replication between engines.

| Deployment | Strength | Constraint and exit signal |
| --- | --- | --- |
| Worker and D1 | Managed SQLite-compatible storage close to the proposed Cloudflare deployment | [D1 limits](https://developers.cloudflare.com/d1/platform/limits/) list 500 MB per Free database and 10 GB per Paid database. Queries on one database run serially. Measure index growth, rows scanned, queueing and write latency before committing a large collection. |
| Node or Docker and native SQLite | Small operational footprint, local file and similar schema to D1 | [SQLite WAL](https://www.sqlite.org/wal.html) permits one writer at a time and requires the same host. Use a local persistent disk for the active file. Put verified backups on the NAS. Measure contention during concurrent imports and edits. |
| PostgreSQL | Candidate for multiple application instances, concurrent writers and larger datasets | Additional service, backup and migration responsibilities. Account for [whole-transaction retries](https://www.postgresql.org/docs/18/mvcc-serialization-failure-handling.html) on serialization failures. Validate against an actual server before support claims. |

## Fifteen principles

1. **One authority.** Allocate one transactional database per installation initially. Scope tree data explicitly. Shared collections need explicit grants. Use composite keys or equivalent constraints to prevent references crossing trees accidentally.
2. **Stable identifiers.** Generate opaque application IDs suitable for offline creation. Store external identifiers with their origin and visibility. Keep account IDs, research subjects and source mentions separate.
3. **Relational evidence.** Connect source versions, locators, readings, claims, evidence assessments and competing conclusions with explicit links. Use structured columns for searchable and constrained values. Reserve versioned JSON for bounded extensions and preserved source detail.
4. **Reversible identity.** Keep original profiles and observations. Record link decisions and their revisions. Correct a mistaken merge by superseding the decision and flagging affected conclusions. Preserve independent later work.
5. **Bounded history.** Keep current records plus purpose-specific revisions and minimal audit entries. Apply access, retention and erasure to history and derived data. Avoid unrestricted copies in audit logs.
6. **Portable values.** Define conversions for instants, historical dates, text, booleans, large integers and JSON at the driver boundary. Verify round trips in each engine. Preserve original spelling and precision.
7. **Conditional writes.** Check current authority, expected revisions and a unique operation ID in the same database operation as the change. Make every dependent write conditional on acceptance. Distinguish a stale conflict from an already completed operation.
8. **Atomic local effects.** Commit accepted revisions, necessary audit and pending work together. Perform email, provider calls and object storage transfers outside the transaction. Reconcile incomplete transfers and retries.
9. **Safe reads.** Require authoritative access checks and current state for approvals, recovery and post-write review. Use [D1 read sessions](https://developers.cloudflare.com/d1/best-practices/read-replication/) deliberately. Do not let a stale cache authorize disclosure.
10. **Keep large data separate.** Store media in R2 or host-selected storage. Retain rights, checksums, location and lifecycle in the database. Treat search indexes as rebuildable and include them in capacity tests.
11. **Drizzle with explicit boundaries.** Pin ORM and Kit together. Share SQLite table definitions where verified. Keep dialect-specific transactions, search and migrations behind operations such as accepting a contribution. Review generated SQL.
12. **One migration ledger per database.** Generate Better Auth tables with the configured plugin set. Integrate them into the application's reviewed migration sequence. Never run independent schema writers against the same tables.
13. **Controlled upgrades.** Require a deploy-time D1 migration step and a single coordinated startup runner on a self-host. Block incompatible writes before serving traffic. Never migrate on an ordinary request. GEN-4 is an isolated spike.
14. **Recoverable changes.** Add compatible structures first, backfill in resumable bounded chunks and verify before removing old columns. Validate migration order and immutable checksums. Reject a changed prefix or schema newer than the build. Back off on repeated failures.
15. **Portable recovery.** Separate engine recovery, an application archive and GEDCOM exchange. Test restoring database, media and protected material together with dispatch paused. Check references, scope, revisions, media hashes and permissions before admitting users.

## Drizzle release and Better Auth compatibility

Use [Drizzle 1.0.0-rc.6](https://github.com/drizzle-team/drizzle-orm/releases/tag/v1.0.0-rc.6)
for ORM and Kit under [ADR 0035](../adrs/0035-drizzle.md). In the isolated trial, npm view
reported dist-tags.rc = '1.0.0-rc.6' for both packages. The latest tags
were 0.45.4 for drizzle-orm and 0.31.11 for drizzle-kit. Recheck before
implementation. RC.6 changes driver decoding, so include raw numeric
results and timestamps in adapter tests.

The [Better Auth adapter documentation](https://better-auth.com/docs/adapters/drizzle)
distinguishes Relations v1 and v2. Use
`@better-auth/drizzle-adapter/relations-v2` consistently for schema
generation and runtime with this candidate. The default adapter produced
a schema importing relations from drizzle-orm. Kit rejected it with
“(0 , _drizzleOrm.relations) is not a function”. Switching the adapter
and regenerating fixed the failure without manual schema edits.

### Local account checks

The scratch directory used Node v26.15.1, Drizzle ORM and Kit 1.0.0-rc.6,
Better Auth, auth CLI, passkey and Drizzle adapter 1.7.31, Miniflare
5.20261216.0 and PGlite 0.6.3. The [Better Auth CLI](https://better-auth.com/docs/concepts/cli)
and [Drizzle Kit](https://orm.drizzle.team/docs/drizzle-kit-generate)
were run in sequence with passkey and two-factor plugins. The SQLite
schema included user, account, session, verification, passkey and
two_factor tables. PostgreSQL SQL was generated separately.

| Probe | Observed output |
| --- | --- |
| auth generate followed by drizzle-kit generate with Relations v2 | “Schema was generated successfully!” and a nested timestamped migration.sql for each dialect |
| node accounttest.mjs against Node SQLite and local Miniflare D1 | Both printed “created, login and session lookup OK true”, “passkey registration options OK” and “signed-out cookie rejected”. The boolean checked that session expiry was a Date. |
| node pgtest.mjs against PGlite | Same three results using the pg adapter and PostgreSQL migration |
| Node SQLite client identity check | drizzle(n).$client === n returned false and drizzle({client:n}).$client === n returned true. The latter reused the populated in-memory database. |

These probes used synthetic accounts and server APIs. Better Auth ran
in Node, including when talking to Miniflare's D1 binding. They did not
run Better Auth inside a deployed Worker, complete a hardware passkey
ceremony, enforce MFA, exercise the invitation policy or test a standalone
PostgreSQL service. PGlite is a dialect check. The scratch scripts are
not repository tests.

### Relational queries on RC.6

[Repeat the local trials](../verification/replays/README.md#reed-database-replay) with the checked-in fixtures.

20 December 2026 UTC · Follow-up to [A35](../adrs/0035-drizzle.md).
Use the [Relations v2 builder](https://orm.drizzle.team/docs/rqb).
Pass tables into [defineRelations](https://orm.drizzle.team/docs/relations),
then pass the resulting map to the driver. The
[Better Auth v2 adapter](https://better-auth.com/docs/adapters/drizzle)
has a separate schema option. Keep the generator and runtime on the
same adapter. Drizzle Kit still needs the table definitions for migrations.

The following is a wiring example. Import each driver only in its own
server entry point. Use the generated table objects directly. In this
example a tree owns entries through a globally unique tree ID.

```ts
import { defineRelations } from 'drizzle-orm'
import { user, session, account, verification, passkey, twoFactor, authRelations } from './auth-schema'
import { tree, entry } from './research-schema'

export const authTables = { user, session, account, verification, passkey, twoFactor }
const schema = { ...authTables, tree, entry }
const appRelations = defineRelations(schema, r => ({
  tree: { entries: r.many.entry({ from: r.tree.id, to: r.entry.treeId }) },
  entry: { tree: r.one.tree({ from: r.entry.treeId, to: r.tree.id }) },
}))
export const relations = { ...appRelations, ...authRelations }
```

| Consumer | Configuration |
| --- | --- |
| Node SQLite | Import drizzle from `drizzle-orm/node-sqlite` and call `drizzle({ client, relations })`. |
| Worker D1 | Import drizzle from `drizzle-orm/d1` and call `drizzle(env.DB, { relations })`. |
| Better Auth | Import drizzleAdapter from `@better-auth/drizzle-adapter/relations-v2`. Use `drizzleAdapter(db, { provider: 'sqlite', schema: authTables })` as the database option. |

The generated authRelations is a partial map. Spread it **last**.
The spread replaces whole table entries. Avoid assigning new edges
to a generated key such as user in a separate part. Check names and
nested paths whenever generation changes. Keep database types inferred
so wrappers preserve the actual query keys.

| Input to the driver | Result in the eight-table trial |
| --- | --- |
| No options or schema alone | Zero query entries. TypeScript rejected schema as a driver option. |
| Both schema and relations | JavaScript exposed all eight entries. TypeScript rejected the extra schema key on direct object literals. |
| defineRelations(schema) alone | Eight entries, no user.sessions edge. |
| Generated authRelations alone | Five entries including user.sessions. No verification table or research entries. |
| Full map followed by authRelations | Eight entries, verification, nested sessions and tree entries available. |
| Generated part followed by a full empty-edge map | Eight entries, but user.sessions raised “Unknown relation”. |

**Replay.** Use the [46-entry sample](../dependencies/README.md#resolution-and-controls)
with generated SQLite tables and two synthetic research tables. Run
the shared checks with `node:assert/strict` on Node 26.15.1 and in local workerd through
cloudflareTest, DB binding, nodejs_compat and date 2026-12-16.
Use a fresh store per test. The following checks passed on both.

- Insert a user and session. Read user with sessions using findFirst,
  selecting only the session ID and expiresAt. Verify the Date retains
  1800000000123 milliseconds, the token is absent, a null image and false
  emailVerified survive, and the reverse session.user path resolves.
  Read verification with findMany and check the user ID with a plain select.
  Strict TypeScript with skipLibCheck rejected a missing edge and access
  to the excluded token. The [revised replay](../verification/replays/README.md#reed-database-replay)
  uses an explicit D1Database from workers-types 5.20261216.1 and
  checks each expected diagnostic. It now inserts and asserts the null
  image. The earlier fixture omitted that assertion and used looser
  equality on Workers.
- Enable synthetic email enrollment alongside passkey and twoFactor.
  Sign up, retrieve the session by cookie, match the user and session
  IDs, check the credential provider, sign out and reject the old cookie.
  Repeat with Better Auth's `advanced.database.joins` false and true.
  Count SQL statements only during getSession without recording query
  parameters. Two fell to one with joins. This measures statement count,
  not latency. Evaluate the option separately with revocation and
  authorization controls. It is unnecessary for direct db.query calls.
- In a separate fixture give two trees A and B the same local person
  IDs p and c. Store one parent-to-child link in each. Pair parent
  and child edges with matching `alias` values in both directions.
  Join on both tree and person, for example
  `from: [r.link.tree, r.link.parent], to: [r.person.tree, r.person.id]`.
  Reuse a prepared findFirst with a tree placeholder for A, B and A.
  Each result contained only its own child. Check the reverse parent
  lookup too. With the root still filtered to A, joining only on person
  returned links from **both trees**. Enforce the scoped key where IDs
  are local and check permissions independently on every returned edge.

These disposable tests do not cover deployed Workers, concurrent access,
permission changes between reads or actual passkey and MFA ceremonies.
Use projections for nested reads and explicit guarded writes for
corrections. Relations alone enforce neither authorization nor integrity.

## GEN-4 migration findings

The handoff's Node SQLite simulation was rerun from its extracted fixture
with @cloudflare/workers-utils 0.67.0. The command node --test probe.test.mjs
reported “pass 8” and “fail 0”. The installed package still labels itself
internal. Keep the helper isolated from the application.

A separate node test.mjs run used two [generated migrations](https://orm.drizzle.team/docs/drizzle-kit-generate)
and the handoff initializer against temporary Miniflare D1 bindings.
The caller ran in Node. The guard was exercised with separate initializer
instances against the same local binding.

| Case | Observed behavior |
| --- | --- |
| Eight concurrent initializers | All eight fulfilled. One ledger entry appeared for each of two migrations. Independent production isolates remain untested. |
| Invalid foreign key injected after the second migration's DDL | Both immediate attempts failed. Only the first ledger entry remained and the second table was absent. Corrected retry completed both entries. No cooldown was demonstrated. |
| Earlier manifest against upgraded database | “Database migration history diverges from this build” |
| New SQL under an already applied name | “same-name drift tables []”. The added table was silently skipped. Names alone cannot detect edits. |

[D1 migrations](https://developers.cloudflare.com/d1/reference/migrations/)
support a nested file pattern. Evaluate Wrangler as the single D1 runner
with a checked release manifest. Test runner discovery and migration
ordering before release. [Deferred foreign keys](https://developers.cloudflare.com/d1/sql-api/sql-statements/)
do not disable cascades. Compare child counts and references in any
table rebuild. [Time Travel](https://developers.cloudflare.com/d1/reference/time-travel/)
provides a recovery window of seven days on Free and 30 days on Paid.
Maintain independent portable backups.

### The stale-write case

A [D1 batch](https://developers.cloudflare.com/d1/worker-api/d1-database/)
rolls back on statement failure. A revision check matching zero rows can
still be successful SQL. The local negative control returned “stale batch
[ 0, 1 ]”. An outdated update affected zero rows and the independent
observation insert still committed.

The second probe inserted a unique operation receipt only when a revision
matched. Both dependent statements selected from that receipt. The three
change counts were “outdated [ 0, 0, 0 ]”, “current [ 1, 1, 1 ]” and
“again [ 0, 0, 0 ]” with a different operation ID and stale revision.
This exercised one profile and one observation. Before adoption, test
repeated identical operation IDs, multiple profiles, a permission change
during review and compensation after an external effect.

## Next validation

Keep GEN-4 isolated from release checks. For deployment, interrupt an
upgrade, retry it safely and reject a modified manifest entry even when
its name is unchanged. Run a synthetic family workflow on each proposed
backend before claiming portability. Import
two namesakes, attach contradictory evidence, merge, edit, reverse,
revoke a helper, export and restore. Compare authorized results and
history rather than raw row order. No project scaffold, live family
database or remote D1 resource was used.
