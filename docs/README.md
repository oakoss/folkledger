# Genealogy docs

This project is in research and architecture. The aim is a free, open-source application where a researcher can ask an assistant to investigate a family history question, inspect the evidence, and decide what belongs in their tree.

## Product direction

- Make the research workflow available through MCP. Keep the application useful without AI inference. Users bring their own keys for optional embedded AI.
- Support independent Docker and Cloudflare installations. Prefer no runtime dependency on Oakoss infrastructure and aim for no additional monthly cost.
- Keep the research database independent of external trees. FamilySearch is the first synchronization target. Access remains unconfirmed.
- Use synthetic records for development. Keep credentials, private genealogy, and real provider responses out of project documentation.

## Architecture decisions

| Record | Decision |
| --- | --- |
| [0001](adrs/0001-research-and-review.md) | Organize research by question and require separate decisions for accepting and publishing conclusions. |
| [0002](adrs/0002-provider-data.md) | Track permitted uses by origin and compare local and remote changes against a common baseline. |

## Research

| Note | Question |
| --- | --- |
| [0004 · Provenance and privacy](research/0004-provenance-and-privacy.md) | Which information can a person, assistant, or provider receive? |
| [0003 · FamilySearch](research/0003-familysearch.md) | What would approval require for a self-hosted application with MCP support? |
| [0002 · Genealogy models](research/0002-genealogy-models.md) | How can we preserve what a record says when an identity match changes? |
| [0001 · Genealogical Proof Standard](research/0001-genealogical-proof-standard.md) | What makes a proposed conclusion ready for review? |

## Next investigation

**Identity resolution and reversible merging.** Start with two people who share a name. If a census entry was linked to the wrong person, which conclusions need review and which remain independently supported?

## Adding documentation

Use the next four-digit number and a short kebab-case name within each directory. Link new records here. Research notes capture findings, sources, and open questions. Architecture decision records (ADRs) explain choices and consequences. A research recommendation stays open until explicitly accepted.
