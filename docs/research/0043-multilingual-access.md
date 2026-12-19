# Read the same evidence across languages and ways of navigating

- Outcome: [Principles and TimeDetails accepted](../adrs/0031-multilingual-access.md)
- Follow-up: [Time zones, localization tools and accessible review](0044-time-and-localization.md)
- Reviewed: 2026-12-18
- Related: [Historical context](../adrs/0004-historical-context.md), [relationships](../adrs/0006-relationships-and-kinship.md), [search](../adrs/0014-search-and-retrieval.md), [translations](../adrs/0019-document-intelligence.md), [UX](../adrs/0027-genealogy-ux.md), [design](../adrs/0028-design-system.md) and [guided discovery](../adrs/0030-onboarding.md)

## One record, two readers

Consider a fictional bilingual register with “يوسف” in an Arabic entry,
“Joseph” in a French margin and the date “03/04/1904”. An English-speaking
reader searches for “Yusuf”. A relative reviews the same page in Arabic.

Show each inscription at its own location. A proposed Latin-script
reading can help find the entry. The marginal name requires its own
interpretation. Neither the search spelling nor agreement between the
two readers proves that both inscriptions refer to the same person.
Keep both possible month and day orders until evidence resolves them.

A reader can switch languages mid-review. Keep the same record, draft,
selection, evidence links and unresolved questions. A French report may
include permitted quotations with attributed translations. It must not
silently change the original or either relative's interface preference.

## What the sources establish

| Question | Finding and design implication |
| --- | --- |
| How should a language be identified? | [W3C language tags](https://www.w3.org/International/articles/language-tags/index.en.html) explain BCP 47. Record relevant script or region when known. Text direction needs [separate markup](https://www.w3.org/International/questions/qa-html-dir/qa-html-dir-data/). |
| How should a name appear? | [FamilySearch language templates](https://www.familysearch.org/en/help/helpcenter/article/how-do-i-enter-names-in-family-tree-that-are-a-different-language) illustrate script and order guidance. [Unicode CLDR person names](https://www.unicode.org/reports/tr35/tr35-personNames.html) covers formatting structured names. Preserve the whole source form even when it cannot be parsed. |
| What can travel with a tree? | [GEDCOM 7, page 91](https://gedcom.io/specifications/FamilySearchGEDCOMv7.pdf#page=91) requires LANG for NAME.TRAN and PLAC.TRAN. Its examples include transliteration. Test which distinctions survive each receiving application. |
| What can the UI layer supply? | [React Aria I18nProvider](https://react-aria.adobe.com/I18nProvider) supplies a locale to child components. [ICU message guidance](https://unicode-org.github.io/icu/userguide/format_parse/messages/) explains translating complete messages. The application still needs its own reviewed terminology. |
| What should we test? | [WCAG 2.2](https://www.w3.org/TR/WCAG22/) is the accepted AA target. [WAI complex images](https://www.w3.org/WAI/tutorials/images/complex/) informs chart descriptions. [WAI user evaluation](https://www.w3.org/WAI/test-evaluate/involving-users/) complements conformance checks with actual tasks. |

## Fifteen accepted principles

### Internationalization

1. **Separate preferences.** Let a person choose interface language, regional formatting and report language independently. Keep the source language attached to the material. Use browser preferences as a starting suggestion. Offer the language switch in each language's own name.
2. **Describe passages.** Allow language, script and direction on individual spans. Preserve unknown and mixed passages, proposed readings and corrections. Never infer ethnicity, nationality or identity from a script.
3. **Keep the display consistent.** Resolve the same locale and direction for initial server rendering, browser interaction and offline use. Key cached messages by locale and release. Preserve stable record and action IDs when changing languages.

### Localization

4. **Translate complete messages.** Cover plurals, grammatical variation, errors, accessible names, commands, help, notifications and reports. Give translators examples and meaning for placeholders. Keep translations separate from executable controls.
5. **Preserve meaning in review.** Maintain a reviewed glossary for distinctions such as reported, inferred, disputed, accepted, shared and published. Use fictional examples in translation work. Flag changed meanings and incomplete languages.
6. **Handle missing translations deliberately.** Show clearly identified fallback text in its actual language. Keep approval wording, audience and consequences together in one reviewed language. If the reviewer cannot understand the available wording, preserve the draft and allow deferral. Never silently use machine translation for consent.

### Multilingual genealogy

7. **Keep names intact.** Support a single name, multiple surnames, patronymics, changing names and uncertain segmentation. Offer optional structure and preferred display. Retain source order, diacritics and alternate spellings.
8. **Trace every rendering.** Distinguish transcription, transliteration, translation and interpretation. Preserve original span, language, method, contributor, review and revision. Recheck rights before translation or export. Flag affected derivatives after corrections.
9. **Explain multilingual matches.** Show which variant or transformation matched. Offer exact source spelling and optional expansion. Keep original dates, calendars, place labels and historical jurisdictions alongside localized display. Report export losses explicitly.

### Accessibility

10. **Support mixed directions.** Set page and passage language and direction. Isolate inserted names, identifiers and dates using appropriate bidirectional markup. Mirror layout where appropriate while preserving source-image orientation, chronology and explicit relationship meaning. Test punctuation, copying and print.
11. **Make the tree fully navigable without the diagram.** Give each person a synchronized list of relationships with type, direction, uncertainty and evidence. Let users follow a path, switch focus, compare alternatives and return to their starting point. Apply identical access rules.
12. **Make every task operable.** Provide alternatives to dragging, pinching and precise region selection. Support keyboard, visible focus, reflow, zoom, reduced motion, captions and transcripts. Keep meaningful announcements concise. Protect sensitive information in accessible labels and live updates.

### Inclusive design

13. **Describe relationships precisely.** Keep a person's chosen wording distinct from quoted historical terms. Support adoptive, biological, foster, step, guardian and other documented relationships without assuming a household structure. When a kinship term requires unknown details, describe the path rather than guessing.
14. **Give readers control over difficult material.** Preserve historical evidence with attribution. Offer advance context, neutral summaries and deliberate reveal where permitted. Respect names, privacy and narrative preferences across shared screens, speech and exports.
15. **Evaluate with families.** Include multilingual readers, disabled users, researchers and occasional contributors across generations. Test complete workflows with assistive technology, slow connections and shared devices. Record failures by task and language without collecting family content.

## English first, internationalization from the start

Start with English interface messages. Keep additional languages open.
Accept multilingual evidence from the first release. A family should
be able to enter Arabic, French and Japanese material even if every
application message is currently in English.

Start with one English message catalog, stable typed message identifiers
and named arguments. Use complete phrases for headings, help, action
aliases, errors, accessible announcements, email and reports. Keep stored
events and agent results in stable codes with structured values. Render
their meaning in the reader's locale. Preserve exact historical quotations
and the wording of reviewed decisions separately.

Use [JavaScript Intl](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Internationalization)
for locale-sensitive presentation. The [ECMA-402 specification](https://tc39.es/ecma402/2026/)
defines the services. Keep message lookup and translation review separate.
Choose a message tool after testing extraction, type checking, plural
messages, server rendering, offline loading and the React Aria integration.

| API | Proposed responsibility | Limit |
| --- | --- | --- |
| Intl.Locale, getCanonicalLocales and DisplayNames | Validate and present locale choices. Match against the separately maintained list of reviewed interface languages. | A supported formatting locale does not imply a translated application. |
| [DateTimeFormat](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat/formatToParts) | Format known dates and timestamps with explicit calendar and time zone rules. Use formatToParts when layout needs separate fields. | Never parse an ambiguous source, invent a missing month or resolve a historical calendar dispute with a formatter. |
| NumberFormat, ListFormat and RelativeTimeFormat | Present counts, lists and recent activity. Retain exact timestamps for inspection. | Keep identifiers, source page labels and quoted numbers intact. |
| [PluralRules](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/PluralRules) | Choose grammatical categories through the message formatter. | Translators supply the actual sentences. Avoid adding an English suffix in code. |
| [Collator](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Collator) | Sort local lists and compare localized action labels. | Keep research matching separate. Do not re-sort individual pages of server results or use collation equality to merge people. |
| [Segmenter](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter) | Find word or grapheme boundaries for excerpts and highlights. | Preserve original source anchors. Check support before relying on segmentation. |

For server rendering, pass the resolved formatting locale, message locale
and direction to the browser. Test actual runtime support and offline
fallbacks. A French formatting preference can coexist with English
messages. Never silently fall back to a different source language.

### Local observations

Two read-only `node -e` probes ran locally. The first reported v26.15.1 and ICU 78.3.
These observations apply to that installation. Browser and deployment
runtime parity remains unverified.

- Formatting 1904-03-04T00:00:00Z with long en-US dates produced “March 4, 1904” in UTC and “March 3, 1904” in America/Chicago. Keep a date-only event as calendar fields. For a complete Gregorian date, a UTC formatting adapter must use UTC consistently. Actual timestamps may follow the viewer's zone.
- At UTC the en-GB result was “4 March 1904” and fr-FR was “4 mars 1904”. The source value did not change.
- PluralRules for 2 returned “other” in en-US and “two” in ar-EG. Test additional plural categories even with one shipped catalog.
- With base sensitivity, comparing “ä” and “a” returned 0 for German sorting and 1 for German searching and Swedish sorting. Keep search and display policies distinct.
- English grapheme segmentation counted an e followed by a combining acute accent as one cluster. Include decomposed names in truncation tests.

## Time details

For a completed import, research run or family edit, show a compact
localized time with a subtle dotted underline. Offer a read-only preview
on hover or keyboard focus. A timestamp button opens the same details
on tap, click or keyboard activation. Keep any copy action in that
popover. Avoid adding a focus stop per cell in dense histories by using
the row's existing details control when available.

| Example detail | Value |
| --- | --- |
| Your time · America/New_York (UTC−05:00) | 04 Feb 2026, 05:40:50 |
| UTC | 04 Feb 2026, 10:40:50 |
| Relative at the example viewing time | 3 hours ago |
| ISO 8601 | 2026-02-04T10:40:50.143Z |

An additional local `node -e` check with Intl.DateTimeFormat returned
“04 Feb 2026, 05:40:50 GMT-05:00” for America/New_York and
“04 Feb 2026, 10:40:50 GMT+00:00” for UTC. Use the offset at the event,
including across repeated daylight saving hours. Use four-digit years.
Recalculate relative time when opened. Show only recorded precision and
omit duplicate zones. Keep consequential deadlines visible inline.

Follow [W3C hover and focus guidance](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html).
Allow Escape, pointer movement into the preview and enough time to read.
[React Aria tooltips](https://react-aria.adobe.com/Tooltip) omit touch
interactions. Give the details control an accessible name and return
focus after dismissal.

For “about 1880”, show the recorded wording, approximate precision,
calendar if known and source. For a recorded clock time without a known
zone, preserve the local reading. Never infer an instant from the viewer's
zone. Label a record's import time separately from the historical event.

## Proposed first evaluation

Use small original fixtures and a deliberately expanded test translation
before committing to supported launch languages. Pseudolocalization can
reveal layout defects. Fluent review is still needed to assess meaning.

| Trial | What must remain true |
| --- | --- |
| English and French interfaces, Arabic quotation and Latin citation | Switch language while editing. The draft, date ambiguity, reading order and citation stay intact. Check output visually and with a screen reader. |
| Right-to-left interface with a mixed-script command palette | Search translated aliases, inspect the target and cancel. Verify shortcut labels, keyboard order and focus return. |
| Keyboard and screen reader pedigree comparison | Follow two possible parents to their evidence and back. Obtain the same authorized information as in the diagram without revealing a hidden relative. |
| Narrow phone and enlarged text | Complete a citation without dragging. Test reflow at 320 CSS pixels for ordinary content. Keep an equivalent linear route beside any genuinely two-dimensional chart. |
| Missing translation during offline review | Show a coherent fallback and let the reviewer defer. Reconnecting must not submit the decision. |
| GEDCOM and printed report | Round-trip name and place translations, inspect language tags and record losses. Check embedded glyph coverage, reading order, audience restrictions and source locators. |

Start with the language boundaries, complete messages and equivalent
task paths. Additional languages, message library and the assistive
technology support matrix remain open.
Only the local Intl probes ran. Application, interoperability, linguistic
review and conformance testing remain open.
