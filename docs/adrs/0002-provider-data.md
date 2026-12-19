# Enforce usage rights by origin and compare three versions before synchronization

- Status: Accepted
- Date: 2026-12-18

## Context

Two records may supply the same date under different usage conditions. A remote contributor may also change that date while a local investigation is underway. Keeping only the current value loses the information needed to handle either case.

## Decision

Preserve provenance and applicable permissions for each use of information. Enforce them in shared services across the application, MCP, background processing, exports, and synchronization. Human approval cannot grant rights withheld by a provider.

Compare the last permitted synchronized state with the current accepted local state and the current remote state. Keep provider identifiers separate from local identity.
Without the common baseline, a difference cannot tell us which side
changed. Route it to review before replacing any accepted value.

| Baseline | Local | Remote | Result |
| --- | --- | --- | --- |
| 1842 | 1842 | 1842 | No change |
| 1842 | 1842 | 1843 | Review incoming information |
| 1842 | 1843 | 1842 | Propose an outgoing change |
| 1842 | 1843 | 1843 | Record agreement |
| 1842 | 1843 | 1844 | Investigate the conflict |

## Consequences

Recheck permissions and the remote version before publishing. If the reviewed change is stale, refresh the comparison. If a baseline is missing or cannot be retained, require explicit reconciliation before treating either side as unchanged.

This decision establishes a synchronization model. Provider approval, permitted retention, and support for individual operations still need verification.

## Related research

- [FamilySearch](../research/0003-familysearch.md)
- [Provenance and privacy](../research/0004-provenance-and-privacy.md)
