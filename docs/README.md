# Folkledger

Development has started on the fictional Reed walkthrough. The aim is a free, self-hosted application where a researcher can ask an assistant to investigate a family history question, inspect the evidence, and decide what belongs in their tree. The [distribution license](research/0012-licensing-and-costs.md) remains open, including how to reconcile the open-source goal with the proposed restriction on monetization.

## Current milestone

One researcher can correct and resume the fictional [Reed investigation](specs/reed.md).
Start with [GEN-6 and the roadmap](roadmap.md#first-development-milestone).
No release milestone has been demonstrated.

## Find a document

| I want to | Start here |
| --- | --- |
| Understand scope and sequencing | [Roadmap](roadmap.md) |
| Check required behavior | [Specifications](specs/README.md) and [acceptance map](specs/acceptance.md) |
| Understand a choice | [Architecture decisions](adrs/README.md) |
| Review the original evidence | [Research](research/README.md) and [source review](verification/evidence-review.md) |
| Choose the right package version | [Dependency baseline](dependencies/README.md) |
| Find artwork and component studies | [Design](design/README.md) |
| Make a change | [Contributor guide](../CONTRIBUTING.md) and [development guides](development/README.md) |
| Verify a claim | [Verification register](verification/README.md) and [research replays](verification/replays/README.md) |

## Product direction

**Folkledger** uses the [Heritage visual identity](adrs/0028-design-system.md#folkledger-identity).
The oak grows from an open book, pairing family history with the records
behind it.

- Make the research workflow available through scoped MCP tools in every stable build. Operators can disable MCP. Researchers can work without AI or use their own keys for optional embedded AI.
- Support independent Docker and Cloudflare installations. Prefer no runtime dependency on Oakoss infrastructure and aim for no additional monthly cost.
- Keep the research database independent of external trees. FamilySearch is the first synchronization target. Access remains unconfirmed.
- Use synthetic records for development. Keep credentials, private genealogy, and real provider responses out of project documentation.

## Adding documentation

Keep only this index and the roadmap at the documentation root. Put each
guide in its subject directory and link it from that directory’s README.
Use short kebab-case filenames. Give new research notes and ADRs the next
four-digit number in their own series. Keep existing numbers and anchors
stable when moving material.

Research notes record sources, findings and open questions. A recommendation
stays open until explicitly accepted. Record accepted choices and consequences
in ADRs, requirements in specifications and implementation guidance in the
development guides. Follow the [replay retirement policy](verification/replays/README.md#replay-retirement)
when application tests replace research checks.
