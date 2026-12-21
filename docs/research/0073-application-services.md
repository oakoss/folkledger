# Application services and business logic

- Added to Git: 2026-12-18
- Status: [Accepted in ADR 0045](../adrs/0045-application-services.md)
- Related: [Feature layout](0059-feature-modules.md), [authorization](../adrs/0008-authorization-and-privacy.md), [database](../adrs/0036-database-architecture.md), [API](../adrs/0038-api-architecture.md) and [state](../adrs/0044-state-management.md)

## Example workflow

A researcher reads “about 1841” on a census image. The existing
transcription says “1847”. The correction concerns what the source
says. Establishing a birth year requires a separate evidence judgment.

1. A form, authorized agent or offline editor proposes a corrected reading
   against transcription revision 6. Include the source locator, original
   wording, reason and stable operation ID. Keep caller identity outside
   the editable payload.
2. The application service checks current access to the source and
   permission to propose. Core checks the proposed change and preserves
   uncertainty. Save a draft revision and its provenance. An agent with
   proposal authority cannot accept it.
3. If the transcription changed during offline work, preserve the proposal
   for comparison with the base and current versions. Only disclose versions
   still visible to the caller. Replay after revocation returns no evidence.
4. Human acceptance targets the exact proposal and current transcription.
   Retain prior readings. Flag dependent conclusions for review. Publication
   needs a separate decision. A worker can rebuild a permitted search view
   after commit.

## Fifteen recommendations

1. **Feature boundaries.** Organize by capability using the same feature
   names across packages where applicable. Evidence owns readings, identity
   owns links and research owns conclusions. The accepting operation must
   make stale dependencies detectable immediately, even before a worker runs.
2. **Server functions.** Follow the [Finance Tracker example](0058-finance-tracker.md)
   for thin adapters. A [Start wrapper](https://tanstack.com/start/latest/docs/framework/react/guide/server-functions)
   validates caller input, obtains trusted context, invokes an operation
   and maps its safe result. Keep database imports in server-only code.
3. **Application and domain logic.** Put the [service layer](https://martinfowler.com/eaaCatalog/serviceLayer.html)
   in the server package. It coordinates policy, reads, pure decisions and
   commit. Core receives values and returns decisions with reason codes.
   A pure function suffices for comparing readings. Avoid a class per rule.
4. **Data access.** Use explicit Drizzle projections for straightforward
   reads. Introduce a narrow [repository](https://martinfowler.com/eaaCatalog/repository.html)
   when repeated scoped queries or multiple storage implementations warrant
   it. For complex writes expose an operation such as `commitProposal` with
   defined outcomes. Avoid generic save, delete and transaction abstractions
   that hide permission checks or assume callback transactions everywhere.
5. **Dependency injection.** Compose dependencies once per runtime with
   plain functions. Supply clock, ID generator, policy checks and persistence
   explicitly as needed. Pass caller context per invocation. Avoid global
   user state, a service locator and a dependency injection framework.
6. **Context and middleware.** [Start middleware](https://tanstack.com/start/latest/docs/framework/react/guide/middleware)
   can establish the authenticated principal and request metadata. Preserve
   actual actor, represented account, installation, tree, purpose, destination,
   capability, operation and attempt separately. Resolve grants from trusted
   sources. Background workers reconstruct current authority from a durable
   job and delegation. Never persist a browser session as a job credential.
7. **Contracts.** Use strict, versioned ArkType inputs and separate output
   schemas in contracts. Decode each transport into one canonical request.
   Reject undeclared authority fields. Preserve evidence wording alongside
   interpretations. Server services return the smallest authorized view.
   Validate outputs and keep transport metadata within the same disclosure rules.
8. **Authorization.** [Check every entry point](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html).
   Apply current rights before reading, committing, disclosing a receipt or
   sending information elsewhere. Bind approvals to reviewed scope and revision.
   Deny stale job claims. Capability checks in a menu are advisory.
9. **Transactions.** The top-level operation defines the atomic changes.
   Bind receipts to the scoped actor, action, target, base revision and
   request content. Reuse the operation ID on retry and generate a new attempt
   ID. Guard every dependent write by the winning attempt. Keep validation
   against mutable state inside the commit boundary. See the database trials below.
10. **Events and effects.** Save required follow-up work with the change
    using a [transactional outbox](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html).
    Use a minimal versioned event with stable ID and revision references.
    Keep protected audit history separate. Deduplicate consumers and recheck
    authority before delivery. Reconcile ambiguous external outcomes under
    the [durable job rules](../adrs/0013-durable-execution.md).
11. **Typed results.** Return explicit outcomes for expected conditions.
    Translate safe codes at the edge. Reserve exceptions for unexpected
    infrastructure faults and conditions requiring rollback. Map raw driver
    errors once and keep submitted values out of diagnostics.
12. **Shared operations.** Web, versioned HTTP, MCP, jobs and sync call the
    same authorized operation when their intent matches. Expose only the
    subset each caller needs. Use distinct actions for proposal, acceptance,
    publication and reversal. A worker resumes a specific step. It cannot
    inherit a person's full authority.
13. **Module dependencies.** Import other features through narrow public
    exports. Keep core independent of React, Start, Drizzle and host bindings.
    Place multi-feature coordination with the capability owning the decision.
    Include required invariants in one commit. Use events for work that may lag.
14. **Tests.** Table-test pure decisions. Fake clocks, external providers
    and ID sources. Use real storage adapters for rollback, constraints,
    authorization changes and competing edits. Test both the response and
    committed effects through each actual transport. Include negative controls.
15. **Names and files.** Name functions after user intent. Retain a
    feature-local `api/` folder for web wrappers. Co-locate tests. Introduce
    a folder only when the feature requires it. No additional package needed.

## Example placement

| Proposed file | Owns |
| --- | --- |
| `apps/web/src/modules/evidence/api/propose-reading.functions.ts` | Browser-callable Start wrapper |
| `packages/contracts/src/evidence/propose-reading.ts` | Versioned input and allowed result shapes |
| `packages/core/src/modules/evidence/compare-readings.ts` | Pure comparison and uncertainty rules |
| `packages/server/src/evidence/propose-reading.ts` | Authorization, sequencing and outcome |
| `packages/server/src/evidence/commit-proposal.server.ts` | Host-specific conditional persistence behind a shared contract |

For the implemented layout, follow the [package boundaries](../development/architecture.md#package-boundaries).
The example above predates the move of persistence to database and the
plain TypeScript filenames inside the two server-only packages.

## Outcomes across interfaces

| Service outcome | Caller behavior |
| --- | --- |
| Applied or same authorized retry | Return the permitted receipt. Do not repeat effects. |
| Operation ID reused with different content | Reject the changed intent. Preserve the original receipt. |
| Stale base, comparison permitted | Offer comparison. Require a new reviewed intent for a changed proposal. |
| Unavailable or access revoked | Stop replay and withhold restricted details, including record existence where necessary. |
| Invalid request | Show approved field codes. Require correction. |
| Unknown commit status | Query the scoped receipt before resubmission. Keep the same operation ID. |

## Local trials

Disposable synthetic fixtures outside the repository exercised separate
policy and SQL boundaries. No production code, live accounts or deployment.

### One operation across five caller contexts

`node policy.mjs` passed web, HTTP, MCP, worker and offline labels to
one in-memory function. ArkType rejected an injected actor. The stub
denied missing permission and stale input. Output was “five contexts,
15 blocked, 5 projected”. Returning an extra private field for MCP made
the output assertion fail as intended. This checks a proposed test design.
The five actual transports, identity providers and delegation remain untested.

### Transaction behavior

Use [D1 batch](https://developers.cloudflare.com/d1/worker-api/d1-database/)
for a preplanned series of guarded statements. [SQLite transactions](https://www.sqlite.org/lang_transaction.html)
and [PostgreSQL isolation](https://www.postgresql.org/docs/current/transaction-iso.html)
allow different implementations. Use [Drizzle transactions](https://orm.drizzle.team/docs/transactions)
where supported. Do not infer a successful revision change from a successful
batch. A conditional update matching zero rows can still leave later
statements eligible to run.

`node trial.mjs` used raw SQL on SQLite 3.54.1 with BEGIN IMMEDIATE,
temporary PostgreSQL 18.7 with row locks on the grant and draft, and
local D1 through Miniflare 5.20261216.0. One synthetic actor and draft
isolated retry semantics. The receipt stored a synthetic integer reading.
Production receipts need the [full scope binding](0050-database-trials.md#4-concurrent-edits-and-offline-retries)
and minimal retained data.

| Case | Observed on all three |
| --- | --- |
| First submission and identical retry | One accepted revision and a duplicate result |
| Changed payload under the same operation ID | Conflict |
| Stale revision or revoked receipt lookup | Unavailable |
| Forced constraint failure on pending work | No partial receipt, revision, audit or job. Retry remained possible. |
| Two attempts against the same base | One applied, one unavailable. SQLite calls were serialized on one connection. |
| Removed guard from pending work only | Stale submission created an extra job despite changing no revision |

The guarded run ended with revision, receipt, version, audit and job
counts of `[2,2,2,2,2]`. The negative control produced `[2,2,2,2,3]`.
The fixture combined stale and denied results. A protected follow-up
read must establish whether comparison is permitted.

Repeat through Drizzle on target deployments with multiple actors, trees,
mid-flight revocation, lost responses, duplicated delivery and a worker
crash between provider completion and acknowledgment. Measure before
introducing additional infrastructure.
