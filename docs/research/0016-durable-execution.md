# Background jobs, scheduling, queues, and durable workflows

- Added to Git: 2026-12-18
- Outcome: [Accepted with eight additions and phased implementation](../adrs/0013-durable-execution.md)
- Related: [Subscription-backed research](0005-subscription-backed-research.md),
  [privacy](../adrs/0008-authorization-and-privacy.md),
  [recovery](../adrs/0009-recovery-and-succession.md),
  [portability](../adrs/0010-portability-and-preservation.md), and
  [operational diagnostics](../adrs/0012-operational-diagnostics.md)

## What survives closing the laptop?

An investigation has recorded two searches, is waiting for an interview
to be unlocked, and has a pending request whose billing outcome is unknown.
Show those three states independently. An always-on server can continue
unrelated permitted work. The protected step waits for an authorized
endpoint. The uncertain request waits for reconciliation. If the only
worker is asleep, retain progress and resume when it returns.

Start with a durable job record in the application's database, short
restartable steps, and one scheduler per installation in the initial
design. A job describes one operation. A workflow connects dependent
steps. A schedule makes work due. A queue signals that work may be ready.
The database records the accepted request, progress, permissions to
recheck, and outcome even if every signal is lost.

## Deployment options

| Option | What to test | Constraint |
| --- | --- | --- |
| Docker and SQLite | Run a bounded worker alongside the app on the same host. Wake on local submission and periodically scan indexed due work. | [SQLite allows one writer at a time](https://sqlite.org/lang_transaction.html). Keep writes short and network calls outside transactions. [WAL](https://sqlite.org/wal.html) requires local shared access on one host. |
| Workers, D1, and Cron | Use one [UTC trigger](https://developers.cloudflare.com/workers/configuration/cron-triggers/) to find due or abandoned work. | [D1 batch](https://developers.cloudflare.com/d1/worker-api/d1-database/) commits statements together. A conditional update affecting zero rows need not fail. Guard all dependent writes. Test this on D1. |
| Cloudflare Queues | Add prompt dispatch or burst buffering when scheduled scans alone are too slow. | [At least once](https://developers.cloudflare.com/queues/reference/delivery-guarantees/) and [no ordering guarantee](https://developers.cloudflare.com/queues/reference/how-queues-works/). Free retention is [24 hours](https://developers.cloudflare.com/queues/platform/limits/). |
| Cloudflare Workflows | Evaluate for long waits and [approval events](https://developers.cloudflare.com/workflows/build/events-and-parameters/). | [Steps may replay](https://developers.cloudflare.com/workflows/build/rules-of-workflows/). Keep business history in the app. Verify approvals against current state. |
| Durable Objects | Consider coordination for one heavily contested resource after measuring contention. | [Alarms](https://developers.cloudflare.com/durable-objects/api/alarms/) can repeat. Adding another state owner requires reconciliation with D1. |
| Independently hosted worker | Run OCR, large imports, or permitted subscription-backed research on a machine the family controls. | Require an online, authorized worker. Give it scoped operations rather than database access. The separate GEN-1 billing and MCP experiment remains open. |

For Docker, [BullMQ](https://docs.bullmq.io/guide/connections) introduces
Redis. [Temporal](https://docs.temporal.io/self-hosted-guide) documents
a small self-hosted server with PostgreSQL. [Inngest](https://www.inngest.com/docs/self-hosting)
offers a self-hosted server with SQLite persistence and in-memory Redis
by default. [Trigger.dev](https://trigger.dev/docs/self-hosting/overview)
separates its web platform and workers. Revisit these options if maintaining
workflow history, scheduling, and recovery ourselves becomes more costly
than operating an extra service. None was deployed or benchmarked.

## Cloudflare cost and capacity checks

- [Worker limits](https://developers.cloudflare.com/workers/platform/limits/)
  list 10 ms CPU per Free Cron invocation. A five-minute interval means
  288 scheduled checks per day, with up to roughly five minutes of nominal
  dispatch delay before backlog or outages. Avoid a write per idle check.
  [HTTP waitUntil](https://developers.cloudflare.com/workers/runtime-apis/context/)
  has a shared 30-second post-response window. Persist work before replying.
- [Queues pricing](https://developers.cloudflare.com/queues/platform/pricing/)
  lists 10,000 standard operations per day on Free. A small message written,
  read once, and deleted costs three operations. One thousand such messages
  use 3,000 operations before retries. Batch delivery does not eliminate
  per-message charges. Send opaque references and group small units of work.
- [Workflow pricing](https://developers.cloudflare.com/workflows/reference/pricing/)
  lists 3,000 steps per day and 1 GB-month on Free. [Workflow limits](https://developers.cloudflare.com/workflows/reference/limits/)
  list 10 ms of CPU per step, 1,024 steps per workflow, and three days
  of completed state retention on Free. Long waits do not provide extra CPU.
- [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/)
  lists five million rows read and 100,000 rows written daily on Free.
  Index maintenance can add writes. Measure each import, checkpoint,
  authorization check, and audit write alongside ordinary family use.
  A job per person in a 100,000-person tree would consume the write
  allowance just inserting one row each, even before indexing.

These are documented limits and illustrative arithmetic. They establish
neither throughput nor zero-cost operation for a specific installation.

## Original principles

1. Use one job lifecycle and stable operation references across deployments,
   UI, API, and MCP. Record the actor, represented account, scope, purpose,
   input revision, execution requirements, budget, and handler version.
   Never copy credentials, prompts, or family records into queue messages.
2. Commit the request with the work that created it. For separate queues,
   record pending delivery in the same transaction and retry dispatch
   independently. Follow the [transactional outbox pattern](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html).
   Periodically reconcile overdue work even if dispatch appeared successful.
3. Claim due work atomically for a limited time. Increment an ownership
   version on takeover. Require the current version, unexpired claim, valid
   authority, and expected step before committing results. Renew only
   while making progress. Use authoritative time for expiry.
4. Save a bounded step's local effects, checkpoint, required audit, and
   next work together. Deduplicate by operation and step across attempts.
   Acknowledge queue messages only after a durable disposition. Ignore
   stale deliveries. Never promise exactly-once external effects.
5. Before a paid or external operation, persist intent, reserve any budget,
   and verify current permission and specific approval. Reuse a provider
   idempotency key when supported. If the response is lost, reconcile
   before resending or releasing funds. A local claim cannot stop an
   already dispatched remote request.
6. Keep waits durable without holding an execution slot. Distinguish
   delayed retry, human review, device unavailable, funding exhausted,
   and uncertain outcome. Bind approvals to the reviewed scope and revision.
   Expired or changed approvals require fresh review.
7. Pause and cancel cooperatively. Stop new work, suppress stale results,
   and surface any completed effects. Undo is a separate authorized action.
   Never resume revoked access or publish a research conclusion autonomously.
8. Define schedule timezone, overlap, missed-run, and daylight-saving
   behavior explicitly. Deduplicate by schedule and intended occurrence.
   Store due instants in UTC. Show the next local run and expected catch-up.
9. Limit concurrent work per installation, user, and provider. Preserve
   capacity for interactive requests and revocation. Bound fan-out,
   retry attempts, elapsed time, storage, and spend. Avoid starvation.
10. Assign one retry owner for each failure. Back off transient failures
    with jitter. Route exhausted or invalid jobs to protected review with
    a safe reason and a deliberate resume or discard action.
11. Route steps by capability and privacy. Keep private input references
    behind authorization checks. Require an unlocked approved endpoint
    for client-protected material. Keep pending work visible if none exists.
12. Expose checkpoint time, completed work, next action, and charged or
    uncertain costs to authorized users. Authenticate worker identities
    separately. Exclude personal content from operational metrics.
13. Version checkpoints across upgrades. Resume with a compatible handler,
    migrate explicitly, or pause. After a restore, invalidate old claims,
    recheck grants and deletion markers, and reconcile external outcomes
    and budgets before enabling dispatch. Expire old job payloads under
    the originating data's retention rules.

## Suggested defaults to test

| Work | On interruption or missed schedule |
| --- | --- |
| GEDCOM import | Resume a verified chunk of the same source in staging. Expose changes only after complete review. |
| Duplicate detection | Combine related changes and rescan affected people. Discard stale candidates after a split. |
| Backup | Run one catch-up backup on restart. Alert on the gap. Never claim missed historical snapshots exist. |
| Trash cleanup | Deny access at the original deadline. Recheck expiry and revision before physical cleanup. |
| Scheduled AI investigation | Skip missed paid runs by default. Require current budget, access, and an eligible worker. |
| Provider publication | Pause on ambiguous delivery. Check the remote revision before any repeat action. |

For ordinary daily maintenance, propose one run at the first valid local
time after a skipped clock time and one run at the first occurrence of a
repeated time. Prevent overlap. Keep elapsed deadlines such as invitation
expiry independent of wall-clock schedules.

## Observed checks

Python used two connections to one in-memory SQLite 3.55.0 database
with sequential interleaving, simulated timestamps, and fictional jobs.

| Case | Observed | Changed condition |
| --- | --- | --- |
| Rollback during submission | Zero jobs and zero dispatch rows remained. | Committing the job early left one job without its dispatch row. |
| Duplicate claim and takeover | The second claim was refused while active. After expiry the replacement resumed at step 2. Only the replacement wrote step 2. | Removing expiry and ownership checks let the former worker write step 2 first. |
| Revocation before step 3 | Zero new effects after revocation. | Omitting the permission condition allowed step 3. |

Python zoneinfo mapped no UTC instant to 02:30 on March 8, 2026 in
America/Chicago. On November 1, 01:30 mapped to both 06:30 and 07:30 UTC.
This verified the calendar cases only.

Next compare interrupted imports and simulated paid calls across a
file-backed Docker worker and local Workers runtime, then verify actual
platform limits separately. Include concurrent claims, abrupt shutdown,
lost dispatch, restored backups, and a worker offline longer than queue
retention. No deployment, live provider, subscription inference, or
production scheduler was exercised.
