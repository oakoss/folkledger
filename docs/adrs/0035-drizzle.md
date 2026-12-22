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

## Owner decision on 21 December 2026

GEN-49 and GEN-50 established the following implementation rules.

1. Model every application table, key and constraint in packages/database.
2. Register Relations v2 centrally. Join local identifiers with their tree.
3. Generate reviewed changes with the package's Drizzle Kit configuration.
4. Prefer builders for routine reads and writes. Keep parameterized SQL where it preserves atomic authorization, revision checks or complex projections.
5. Use synchronous SQLite transactions and D1 batches for grouped writes.
6. Reserve Drizzle Seed for synthetic scale trials. Bound the inserts by host parameter limits.
7. Use deterministic fictional inputs and resolve local references to fresh UUIDv7 identifiers.
8. Seed prerequisites explicitly and perform researcher actions through application services.
9. Keep exercise data in seed recipes.
10. Separate schema, relations, drivers, persistence and migrations. Keep scenario recipes and test expectations outside runtime packages.
11. Use native Drizzle migrators on SQLite and D1. Reserve custom SQL for changes Kit cannot express.
12. Check generated changes, deployed objects, keys and constraints in CI.
13. Rehearse destructive changes with populated copies. Assert dependent data, behavior and rollback as well as foreign keys.
14. Keep one deployment journal and recovery path. Never run Kit push or a second migration runner on an installation.

See [database changes](../development/data-changes.md) for the workflow.

### Disposable development baseline

The owner approved consolidating the provisional migrations. Replace the
17-step application journal with one generated schema and a custom SQL
migration for the marker, view and triggers. Drizzle owns migration history.
Retain a deployment check for changed SQL and unknown stores under [S36](../specs/platform.md#s36).

While all data is disposable, revise the schema and regenerate the baseline
as needed. Explicitly reset and reseed affected previews. Compatibility with
old previews is deferred. Freeze an immutable baseline before retaining data
or accepting real family records. From then on require forward upgrades and
recovery rehearsals on populated copies.

## Better Auth text keys

The owner approved a generation-time transformation and guarded migration
on 21 December 2026. Kit RC.6 exports nullable inline SQLite text keys
even when its snapshot reports no change. Keep Better Auth as the schema
source. Validate its output before converting the six ID columns to
explicitly non-null text with table-level primary keys.

The consolidated baseline creates these constraints directly. No rebuild
of old preview tables is required. Retire the transformation once unmodified generation meets the
[same checks](../development/data-changes.md#better-auth-id-constraints).
