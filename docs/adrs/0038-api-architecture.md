# Share research operations across interfaces and enforce access per caller

- Status: Accepted
- Date: 2026-12-18
- Related: [Agent approvals](0029-ai-interaction.md), [database architecture](0036-database-architecture.md) and [offline replay](0037-offline-sync.md)

## Context

A researcher can inspect a family record without having permission to
send the record to an external assistant. A private field can escape
through a nested citation, a tool description or an exception even when
the main response is valid. Each interface needs a deliberate view of
the same operation.

## Decision

Adopt the [15 API recommendations](../research/0054-api-architecture.md#fifteen-recommendations),
the twelve refinements below and the [four acceptance checks](../research/0055-api-contracts.md#final-acceptance-checks).

Use TanStack Start server functions for the web app and versioned HTTP
routes for durable sync and supported integrations. Expose selected
operations through MCP in every stable build. Test with MCP enabled and
disabled. Keep remote access off by default and WebMCP
[optional](../research/0037-browser-assistance.md). Provide normal keyboard and touch paths. Keep authorization,
approval, retries and job state in shared application operations.

### Contract and integration refinements

1. Use ArkType as the primary runtime validation library.
2. Generate database validators on the server with drizzle-orm/arktype.
3. Infer TypeScript types from schemas and Drizzle tables where practical.
4. Define explicit, strict contracts for each external operation.
5. Select only the fields authorized for the caller, purpose and destination.
6. Specify portable representations for instants, historical values and large integers.
7. **MCP server library remains open.** Choose it before demonstration D. Evaluate the [official TypeScript SDK v2](https://github.com/modelcontextprotocol/typescript-sdk) first with Cloudflare’s stateless handler. Verify both hosts, authorization, tool schemas and cancellation before selecting it.
8. Use Better Auth's MCP and client metadata integration subject to compatibility checks with the selected clients, hosts and migration schema.
9. Build text, structured output, links, metadata and errors from permitted data.
10. Scope agent capabilities separately from the human's permissions. Keep proposal and approval separate.
11. Validate the OpenAPI document and its individual JSON schemas independently.
12. Test equivalent operations across interfaces for compatibility and privacy regressions.

### Acceptance checks

Test nested records for unauthorized fields and exceptions for leaked
details. Reauthorize cursors, cached results, job references and downloads
after account or permission changes. Inspect discovery and autocomplete
as a restricted caller, including before any tool executes.

## Consequences

Adding a private column must leave external responses unchanged. A
replayed operation must keep its identity across deployments. Switching
interfaces cannot expand the grant or repeat an accepted effect.

[Isolated trials](../research/0055-api-contracts.md#local-evidence) cover
selected schemas and in-memory tools. Production Start serialization,
OAuth consent and revocation, client interoperability, Worker behavior
and browser tool availability still require verification. This decision
does not authorize third-party data access or settle subscription rights.
