# Service decisions for evidence corrections

- Added to Git: 2026-12-18
- Status: [Accepted in ADR 0045](../adrs/0045-application-services.md)
- Related: [Application services](0073-application-services.md), [durable jobs](../adrs/0013-durable-execution.md), [API contracts](../adrs/0038-api-architecture.md) and [Start boundaries](0070-start-imports-and-hydration.md)

## Seven accepted refinements

Keep the existing four packages. For a correction from “1847” to “about
1841”, the service accepts a proposed reading. A separate reviewer can
accept the transcription. Neither action settles the person's birth year.

### 1. Use plain functions and typed outcomes

Compose small functions with explicit dependencies. Use a discriminated
union for expected outcomes. [Exhaustive TypeScript checks](https://www.typescriptlang.org/docs/handbook/2/narrowing.html#exhaustiveness-checking)
make a new outcome visible to each adapter. Map unexpected database
errors after rollback. Avoid returning a normal failure from inside a
transaction after partial writes unless the transaction is rolled back.

| Option | Fit for this project |
| --- | --- |
| Plain TypeScript | Default for outcomes with distinct payloads such as a receipt, permitted comparison or safe field errors |
| [neverthrow](https://github.com/supermacro/neverthrow) | Revisit for repeated chains of fallible transformations if manual propagation dominates |
| [Effect v3](https://effect.website/docs/v3/getting-started/the-effect-type) | Revisit if a subsystem needs coordinated resource lifetimes, cancellation and typed dependencies. Evaluate its runtime separately from durable jobs |

`node result.mts` printed “7 7 7”, “stale stale stale” and “denied denied
denied” with native types, neverthrow 8.2.0 and Effect 3.22.6. Strict
TypeScript 7.1.2 compiled the three variants. Removing the native stale
branch produced TS2322 at the never check. This was a small synchronous
comparison. It establishes neither runtime cost nor equivalence for
asynchronous workflows.

### 2. Separate commands and queries in the same database

Use [CQRS](https://martinfowler.com/bliki/CQRS.html) selectively. Name
writes by intent and reads by the view requested. Start with functions
in the feature, one authoritative database and no command bus or separate
event store.

| Operation | Contract |
| --- | --- |
| getReadingForReview | Read current permitted text, provenance and base revision |
| proposeReading | Check base and authority, save draft and return its receipt |
| acceptReading | Verify exact proposal, current source and human decision |
| listAffectedConclusions | Show only accessible dependencies and indicate stale summaries |

After a successful write, use its revision to detect a lagging view.
Read authoritative state when deciding whether to accept or publish.
An outbox or search index cannot establish permission or freshness.

### 3. Use middleware for request concerns

Apply transport limits and request identification early. Authenticate,
apply scoped quotas and validate input before the service handles it.
Keep actor, delegation, purpose and destination in trusted context.
Recheck resource authority before receipt lookup and inside the write.
Use sanitized error mapping and timing across all exits. Cover HTTP,
MCP and jobs independently of [Start middleware](https://tanstack.com/start/latest/docs/framework/react/guide/middleware).

In a local Workers production preview of Start 1.170.1, `node ../order.mjs`
sent invalid and valid inputs to three POST functions from Chrome.
A rejecting function middleware returned “denied” for both inputs in
both builder orders. Removing it produced “invalid” then “entered”.
Avoid inferring execution order from chaining syntax. This simulated
gate did not exercise real sessions, quotas or request body parsing.

### 4. Share a persistence contract and test each implementation

Use scoped Drizzle queries directly for simple reads. For multi-table
writes define an operation-specific contract like commitProposal with
the expected revision, authority conditions, receipt, revision, audit
and pending work. Keep SQL details in each adapter. [Drizzle batching](https://orm.drizzle.team/docs/batch)
and [D1 batch semantics](https://developers.cloudflare.com/d1/worker-api/d1-database/#batch)
support a preplanned D1 operation. A zero-row change needs explicit guards.

`node driz.mjs` repeated the [earlier transaction trial](0073-application-services.md#transaction-behavior)
through Drizzle 1.0.0-rc.6 with fixed synthetic SQL. Use bound parameters
for caller values. These checks covered adapter execution, not schema
generation, migrations or Drizzle's typed query builder.

| Environment | Tested path | Guarded counts | Missing pending-work guard |
| --- | --- | --- | --- |
| Node SQLite 3.54.1 | Synchronous immediate transaction | 2,2,2,2,2 | 2,2,2,2,3 |
| Local PostgreSQL 18.7 | Callback transaction with grant and draft row locks | 2,2,2,2,2 | 2,2,2,2,3 |
| Miniflare 5.20261216.0 D1 | Direct binding and Drizzle batch | 2,2,2,2,2 | 2,2,2,2,3 |

Columns count revision number, receipts, saved versions, audits and jobs.
A rejected pending write rolled back on all three. Identical retries,
changed requests, stale edits and revoked receipt reads matched the
previous outcomes. SQLite ran on one connection. D1 was emulated.
Passing an object containing client to the tested D1 constructor failed
with “this.client.prepare is not a function”. Passing the binding directly
worked. Repeat against deployed D1 before release.

### 5. Protect consumers from both duplicates and stale events

Write the [outbox entry](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html)
with the accepted change. Include event ID, kind, schema version,
scope, affected record and revision. Minimize evidence content. Record
a consumer-specific receipt atomically with local effects. Quarantine
unsupported versions for review. Rebuild from authorized current state
on a gap if possible. For ordered deltas, recover missing predecessors
before applying later events. Use a separate provider reconciliation
path for external effects.

`node out.mjs` delivered synthetic snapshot revisions 7, 7, 9, 8 to
SQLite. An interrupted receipt insert rolled back. A future schema was
rejected. Independent controls showed why both guards matter.

| Controls | Final summary revision | Consumer work count |
| --- | ---: | ---: |
| Both | 9 | 3 |
| No deduplication | 9 | 4 |
| No revision check | 8 | 3 |
| Neither | 8 | 4 |

The count represents unique event processing with deduplication. The
older event was acknowledged without replacing the newer summary.
No external queue or provider was involved.

### 6. Coalesce only equivalent authorized reads

Start with [request-scoped batching](https://github.com/graphql/dataloader#caching-per-request)
for identical reads. Scope by installation, tree, effective principal,
delegation, purpose, destination, policy revision and projection. Include
record, normalized parameters and relevant revision. Do not share pending
work across different authorities. Clear entries on settlement or mutation.
[Recheck permissions](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)
before disclosure. Do not memoize approval decisions or capability checks
across requests. Defer shared private caches until a measured need exists.

`node cache.mjs` simulated concurrent owner, owner and guest reads.
Grouping by user and record combined the owner reads and returned
“full, full, limited”. Keying only by record returned “full” to the guest.
A separate pending read returned “denied” after revocation. Removing the
final check returned “full”. This in-memory model exercised a single
grant flag and synthetic labels. It did not implement production policy.

### 7. Check both import statements and resolved dependencies

Use explicit [package exports](https://nodejs.org/api/packages.html#package-entry-points),
strict TypeScript, Oxlint and Start import protection. Keep ESLint for
specific gaps. Check resolved dependencies for relative paths and aliases.
Scan emitted browser files separately. Maintain positive and negative
fixtures so a configuration change cannot silently disable a boundary.

- `node server/boundary.js` resolved a public export, rejected a private
  package subpath with ERR_PACKAGE_PATH_NOT_EXPORTED and still loaded
  the same file by relative path.
- With matching package-name patterns, [Oxlint](https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-restricted-imports.html)
  1.98.0 flagged a static import, re-export and literal dynamic import.
  [ESLint](https://eslint.org/docs/latest/rules/no-restricted-imports)
  10.0.0 flagged the first two. Neither caught the relative path with
  those patterns. Both accepted the allowed file. The repository checks
  list ESLint 10.17.0 separately.
- `node graph.mjs` checked esbuild's resolved inputs against a server
  directory. It printed “ok.js allowed” and “relative.js blocked”.
  Repeat with the actual Vite build, aliases, lazy routes and linked
  packages. This test covered one direct relative import.

All fixtures were disposable and outside the repository. The remaining
integration question is whether real callers receive the correct permitted
result after access changes between proposal, commit and delivery.
