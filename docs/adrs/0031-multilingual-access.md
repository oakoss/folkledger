# Preserve evidence across languages, time zones and accessible views

- Status: Accepted
- Date: 2026-12-18
- Related: [Historical context](0004-historical-context.md), [scheduled work](0013-durable-execution.md), [document intelligence](0019-document-intelligence.md) and [design](0028-design-system.md)

## Context

Relatives can read the same evidence in different languages, devices and
time zones. A change of presentation must preserve the recorded wording,
the reader's authority and the distinction between evidence and inference.

## Decision

Adopt the [15 principles](../research/0043-multilingual-access.md#fifteen-accepted-principles),
[TimeDetails](../research/0043-multilingual-access.md#time-details),
[ten refinements](../research/0044-time-and-localization.md#ten-accepted-refinements)
and [six clarifications](../research/0044-time-and-localization.md#six-accepted-clarifications).

Start with English interface messages and multilingual evidence. Use
reviewed catalogs and Intl formatting. Separate source language, script,
direction, interface language, region, report language and time zone.
Keep the original and trace derived forms. Provide equivalent accessible
ways to navigate family relationships and evaluate evidence.

Use server-authoritative UTC instants for system events. Preserve local
schedule intent, named zones and transition rules. Keep historical
readings, uncertainty and date-only values independent of viewer time.
Offer time details by pointer, keyboard and touch, with stable accessible
wording and explicit offsets when needed.

## Consequences

Test critical translations and accessible journeys with people as well
as automated checks. Revisit approvals when a corrected translation
materially changes the understood decision. [ADR 0040](0040-testing-and-preferences.md)
selects Paraglide after comparison with Lingui. Test Temporal and picker
interoperability before selection. Additional launch languages remain open.
