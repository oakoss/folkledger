# Nine names for a family research application

- Date: 2026-12-19
- Status: Open. No name, mark, domain or editor selected.
- Related: [First identity trial](0083-doop-trial.md#three-visual-identities) and [design system](../adrs/0028-design-system.md)

**Recommendation.** Test Folkledger first, Oakbound second and Kinstrand
third. Folkledger pairs people and records with an oak growing from a book.
Oakbound has a clear small icon but less family meaning and an existing
studio name. Kinstrand signals family but risks suggesting DNA services.
These are hypotheses for participants, not a selection.

## International meaning and spoken names

The following are intended English readings and potential mistakes to test.
No pronunciation or recall rates have been measured. Compare each spelling
after hearing it once, then again after a delay without a prompt.

| Name | Say it | Listen for | Language and association risk |
| --- | --- | --- | --- |
| Folkledger | FOHK-led-jer | Folk Ledger, Folks Ledger | The finance sense of ledger may dominate the family meaning. |
| Gleanfield | GLEEN-feeld | Greenfield, Glenfield | The gathering metaphor depends on understanding “glean”. A field can suggest farming. |
| Kinstrand | KIN-strand | Kin Strand, Kinstran | Kin suggests family in English. Strand can suggest DNA or a beach in German. |
| Kithfolio | KITH-foh-lee-oh | Kitfolio, Kidfolio | Folio has a useful paper association in Spanish and French. Test the consonants between kith and folio. |
| Oakbound | OHK-bound | Oak Bound | Bound can suggest a bound volume, a destination or restriction. |
| Oakledger | OHK-led-jer | Oak Ledger | Both the tree and the accounting term depend on English vocabulary. |
| Oakstrand | OHK-strand | Oak Strand | Two English metaphors and the German beach association compete. |
| Everbranch | EV-er-branch | Every Branch | A branch can suggest family, software development or a business office. |
| Kindred Oak | KIN-drid OHK | Kindred Oaks | A warm phrase if the reader knows “kindred”. The second word can sound like a place. |

The desk review sampled English, Spanish, French and German. Cambridge
lists [folio in Spanish](https://dictionary.cambridge.org/us/dictionary/spanish-english/folio)
and [French](https://dictionary.cambridge.org/dictionary/french-english/folio),
[Strand in German](https://dictionary.cambridge.org/dictionary/german-english/strand)
and [ledger in Spanish](https://dictionary.cambridge.org/dictionary/english-spanish/ledger).
The tree is [roble](https://dictionary.cambridge.org/dictionary/english-spanish/oak),
[chêne](https://dictionary.cambridge.org/dictionary/english-french/oak) or
[Eiche](https://dictionary.cambridge.org/dictionary/english-german/oak).
Test the oak symbol independently of the English word. Native-speaker review,
regional connotations and other scripts remain open.

## Competition and namespace checks

Exact-name and genealogy searches found no obvious competing genealogy
product for the first four. This is a search snapshot. Before registration,
check [similar marks and unregistered uses](https://www.uspto.gov/trademarks/search/comprehensive-clearance-search-similar-trademarks)
in the markets of interest. No legal clearance is implied.

| Candidate | Registered domains among .com, .org, .app | Public GitHub user or org at exact slug | Finding |
| --- | --- | --- | --- |
| Folkledger | None returned | No match | No exact web hit. The nearby [KinLedger](https://apps.apple.com/us/app/kinledger/id6762921454) illustrates the finance risk. |
| Gleanfield | .com | [Match](https://github.com/gleanfield) | [Surname listing](https://britishsurnames.uk/surname/gleanfield) adds search noise. |
| Kinstrand | .com | No match | Some surname references. Evaluate whether a DNA test is expected. |
| Kithfolio | None returned | No match | No exact web hit. Test spelling before prioritizing its clean search results. |
| Oakbound | .com | [Match](https://github.com/oakbound) | [Oakbound Studio](https://www.mightylancergames.co.uk/collections/oakbound-studio) already uses the distinctive word for miniature games. |
| Oakledger | .com, .org | No match | [Oak Ledger](https://oakledger.com/) provides accounting services. The name reinforces that existing association. |
| Oakstrand | .com | No match | [Oakstrand Realty](https://oakstrand.com/) uses the same word. |
| Everbranch | .com, .org, .app | [Match](https://github.com/everbranch) | [Apple](https://apps.apple.com/us/app/everbranch/id6789453147) and [Google Play](https://play.google.com/store/apps/details?id=com.everbranch.app) returned exact titles. A [family tree listing](https://firstsited.com/launch/i2dtmkce/everbranch-your-familys-story-beautifully-kept) is a secondary lead only. |
| Kindred Oak | .com, .org | No match | [Kindred Oak Farm](https://kindredoakfarm.com/about/) and [Kindred Oak Counseling](https://www.kindredoakcounseling.com/about-me) share the phrase. |

On the review date, use lowercase names without spaces as slugs.
The registry domain endpoints at Verisign, Public Interest Registry and
Google returned 200 for the listed registrations and 404 otherwise.
Public lookups returned 404 for all nine at GitHub repositories
`oakoss/<slug>`, npm packages `<slug>` and `@oakoss/<slug>`, and Docker Hub
repositories `oakoss/<slug>`. A GitHub account match is separate from
a repository inside Oakoss. Bluesky resolveHandle could not resolve any
`<slug>.bsky.social`. Other social handles remain unconfirmed. Negative
lookups do not establish availability, ownership or publishing rights.

US Apple software searches and Google Play app searches used compact
slugs and compared returned titles after removing punctuation and spaces.
Only Everbranch matched. The Play parser extracted no titles for Folkledger
or Kithfolio, so both Play results are inconclusive. Check spaced variants
and regional stores again before launch.

## Brand architecture and visual expansion

Use one display name in the invitation, installed app and report credit.
Keep the short lowercase slug for GitHub, CLI and service names. The
labels below are test strings, with no package or domain reservations.

| Display and documentation | Repository | Command example | Visual judgment |
| --- | --- | --- | --- |
| Folkledger Docs | oakoss/folkledger | `folkledger mcp` | The open book and branching oak suggest records and family. Use one leaf at 16 px. |
| Gleanfield Docs | oakoss/gleanfield | `gleanfield mcp` | A gathered stalk gives warmth but also suggests farming. |
| Kinstrand Docs | oakoss/kinstrand | `kinstrand mcp` | Interwoven lines stand out in a dark header. Check the DNA association. |
| Kithfolio Docs | oakoss/kithfolio | `kithfolio mcp` | An oak bookmark works well on a book cover. The invitation may sound like a portfolio service. |
| Oakbound Docs | oakoss/oakbound | `oakbound mcp` | A bound book survives reduction. Family links are less obvious. |
| Oakledger Docs | oakoss/oakledger | `oakledger mcp` | A leaf and ruled page read like office stationery. |
| Oakstrand Docs | oakoss/oakstrand | `oakstrand mcp` | Woven stems lose separation at small sizes. |
| Everbranch Docs | oakoss/everbranch | `everbranch mcp` | Branch nodes suggest a tree but also a software repository. |
| Kindred Oak Docs | oakoss/kindredoak | `kindredoak mcp` | The figures emphasize family. The display name loses its space in technical names. |

Open *Oak & ancestry · Naming study 02* in the local Bell design lab.
The monochrome board holds type constant across all nine with 32, 24
and 16 px marks. The four candidates with lower observed competitive
overlap share a second board with reversed wordmarks and app icons.
Each has a dark Bell research screen, a printed family history cover and
a private invitation. Doop reported zero problems for ten design frames.
Local Chrome measured 1,000 × 740 for each print and email pair and
1,000 × 530 for each dark screen without document overflow. These static
mockups do not demonstrate accessibility, mail delivery or print fidelity.

## Matched comparison after review

Fable had seen the recommendation before ranking the names. Its preference
for Folkledger and suggestion to reopen Oakbound are informed review,
not blind recognition evidence. The first two color studies varied palette,
type and name together. Their research screens use the [alternative navigation](0079-user-journeys.md#proposed-screen-architecture).
The second study’s invitation omitted the product name.

Study 03 in the same Doop canvas holds Georgia, forest, parchment, gold,
layout and copy constant. Compare the words alone in the offline gallery
before adding the marks. Oakbound uses the closed volume. Kinstrand returns
to its earlier woven lines because the sprig suggested a medical emblem
to the reviewer. The new invitations say “Jo invited you to [name].”
The screens use [Home, Tree, Research, Sources and Family](0076-release-review.md#4-organize-navigation-around-tasks).
The marks still vary and the gallery order is fixed. Use these screens
to judge presentation, not to measure unaided name preference.

Doop reported zero problems across seven new frames. Chrome found
accessible labels on 27, 88 and 30 inline SVGs in the three galleries
after the label corrections. Screen reader behavior remains untested.

The base accent against its own ink gives the first ratio below. Chrome
computed different SVG colors in the second study’s dark research headers.
The second ratio uses the rendered accent against the header background,
calculated from [relative luminance](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html).
Keep the light variants on dark surfaces. This checks individual pairs only.

| Candidate | Base pair | Header accent on ink | Header ratio |
| --- | --- | --- | --- |
| Folkledger | 3.29 | #eec37c on #153f32 | 7.12 |
| Gleanfield | 1.81 | #ffd18a on #494f29 | 6.06 |
| Kinstrand | 2.64 | #80e2cb on #273266 | 7.88 |
| Kithfolio | 2.24 | #f6ae88 on #54283e | 6.47 |

## Blind recognition remains unmeasured

Use the separate offline first-impressions file before showing the
comparison. The participant chooses names or symbols. Only item order
is shuffled. Assign the set separately if comparing groups.
Show all nine in random order, without the organization, tagline or
product category. Ask what the product does, then collect unaided recall.
Use a separate group for hearing and spelling. Read each name once
without showing the spelling. Record exact spelling, family-history
recognition and false expectations such as accounting, agriculture or
DNA testing. Compare relatives and experienced researchers separately.

Both form paths were exercised with synthetic responses. Each produced
nine entries and a recall answer, with no network requests observed.
The participant chooses whether to save a local file. Nobody was
contacted and no human recognition results are available.

For a first spoken pilot, read the three names once each to about ten
unfamiliar listeners. Rotate the order. Ask what each does and how to
spell it before showing any artwork or giving examples. Ask for recall
after a distraction. Four accounting guesses in ten would justify a closer
look at Oakbound. Compare its own misreadings and spelling errors before
switching. This proposed trigger is a discussion aid, not a decision rule.
Native-speaker reactions and trademark clearance remain open.
