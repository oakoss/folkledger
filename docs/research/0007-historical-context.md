# Historical names, dates, calendars, and geography

- Date: 2026-12-18
- Outcome: [Accepted historical context principles](../adrs/0004-historical-context.md)
- Related: [Reversible identity](../adrs/0003-reversible-identity.md)

## Question

How can an assistant find plausible matches across languages and historical
boundaries while showing a reviewer exactly what a record says?

## Preserve three representations

| Representation | Example | What can change |
| --- | --- | --- |
| Source reading | “Mary Landry, 12” | Correct a transcription through a cited revision. |
| Interpretation | Age in completed years on the census reference date | Record assumptions, alternatives, and who made them. |
| Search keys | Candidate birth interval and name variants | Rebuild when rules change. Keep these out of supporting evidence. |

Apply source permissions to all three. A search hit should explain which
transformation found the record and link to the authorized original.

## Names

Keep the full recorded name, language, script, and record role when known.
Allow optional name parts, multiple surnames, a single name, and uncertain
segmentation. Separate the date a form was observed from any inferred
period of use. A marriage record alone does not establish a name change.

[Unicode CLDR](https://www.unicode.org/reports/tr35/tr35-personNames.html)
offers locale-aware formatting patterns. Use them for display. Keep
transliterations, translations, and proposed aliases separately attributable.
[French Canadian dit names](https://blog.genealogiequebec.com/en/article/french-canadian-dit-names-and-nicknames)
illustrate why a search for Pelletier dit Bellefleur should try either
surname without declaring every Pelletier equivalent to every Bellefleur.

In a JavaScript check, NFC normalization made precomposed Hébert and the
same spelling with a combining acute accent equal. Hebert remained distinct.
Try accent-insensitive retrieval as an additional search route. Preserve
the distinction when presenting the comparison.

## Dates and calendars

Record precision, uncertainty, calendar, year-start convention, and the
event the date describes. Keep recording, baptism, and birth dates separate.

| Expression | Interpretation |
| --- | --- |
| March 1868 | Month precision. No inferred day. |
| About 1868 | Approximation. Any search tolerance is a retrieval choice. |
| Possibly 1868 | Doubt about the assertion, independent of precision. |
| Between 1867 and 1869 | One event somewhere in the interval. |
| From 1867 to 1869 | A state or activity extending over a period. |
| Before 1868 | Open lower bound. Do not invent a start year. |

For a synthetic census dated 1 June 1880, assume age 12 means completed
years on that reference day. Enumerating Gregorian birthdays from 1866
through 1869 in JavaScript yielded 366 possible days, 2 June 1867 through
1 June 1868 inclusive. An inaccurate reported age could put the true birth
outside this interval. Preserve the age observation and the calculation.

The [Connecticut State Library](https://libguides.ctstatelibrary.org/hg/colonialresearch/calendar)
illustrates two distinct changes. A dual year such as 19 March 1631/2
can reflect different starts of the legal year. Separately, in the British
1752 transition, 2 September was followed by 14 September. Resolve the
year convention and calendar independently using local record practice.
Flag a date in a local gap for inspection. Do not silently shift it or
apply that gap to every jurisdiction.

[GEDCOM 7](https://gedcom.io/specifications/FamilySearchGEDCOMv7.html)
distinguishes ranges and periods and defines Gregorian, Julian, Hebrew,
and French Republican calendars. [GEDCOM X formal dates](https://github.com/FamilySearch/gedcomx/blob/master/specifications/date-format-specification.md)
use a proleptic Gregorian calendar. Preserve original text and the basis
for any conversion. Omit an unsupported formal value and report the loss
when a faithful conversion is unavailable. [EDTF](https://www.loc.gov/standards/datetime/)
offers useful distinctions between approximate and uncertain values.
No internal date encoding or conversion library has been selected.

## Geography

Separate a place mention from a proposed place identity. Store names,
jurisdiction links, and boundary evidence with applicable time intervals.
Keep civil, ecclesiastical, and archival jurisdictions distinct. A church
parish and civil parish may cover different families. A repository's
location is not evidence of residence.

[FamilySearch Places](https://www.familysearch.org/en/fieldops/familysearch-places-procedures)
groups time-specific descriptions under a continuing place identity.
Keep independent local IDs and cite external authorities. New jurisdictions
may split from old ones without being renames.

The [Newberry Louisiana chronology](https://publications.newberry.org/ahcb/documents/LA_Individual_County_Chronologies.htm)
dates Lafayette Parish's creation from St. Martin to 17 January 1823.
For a household recorded in St. Martin in 1822 and Lafayette in 1824,
check whether its location lay in the transferred area before inferring
migration. The chronology alone cannot locate that household. If the
event interval spans the change, search both jurisdictions and explain why.

## Event roles and presence

Distinguish the subject of an event from someone physically present.
[GEDCOM 7](https://gedcom.io/specifications/FamilySearchGEDCOMv7.html)
separates ordinary baptism (BAPM) from a Latter-day Saint baptism (BAPL)
and allows posthumous proxy ordinances. A sealing to parents (SLGC)
alone does not establish biological parentage. A proxy ordinance after
death is no lifespan conflict and supplies no evidence of the deceased
person's residence or travel. Keep this interpretation separate from
[provider access and retention](0003-familysearch.md).

## Next checks

Test round trips for original spellings, uncertain years, non-Gregorian
dates, unresolved places, and synthetic proxy events. Verify that changing
a candidate place or calendar rebuilds the comparison without rewriting
the source or silently revising an accepted identity.
