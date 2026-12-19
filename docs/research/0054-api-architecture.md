# Share research operations across the web app and agents

- Status: [15 API recommendations accepted](../adrs/0038-api-architecture.md)
- Follow-up: [Seven design questions and ArkType trials](0055-api-contracts.md)
- Reviewed: 2026-12-18
- Related: [Privacy](../adrs/0008-authorization-and-privacy.md), [approval design](../adrs/0029-ai-interaction.md), [Better Auth](../adrs/0033-better-auth.md), [database](../adrs/0036-database-architecture.md) and [offline replay](../adrs/0037-offline-sync.md)

## One question across four interfaces

A researcher asks why a birth year differs between two sources. In the
app, show the authorized claims with citations and uncertainty. An MCP
client with a narrower grant might receive one excerpt and a coverage
warning, without learning that a restricted source exists. A browser
assistant can open the comparison view. A disconnected device can save a
draft. None of these actions changes the preferred conclusion.

## Interface boundaries

| Caller | Entry point to verify | Responsibility |
| --- | --- | --- |
| React app | [TanStack Start server functions](https://tanstack.com/start/latest/docs/framework/react/guide/server-functions) | Same-origin typed calls for interactive search, review and draft submission |
| Offline clients and integrations | [Start server routes](https://tanstack.com/start/latest/docs/framework/react/guide/server-routes) | Stable HTTP contracts for sync, uploads, callbacks and explicitly supported integrations |
| External agent | [MCP transports](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports) | Streamable HTTP for an authorized reachable host, optional stdio for local clients |
| Assistant in an active page | [Browser WebMCP](https://developer.chrome.com/docs/ai/webmcp) | Optional navigation and preparation of visible drafts within current context |
| Background worker | Internal operation call | Resume a bounded assignment after rechecking delegation, cost and expiry |

Start in one application. Each adapter authenticates its caller, validates
input and maps it to an operation. The operation checks permissions,
reads or writes through the host database and returns a result filtered
for the recipient. A local bridge to a remote installation must use the
host API. No direct access to a second copy of the database is required.

## Fifteen recommendations

1. **Define operations around research.** Start with search, evidence comparison, proposal submission and job status. Keep database tables, arbitrary SQL and unrestricted provider requests private.
2. **Share policy and behavior.** Call the same operation from each authorized adapter. Expose only the subset needed for each audience. Keep client libraries independent of database drivers and secrets.
3. **Authenticate at entry.** Derive the account, actual actor, client and delegation from verified context. Check installation, tree, purpose, fields, source rights and recipient for every read and write. A user who can view a document may lack permission to send it to an AI service.
4. **Use server functions for first-party interaction.** Validate inputs at runtime. Use POST for changes and sensitive searches. Avoid sensitive URL parameters, shared caches and inadvertent disclosure through server-rendered state. Route guards alone cannot authorize a call.
5. **Separate browser and integration security.** Verify same-origin protections for cookie calls, token audience for OAuth and provider signatures for callbacks. Apply independent limits to request size, work, rows and retries. Debouncing cannot enforce server limits.
6. **Version durable requests.** Persist an operation name, schema version, stable ID, expected revision and payload. Resolve current credentials at delivery. Keep generated function IDs and session cookies out of the offline queue. Support a defined migration window and recover incompatible drafts.
7. **Publish narrow HTTP contracts.** Begin with versioned sync operations, upload coordination and required callbacks. Document supported external endpoints with OpenAPI and examples. Defer a general public API and additional query frameworks until a consumer needs them.
8. **Validate results and errors.** Share typed definitions where encodings permit. Test historical dates, original spelling, confidence, citation links and opaque cursors across JSON and framework serialization. Return safe error categories, retry guidance and a support reference without revealing hidden records.
9. **Keep MCP focused.** Use small typed tools, bounded structured results and optional authorized resources for longer evidence. Reauthorize resource reads. Keep private names out of discovery metadata. Treat prompts, retrieved text and tool descriptions as untrusted content.
10. **Use delegated MCP access.** Default remote access off. Support explicit grants to a named client, tree and project, with expiry and revocation. Reject upstream provider tokens and arbitrary browser sessions as MCP credentials. Local subprocesses also require a scoped identity.
11. **Keep browser assistance optional.** Register only after consent and feature detection. Remove tools on logout or context change. Reject stale selections. Start with navigation and draft preparation. Treat agent-visible results as disclosures and preserve ordinary keyboard and touch paths.
12. **Separate proposal from approval.** Bind approval to actor, exact changes, affected revision, destination, cost and expiry. Require fresh review if any material input changes. Prevent a proposing agent from approving itself. Never accept a caller-supplied approval flag.
13. **Make retries safe across adapters.** Preserve the logical operation ID across delivery attempts. Reject altered payloads under the same ID. Recheck access before returning an existing receipt. Keep the accepted change, audit and pending work atomic.
14. **Return durable job references.** Provide scoped status, progress and cancellation. Losing a browser tab or an MCP connection cannot establish the outcome of a committed job. Reconcile uncertain external effects before retrying.
15. **Verify equivalent outcomes.** Run the same synthetic cases through server functions, HTTP, MCP and background jobs where exposed. Check WebMCP handoffs separately. Test direct calls, reduced grants, withdrawal, retries after deployment, sensitive logging and independent installations.

## Integration findings

[Start's server function guide](https://tanstack.com/start/latest/docs/framework/react/guide/server-functions)
documents generated IDs and automatic CSRF middleware when no custom
src/start.ts exists. With a custom entry, explicitly configure and test
that middleware. Evaluate server routes separately. [Better Auth's Start
integration](https://better-auth.com/docs/integrations/tanstack) mounts
its HTTP handler and places tanstackStartCookies last when server
functions must propagate cookies.

The [MCP HTTP revision of 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http)
removed the GET stream and protocol sessions. Validate Origin and test
client revision compatibility. Keep research state in application records.
[MCP authorization](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization)
requires resource metadata and audience checks for protected HTTP servers.
[Better Auth's MCP plugin](https://better-auth.com/docs/plugins/mcp)
offers both discovery and resource-bound OAuth. Test its client metadata
profile and migrations with our selected Drizzle integration. Earlier
authentication trials did not verify MCP interoperability.

The [webmcp.dev example](https://webmcp.dev/) uses a third-party JavaScript
widget and companion MCP setup. The [browser draft](https://webmachinelearning.github.io/webmcp/)
describes page tools. Evaluate them separately. In an isolated headless
Chrome 159.0.8154.108 run on a synthetic secure page, navigator.modelContext,
document.modelContext and window.toolManager?.registerTool all returned
undefined. This tested default exposure in one environment only.

## First compatibility trial

Use a synthetic tree with two birth claims and one restricted scan.
Give the researcher full access and the assistant permission to compare
approved excerpts and propose a citation. Verify the following outcomes.

| Action | Required result |
| --- | --- |
| Compare evidence in the app and through MCP | Each receives only its permitted projection, including citation scope |
| Select another tree while a browser draft is open | The stale action stops and asks the person to select again |
| Replay a proposal through HTTP after losing the original response | One proposal and one downstream effect |
| Revoke the agent during a job | No further protected reads or disclosures after revocation is enforced |
| Close the connection during publication | Status is recoverable without repeating publication |
| Disable browser tools and external telemetry | The ordinary workflow remains usable without reporting research activity |

Before choosing a remote rollout, verify actual MCP client support,
private-network reachability, consent and revocation with Better Auth,
Worker streaming and cancellation, and compatibility after a deployment.
Provider subscription rights and FamilySearch permissions remain separate.
