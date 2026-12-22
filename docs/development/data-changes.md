# Data changes and recovery

## Choose an operation

Read the [operation contracts](../specs/reed.md#operation-contracts).
Classify each operation by what it does under
[A45](../adrs/0045-application-services.md#service-classification).

- A **query** returns a permitted view and its revision. Previewing a
  withdrawal cannot change the identity decision.
- A **command** applies one reviewed intent. Proposing and approving a
  correction are separate commands.
- A **workflow** tracks durable steps, cancellation and waits for review.
  Authorize each step against the current state.

## Review a correction

1. Validate only fields allowed for this operation. Resolve actor, tree
   authority and audit time on the server. Bind the operation ID to the
   intended change, target and reviewed versions.
2. Load the exact scan version, locator, base reading and dependencies.
   Compare the reviewed diff with current state. If the scan changed,
   return a fresh review path and preserve the old reference.
3. Let the outer command own the commit. Guard dependent writes on the
   winning revision. Use a guarded batch on D1. Follow the
   [atomic write rule](../specs/foundation.md#s45), including audit and
   provenance. Mark affected evidence uses stale in the same operation.
4. Return a permitted outcome. Keep the original image and index reading.
   Pause background refresh in a test and confirm the old arguments
   already show stale support and cannot be approved.

## Handle an uncertain result

For [Open question](../../packages/database/src/research/questions.ts),
the first revision records the author's text and provenance. The audit,
receipt and pending index entry commit with it. The session and write
grant must still hold inside the transaction. The
[30-day trial](../adrs/0048-product-defaults.md) applies to receipts.
If the receipt expires or is removed, the audit still reserves the ID.
Require review. An in-page retry keeps the original operation ID and
text. After a reload, check the latest question before resubmitting.
Durable offline retries and processing pending index work are separate.

For [Reed sources](../../packages/database/src/research/sources.ts), one
guarded insert records the acquisition or action, actor, server time,
intent digest and receipt. No background processing starts. The fictional
files fit within the existing request limit (3 KiB before base64). Match
the exact bytes to a reviewed SHA-256 digest before assigning the
locator, version and verbatim wording. Verify again on read. The grant
and copy rights apply to the entire history, citation and image.

Each import has its own fragment ID, even for identical bytes. Retry
an uncertain request in the open editor. After a reload, inspect the
saved history before importing another copy. The image is a fictional
facsimile. General file intake, recognition and cross-device retries
are outside this demonstration.

Migration `007-reed-citations` adds a separate reading or derivation per
copy. A guarded insert pins the question and source versions, actor,
time and retry receipt. Only the two verified fixtures qualify. Directory
context comes from the versioned fixture metadata. The exercise reading
does not replace the original text. An index link needs both a logged
lookup and an inspected directory on the same question. Resolve links
only among visible, verified copies. Missing links leave independence
unknown. Circular links require review.

Migration `008-reed-searches` adds the [Reed search log](../specs/research.md#s17).
Record a lookup or inspection first, then choose the fictional attempt
under the verified copy. The server snapshots the scope, terms, access
limits, outcome and next step with the save time. Only the same account
and actor can read those attempts while the copy remains accessible.
Retry an uncertain save with its original ID. Save a new attempt for
each return visit. An unavailable volume remains a gap even after an
empty search of the partnership index. No external catalog is contacted.

Migration `009-reed-corrections` adds an append-only correction history
and a refresh ledger. Each event records the actor, time, grant revision,
copy digest, locator, prior reading, intent digest and retry window in
one guarded insert. A proposal is its own pending review. A decision
references the proposal once. Only acceptance advances the reading.
An acceptance or scan replacement also identifies the pending refresh.
Retry that work by its existing operation ID. Each completed dependency
has one ledger entry. Follow the [review walkthrough](operations.md#complete-the-review).

Use the [isolated historical cases](../../tests/citations.test.ts) and
[display test](../../apps/web/src/modules/research/components/citation-details.test.tsx)
for the GEN-26 print checks. Preserve the dual date, original parish
and spelling beside the alternative search values.

| What happened | Expected behavior |
| --- | --- |
| A dependent insert failed | Roll back the [whole operation](../specs/foundation.md#s45). |
| The response was lost after commit | Recheck access and reconcile the same intent against its receipt. Return the permitted result once. |
| The ID was reused with different content | Reject the conflicting intent. |
| The receipt expired | Check authoritative history or require review before repeating the effect. |
| Access was revoked | Withhold the prior result, even if it succeeded. |
| Indexing failed after commit | Show the saved revision and pending refresh. Retry only the failed follow-up. |

## Organize a Drizzle query

Keep Drizzle and Better Auth. Prepare hot reads when measurements justify
reuse. Keep SQLite transactions and guarded D1 batches for multi-row writes.
Retain runtime validation and authorization tests for both hosts.

In the GEN-17 trial, prepared Drizzle and Reylo each took a median 22 ms
per 100 scoped reads on local D1. SQLite took 0.66 and 0.52 ms respectively
(25 samples, two fictional questions). Adding Reylo reads to Drizzle writes
added about 19 kB gzip to the Worker fixture. These are local comparisons,
not production latency or app bundle sizes. Removing the active grant filter
still type-checked with both tools and broke both revocation tests.

Revisit [Reylo](https://reylo.dev/docs/d1/) for complex handwritten SQL or
reports. It caught a renamed column against a migrated SQLite file. Keep
external code execution off in ordinary type checks. Isolate any future
mapper trial with a disposable schema and explicit `--runExternalCode`.

Keep feature tables and relations in `packages/database`. Assemble the
typed relations for the selected adapter at one boundary. Keep generated
auth relations last. Check both the inferred query keys and an actual
nested read from the consuming service after regeneration.

For a page of readings, bind the authorized tree on every execution,
including prepared queries. Apply scope before ordering and pagination.
Select the locator and permitted reading fields at each level. Use
matching local IDs in two trees to catch incomplete joins. Compare a
bounded nested query with a bulk read and check how query count grows
as the page fills.

## Change the database

Keep [generated Better Auth tables](../../packages/database/src/auth/auth.generated.ts)
separate from the [application tables](../../packages/database/src/schemas/index.ts)
and [relation assembly](../../packages/database/src/auth/relations.ts).
Group related tables by domain under `packages/database/src/schemas/`.
Import individual tables directly from their defining files, including
for cross-module foreign keys. Re-export each module from `schemas/index.ts`.
Keep its runtime exports limited to tables. Drizzle Kit, relation assembly
and the [bootstrap occupancy check](../../packages/database/src/research/preview.ts)
consume the full set.

Review generated SQL, constraints and decoded values. Join tree-local records on both tree
and local ID. Preserve required uniqueness independently of tuning.

From the workspace root, regenerate the schema and inspect its SQL.
The export does not apply a deployment migration.

```sh
pnpm --filter @folkledger/server generate:auth
pnpm --filter @folkledger/database exec drizzle-kit export --dialect sqlite --schema ./src/auth/auth.generated.ts
```

Run `pnpm check` to check the types and exercise enrollment on in-memory
SQLite and local D1. Confirm the application and
migration use the intended store with the
[connection control](../dependencies/README.md#host-and-database-checks).
Apply migrations at [deployment](dev-environment.md#exercise-each-host-in-gen-9).
Use the native Drizzle migrations in `packages/database/drizzle` on
both hosts. The [deployment command](../../packages/database/src/migrations/deployment.ts)
checks the files and applied journal prefix before calling the SQLite or
D1 migrator. Drizzle owns execution and the `__drizzle_migrations` journal.
Ordinary requests check readiness without migrating or loading SQL files.

During fictional development we can consolidate migrations. Use a fresh
store for a revised baseline. Follow the [reset and seed procedure](dev-environment.md#manage-local-databases)
only for disposable local data. Keep any retained store with its matching
build. Never rewrite its journal or silently reset it. Before retaining
records or accepting real family data, freeze the baseline and require
forward migrations, tested upgrades and recovery on both hosts.

Before adding an index, compare query plans and rows read and written for
a bounded page. Check repeated queries with a different tree bound on
each execution. Repeat after regeneration. Follow
[S35](../specs/platform.md#s35) and [S36](../specs/platform.md#s36).

## Better Auth ID constraints

Use `pnpm --filter @folkledger/server generate:auth`. The
[generator](../../packages/server/src/auth/generate-schema.ts) runs Better
Auth in a temporary location and converts the six inline text keys to
explicit non-null columns with table-level primary keys. It compares the
raw and formatted SQL, allowing only those six nullability changes before
replacing the tracked file. The store test regenerates without replacing it.

With Kit RC.6 the raw export produced zero required IDs out of six in
SQLite's `pragma_table_info`. The transformed export produced six.
[Both hosts](../../packages/database/src/migrations/migrations.cases.ts)
reject omitted IDs, null inserts and null updates. Retire the transform
and parser once the unmodified generator produces the same constraints,
regeneration is repeatable and both hosts pass those tests.

## Check a schema change

Follow [ADR 0035](../adrs/0035-drizzle.md). Kit reads the application and
auth schemas from [one configuration](../../packages/database/drizzle.config.ts).
From the repository root, inspect the proposed change before generating it.

```sh
pnpm --filter @folkledger/database exec drizzle-kit generate --explain --output json
pnpm --filter @folkledger/database exec drizzle-kit check --output json
pnpm test parity.test.ts migrations
```

Generate the reviewed change with `pnpm --filter @folkledger/database exec drizzle-kit generate --name description`.
Use `generate --custom` only for operations outside the schema model.
The initial schema comes from Kit. The research migration inserts the
host marker and defines a view and two triggers. Keep each trigger whole
between statement breakpoints. Review constraints, indexes and the SQL.

Run `shasum -a 256 packages/database/drizzle/*/migration.sql` and record
each folder name and raw file hash in [readiness](../../packages/database/src/migrations/readiness.ts).
Update its object checks when the schema changes. The hashes detect
divergence from a trusted build. They cannot authenticate a replacement
of both files or detect an altered object definition under the same name.
The parity test compares a freshly migrated database with the Kit export.
After an interrupted deployment, retry the same build and check the journal
and resulting objects. Stop on unexpected drift.

For application-owned SQLite text keys, declare the column with
`text('operation_id').notNull()` and add
`primaryKey({ columns: [table.operationId] })` in the table callback.
Keep integer row keys and generated auth declarations separate.
[Kit RC.6 omits NOT NULL on inline text primary keys](https://github.com/drizzle-team/drizzle-orm/issues/6165)
in either chaining order. [SQLite can accept nulls in those keys](https://www.sqlite.org/lang_createtable.html#the_primary_key).

Keep composite uniqueness explicit with `unique().on(...)` and check the
actual SQLite indexes after introspection. [Kit pull omitted unnamed
composite constraints](https://github.com/drizzle-team/drizzle-orm/issues/6847)
in RC.6, including five in the original study schema. A named constraint
survived the same round trip. Review the diff before replacing any schema.

For any table replacement, rehearse a
populated upgrade and an interruption on both hosts. Compare child rows,
indexes, views, trigger effects and foreign keys after retry.

Keep [scenario inputs](../../fixtures/scenarios.ts) outside application
imports. Tree slugs and local source labels identify fixture inputs.
Allocate fresh UUIDv7 account, actor, operation and record IDs through
the normal services. Keep expected outcomes in tests. Use Drizzle Seed
only for disposable volume experiments. Keep ordinary reads typed and
use guarded SQL for atomic permission and revision checks.
