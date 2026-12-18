# Treat identity as a reversible, evidence-supported conclusion

- Status: Accepted
- Date: 2026-12-18
- Research: [Identity resolution](../research/0006-identity-resolution.md)

## Context

Two namesakes can share a birth year, relatives, and a parish. An incorrect
link can move an entire ancestral branch. A correction must still be
possible after later discoveries and edits.

## Decision

### Records and matching

1. Preserve each record mention independently of any historical person.
2. Version identity decisions with the evidence, rationale, and reviewer.
3. Separate repeat imports, record attachment, person deduplication, and
   provider matching. Identical bytes can have distinct acquisition histories.
4. Start with explainable candidate searches and comparisons. Any later
   statistical ranking prioritizes review without establishing proof.
5. Retain rejected hypotheses. Distinguish a dismissal from evidence that
   people are distinct. Enforce that distinction across indirect links.
6. Combine profiles through reversible identity links. Keep original IDs.
7. Require human approval for merges and splits.
8. Reassess dependent conclusions after a correction, distinguishing lost
   support from support that survives through independent evidence.
9. Keep later edits with their established subjects. Preserve ambiguous
   edits privately for reassignment.
10. Keep local identity decisions independent of external operations.

### Difficult cases

11. Support splitting a conflated profile even without a previous merge.
12. Distinguish unknown, absent, unreadable, withheld, and unexamined
    values. Two missing values provide no corroboration.
13. Trace derivations to prevent circular support, including AI summaries
    and information returned through another provider.
14. Allow competing hypotheses in private research without changing the
    accepted tree. Include the possibility that no candidate fits.
15. Compare names, geography, relationships, and timelines in the context
    of the relevant historical period.
16. Preview affected profiles, relationships, evidence, conflicts, privacy
    changes, and pending publications before consequential changes.
17. Reevaluate affected candidates incrementally. Measure candidate recall,
    false merges, false splits, abstentions, and review burden across
    representative languages, periods, and record types.

## Safeguards

| Safeguard | Required behavior |
| --- | --- |
| Stable references | Resolve old IDs through recorded history. After a split, surface ambiguity instead of silently redirecting to one person. |
| Privacy | Authorize before discovery and ranking. Combining profiles cannot widen access to mentions, evidence, or relationships. |
| Concurrency | Recheck permissions and reviewed revisions when applying a decision. Refresh a stale preview before proceeding. |
| Researcher authority | Preserve algorithm versions and permitted input references. New evidence or changed algorithms can reopen review. Only a researcher can supersede a human decision. |
| Integrity | Apply changes atomically and idempotently. Preserve permitted evidence, edit history, attribution, and valid references. Recovery must respect retention and authorization rules and leave external data unchanged. |

## Consequences

A split requires checking every remaining path between the intended
groups. Removing one link may leave them connected. A correction creates
a new revision so that unrelated later work survives.

The storage layout, algorithms, thresholds, indexes, and review interface
remain open. Test recovery against the [synthetic cases](../research/0006-identity-resolution.md)
before selecting an implementation.
