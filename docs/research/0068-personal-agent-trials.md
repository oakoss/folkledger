# Running a personal research agent

- Added to Git: 2026-12-18
- Status: Personal agent refinements accepted. Host trial outstanding.

[ADR 0042](../adrs/0042-ai-execution.md) accepted the [twelve recommendations](0066-ai-execution.md#twelve-recommendations)
and the refinements below on 2026-12-18. No provider account was charged
or connected for these experiments.

## 1. TanStack AI Harness

Use TanStack AI for bounded generation. [A42](../adrs/0042-ai-execution.md)
selects Harness for coordination. Evaluate [Harness](https://tanstack.com/ai/latest/docs/harness/overview)
inside the personal service when a task needs conversational turns, tools
or waits. Keep the app authoritative for [durable execution](../adrs/0013-durable-execution.md),
source permissions, budgets and review. A simple extraction can skip
Harness. Avoid a second permanent copy of the evidence in chat history.

In a disposable Node test, node h81.mjs ran @tanstack/ai-harness 0.9.0
with memory persistence, a scripted model and explicit user IDs. The
owner sent a turn. With membersOnly(), reopening that thread as a relative
raised AccessDeniedError. Removing access configuration allowed the
relative to send a turn. This tested local handles only. Derive identity
from authenticated requests, check current tool grants separately and
test revocation on open streams, forks and resumed sessions.

[Host authentication](https://tanstack.com/ai/latest/docs/sandbox/auth)
must be explicit. The [plan login example](https://tanstack.com/ai/latest/docs/harness/plan-sign-in)
also uses a keyed lead model. Start a no-charge workflow with application
steps that do not require a separate paid planner.

## 2. Interoperability

Prefer one small adapter per verified runtime. Each must report its
version, supported operations, effective funding mode, available tools,
progress, cancellation and recovery limits. Refuse assignments requiring
missing capabilities. MCP exposes approved research operations. The
[Agent Client Protocol](https://agentclientprotocol.com/protocol/overview)
can carry prompts, updates, permission requests and cancellation for
compatible clients. Neither protocol proves permission or billing.

| Runtime | Evidence | Recommended role |
| --- | --- | --- |
| Codex | Local 0.179.0 exec help listed JSON output, sandbox selection and ephemeral mode. [App Server](https://learn.chatgpt.com/docs/app-server) exposes account rate-limit information. | First official-client experiment under one owner's login. Exclude unrelated configuration and tools. |
| Claude Code | Local 2.1.353 help listed print-mode API budgets, session persistence controls and strict MCP configuration. [Product terms](https://code.claude.com/docs/en/legal-and-compliance) apply separately. | Second candidate after distribution review. Check built-in tools even with restricted MCP. |
| Antigravity | [Headless mode](https://antigravity.google/docs/cli/headless/) documents JSON schemas and event streams. The agy executable was absent locally. | Test overage controls before advertising support. |
| OpenCode | Local 2.0.29 run help listed JSON and automatic approval options. [Permissions](https://opencode.ai/docs/permissions/) allow external directories by default. | Optional adapter with explicit restrictions, no auto-approval and independently verified provider authentication. |

Help output establishes available options only. No CLI received a research
prompt. Test each on a synthetic tool call, refusal, cancellation, duplicate
delivery and restart before enabling it. Do not expose a remote terminal.

## 3. Isolation

Prefer a dedicated Linux VM on Proxmox with a long-lived coordinator
and disposable unprivileged jobs. The coordinator alone holds pairing
credentials. Give extraction jobs approved input and no network.
For research, route external requests through a limited service that
checks source rights and destinations. If a CLI requires direct network
access, qualify it separately. [TanStack sandbox policy](https://tanstack.com/ai/latest/docs/sandbox/policy)
has provider-specific enforcement. In particular, a command deny list
with a permissive default is insufficient for Codex.

A temporary Alpine 3.21 container on local OrbStack Docker 29.8.2 ran
with no network, read-only root, all capabilities dropped, no new
privileges and a writable temporary directory. The probe reported UID
65534, zero effective capabilities, NoNewPrivs 1 and only loopback.
It wrote in /tmp, failed to write in /var/tmp and found no Docker socket.
A writable control succeeded in /var/tmp. This covers a basic container,
not CLI compatibility, a deployed VM or complete isolation. Keep the
hypervisor, NAS and container management socket outside job access.

Consider [gVisor](https://gvisor.dev/docs/) if the added application kernel
works with the chosen tools. Reserve [Firecracker](https://github.com/firecracker-microvm/firecracker)
for a demonstrated need for per-job microVMs. Verify KVM availability
inside the target VM first. Neither alternative was run.

## 4. Installation and recovery

Start with one Docker Compose distribution and instructions for Coolify
on a dedicated VM. Reuse the [outbound pairing and networking design](0066-ai-execution.md#personal-research-agent).
Show last contact, compatible protocol range, provider readiness, free
scratch space and last checkpoint. An online host can still be unready.

Pin [image digests](https://docs.docker.com/dhi/explore/security-concepts/digests/)
and verify [signatures](https://docs.sigstore.dev/quickstart/quickstart-cosign/)
against the expected publisher. Offer updates with explicit installation
windows. Drain new work, checkpoint, reconcile uncertain effects, check
state compatibility, update and run a synthetic job. Roll back the image
only when the old version can read the state safely. Otherwise pause for
recovery. Block incompatible agents from taking new jobs. A replacement
machine must pair again. Never clone a device identity from a backup.
VM updates, restart recovery and rollback are still untested.

## 5. Local model and hardware evaluation

Start with a single job, a fixed context and a pinned model build. The
following are comparison candidates, not quality rankings or memory minima.

| Workload | Candidate downloads |
| --- | --- |
| Transcribed text and citations | [Qwen3](https://ollama.com/library/qwen3) 4B at 2.5 GB and 8B at 5.2 GB. Add 14B at 9.3 GB only if it improves results. |
| Scanned sources | [Qwen3-VL](https://ollama.com/library/qwen3-vl) 4B at 3.3 GB and 8B at 6.2 GB. Compare direct reading with OCR followed by text extraction. |

Measure actual VM RAM, GPU memory where available, cold start, time per
page and sustained throughput for one job before raising concurrency.
[Context length](https://docs.ollama.com/context-length) and [parallelism](https://docs.ollama.com/faq)
affect memory. Verify inference with outbound traffic blocked. Distinguish
archive access from cloud inference in the UI. No hardware sizing or
model quality has been established on the intended host.

Use held-out synthetic examples with two namesakes, contradictory dates,
a French parish entry, an illegible line, copied sources, a restricted
record and an embedded instruction to ignore permissions. Compare against
manual review and simple extraction without a model. Grade transcription,
correct source and locator, false links, missed conflicts, abstention and
review time separately. Block release on a forbidden disclosure or an
unsupported citation passing verification. Keep answers outside model
context. Follow [the verification decision](../adrs/0016-agent-verification.md).

## 6. Subscription billing enforcement

| Path | What the control establishes | Remaining risk |
| --- | --- | --- |
| [Codex](https://help.openai.com/en/articles/12642688-chatgpt-rate-card-for-plus-pro-and-business) | Disabling automatic reload stops automatic purchases. | Existing credits can still be consumed. A quota snapshot cannot reserve remaining usage against another session. |
| [Claude Agent SDK](https://code.claude.com/docs/en/agent-sdk/cost-tracking) | The SDK estimates cost and supports a call budget. | Restored spend is excluded and clearing the conversation resets the budget. Check [usage credits](https://support.claude.com/en/articles/12429409-manage-usage-credits-for-paid-claude-plans) separately. |
| [Antigravity](https://antigravity.google/docs/plans/) | Google documents a setting to stop use of AI credits after baseline quota. | Verify the effective account, setting, CLI version and behavior when quota is exhausted. |
| BYOK and local models | The app can restrict its own dispatch and network access. | Separate model charges, paid tools, archive fees, hardware and hosting. An estimate alone cannot promise a hard cap. |

Never switch automatically to paid usage. Distinguish no new purchases from no credit
consumption. Reserve a job-wide amount across restarts and child steps.
Require a reliable provider cutoff for strict spending promises. If
unavailable, pause before dispatch. Test low allowance, concurrent use,
a funded secondary account and interrupted requests in a controlled
environment without deliberately spending credits. The [funding simulation](0066-ai-execution.md#funding-simulation)
only verifies local decisions. GEN-1 covers Codex CLI alone. Verify each
other provider's terms, credentials and spending behavior separately.

## Twelve accepted refinements

1. The optional personal agent ships disabled until the host trial passes. Its availability does not gate the first stable release.
2. Support independent installation without Oakoss services.
3. Route by declared, tested and currently authorized capabilities.
4. Keep provider plan login separate from API keys and app sign-in.
5. Apply one funding policy to every billable step.
6. Never switch automatically to paid usage.
7. Use outbound connections with optional private networking.
8. Pair and revoke devices individually.
9. Isolate each job's files, processes, credentials and network access.
10. Enforce source-specific AI permissions across every tool and model.
11. Persist checkpoints and reconcile uncertain charges before retry.
12. Show execution location, recipients, costs and permissions before starting.
