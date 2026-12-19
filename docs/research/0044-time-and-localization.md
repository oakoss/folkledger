# Keep recorded dates, local schedules and system time distinct

- Outcome: [Refinements and clarifications accepted](../adrs/0031-multilingual-access.md)
- Reviewed: 2026-12-18
- Related: [Multilingual access and time details](0043-multilingual-access.md), [historical dates](../adrs/0004-historical-context.md), [durable jobs](../adrs/0013-durable-execution.md) and [design](../adrs/0028-design-system.md)

## Which clock answers the question?

| Question | Proposed authority and representation |
| --- | --- |
| When did an edit reach the server? | The service or database records an instant. Use UTC for operations, database sessions, logs and exchanges. A revision identifies ordering when timestamps tie or clocks disagree. |
| When did someone work offline? | Keep an optional device-reported capture time, offset and provenance separately from server receipt and acceptance. Never use a device clock to extend a grant or override another edit. |
| What should I see? | Default to the device's IANA zone with a private, explicit fixed-zone option. Keep language, 12/24-hour display and zone independent. If detection fails, label UTC and offer a selector. |
| What does “today” mean? | Resolve the beginning of the selected local date and the next local date in the chosen zone. Query instants from the first boundary inclusive to the second exclusive. Record the zone with reproducible reports. |
| When should a job run? | Bind the intended local date or recurrence, clock time, IANA zone and transition policy to the schedule. Store the next resolved instant for dispatch. Travel and display changes leave that schedule alone. |
| How long is a grant valid? | Enforce a server-side expiry instant. Use a monotonic clock for elapsed work within a running process. Persist deadlines across restarts. |
| When was an ancestor born? | Preserve the quoted reading, calendar, precision and uncertainty. A date alone has no time zone. Keep any written clock time and offset as evidence, even when the geographic zone is unknown. |

### Database, API and TimeDetails

For PostgreSQL use [timestamptz](https://www.postgresql.org/docs/current/datatype-datetime.html)
for instants. PostgreSQL retains the instant and displays it using the
session zone. Save an original zone, offset or source wording separately
when material. A plain date can represent a resolved Gregorian day.
Keep richer historical values in the evidence model.

Select the SQLite and D1 encoding and precision during implementation.
Round-trip equal instants with different offsets, fractional seconds and
an unzoned date through both hosts. Never shift the date across midnight.

For instant fields accept validated [RFC 3339](https://www.rfc-editor.org/rfc/rfc3339.html)
with Z or an explicit numeric offset. Reject an unqualified wall time
there. Return UTC with Z. Document supported precision and prevent silent
rounding across drivers. Keep date-only values and schedule inputs in
their own fields. Do not accept client overrides of server audit fields.

Use the same explicit zone for server and client formatting when known.
Otherwise render labeled UTC until device preferences resolve. Keep
relative time supplemental and recompute on opening. Show the effective
offset at the event. For scheduled work show both the schedule zone and
viewer time when different. Keep another person's device zone private.
Do not infer historical time zones from a modern location or a viewer.

### Calendar rules and daylight saving

Use [IANA zones](https://www.iana.org/time-zones/tz-link) such as
America/Chicago. A numeric offset identifies an instant with its local
date and time but cannot describe future zone rules. Local calendar
logic also belongs on the server for quiet hours, reminders and reports.

- For one-time local input, flag nonexistent times and offer valid alternatives. For repeated times, show both offsets and ask which occurrence was intended.
- For routine recurring jobs, propose shifting a gap forward by its duration only within the intended local date and authorized window. Skip a missing date. Coalesce collisions within the same schedule and run only the earlier occurrence of an overlap. Preview these defaults before saving. Recheck budget and authorization at dispatch.
- Deduplicate by schedule revision and intended local occurrence. Reconcile pending work across edits. Distinguish an outage from a skipped clock hour. Apply the schedule's missed-run policy without replaying uncertain effects.
- On zone rule updates, recompute future local occurrences and surface material changes. Preserve actual past instants and the offset used. Keep a fixed appointment instant fixed when that was the explicit intent.

### Temporal and React Aria dates

Evaluate [Temporal.Instant](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/Instant)
for exact points in time and [ZonedDateTime](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime)
for schedule resolution. Use plain dates for complete calendar days.
Evaluate [CalendarDate](https://react-aria.adobe.com/internationalized/date/CalendarDate)
and [CalendarDateTime](https://react-aria.adobe.com/internationalized/date/CalendarDateTime)
from @internationalized/date at the picker boundary. Preserve fields and
calendar explicitly when converting. Keep one authoritative scheduler.
Neither library resolves uncertain genealogical evidence.

Local read-only `node -e` probes reported Node v26.15.1 and tz data
2026e. Temporal.ZonedDateTime.from used America/New_York with reject,
earlier and later disambiguation. Results were observed only in Node.

| Input | Observation |
| --- | --- |
| March 8, 2026 at 02:30 | Reject raised RangeError. Later resolved to 03:30 at UTC−04:00. |
| November 1, 2026 at 01:30 | Reject raised RangeError. Earlier and later yielded 05:30Z and 06:30Z. |
| March 7 and 8 at 09:00 | The UTC times were 14:00Z and 13:00Z. |
| March 8 and November 1 | The local days lasted 23 and 25 hours. |
| 2026-12-18T20:24:00-06:00 | Temporal.Instant formatted with three fractional digits returned 2026-12-19T02:24:00.000Z. |

Check browser, worker and database support separately before choosing
a polyfill. Test mismatched zone data, offline drift, half-hour shifts,
travel and a missed run. No deployment runtime has been verified.

## Translation library comparison

| Candidate | What to evaluate |
| --- | --- |
| Native Intl | Keep for locale formatting and comparison. Message catalogs and translation tooling still need a home. |
| [Paraglide JS](https://paraglidejs.com/en/tanstack-start) | First candidate for typed messages and request-scoped TanStack Start rendering. Verify offline bundles and locale isolation between simultaneous requests. |
| [Lingui](https://lingui.dev/introduction) | Compare React macros and extraction on the same messages. Check translator context and build requirements. |
| [FormatJS](https://formatjs.github.io/docs/tooling/cli/) | Evaluate ICU message extraction and linting for plural and rich text cases. |
| [react-i18next](https://www.i18next.com/react/guides/multiple-translation-files) | Evaluate separate feature catalogs and recovery when a requested namespace is unavailable offline. |

Try the same English catalog, expanded test language, Arabic plural
example, command aliases, approval text and offline report in the two
leading candidates. Compare type errors, missing strings, generated
output, runtime dependencies and translator effort. [ADR 0040](../adrs/0040-testing-and-preferences.md) selects typed Paraglide.

## Unicode, CLDR and ICU

Keep the original sequence of characters and source anchors. Derive
versioned NFC search keys for canonically equivalent text. Treat any
compatibility folding, accent removal or transliteration as an optional,
explainable expansion. [Unicode normalization](https://www.unicode.org/reports/tr15/)
distinguishes canonical and compatibility forms.
Use CLDR locale conventions for display and [ICU collation](https://unicode-org.github.io/icu/userguide/collation/)
for locale-aware comparison where available. Keep a stable tie-breaker
for pagination. Test composed and decomposed names, Turkish dotted I,
Swedish ordering and mixed scripts before rebuilding indexes.

## Community translation management

Begin with versioned catalogs and reviewed contributions. Include only
synthetic examples. Check placeholders, plural forms, markup and accessible
labels automatically. Require fluent review for sensitive meaning and
invalidate approval when source wording changes. Establish contributor
rights for distribution and preserve applicable notices.

The inspected [Paraglide](https://github.com/generaltranslation/paraglide-js/blob/main/LICENSE),
[Lingui](https://github.com/lingui/js-lingui/blob/main/LICENSE) and
[react-i18next](https://github.com/i18next/react-i18next/blob/master/LICENSE)
licenses are MIT. Verify exact packages, generated assets, locale data
and licenses before adoption. If review volume warrants a separate
service, evaluate [self-hosted Weblate](https://docs.weblate.org/en/latest/admin/install/docker.html)
and its [language-specific reviews](https://docs.weblate.org/en/latest/workflows.html).
Keep this optional and outside family installations. No central translation
service should be required for a functioning installation.

## Accessibility evaluation

Combine [Playwright and axe](https://playwright.dev/docs/accessibility-testing)
with manual keyboard, touch, zoom, high contrast, VoiceOver and NVDA
trials. Check dialogs after opening, hidden labels after revocation and
focus after locale changes. Automation alone cannot assess meaning.

Ask a reader to follow two disputed parent links, inspect the citation
for each and return to the starting person without the diagram. Compare
the permitted facts, uncertainty and actions across both routes. Ask a
second reader to distinguish the two repeated 01:30 times using speech
alone. Verify that a date-only event never acquires midnight or a zone.
These are proposed trials, not completed accessibility tests.

## Ten accepted refinements

Apply these choices alongside the [15 principles](0043-multilingual-access.md#fifteen-accepted-principles)
and [TimeDetails](0043-multilingual-access.md#time-details).

1. Start with English messages and multilingual evidence support from the outset.
2. Use native Intl for locale-sensitive formatting.
3. Compare Paraglide JS and Lingui. The [matched trials](0061-message-libraries.md#matched-trials)
   informed the [choice of typed Paraglide](../adrs/0040-testing-and-preferences.md).
4. Use UTC instants and server authority for system events.
5. Separate user time zone, language and regional preferences.
6. Define daylight saving and recurrence policy per schedule.
7. Evaluate Temporal for time calculations and @internationalized/date for input.
8. Preserve original Unicode and explain search transformations.
9. Begin with reviewed Git-based translation catalogs.
10. Combine automated accessibility checks with manual task evaluation.

## Six accepted clarifications

1. **Historical clocks.** Preserve a recorded local reading even when software can calculate an offset. Show a derived instant with its location, rule source and uncertainty only when justified. [IANA describes limits on historical coverage](https://data.iana.org/time-zones/theory.html), particularly before 1970.
2. **Calendar versus elapsed time.** Show “tomorrow at 9” separately from “in 24 hours”. For a February 29 anniversary, make the non-leap-year reminder policy explicit without changing the event date.
3. **Unusual transitions.** Apply actual transition lengths. Skip an entirely missing local date for routine jobs and report the skip. If a shifted run collides with a regular run on the same schedule, execute once and account for both intended occurrences.
4. **Travel and offline changes.** Keep a schedule's zone visible when it differs from the device. On reconnect, compare the draft's schedule revision with the server. Preview changed occurrences before replacing an active schedule.
5. **Translated approvals.** Keep the reviewed language and message revision with the decision under existing retention limits. If a correction changes who receives data, cost or scope as understood by the reviewer, pause pending execution for fresh review. A cosmetic correction alone should not trigger another prompt.
6. **Accessible TimeDetails.** On repeated clock hours, include the offset in the accessible description. Keep a stable absolute time available. Update relative wording quietly so a screen reader does not announce every passing minute.

### Additional local checks

A read-only `node -e` run on Node v26.15.1 with tz data 2026e produced
the following Temporal results. The proposed job policies were not run.

| Input | Observed result |
| --- | --- |
| New York, March 7, 2026 at 09:00 | Adding one calendar day yielded 09:00 on March 8. Adding 24 hours yielded 10:00. |
| Australia/Lord_Howe, October 4, 2026 at 02:15 | Reject raised RangeError. Later produced 02:45 on the same day. |
| Pacific/Apia, December 30, 2011 at 09:00 | Reject raised RangeError. Later produced December 31 at 09:00, which could coincide with the following daily run. |
