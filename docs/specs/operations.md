# Execution, recovery and release

An independent operator can install, observe and restore Folkledger while keeping private work under the researcher's control.
Repeat earlier protections at each exposure. Simulated outcomes cannot establish hosted readiness.

Apply the [shared contract](README.md#shared-contract) to each operation.

## S11

**Authorize a change in exposure** · [A11](../adrs/0011-phased-security.md) · Demonstration B

Record requested exposure, applicable safeguards, operator, reviewer, build and evidence. Start with synthetic development and applicable ASVS Level 1 checks. Use the phased security matrix for later transitions.

Show storage, spending, integration health, job status and backup readiness without family data. Show unmet checks and keep the earlier exposure. Verify applicable Level 2 and selected Level 3 before personal use. Repeat protections for private family use and both clean stable installs.

- **S11.1** — Exercise each transition with current evidence. Before public registration or public research sharing, require applicable controls through Level 3 and an independent assessment.
- **S11.2** — Remove recovery evidence before personal use, isolation evidence before invitations and update integrity before stable. Each respective decision must stay blocked.

Related requirements — [S08](collaboration.md#s08), [S34](platform.md#s34).

## S12

**Diagnose a failed operation** · [A12](../adrs/0012-operational-diagnostics.md) · Demonstration E

Record a bounded error category, safe correlation reference, component and outcome. Keep private details in the authorized workflow. Separate audit, operational logs and optional telemetry.

Offer a useful retry or recovery action. Preview diagnostic exports. Keep shared telemetry optional and honor withdrawal across clients and reconnects.

- **S12.1** — Fail a synthetic import with a unique marker. Trace the error via its reference while the owner can inspect the permitted record.
- **S12.2** — Search logs, metrics, traces, crash reports, notifications and support exports for the marker and credentials. Fail on any occurrence or transmission after opt-out.
- **S12.3** — Start offline with local measurements only. Disable external analytics and crash delivery by default and prohibit session replay. Require explicit approval for agent feedback and each shared report after showing exact fields and destination. Allow local inspection, download and deletion. Reconnect and confirm no automatic report replay. Keep required security auditing separate.

Related requirements — [S08](collaboration.md#s08).

## S13

**Resume a durable job** · [A13](../adrs/0013-durable-execution.md) · Demonstration C

Persist an authorized intent, progress, retry identity, lease, budget and next eligible time. Recheck limits and grant at execution. Bound attempts and isolate terminal failures.

Show queued, running, waiting, cancelled, failed and complete states. Reconcile uncertain external outcomes before another attempt. Let the researcher resume eligible work.

- **S13.1** — Crash before commit, after commit and at lease expiry. Replay each case. One expected logical effect survives with a resumable history.
- **S13.2** — Cancel or revoke while waiting and wake two workers. Neither may start a forbidden effect. A stale lease cannot overwrite later progress.

Related requirements — [S45](foundation.md#s45), [S36](platform.md#s36).

## S41

**Deploy and recover independently** · [A41](../adrs/0041-deployment-and-recovery.md) · Demonstration E

Build native Cloudflare Workers/D1/R2 and Nitro on Node with Compose/SQLite/local storage from reviewed releases. Verify integrity, schema history and private defaults. Preserve an independent authoritative export and media references.

For GEN-9 exercise both build orders and inspect public files for server output. In nonroot Compose, reject an unidentified store before listening, preserve the marker across restart and finish an active request before closing SQLite once. Check startup and request logs for synthetic secrets. Keep the [local smoke tests](foundation.md#s39) independent of hosted deployment.

Restore with dispatch and access closed. Reconcile sessions, erasures, grants and pending effects. Rebuild indexes and fence the old writer before cutover. Track media recovery separately.

- **S41.1** — Before beta restore D1 data and compare results. Before stable rehearse both clean hosts, interrupted upgrade and rollback. Measure the personal targets of at most 24 hours of loss and core access within a day.
- **S41.2** — Reject tampered updates and same-name SQL drift. Miss a backup with the home network offline. Require an independent alert and no premature reopening.
- **S41.3** — Check monthly samples and rehearse cross-host recovery quarterly and before risky upgrades. Record the restore point, time to private access and separate media recovery. Omit a sample or fail a permission comparison and require an explicit gap before claiming recovery readiness.

Related requirements — [S36](platform.md#s36), [S09](collaboration.md#s09), [S12](operations.md#s12).

## S46

**Review a milestone** · [A46](../adrs/0046-first-release.md) · Demonstration A–E

Associate an exact build and dataset with A manual investigation, B family review, C continuity, D assistance and E independent installation. Retain prior results and document changed assumptions.

For each scenario and host, [record the outcome](acceptance.md#record-a-result) as passed, failed, blocked or unrun, or justify its exclusion. Require A for personal alpha, B and C for private beta, D and E for stable. Additional protections apply before exposure.

- **S46.1** — Repeat the Reed correction from a clean session and inspect the report. Carry its evidence forward with the later branch, recovery and assistance checks.
- **S46.2** — Drop one required check at each stage. No promotion. A disabled optional feature still needs a safe fallback test and cannot excuse a required capability.
- **S46.3** — Follow the [operating targets](../research/0075-first-release.md#11-set-measurable-operating-targets). Test 1,000, 10,000 and 50,000 synthetic people. Report cold and warm search, profile and tree timings by device and network, including the warm filtered search p95 target under one second at 10,000. Keep lab results separate from consenting field data.
- **S46.4** — Report service usage by category on a representative or simulated month. Confirm no automatic paid fallback. Treat zero new recurring commitments as a target and record budget approval before paid work.

Related requirements — [S11](operations.md#s11), [S47](experience.md#s47).

## S48

**Apply defaults and fallbacks** · [A48](../adrs/0048-product-defaults.md) · Demonstration A–E

Use the product defaults, technical trials, safeguards, release placement and service fallback table together. Apply the earliest deadline. Separate experimental workload values from production settings.

Show unavailable capabilities and their prerequisites. Preserve local research without optional services. Display expandable dependencies, pending approvals and limits on recall.

- **S48.1** — Run each service fallback independently. Verify the manual path with AI off, provider disconnected, optional storage unavailable and home infrastructure offline.
- **S48.2** — Simulate an expired grant, exhausted budget and changed approval dependency. No automatic renewal, paid dispatch or stale acceptance. Missing mandatory stable support blocks sign-off.

Related requirements — [S46](operations.md#s46).
