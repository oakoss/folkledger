# Run personal AI research within the owner's authority and budget

- Status: Accepted
- Date: 2026-12-18
- Related: [Durable jobs](0013-durable-execution.md), [verification](0016-agent-verification.md) and [API access](0038-api-architecture.md)

## Decision

Adopt all 32 items and six clarifications. The first twelve are the
[provider and execution decisions](../research/0066-ai-execution.md#twelve-recommendations).
Items 13–24 are the [personal agent refinements](../research/0068-personal-agent-trials.md#twelve-accepted-refinements).
Items 25–32 are the safeguards below.

Use TanStack AI for bounded model calls. Use Harness when sessions or
tool coordination warrant it. The application owns evidence, permissions,
review, job recovery and accounting. Under [A46](0046-first-release.md),
the optional personal agent ships disabled until the host trial passes.
The [scripted Harness trial](../research/0068-personal-agent-trials.md)
used no live provider. Verify pairing, isolation, cancellation, spending
limits and recovery on the intended host before enabling dispatch. Keep
manual research available without AI, outbound HTTPS as the baseline
and private networking optional.

**BYOK implementation remains open.** Use [per-owner encrypted credentials](0048-product-defaults.md#technical-directions-to-verify)
with independently managed keys. Decide the storage location, retrieval
authority, rotation, revocation, recovery and deletion before enabling
BYOK. Keep it off until those controls pass. Demonstration D requires
tests with BYOK enabled and disabled unless we explicitly revise scope.

## Eight safeguards

25. Configure explicit Harness session authorization and recheck grants on every operation.
26. Evaluate ACP for compatible runtimes alongside MCP for research tools. Use adapters so a runtime can be replaced.
27. Enforce process, file and network limits outside the agent framework.
28. Verify signed releases, compatibility, safe updates and recovery before dispatching work.
29. Test advertised capabilities for the intended workflow before authorizing use.
30. Evaluate genealogy accuracy, citations, privacy and appropriate abstention on held-out cases.
31. Preserve job-wide budgets across restarts, delegation and provider changes.
32. Authorize included usage, promotional credits, purchased credits and new charges separately.

A switch from included usage to paid usage requires a separate decision.
Metered BYOK and local execution describe how a job runs. Record the
funding source independently.

## Six clarifications

1. **Accountability.** Distinguish the authorizing person, executing agent, provider and model, reviewer and person accepting a change.
2. **Emergency controls.** Support job cancellation, pausing all personal agents, device revocation, disabling a provider and installation-wide AI shutdown. Stop new actions and disclose outstanding effects that cannot be recalled.
3. **Memory.** Set retention separately for conversations, scratch files, research memory, provider sessions, embeddings, caches and interrupted jobs. Allow inspection and selective removal while preserving independently accepted evidence subject to its own rights and deletion rules.
4. **Untrusted input.** Documents, websites, archive responses, MCP results and other agents cannot expand authority, authorize costs or approve findings.
5. **Provider changes.** Version capabilities, handle deprecations, regression-test material upgrades and renew authorization when processing terms change materially. Keep research portable outside provider sessions.
6. **Independence.** Preserve access, export and manual resumption without a provider, subscription, agent, private network or Oakoss service.

## Release checks

GEN-1 covers a synthetic signed-in Codex CLI run only. Before enabling
each mode, verify account eligibility, permitted credentials, spending
cutoffs, recovery, model quality and any promised desktop-off execution.
Pause before dispatch when a
required limit cannot be enforced. Keep restricted sources excluded
unless their rights permit the intended processing. No provider approval,
live deployment or validator change follows from this decision.

Under [A13](0013-durable-execution.md), verify one retry owner. Where the
job retries, check that provider retries are disabled or accounted for
within the same attempt and spending limits.
Test concurrent dispatch and retries against account and installation
limits as well as project and job budgets. Default paid spending to zero. Quota sizes and enforcement mechanisms remain open. Include a
hostile source instruction and held-out conflicting evidence in evaluation.
