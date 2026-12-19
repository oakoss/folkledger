# Reduce database work without weakening access checks

- Status: Research recommendation
- Reviewed: 2026-12-18
- Related: [Account access](../adrs/0034-account-access.md), [Drizzle release](../adrs/0035-drizzle.md), [database trials](0050-database-trials.md) and [diagnostics](../adrs/0012-operational-diagnostics.md)

## Local results

Synthetic fixtures used Drizzle ORM 1.0.0-rc.6, Better Auth 1.7.31 with
the Relations v2 adapter and its generated relations, Node 26.15.1,
Miniflare 5.20261216.0 and a temporary PostgreSQL 18.7 server. Nothing
ran against a deployed Worker or real family data.

| Check | Observation | Implication |
| --- | --- | --- |
| node prepared.mjs | In four alternating pairs of 2,000 in-memory SQLite lookups, rebuilding and preparing took 20–30 ms per set. Reusing the prepared query took 3–5 ms. Every lookup returned only the expected name across two trees sharing an ID. | Reuse hot query shapes on a compatible connection. This includes JS construction and assertions on a two-row fixture. It does not predict remote latency. |
| node joins.mjs with joins disabled and enabled, then node pgjoins.mjs | A counting logger around one fresh getSession call reported 2 statements without joins and 1 with joins on Node SQLite, Miniflare D1 and PostgreSQL. Login, registration options and rejection of the signed-out cookie succeeded in both modes. | Trial joins first. Measure rows, bytes and end-to-end latency before making the setting universal. |
| node pgjoins.mjs using a restricted role | The same query returned 2 rows before row security, 0 with the policy and no tree context, then 1 with the test tree selected. | PostgreSQL can add an independent check. The trial used a simple tree filter. It did not verify real memberships, pooled connections or writes. |

## Apply the vendor guidance selectively

1. **Select less.** Use [Drizzle partial selects](https://orm.drizzle.team/docs/select) for each view. Avoid loading private notes into a list or serializing full account and session rows into page data. Validate output fields even after authorized joins.
2. **Prepare frequent queries.** [Drizzle prepared queries](https://orm.drizzle.team/docs/perf-queries) and [D1 binding](https://developers.cloudflare.com/d1/worker-api/prepared-statements/) support parameterized values. Bind scope on every execution. Map requested sort keys to known columns. Reserve [raw SQL fragments](https://orm.drizzle.team/docs/sql) for reviewed constants. Never reuse a bound user's context across requests.
3. **Verify generated indexes.** The [Better Auth performance guide](https://better-auth.com/docs/guides/optimizing-for-performance) lists common access paths. Our generated SQLite schema already declared unique email and session token columns and indexes for account and session user IDs, verification identifiers, passkeys and two-factor data. Inspect actual plans before adding duplicates. Protect indexes and backups like source tables.
4. **Try database joins.** Test [advanced.database.joins](https://better-auth.com/docs/concepts/database) with the [v2 adapter](https://better-auth.com/docs/adapters/drizzle). Pass only display-safe fields from server rendering. Deduplicate session reads within a request where valid. Recheck after a mutation and at consequential writes.
5. **Keep revocation authoritative.** Leave [Drizzle global caching](https://orm.drizzle.team/docs/cache), [session cookie caching](https://better-auth.com/docs/concepts/session-management) and secondary storage off initially. Only consider shared caching for explicitly public data. Keep private responses out of service worker and CDN caches. Cache invalidation must include changes to grants and derived visibility.
6. **Add PostgreSQL defense in depth.** Evaluate [Drizzle policies](https://orm.drizzle.team/docs/rls) with a restricted runtime role. [PostgreSQL owners normally bypass policies](https://www.postgresql.org/docs/current/ddl-rowsecurity.html). Derive context from verified grants, scope it to the transaction and test reused connections, missing context and denied writes. Preserve equivalent application checks on all engines.
7. **Minimize diagnostic data.** Keep [Drizzle query logging](https://orm.drizzle.team/docs/goodies) and adapter debug output off for production. Count operations and durations without parameters, raw errors, tokens or family text. Explicitly keep [Better Auth telemetry](https://better-auth.com/docs/reference/telemetry) off. Check deployment logs independently.
8. **Protect stored credentials.** Evaluate [encrypted OAuth tokens and hashed verification identifiers](https://better-auth.com/docs/reference/options) from first deployment. Verify exactly which fields are protected. Do not infer coverage of verification values, session tokens or every provider field. Test expiry, revocation and [secret rotation](https://better-auth.com/docs/reference/security) through backup and restore before retiring old secrets.
9. **Keep request protections intact.** Preserve origin and CSRF checks, narrow proxy trust and [secure cookies](https://better-auth.com/docs/concepts/cookies). Better Auth's [disableIpTracking option](https://better-auth.com/docs/reference/options) also disables its HTTP rate limiter. Verify replacement controls before using it. Minimize retained IP and user-agent information and never trust arbitrary forwarded headers.
10. **Keep critical effects synchronous.** Defer only work safe to lose or already durably queued. Commit revocation, attempt limits, one-time challenge consumption and pending account mail before acknowledging success. Test a worker stopping immediately after the response.

These refinements remain open. Verify version-specific options with the
selected plugins. The local checks covered the three rows above. They
did not evaluate cache expiry, key rotation, provider tokens, reverse
proxies or complete invitation and recovery flows.

## Proposed acceptance checks

These checks remain open alongside the database proposals.

1. **Verify evidence survives upgrades.** Compare stable IDs, tree membership, claim contents and citation links against expected changes. Rehearse upgrades on populated copies. Require explicit review of cascading deletes on durable evidence and stop rollout on unexplained differences.
2. **Test reuse across trees.** Start with a clean connection. Where PostgreSQL policies use request context, verify membership independently and set context locally inside the same transaction as the protected queries. Test alternating trees, missing context, commit, rollback and cancellation through the deployed pool. Discard connections with uncertain state.
3. **Reconcile privacy after restore.** Restore an older backup in isolation after a deletion and a collaborator revocation. Verify that available deletion and revocation records are reapplied before enabling access, search or queued deliveries. If current permissions cannot be established, keep sharing disabled pending review.

### Local evidence

A synthetic SQLite transaction and a local Miniflare D1 batch each copied
one parent to a replacement table, dropped the original and renamed the
replacement with foreign key checks deferred. With `ON DELETE CASCADE`,
both went from two linked claims to zero. Both returned zero violations
from `PRAGMA foreign_key_check`. With `NO ACTION`, the rebuild failed and
both claims remained after rollback. SQLite reported a foreign key error.
Miniflare returned only an internal error. [SQLite documents the implicit
delete](https://www.sqlite.org/lang_droptable.html) and [D1 documents
that deferral leaves cascades active](https://developers.cloudflare.com/d1/sql-api/sql-statements/).
The SQL was hand-written. Generated Drizzle upgrades and hosted D1 remain
untested for this case.

On one reused PostgreSQL connection under a non-owner role, a row policy
using a session setting still returned tree A after commit. After resetting
the setting, `SET LOCAL` exposed only B inside the transaction and no rows
after either commit or rollback. [PostgreSQL restores the prior setting](https://www.postgresql.org/docs/current/sql-set.html),
so a stale session default can still return. This trial did not exercise
a connection pool or a backup restore.
