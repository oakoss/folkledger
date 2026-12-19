# Keep family communication private and account recovery available

- Status: Accepted
- Date: 2026-12-18
- Related: [Collaboration](0007-family-collaboration.md), [recovery](0009-recovery-and-succession.md), [jobs](0013-durable-execution.md) and [multilingual access](0031-multilingual-access.md)

## Context

A relative may follow a collection, receive a private question about one
photo and review an identity proposal. Each has a different audience and
purpose. A missed alert must never lose work or grant approval.

## Decision

Adopt the [15 communication principles](../research/0045-family-communications.md#fifteen-accepted-principles),
[AI-assisted translation workflow](../research/0045-family-communications.md#ai-assisted-translation-workflow),
[twelve refinements](../research/0046-communication-delivery.md#twelve-accepted-refinements)
and [six safeguards](../research/0046-communication-delivery.md#six-accepted-safeguards).

Keep an in-app inbox with linked activity, discussions and review.
Respect each recipient's preferences and current rights at delivery.
Keep external channels optional and separate account operations from
family updates. Prefer passkeys and independent recovery options.

Draft translations from approved templates and fictional examples.
Review before release and fill private variables locally. Translating
family material requires separate authorization.

## Consequences

Test changed audiences, restored backups, recipient changes, provider
limits, mail-independent recovery and revised translations before release.
Evaluate Cloudflare and React Email first without requiring either.
Workers Paid remains a personal deployment assumption. Workers Free
capacity and the account's actual plan remain unverified.
