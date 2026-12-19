# Test shared API contracts with Drizzle and ArkType

- Status: [12 refinements and four acceptance checks accepted](../adrs/0038-api-architecture.md)
- Reviewed: 2026-12-18
- Related: [15 API recommendations](0054-api-architecture.md), [Drizzle pin](../adrs/0035-drizzle.md), [database requirements](../adrs/0036-database-architecture.md) and [offline replay](../adrs/0037-offline-sync.md)

## Schema generation trial

Use [Drizzle's built-in ArkType integration](https://orm.drizzle.team/docs/arktype)
for runtime row validation and derive TypeScript types where needed.
Use Drizzle's $inferSelect and $inferInsert directly for static database
types. Keep the table import on the server. Publish only reviewed,
portable contracts to clients. A database column addition must never
silently expand an API response.

Illustrative server-side excerpt from a synthetic claims table:

```ts
import { createSelectSchema } from 'drizzle-orm/arktype'

const Row = createSelectSchema(claims)
type ClaimRow = typeof Row.infer

const Reading = Row.pick('id', 'reading').onUndeclaredKey('reject')
type ClaimReading = typeof Reading.infer
```

Authorize the record and fields, select only id and reading, then validate
the result. Map validation failures to safe errors. Define commands such
as proposing a correction separately. The caller cannot assign ownership,
grant scope, approval state or the next revision.

### Local evidence

Temporary Node fixtures used drizzle-orm 1.0.0-rc.6, arktype 3.0.11,
TypeScript 7.1.2, React Start 1.170.1, Start client core 1.170.40 and
MCP client and server 2.6.0. No project dependencies were installed.

| Run | Observation | Design consequence |
| --- | --- | --- |
| tsc --noEmit --strict --skipLibCheck on trial.mts and mcp.mts | Both assignment directions between the inferred row and Drizzle select type compiled for this SQLite fixture. The Start validator and MCP tool signatures compiled. | Check each supported dialect and representative data type separately. |
| node trial.mts | A complete row passed. A partial row and a string in a Date field failed. Picking two fields still returned all six keys from a full row, including privateNote. Strict rejection stopped it. The generated update accepted a treeId change. | [ArkType object policies](https://arktype.io/docs/type-api) need explicit review. Never rely on pick for redaction or update validation for authority. |
| node mcp.mts | Start's validator helper accepted the two-field object and rejected extras. An in-memory MCP client discovered strict input and output schemas and received the valid reading. Invalid input left the handler count at one. | Reuse portable validators where tested. This did not exercise a Start production build or HTTP. |
| node negative.mts and node text.mts | A synthetic private marker in an extra structured output field produced an error without the marker. Moving it into separate text alongside valid structured content delivered the marker. | Generate text, links, metadata and structured results from the same permitted values. Inspect errors separately. |
| node openapi.mts and node ajv.mts | Swagger Parser 13.1.0 accepted the OpenAPI 3.1.1 fixture and a deliberately invalid nested schema type. Ajv 8.20.0 in 2020-12 mode accepted the valid sample, rejected extra fields and detected the invalid schema. | Test both document structure and individual schemas with negative examples. |

The strict reading exported JSON Schema 2020-12. Exporting the whole row
raised ToJsonSchemaError for the JavaScript Date. Define transport values
explicitly, including UTC strings for instants, separate historical date
structures and lossless representations for large numbers. Validate
converted values again. Never make a historical year into an instant.

## Seven design questions

### 1. API alternatives

Keep typed RPC inside Start and versioned HTTP with [OpenAPI 3.1](https://spec.openapis.org/oas/v3.1.1.html)
for supported external contracts. Use resource routes for retrieving job
state and explicit operations for proposals and reconciliation.
[tRPC](https://trpc.io/docs/server/validators) supports typed validators but
duplicates the initial internal RPC role. Trial [oRPC](https://orpc.dev/docs/openapi/routing)
if maintaining the external routes and contracts separately creates drift.
Revisit [GraphQL](https://graphql.org/learn/security/) for demonstrated
client-selected traversal needs, with field authorization and query budgets.
Start with bounded generations, result counts and opaque cursors.

### 2. TanStack Start

Use [request middleware](https://tanstack.com/start/latest/docs/framework/react/guide/middleware)
for request context and baseline protections across rendering, routes and
functions. Apply cookie origin checks to browser calls. Validate input in
[server functions](https://tanstack.com/start/latest/docs/framework/react/guide/server-functions)
and repeat authorization at the operation boundary. Validate responses
before serialization. Keep database modules out of browser bundles and
verify SSR, hydration, cache headers and errors for private content.
Persist stable operation names across deployments.

### 3. MCP implementation

Trial the [official TypeScript SDK v2](https://github.com/modelcontextprotocol/typescript-sdk)
with the 2026-07-28 profile. [Cloudflare's stateless handler](https://developers.cloudflare.com/agents/model-context-protocol/apis/handler-api/)
can build a fresh server per request without a Durable Object. Keep
durable job state on the host. Support local stdio through the same
operations. Verify client revision support and private host reachability
before enabling remote access. Test protocol errors, interrupted streams
and cancellation independently of job completion.

### 4. Better Auth and delegated access

Follow the [MCP plugin guidance](https://better-auth.com/docs/plugins/mcp).
Use the JWT plugin with the session token route and automatic JWT header
disabled. Configure the MCP resource explicitly. Validate intended
audience, issuer, expiry, client and scopes. Enforce current project
permissions on every operation. Keep external provider tokens separate.
Require consent for expanded grants. Exercise refresh, withdrawal and
replay after revocation before enabling background grants.

In node auth.mts, Better Auth, MCP and CIMD 1.7.31 initially refused the
empty SQLite database with a schema mismatch. After temporary in-memory
migrations the protected resource metadata at the root and /mcp alias
returned 200. Authorization discovery at /.well-known/oauth-authorization-server/api/auth
returned 200 and advertised client metadata support. The disabled
/api/auth/token route returned 404. Mount discovery outside the ordinary
/api/auth route as needed. External metadata retrieval was disabled in
the fixture. Consent, token issuance, the Drizzle plugin schema and real
client connections remain unverified. Integrate schema changes with the
single reviewed migration ledger.

### 5. WebMCP

Follow the [browser draft](https://webmachinelearning.github.io/webmcp/)
and [Chrome guidance](https://developer.chrome.com/docs/ai/webmcp).
Register only relevant tools after opt-in. Keep names and descriptions
free of family details. Start with the [synthetic demonstration](0037-browser-assistance.md)
without a family session or writes. Opening a comparison or preparing an
unsaved visible draft is a later proposal. Recheck selection, user and
tree at invocation. Remove
tools on navigation or withdrawal. Preserve the ordinary interface.
The [earlier browser probe](0054-api-architecture.md#integration-findings)
did not establish production availability.

### 6. Agent experience

Return compact cited observations, uncertainty, coverage and an optional
continuation cursor. Fetch permitted excerpts on demand. Bound tool calls,
bytes, elapsed time and spend per assignment. Keep instructions inside
documents inert. No tool result may expand its own authority. Require a
fresh decision for a changed destination or effect. Test a transcription
containing instructions to share a private scan. Follow [MCP security
guidance](https://modelcontextprotocol.io/specification/2026-07-28/basic/security_best_practices)
on consent and token handling.

### 7. Lifecycle and contract tests

Track operation schema versions separately from protocol revisions.
Detect breaking request and response changes before deployment. Test an
old queued request on the new host. Preserve the operation ID and reject
a changed payload under the same ID. Apply shared limits by installation,
account, client and operation cost. Return bounded retry guidance. Run
the same allowed, denied, stale and duplicate cases through every exposed
interface. Repeat with a newly added private column and inspect every
output channel for a synthetic marker.

## Final acceptance checks

1. **Validate nested results.** Project authorized fields at every level, including lists, related people and linked citations. Reject unknown keys recursively in closed data structures. Give intentionally open metadata its own allowlist.
2. **Contain exception details.** Convert unexpected failures to a safe code and support reference before they reach the transport. Inspect streamed errors, validation messages, MCP text and diagnostics for synthetic private values.
3. **Bind continuations to access.** Scope cursors, cached results and job handles to the installation, actor, client, permissions and query. Reauthorize every page and download. Test a grant withdrawn between pages and a switch to another account on the same device.
4. **Preview discovery as a restricted caller.** Inspect tool names, resource lists, schema examples, counts and autocomplete results before granting access. Test that a confidential collection cannot be inferred from those surfaces.

In the isolated fixture, node final.mts passed a full synthetic row in
an array through an ArkType wrapper. Top-level onUndeclaredKey('reject')
accepted the nested private field. onDeepUndeclaredKey('reject') rejected
it and accepted the two-field control. When the tool handler threw an
exception containing a synthetic marker, the in-memory MCP client received
the marker in an error result. Invalid input that never entered the
handler produced no such marker. These observations cover the fixture
versions above. Production handling and the remaining checks are untested.
