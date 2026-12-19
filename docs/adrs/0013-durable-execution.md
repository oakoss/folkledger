# Resume authorized work safely across interruptions

- Status: Accepted
- Date: 2026-12-18
- Research: [Background jobs and durable workflows](../research/0016-durable-execution.md)
- Related: [Authorization](0008-authorization-and-privacy.md), [recovery](0009-recovery-and-succession.md), [diagnostics](0012-operational-diagnostics.md)

## Context

A family may close a browser during an import, disconnect an authorized
device, correct a mistaken identity, or revoke a helper's access during an
investigation. A remote service may charge for a request before the worker
receives a response. Each interruption needs a safe recovery path.

## Decision

1. Share one durable job lifecycle across Docker, Cloudflare, UI, API and MCP. Preserve actor, represented account, scope, purpose, input revisions and execution requirements.
2. Save the job and its triggering changes atomically. Persist pending dispatch when using a separate queue. Recover overdue work from the database even if every notification is lost.
3. Issue expiring claims with an ownership version. Validate ownership, expiry, authority and expected step at commit so a replaced worker cannot write stale results.
4. Commit each bounded step's local effects, checkpoint, audit and next work together. Deduplicate attempts. Acknowledge delivery only after recording the outcome.
5. Record intent, reserve budget and verify current permissions and required approvals before external effects. Use provider idempotency where available. Reconcile unknown outcomes before retry or release of funds. Never silently switch to paid inference.
6. Persist waits for review, devices, funding, retry or reconciliation without occupying a worker. Bind approval to the reviewed revision and scope. Require fresh review on expiry or relevant changes.
7. Support cooperative pause and cancellation. Stop new work, reject stale results and disclose completed effects. Require separate authority for undo, acceptance and publication.
8. Define time zone, overlap, missed runs and daylight-saving rules per schedule. Deduplicate intended occurrences, store UTC instants and show expected local runs. Enforce elapsed deadlines independently.
9. Bound concurrency per installation, user and provider. Reserve capacity for interactive work and revocation. Prevent starvation.
10. Assign one retry owner per failure. Limit attempts and elapsed time, back off with jitter and route exhausted work to protected review for deliberate resume or discard.
11. Route by capability, privacy and current rights. If the later [client-protected mode](0009-recovery-and-succession.md#encryption-recovery-and-succession) is enabled, require an approved unlocked endpoint for those inputs. Keep sensitive material and credentials out of queue messages.
12. Show authorized users progress, checkpoint time, next actions and confirmed or uncertain costs. Keep personal content out of operational metrics.
13. Version handlers, checkpoints, input revisions and relevant algorithms, models, prompts and policies. Resume compatibly, migrate explicitly or pause. After restoration invalidate claims and reconcile grants, erasure, budgets and remote effects before dispatch.
14. Register and approve workers individually. Prefer outbound connections and device-local credentials. Issue revocable identities and short-lived task grants. Limit remote workers to scoped operations and show authorized devices and activity.
15. Prioritize security, interactive work, requested jobs, background analysis and maintenance in that order, with fair progress. Bound recursive depth, people, requests, time, tokens, spend, storage and child jobs across an investigation. Agents cannot raise their limits.
16. Track dependencies on evidence, identities, relationships, permissions and research questions. Reassess affected steps and flag stale conclusions while preserving permitted history.
17. Reuse work only across compatible purposes, permissions and inputs. Preserve independent hypotheses. Never disclose a private investigation through duplicate detection.
18. Allow eligible offline work within existing grants and deadlines. Initially prohibit disconnected workers from committing shared changes or incurring new costs. Drain or checkpoint jobs during maintenance, suspend dispatch and revalidate on restart.
19. Clean up temporary files and obsolete checkpoints. Apply distinct retention rules to research, audit, diagnostics and operational state. Honor source restrictions and erasure across derivatives.
20. Group actionable, privacy-safe notifications with quiet hours and urgent exceptions. Explain initiator, agent, permitted sources, changes, costs and outstanding reviews. Preserve enough authorized context to inspect results without promising identical AI output.
21. Introduce execution infrastructure in phases. Keep the basic installation independent of a mandatory external broker, orchestration service or Oakoss infrastructure.

## Phases

| Phase | Scope |
| --- | --- |
| Initial release | Database-backed jobs, checkpoints, bounded retries, schedules, cancellation, progress, authorization and spending limits. Start with in-app notices. |
| Expanded research after stable | Distributed workers, dependency tracking across workflows, advanced schedules and research reuse. |
| Advanced collaboration after stable | Cross-installation coordination, more complex orchestration and resource allocation. |
| Public hosting, if pursued | Verify tenant isolation, abuse controls, distributed capacity and operational readiness before opening access. |

Apply safeguards as soon as the corresponding capability exists. Even
initial jobs must reject obsolete inputs and respect revocation. Apply
[phased security](0011-phased-security.md) independently of feature scope.

## Consequences

Surface authorized job controls and outcomes through the shared
[activity center](0024-family-media.md#transfers-and-activity-center).

Progress survives worker loss, but unattended work needs an eligible online
worker. Queues can accelerate dispatch. Specific engines, polling intervals,
batch sizes and provider support remain open pending workload tests.
External actions can require manual reconciliation.
