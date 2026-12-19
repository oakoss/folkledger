# Browser assistance with WebMCP

- Status: Optional under [ADR 0038](../adrs/0038-api-architecture.md). Browser trials remain open.
- Reviewed: 2026-12-18
- Related: [Authorization](../adrs/0008-authorization-and-privacy.md), [agent verification](../adrs/0016-agent-verification.md), [transparency](../adrs/0025-genetic-genealogy.md) and [interaction decisions](../adrs/0027-genealogy-ux.md)

Evaluate browser assistance for a relative who asks “Where can I compare
two readings?” A tool could focus the comparison control in a fictional
training record and explain its purpose. Keep the same named action
available by touch and keyboard, with or without an assistant.

## Distinguish the integrations

| Mechanism | Scope | Recommendation |
| --- | --- | --- |
| [webmcp.dev](https://webmcp.dev/) | The linked example uses a token and a local WebSocket bridge. Its [author](https://github.com/jasonjmcghee/WebMCP) describes it as an early implementation incompatible with the newer specification. | Skip the bridge and its separate local setup. |
| [WebMCP community draft](https://webmachinelearning.github.io/webmcp/) | A web page exposes selected tools to browser agents. [Chrome documentation](https://developer.chrome.com/docs/ai/webmcp) describes an origin trial, local user-present workflows and a tools permissions policy. | Evaluate as an optional adapter for an open page. Feature-detect support and keep all normal controls. |
| Existing application MCP design | Authorized clients and research assignments use scoped application services. | Preserve separate credentials, audit, budgets, revocation and durable execution. Never transfer those grants to a browser tool. |

[Chrome's implementation guidance](https://developer.chrome.com/docs/modern-web-guidance/guides/webmcp/webmcp)
describes the trial as experimental. Recheck support, permission semantics
and exact APIs before implementation. No runtime, origin trial or extension
has been configured.

## Limits for a first experiment

1. Default off. Start on a separate demonstration page with fabricated records and no live family session. Test only opening help, locating an action and changing a sample view.
2. Explicitly allowlist each tool. Reuse the command definition for consistent labels and behavior. Do not expose a generic command executor, auto-register private forms or mirror the whole palette.
3. Keep names, IDs, citations, counts, locations, private tool availability and research context out of descriptions, responses and logs. Opening a panel can reveal data even when a tool returns no text.
4. Distinguish a signed-in user from an authorized agent. Deny protected operations if identity, purpose, recipient or authority cannot be verified. Recheck access on invocation, cancellation, navigation, tree switch and revocation. Keep tools out of embedded and cross-origin contexts.
5. Exclude real record search, genetic and living-person data, provider operations, exports, writes, acceptance, sharing and publication. Keep browser assistance separate from the user's configured AI provider. Disclose any unknown model destination or retention.
6. Treat tool arguments and content from records as untrusted. Browser hints and confirmations supplement application enforcement. A read can disclose private information. See [Chrome security guidance](https://developer.chrome.com/docs/ai/webmcp/secure-tools) and the [proposal's privacy review](https://github.com/webmachinelearning/webmcp/blob/main/security-privacy-questionnaire.md).
7. Make the active session visible and easy to stop. Explain that disabling WebMCP cannot prevent separately authorized browser software from reading displayed content.

## Decision test

Compare direct navigation, command search and assisted navigation for the
same task. Measure steps, mistakes and whether the relative can repeat it
independently. Verify a browser without support, a canceled session, stale
calls, a conflicting dialog and instructions embedded in fictional records.
Check the visible result as well as tool responses and history. Only
consider expansion if the trial adds value and privacy review supports the
actual browser and agent combination.
