# Subscription-backed research

- Date: 2026-12-18
- Status: Open Codex experiment under [A42](../adrs/0042-ai-execution.md).
- Related: [Research and review](../adrs/0001-research-and-review.md)

## Question

Could a researcher close their desktop app and let an existing AI
subscription continue a private investigation without separate API charges?

## Documented behavior

OpenAI distinguishes [ChatGPT sign-in from API billing](https://learn.chatgpt.com/docs/auth).
The [non-interactive CLI](https://learn.chatgpt.com/docs/non-interactive-mode)
can reuse saved authentication. Codex supports
[local and remote MCP servers](https://learn.chatgpt.com/docs/extend/mcp?surface=cli).
These capabilities make a user-controlled worker worth testing. They do
not establish that a particular account can run unattended at zero cost.

[ChatGPT scheduled tasks](https://help.openai.com/en/articles/10291617-scheduled-tasks-in-chatgpt)
can use supported apps and pause for approval. Whether a scheduled task can
use our proposed MCP tools remains unverified.

## Proposed experiment

Use a synthetic investigation on a machine that stays online. Keep the
provider login in the official client. Give the worker access only to
authorized research tools, with no direct access to the database or media.

1. Establish which account pays for the run and whether paid fallback can
   be disabled. Stop before inference if the spending boundary is unclear.
2. Close the desktop app and verify that the worker can retrieve the
   investigation and record a private observation.
3. Interrupt and resume the job. Check for duplicate observations and
   verify that revoked access stops further retrieval.
4. Confirm the worker cannot accept a conclusion or publish a change.

## GEN-1 progress

The [execution comparison](0066-ai-execution.md#isolated-experiments)
verified scoped replay with synthetic MCP tools and a scripted model.
The original note reported a local sign-in option without preserving
the command, client version or output. Treat plan access and billing
as unverified. GEN-1 specifically tests a signed-in Codex CLI on a
separate worker. Other subscriptions require separate evidence.
No live inference was attempted. Still verify a dedicated worker,
desktop-closed operation, approval isolation and effective plan limits
before offering this mode.
