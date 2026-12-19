# Choose how a family research job runs and who pays

- Status: [Architecture accepted in ADR 0042](../adrs/0042-ai-execution.md). Provider eligibility and deployment trials remain open.
- Reviewed: 2026-12-18
- Related: [Subscription experiment](0005-subscription-backed-research.md), [provider rights](../adrs/0002-provider-data.md), [durable execution](../adrs/0013-durable-execution.md), [agent verification](../adrs/0016-agent-verification.md), [API access](../adrs/0038-api-architecture.md) and [deployment](../adrs/0041-deployment-and-recovery.md)

## Recommended architecture

Prefer TanStack AI for embedded inference. Keep the application useful
without a model. A researcher can operate manually, connect an existing
assistant through MCP, or authorize a worker for a specific investigation.
Each path should produce the same reviewable evidence proposal.

| Path | Where it runs | What may leave the installation |
| --- | --- | --- |
| Manual research | Web application | No inference request |
| External assistant | Researcher's chosen MCP client | Approved tool descriptions and results, subject to the client's own processing |
| Embedded BYOK | Worker or Node server with a user-authorized provider key | Minimal permitted context to the approved endpoint |
| Subscription-backed job | User-controlled machine running an official client under that person's login | Permitted context to that client and its provider |
| Local inference | Trusted machine running a verified local model | Only the authorized worker input and returned proposal cross the application boundary |

The operator's Cloudflare installation can coordinate jobs while a
user-owned worker makes outbound connections from a separate VM or
computer. The application stays available when that worker is offline.
A queued local-only job waits. A CLI running at home can still transmit
context to a cloud model.

## Accepted release scope

See the [six follow-up investigations](0068-personal-agent-trials.md)
for the twelve accepted refinements, test results and outstanding release checks.

The twelve recommendations below are accepted. Each provider, subscription
and deployment still needs its own verification. Keep
manual evidence review available throughout.

| Candidate | First useful path | Condition for unattended work |
| --- | --- | --- |
| External assistant | The researcher connects a chosen client to scoped genealogy MCP tools. | The client controls its billing. Avoid promising an application-enforced spending cap for external sessions. |
| Embedded BYOK | TanStack AI on the server with one explicitly chosen provider. | Verify the effective key, recipient, retries, tool fees and enforceable spending limit for the requested policy. |
| Personal local model | A dedicated VM runs a small service and a private model. Start with Ollama, compare LM Studio. | Test offline inference, memory, cancellation and evidence accuracy. Separate local processing from permission to contact archives. |
| Codex or Claude Code on an owner's host | Separate opt-in experiments using official clients and per-owner credentials. | Verify permitted use, effective authentication and actual cutoff for the account. No implied family access. |
| Sign in with ChatGPT inside the product | Separate eligibility review for the actual distribution and hosting model. | Resolve remote token storage and obtain any required access before offering this path. |

### Funding and eligibility checks

1. **Trace every billable action.** A model that plans the work, an agent
   that executes it, OCR, embeddings and external tools may have different
   payers. [TanStack's plan sign-in sample](https://tanstack.com/ai/latest/docs/harness/plan-sign-in)
   uses the machine owner's Codex login and a separately keyed lead model.
   For an included-only run, start with a fixed sequence of steps and
   omit a paid planner. Check each new step, including delegated calls.
   Disable automatic retries where supported and bound them in the job.
2. **Verify the actual account.** A successful login cannot demonstrate
   which balance will be debited. [Codex usage](https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan)
   may consume credits even on unsuccessful tasks. [Claude usage credits](https://support.claude.com/en/articles/12429409-manage-usage-credits-for-paid-claude-plans)
   can extend use beyond plan limits. Treat paid credits, linked API
   benefits and subscription allowances separately. If the provider cannot
   enforce a requested cutoff, leave the job waiting before dispatch.
3. **Separate client installation from distribution.** [Anthropic's terms for products running Claude Code](https://code.claude.com/docs/en/legal-and-compliance)
   require commercial terms unless separately agreed, an unmodified
   client, intact authentication choices and direct user billing. Check
   these conditions even for a free app. Do not bundle a preauthenticated
   image. Keep [plan-authenticated SDK use](https://support.claude.com/en/articles/15036540-use-the-claude-agent-sdk-with-your-claude-plan)
   distinct from a linked Console API key.
4. **Check the data before picking the model.** [FamilySearch's AI addendum](https://developers.familysearch.org/main/docs/ai-disclosure-addendum)
   requires written permission for AI use of its content. Apply the block
   to excerpts, derived context and local models as well. Check separate
   outbound contribution rules. Show the user what stays on the VM,
   which sources receive queries and which provider receives evidence.
   Treat retrieved documents as untrusted data with no authority to
   expand the research scope.

### Funding simulation

In a disposable SQLite fixture, node funding80.mjs started fresh processes
with synthetic funding labels. A metered planner, unknown billing, paid
tool, another user's trigger, restricted source, missing consent and
revocation each blocked dispatch. Removing the corresponding guard
permitted each simulated call. A forced exit after recording a simulated
effect left a pending intent. A new process stopped for reconciliation
with one effect recorded. Bypassing that check produced two. This tests
the proposed checks with known inputs. It cannot detect real provider
fallback or establish account eligibility. GEN-1 remains open.

## Personal research agent

The optional user-installed service draws on [T3 Code remote access](https://t3.codes/docs/remote-access),
which separates an always-on host from phones and desktops. Borrow named hosts,
code confirmation, visible status and revocation. Each installation can
pair directly with its users' agents without a central Oakoss account,
relay, inbound home port or remote shell.

1. Run one isolated service per owner, for example a container on a
   dedicated Proxmox VM. Configure the installation URL locally. Keep
   provider credentials, allowed models and resource limits on that host.
   Exclude hypervisor access, shared NAS mounts and the Docker socket.
   Verify that local credential storage is permitted for the specific host and client.
   Web sign-in does not authorize copying a token to that VM.
2. In Settings → Research agents, confirm the installation, owner, host
   and matching short-lived code on a signed-in device. Follow the
   [device authorization pattern](https://www.rfc-editor.org/rfc/rfc8628.html)
   with limited attempts, single use and explicit approval. Issue a
   revocable device identity. Pairing alone grants no family data.
3. Choose the agent, question, permitted records and external sources,
   spending and time limits, and review points. Show where data goes.
   The agent polls over outbound HTTPS with idle backoff. A later
   [hibernating WebSocket](https://developers.cloudflare.com/durable-objects/best-practices/websockets/)
   could signal available work on Cloudflare. Keep the job in the
   database and fetch it under a short lease in either case.
4. The service can run a supported local engine or connect to an existing
   agent through a local adapter. Require scoped tools, cancellation
   and enforceable provider limits before unattended use. Reject arbitrary
   commands and endpoints from jobs. Use MCP for authorized research tools.
   Keep scheduling, leases and approvals in the application.
5. Show last contact, progress, waiting reason and cited drafts. Allow
   pause, cancel and revoke. On loss of contact, wait for the selected
   agent. Recheck authority before resuming or accepting results. Reject
   stale leases and reconcile uncertain charges. Revocation blocks new
   access but cannot recall evidence already delivered to a host.

Trial one on-demand job first with synthetic evidence and a local model.
Check the desktop-off case on a real VM before promising continuous
operation. Keep multi-host scheduling in the expanded phase of
[durable execution](../adrs/0013-durable-execution.md). Apply the
[separate subscription restrictions](#chatgpt-plan-eligibility-and-background-work)
before enabling any plan-backed mode.

### Optional private networking

Keep outbound HTTPS as the default for a Cloudflare-hosted app. Each
owner can pair a home agent without joining another family's network.
Family members need only the app to follow progress and review proposals.

- For owner access, use [Tailscale Serve](https://tailscale.com/docs/features/tailscale-serve)
  to share an optional local status page privately. Avoid public Funnel
  exposure. If both app and agent are private, the same HTTPS polling
  protocol can use an address reachable on their shared private network.
- Review existing broad access rules before adding a host. Limit
  [grants](https://tailscale.com/docs/features/access-control/grants)
  to the necessary devices and ports. Avoid routing the entire home LAN.
  Keep device approval, job authorization and revocation in the app.
- A Worker would need its own path to initiate private requests. If that
  becomes necessary, evaluate a dedicated [Workers VPC service](https://developers.cloudflare.com/workers-vpc/configuration/vpc-services/)
  through Cloudflare Tunnel. Neither a tunnel nor a VPN is required for
  agent-initiated polling of the internet-facing app.
  A broader Cloudflare Zero Trust comparison remains open. Test access
  revocation and recovery if the private access provider is offline.

This is a deployment proposal. No private network was configured or tested.

### Connection options and cost

For one Proxmox host, start with authenticated outbound HTTPS and a
dedicated unprivileged service. Run one job at a time. Poll more slowly
when idle, add jitter across hosts and piggyback last contact on requests.
Show last contact separately from job progress. Keep job identity stable
on reconnect. Do not open the agent to arbitrary incoming commands.

| Idle interval | Requests per day per agent | Per 30 days |
| --- | ---: | ---: |
| 5 seconds | 17,280 | 518,400 |
| 30 seconds | 2,880 | 86,400 |
| 60 seconds | 1,440 | 43,200 |

Assumes one invocation per poll around the clock. Six agents at five
seconds would use 103,680 requests a day, exceeding the [Workers Free request allowance](https://developers.cloudflare.com/workers/platform/pricing/)
before normal app traffic. Paid Standard includes ten million monthly
requests. Neither estimate includes database work, CPU, retries or model
charges. Try 30–60 seconds when idle. If waiting is disruptive, compare
hibernating sockets on latency, reconnects and total cost.

| Private access option | When to consider it |
| --- | --- |
| Tailscale | Owner administration or a private app reachable by enrolled devices. Keep family members off the owner's home network by default. |
| [Headscale](https://headscale.net/stable/) | One self-managed Tailscale network where the operator wants to run coordination. |
| [NetBird](https://docs.netbird.io/selfhosted/selfhosted-quickstart) | An existing private network or an operator willing to maintain the self-hosted service and public endpoints in its quickstart. |
| [WireGuard](https://www.wireguard.com/quickstart/) | A small fixed group of peers with someone to manage keys, routes and connectivity. |
| Workers VPC with Tunnel | A specific need for a Worker to initiate access to a designated private service. Avoid granting the Worker general home network access. |

### First host trial

Pair a clean VM to one synthetic owner. Use a permitted scan and a
conflicting transcription alongside an excluded source. With the browser
closed, obtain a cited proposal, check the exact excerpt and preserve
the conflict. Verify zero restricted content in provider and tool
requests. Interrupt the network, reboot both ends, repeat a delivery,
revoke access during a wait and confirm no stale proposal is accepted.
Measure time to start, peak memory, actual requests and provider receipts.
Keep credentials outside job backups. For a lost host, revoke its identity
and outstanding grants, rotate exposed credentials and pair a replacement.
Do not resume a charge with an unknown outcome automatically.

### Local handoff check

In a disposable loopback HTTP simulation, node personal77.mjs exited the
submitting process before starting a scripted worker. That worker read
one synthetic source, checkpointed and exited with code 17. A replacement
resumed without rereading, received 409 for an older version, replayed
one draft without duplication and received 403 on publish. A revoked
claim returned 403. Removing the version check in stale77.mjs produced
201 instead of 409. Removing revocation in deny77.mjs produced 200
instead of 403. The coordinator stayed alive with in-memory state.
This did not exercise device authentication, lease expiry, durable
storage, real agents, subscription billing or a deployed network.

## Twelve recommendations

1. **Provider boundary.** Define operations such as extract observations, compare candidates and draft an argument. Keep typed request and proposal schemas in contracts, evidence rules in core and provider adapters in server. Keep UI streams, provider thread IDs and SDK objects out of the evidence model.
2. **Subscription clients.** Start with external MCP clients. Trial an individually registered Codex worker next, with Claude Code as a separate candidate. Require an identified payer, a permitted execution mode and verified limits. Never pool a family subscription or upload a user's CLI login to the shared application.
3. **Funding choices.** Distinguish included plan usage, authorized credits, metered BYOK and local inference. Never switch automatically to paid usage. Separate promotional and purchased credit authorization. Keep application login, permission to use a provider and consent to send particular evidence separate. Where will each owner’s API key be stored and who can retrieve it? Keep BYOK off until [A42’s storage decision](../adrs/0042-ai-execution.md#decision) and verification are complete. Keep keys out of browser bundles, model context, job payloads and logs.
4. **Local models.** Trial [Ollama local-only mode](https://docs.ollama.com/faq) and [LM Studio offline operation](https://lmstudio.ai/docs/app/offline). Check installed model identity, deployment rights, tool support, context limits, memory and outbound traffic. Keep model servers private. Do not accept arbitrary endpoint URLs from a tool call. Verify local-only behavior with external connections blocked.
5. **Framework.** Start with [TanStack AI](https://tanstack.com/ai/latest/docs/getting-started/overview), React bindings for streaming UI and one direct provider adapter per enabled service. Use ArkType and preserve the existing application job ledger. Evaluate SDK persistence only for a distinct chat need. Keep [Vercel AI SDK](https://ai-sdk.dev/docs/ai-sdk-core/provider-management) as the comparison and direct provider SDKs for verified gaps. Defer another orchestration engine until a specific requirement warrants one.
6. **MCP roles.** Expose scoped application operations to external assistants. Separately allow the application to consume explicitly approved [MCP tools](https://tanstack.com/ai/latest/docs/tools/mcp). Do not automatically bridge every configured server. Prevent recursive delegation. Reauthorize each call and filter nested results. For untrusted document extraction begin with no tools. Separate reading, proposing, accepting and publishing.
7. **Execution hosts.** Keep bounded API work within [Worker limits](https://developers.cloudflare.com/workers/platform/limits/). Run official CLIs and local models on separately approved machines. Require outbound polling, short leases, revocable device identity and a clean job workspace. Restrict files, processes and egress independently of the SDK. Do not inherit unrelated user tools, hooks or credentials.
8. **Accounting.** Reserve a maximum per operation before dispatch, including tool fees, retries and delegated work. Track actual input, cached, output and reasoning usage when reported, model revision, currency and rate date. Mark missing usage unknown. Separate token estimates from settled charges and subscription limits. If no hard ceiling can be verified, decline a strict zero-spend job. Hold uncertain costs for reconciliation.
9. **Routing.** Filter first by source rights, living-person restrictions, consent, region, retention, payer and model capabilities. Rank eligible choices by measured quality, cost and latency. Pin the choice for the step. Pause on quota exhaustion, revoked consent or provider failure. Require fresh review for any change in recipient, data handling or spending authority.
10. **Structured proposals.** Validate completed output, then resolve source IDs, locators and excerpts against the authorized source revision. Reject fabricated references. Preserve conflicting readings and distinguish inference from transcription. Bind approval to the exact action, recipient, inputs, revision, expiry and estimated cost. A streamed fragment, model assertion or SDK approval alone never authorizes a write.
11. **Data handling.** Record endpoint, account class, processing and storage regions, retention, training terms, file handling and deletion capability separately. Block restricted data when required guarantees are unknown. Exclude credentials, raw prompts, genealogy text and model reasoning from routine diagnostics. Show recipients and data categories before dispatch. Keep provider-restricted records and sensitive genetic data outside general AI processing.
12. **Interruption.** Persist a minimal checkpoint with step identity, authorized source revisions, worker lease version, tool receipts and reserved spend. Reconstruct only currently permitted context. Recheck access, expiry and budget before resuming. If a provider may have accepted a request, reconcile before repeating it. Reject stale results after cancellation. A browser disconnect must not silently start or cancel paid work.

## Subscription and privacy findings

Provider documentation reviewed 19 December 2026. Recheck credentials,
plan terms and account settings before enabling any provider.

- **Codex.** [Non-interactive execution](https://learn.chatgpt.com/docs/non-interactive-mode) supports saved authentication. [MCP tool lists](https://learn.chatgpt.com/docs/extend/mcp?surface=cli) narrow the application interface. The [TanStack Codex adapter](https://tanstack.com/ai/latest/docs/adapters/codex) defaults to API-key mode. Host mode is explicit. Its tool choice limits bridged tools while built-in tools remain available. Require separate isolation and verify effective credentials. [Usage can consume allowance or credits](https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan).
- **Direct ChatGPT plan use.** [OpenAI's client guide](https://developers.openai.com/cookbook/articles/sign-in-with-chatgpt) describes open-source projects, local personal projects and selected private apps. The [licensing preference](0012-licensing-and-costs.md) leaves public eligibility unresolved. Do not assume an invitation-only web host qualifies. [Preview restrictions](https://developers.openai.com/siwc/token-sharing-open-source/preview-limitations) include streaming with storage disabled, no background parameter, no hosted MCP and no max_output_tokens. Evaluate as a distinct client integration. Do not repurpose an existing CLI token.
- **API credits.** Eligible users may have [OpenAI API credits](https://developers.openai.com/api/docs/guides/chatgpt-api-credits) or [Claude plan API credits](https://support.claude.com/en/articles/15036540-use-the-claude-agent-sdk-with-your-claude-plan). Treat a linked API account as BYOK. OpenAI documents that purchased balances can be used after included credits and excludes API-key Codex usage from that benefit.
- **Claude Code.** [Anthropic documents](https://support.claude.com/en/articles/15036540-use-the-claude-agent-sdk-with-your-claude-plan) that plan-authenticated headless and Agent SDK usage draws from subscription limits. Check extra usage and [distribution terms](https://code.claude.com/docs/en/legal-and-compliance) before integrating. The [TanStack Claude Code adapter](https://tanstack.com/ai/latest/docs/adapters/claude-code) defaults to API-key mode and bypassPermissions. Disable unnecessary tools and require an independent execution boundary before enabling it.
- **Google.** [Google ended consumer Gemini CLI access](https://developers.google.com/gemini-code-assist/docs/deprecations/code-assist-individuals) on June 18, 2026. Evaluate [Antigravity CLI MCP](https://antigravity.google/docs/cli/mcp/) separately. Keep Gemini API BYOK distinct. Review [unpaid service data terms](https://ai.google.dev/gemini-api/terms) and applicable regional exceptions before sending any data.
- **Retention.** [OpenAI API data controls](https://developers.openai.com/api/docs/guides/your-data) distinguish abuse monitoring, application state and residency. Do not infer zero retention from disabling response storage, or apply API terms to a consumer login. Reverify each provider profile before enabling sensitive workflows.

## ChatGPT plan eligibility and background work

Open proposal. No application approval, OAuth trial or live plan usage has been verified.

### Distribution and eligibility

Keep the [licensing preference](0012-licensing-and-costs.md) open. A resale ban conflicts with the [Open Source Definition](https://opensource.org/osd). The [client guide](https://developers.openai.com/cookbook/articles/sign-in-with-chatgpt) includes local personal projects. That supports exploring a personal prototype. It does not establish eligibility for a distributed source-available product. The [overview](https://developers.openai.com/siwc/token-sharing-open-source) directs remotely hosted apps to the [interest form](https://openai.com/form/sign-in-with-chatgpt-interest/). Ask OpenAI about the actual license, free shared web app, individual runners, expense recovery and professional use before offering it to families.

The [devkit license](https://github.com/openai/sign-in-with-chatgpt-devkit/blob/main/LICENSE) limits use of covered materials to noncommercial purposes and imposes redistribution conditions. Independently authored code that merely communicates through an interface stays separate. Review any bundled code and professional use separately from service eligibility. A separately licensed adapter alone cannot establish eligibility for the connected app.

### Personal execution

- Keep Better Auth for app access. Connect each eligible user's own plan separately. Under the [Sign in with ChatGPT terms](https://openai.com/policies/sign-in-with-chatgpt-terms/) §§1–4, keep persistent tokens local and user-controlled. Use a personal runner for requests. Keep credentials out of shared Workers, queues, logs and backups. A shared host may coordinate job status without holding plan credentials.
- The terms allow expressly authorized background work. Record scope, duration, limits and revocation for each user's schedule. Never let another relative's edit trigger plan use. Recheck consent, rights and permissions before each request. Block children's personal information below 13 or the applicable digital consent age, including in scans and tool results. Withhold ambiguous material pending review.
- The [preview](https://developers.openai.com/siwc/token-sharing-open-source/preview-limitations) rejects the background parameter and hosted MCP. Have the runner stream each request with storage disabled, save minimal checkpoints locally and invoke approved genealogy tools through local function calls or Codex app-server MCP. Pause on disconnect, revoked access or exhausted allowance. Never switch silently to BYOK.
- OpenAI documents [self-hosted VMs](https://developers.openai.com/siwc/token-sharing-open-source/self-hosted-vms) and allows exclusively user-controlled remote execution, yet the terms prohibit persistent remote token storage. Seek written clarification before importing credentials onto a Proxmox VM. Keep unattended VM support unverified.

For the signed-in Codex CLI test in GEN-1, use synthetic records. Close the web UI while the personal runner stays online. Verify an authorized schedule completes, a relative's edit triggers zero requests, and revoking consent before retry prevents further calls. Check plan or credit consumption separately from API billing. Repeat with the desktop powered off only after confirming an eligible always-on host.

## Isolated experiments

All model outputs were scripted. No live provider inference, paid
fallback or publication was requested. Temporary dependencies and test
data stayed outside the repository.

| Test | Observed outcome |
| --- | --- |
| Framework comparison | With ArkType 3.0.11, node trial.mjs using TanStack AI 1.15.0 and node compare.mjs using AI SDK 7.1.15 both accepted a numeric year and rejected a string year and an extra property. Both accepted a fabricated source ID that passed the schema. An independent fixture lookup marked it unsupported. |
| Streaming and approval | TanStack's scripted stream returned RUN_ERROR for the invalid values. With needsApproval enabled a scripted tool made zero writes and one model call. Disabling the guard made one write and two calls. This measured a pause, not secure approval resumption. |
| Local Workers | vitest run --config edge.config.mjs passed the numeric-year check under local workerd with nodejs_compat. Widening the schema to allow strings failed the rejection assertion. Restoring the integer guard passed. No deployed Worker or full Start build was tested. |
| Retry and logging | node billing.mjs injected a fake fetch into @tanstack/ai-openai 1.5.0 with openai 7.79.0. HTTP 429 and 503 each triggered three attempts by default and one with maxRetries set to zero. HTTP 401 triggered one. The production-mode console printed the synthetic provider message until debug was explicitly false. Disable SDK retries where the job owns retry and verify redaction at every output. These were attempts, not measured charges. |
| Scoped replay | node worker.mjs in three processes combined fakeText, an in-memory MCP transport using SDK 1.32.3 and SQLite. Stopping the stream after a save left one proposal. Replaying the same operation returned duplicate. A changed payload and publication were blocked. Revocation blocked the next read and proposal. This used a synthetic server and a stable operation ID, without real device authentication or a provider session. |

## TanStack MCP follow-up

Evaluate [@tanstack/ai-mcp/server](https://tanstack.com/ai/latest/docs/mcp/server)
as a thin HTTP adapter over the shared operations. Keep the official SDK
as the comparison. Require per-caller tool visibility, authorization and
revocation checks on the server. Keep [client connections](https://tanstack.com/ai/latest/docs/tools/mcp)
to outside servers independently authorized.

In a disposable Node trial with @tanstack/ai-mcp 1.5.0 and
@modelcontextprotocol/server 2.6.0, node mcp68.mjs sent tools/list and
tools/call requests directly to server.fetch using MCP 2025-11-25.
This discovery test used a different SDK from the 1.32.3 replay. Neither
establishes the [2026-07-28 profile](0055-api-contracts.md) on a deployed server.
Passing a callable ArkType 3.0.11 schema directly advertised empty
properties, even though a numeric id failed runtime validation. Passing
the same schema's toJsonSchema() result advertised the required string
id and rejected the numeric input. Both variants returned “scan A” for
the valid request. Test discovery and execution independently and retain
ArkType domain validation for constraints lost in conversion. This trial
did not verify authentication, remote clients or deployed Workers.

### Zod 4 and ArkType discovery

[ADR 0043](../adrs/0043-validation-and-hydration.md) retains ArkType with an explicit
adapter. The Zod comparison below informs that decision.

In the same disposable Node setup, `node compare71.mjs` reproduced empty
properties for direct ArkType. Zod 4.6.7 `z.strictObject({ id: z.string() })`
advertised a required string and disallowed extra keys. A valid call returned
“scan A”. Numeric, missing and extra-field cases each made zero handler calls.
Plain `z.object` allowed the extra-field case through to the handler.

`node wire71.mjs` added a rule rejecting the string B. Wrapping the narrowed
ArkType schema as `{ "~standard": schema["~standard"] }` and passing the
refined Zod strict object directly both advertised the right structure and
blocked B before execution. Neither discovery response described that rule.
The in-memory [Zod conversion](https://zod.dev/json-schema) blocked B too,
but registering its JSON round trip returned “scan B”. ArkType's Standard
Schema JSON input export also allowed B when used alone. Direct
`toJsonSchema()` on the narrowed schema threw a predicate conversion error
in `node wrap71.mjs`.

Keep executable validation on the server. The [validator comparison](0067-validator-comparison.md)
checks inference and local Workers behavior. Deployed Workers remain unverified.

## First release experiment

The embedded script tests tool behavior only. Test unattended recovery separately.
Use the same scan with competing years in a manual review, an external
MCP client and a scripted embedded run. Compare what each can see, whether
the reviewer can locate the exact line, and whether interrupted work
duplicates proposals. Exercise real inference only with a verified funding
boundary and synthetic evidence. Compare local models and a BYOK endpoint
on the same held-out examples before choosing a default model. Keep
[GEN-1](0005-subscription-backed-research.md) open until the signed-in Codex
worker actually resumes with the desktop closed and billing verified.
