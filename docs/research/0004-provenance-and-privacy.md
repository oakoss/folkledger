# Source provenance, usage rights, and privacy

- Date: 2026-12-18
- Status: Policy analysis supporting [provider controls](../adrs/0002-provider-data.md).
- Related: [Provider data and synchronization](../adrs/0002-provider-data.md)

## Question

When two sources report the same fact, what may an assistant receive?

## Findings

Separate how information was obtained, why a researcher believes it, who may access it, and what they may do with it. A citation helps locate a record. It does not establish permission to process its contents.

| Reference | Concept worth testing |
| --- | --- |
| [W3C PROV](https://www.w3.org/TR/prov-dm/) | Link inputs, activities, responsible agents, revisions, and outputs. |
| [W3C ODRL](https://www.w3.org/TR/odrl-model/) | Express permitted actions, prohibitions, conditions, and duties such as attribution. |
| [PREMIS](https://www.loc.gov/standards/premis/v3/index.html) | Preserve artifact identity, checksums, rights records, and preservation events. |
| [IIIF Presentation](https://iiif.io/api/presentation/3.0/) | Locate a record on a page and retain required display statements. |
| [NGS sharing guidelines](https://www.ngsgenealogy.org/wp-content/uploads/NGS-Guidelines/Guidelines_SharingInfo2016-FINAL-30Sep2018.pdf) | Consider living relatives and restrictions on sharing even when records are publicly visible. |

## Synthetic case

A restricted provider profile and an independently obtained parish register report the same birth date. If the register permits AI use, generate the assistant's answer from that observation alone. A summary that used both inputs needs fresh evaluation. A search prompt containing the restricted date can disclose it before an assistant even starts searching.

## Enforcement under the accepted defaults

Check user, client, tree, operation, provenance, affected people, and destination before returning data or running a job. Apply the same checks to search snippets, counts, media, exports, and cached summaries. A user-supplied inference key establishes who pays for processing. It grants no rights over the input.

If access changes, invalidate affected views and queued work. Distinguish loss of access from a factual correction. Plan for backups and restored installations to honor revocations.

## Accepted defaults

[Authorization and privacy](../adrs/0008-authorization-and-privacy.md)
requires installation opt-in for external inference providers, excludes
living people and anyone whose status is unknown or disputed from AI by default even for owners, and
sets independent offline Docker research as a goal.
