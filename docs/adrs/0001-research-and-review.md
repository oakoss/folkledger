# Organize research by question and separate acceptance from publication

- Status: Accepted
- Date: 2026-12-18

## Context

An assistant investigating a family may find multiple plausible identities and conflicting dates. A researcher needs to preserve those leads without accidentally adding an unverified generation to the tree.

## Decision

Organize investigations around explicit research questions. Allow an authorized assistant to write observations, hypotheses, search results, and draft conclusions autonomously in private research.

Require a human decision to accept a proposed conclusion into the local tree. Require a separate human decision to publish a specific change to an external provider. Accepting a local conclusion creates no obligation to publish it.

Explain the evidence through separate assessments of source independence, informant knowledge, identity, conflicts, and research coverage. Avoid a single numerical genealogical confidence score.

## Consequences

- An investigation can end with an inconclusive report and useful next steps.
- The review must show contradictory information and explain how the proposed answer accounts for it.
- A researcher can accept a birth date locally while declining to send it to any provider.
- [A48](0048-product-defaults.md) allows selective individual and grouped approvals. Recheck changed dependencies before applying.

## Related research

- [Genealogical Proof Standard](../research/0001-genealogical-proof-standard.md)
- [Genealogy models](../research/0002-genealogy-models.md)
