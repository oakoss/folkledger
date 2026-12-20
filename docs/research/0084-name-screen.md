# Nine names for a family research application

- Date: 2026-12-19
- Status: [Folkledger and the Heritage identity adopted](../adrs/0028-design-system.md#folkledger-identity). Domain selection and legal clearance remain open.
- Related: [First identity trial](0083-doop-trial.md#three-visual-identities) and [design system](../adrs/0028-design-system.md)

**Decision.** Use Folkledger with the Heritage visual identity, forest
green (`#153E34`), custom serif lettering and the simplified oak favicon.
The [final comparison](#folkledger-study-06) paired the name with the
open oak. Earlier names, palettes and icons document the exploration.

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

## Preliminary trademark screen

19 December 2026. Start with US word marks because the intended markets
are unspecified. The [USPTO search](https://tmsearch.uspto.gov/) returned
“No results found” for each of `CM:folkledger`, `CM:oakbound` and
`CM:kinstrand` and for `CM:("folk ledger" OR "oak bound" OR "kin strand")`.
These searches included live and dead records without a class restriction.
As a positive control, `CM:kinstr` returned serial 79258109.

Following the [federal search guidance](https://www.uspto.gov/trademarks/search/federal-trademark-searching),
I also checked spelling variants, shared terms and related services.
These sample queries show how to repeat the broader checks. Counts include
unrelated matches and do not measure risk.

```text
CM:(/.*(folk|folc|folks|foke|folk[s]?|folke|folkz)(ledg|leg|ledj).*/ OR (/.*folk.*/ AND /.*ledg.*/))
CM:(/.*(oak|oke|oake|oakley)(boun|bon|boo).*/ OR (/.*oak.*/ AND /.*bound.*/))
CM:(/.*(kin|kyn|kinn|kins|kind)str.*/ OR (/.*kin.*/ AND /.*strand.*/))
CM:(folk OR ledger OR strand OR bound OR oak) AND LD:true AND GS:(genealogy OR genealogical OR ancestry OR "family history" OR "family tree")
```

The queries returned 0, 14, 31 and 6 records respectively. I reviewed
the names and selected records, not every file history. A follow-up
lookup of serial 98836590 failed. The [secondary listing](https://trademarks.justia.com/988/36/kinstron-98836590.html)
describes sporting goods. Assess [similarity and related goods together](https://www.uspto.gov/trademarks/search/likelihood-confusion).

### Folkledger

Keep first for testing. The closest meaning found was
[PEOPLELEDGER](https://tsdr.uspto.gov/#caseNumber=99842337&caseSearchType=US_APPLICATION&caseType=DEFAULT&searchType=statusSearch), a pending HR software application.
[FOLK](https://tsdr.uspto.gov/#caseNumber=98792105&caseSearchType=US_APPLICATION&caseType=DEFAULT&searchType=statusSearch) covers fiction and publishing.
[Family Tree Explorer](https://explorefamilytree.com/views/family-ledger)
uses Family Ledger for a population report. That is a feature name in the
same field. None of these uses the whole proposed name. Revisit publishing
overlap if offering books under the brand.

### Oakbound

Keep second. [Oakbound Studio](https://oakbound.co.uk/product/deepwood-shadows-rulebook/)
sells game books and [Oakbound Quest](https://www.xbox.com/en-US/games/store/oakbound-quest/9P82QTC4PLRX)
appears in the US Xbox store. Both use the full word outside genealogy.
The pending [EVERBOUND](https://tsdr.uspto.gov/#caseNumber=99680464&caseSearchType=US_APPLICATION&caseType=DEFAULT&searchType=statusSearch) and [TELLBOUND](https://tsdr.uspto.gov/#caseNumber=50246174&caseSearchType=US_APPLICATION&caseType=DEFAULT&searchType=statusSearch)
applications share only the ending but concern memory books and family
history publishing. Distinguish these leads from an exact federal match.

### Kinstrand

Keep third. [KINSTR](https://tsdr.uspto.gov/#caseNumber=79258109&caseSearchType=US_APPLICATION&caseType=DEFAULT&searchType=statusSearch) covered DNA kinship software
and manuals. USPTO status and TSDR both show US registration 6050131
cancelled on 27 November 2026 over a Section 71 declaration. That changes
the US registration evidence, leaving continued use unresolved.
[Canada lists KINSTR as registered](https://ised-isde.canada.ca/cipo/trademark-search/pdf/1929559?lang=eng)
under TMA1147417 for goods including kinship analysis software. The shared
opening and possible later genetics work warrant review. The closer spelling
[KINSTRA](https://tsdr.uspto.gov/#caseNumber=99273132&caseSearchType=US_APPLICATION&caseType=DEFAULT&searchType=statusSearch) covers fitness training.

### Folkledger follow-up

19 December 2026. The follow-up tested the word and symbol separately.
Louisiana and the other jurisdictions are samples. They do not establish
launch markets or clearance.

| Registry | Observed result for Folkledger and Folk Ledger |
| --- | --- |
| [Louisiana](https://coraweb.sos.la.gov/CommercialSearch/CommercialSearch.aspx) | Both searches and the Ancestry control returned a reCAPTCHA error. No result established. The [state instructions](https://www.sos.la.gov/media/hinhlubq/search-instructions.htm) include trade names, trademarks and service marks. The [office offers a preliminary check by phone](https://www.sos.la.gov/business-services/frequently-asked-questions). |
| [Utah](https://secure.utah.gov/trademark/search/index.html) | Neither showed a record row. The counter said “1-0 of 1”, so treat this as inconclusive. Ancestry returned two rows. |
| [WIPO](https://branddb.wipo.int/en/quicksearch) | Match exact expression returned no results for either spelling and 68 for Ancestry. The default spaced query returned 3,014 results including Ledger alone. |
| [Australia](https://search.ipaustralia.gov.au/trademarks/search/quick) | Quick search returned zero for each and 54 for Ancestry. |

WIPO phonetic search found pending US [FLAGLEDGER](https://tsdr.uspto.gov/#caseNumber=50012625&caseSearchType=US_APPLICATION&caseType=DEFAULT&searchType=statusSearch)
for financial and business risk services. Fuzzy search returned four hits
including FlowLedger in the UK and Germany. Repeat attempts failed before
I could verify the full list. Recheck those records. UK and Canadian
national searches were blocked. TMview gave no usable results.

Quoted web searches for the joined, spaced, hyphenated and plural forms,
including Louisiana and genealogy queries, surfaced no clear same-name
operator. [UK company search](https://find-and-update.company-information.service.gov.uk/search/companies?q=folkledger)
returned no joined match. A [FlowLedger finance app](https://play.google.com/store/apps/details?id=com.flowledger.app)
reinforces the possible accounting association. Company listings and
indexed pages miss local and unregistered uses. Check local directories
and actual use in launch markets as part of clearance.

### Book and oak drawing

I reviewed USPTO result thumbnails using [plant](https://tmdesigncodes.uspto.gov/category/05)
and [book](https://tmdesigncodes.uspto.gov/category/20) codes.

| Search | Drawings |
| --- | ---: |
| `DC:200505 AND DC:050302` | 13 |
| `DC:200505 AND DC:050102 AND LD:true AND IC:(009 OR 042 OR 045)` | 14 |
| `DC:200505 AND DC:050102 AND GS:(genealogy OR genealogical OR ancestry OR "family history" OR "family tree")` | 2 |

The [ROOTLY AI application](https://tsdr.uspto.gov/#caseNumber=50016640&caseSearchType=US_APPLICATION&caseType=DEFAULT&searchType=statusSearch)
describes a plant growing from an open book alongside the name. The
[record for serial 50016640](https://trademarks.justia.com/500/16/rootly-50016640.html)
also covers software. Review the shared plant and book composition
especially when the wordmark is absent. Differences in product purpose
do not settle the question.
[My Living Eulogy](https://tsdr.uspto.gov/#caseNumber=97824267&caseSearchType=US_APPLICATION&caseType=DEFAULT&searchType=statusSearch) has a registered tree and book
drawing for website services. The [US Green Building Council](https://tsdr.uspto.gov/#caseNumber=77199039&caseSearchType=US_APPLICATION&caseType=DEFAULT&searchType=statusSearch)
oak and book application and both genealogy results showed abandonment.
That does not resolve current use.

The early single leaf lost the three-leaf silhouette. [Study 06](#folkledger-study-06)
tested a simplified oak instead. This sample excludes other design codes
and foreign artwork. Review the adopted word and drawing with counsel
in the intended markets.

## Brand architecture and visual expansion

Use one display name in the invitation, installed app and report credit.
Keep the short lowercase slug for GitHub, CLI and service names. The
labels below are test strings, with no package or domain reservations.

| Display and documentation | Repository | Command example | Visual judgment |
| --- | --- | --- | --- |
| Folkledger Docs | oakoss/folkledger | `folkledger mcp` | The early single-leaf trial preceded the adopted simplified oak. |
| Gleanfield Docs | oakoss/gleanfield | `gleanfield mcp` | A gathered stalk gives warmth but also suggests farming. |
| Kinstrand Docs | oakoss/kinstrand | `kinstrand mcp` | Interwoven lines stand out in a dark header. Check the DNA association. |
| Kithfolio Docs | oakoss/kithfolio | `kithfolio mcp` | An oak bookmark works well on a book cover. The invitation may sound like a portfolio service. |
| Oakbound Docs | oakoss/oakbound | `oakbound mcp` | A bound book survives reduction. Family links are less obvious. |
| Oakledger Docs | oakoss/oakledger | `oakledger mcp` | A leaf and ruled page read like office stationery. |
| Oakstrand Docs | oakoss/oakstrand | `oakstrand mcp` | Woven stems lose separation at small sizes. |
| Everbranch Docs | oakoss/everbranch | `everbranch mcp` | Branch nodes suggest a tree but also a software repository. |
| Kindred Oak Docs | oakoss/kindredoak | `kindredoak mcp` | The figures emphasize family. The display name loses its space in technical names. |

The Bell design lab includes *Oak & ancestry · Naming study 02*.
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

## Four Folkledger directions

Study 04 holds the working name constant. The separate Doop canvas
*Folkledger · Four identity directions* contains an overview, a one-color
comparison and four pairs of application and phone examples. Each pair
shows the same fictional Bell family history cover, unresolved census
question and invitation. The invitation is a static design example.
The primary Bell prototype remains separate.

| Direction | Idea | Design review | Paper on ink | Accent on ink |
| --- | --- | --- | ---: | ---: |
| Heritage | Open book and branching oak, Source Serif 4 | Strongest connection to family records. The small version loses the canopy. | 10.42 | 6.28 |
| Modern | Two people connected by a continuous line, lowercase Inter | Quiet in the workspace. The symbol may suggest a link or route. | 11.42 | 9.44 |
| Editorial | Reference star and italic second half, Source Serif 4 | Suits a printed history. The symbol alone gives little clue to the subject. | 14.68 | 7.05 |
| Monogram | Folded bookmark forming an F, Inter | Clearest initial at small sizes. The letter alone carries little family meaning. | 10.81 | 9.42 |

Ratios use the flat palette values in each signature study. They cover
two color pairs per direction. The monochrome board holds the wordmark
constant beside each symbol and shows 48, 32, 24 and 16 px samples.
The two smallest sizes use simplified artwork. Judge them at 100% zoom.

After adjusting the cover angle and title spacing, Doop reported zero
layout problems across ten frames. The local gallery loaded all ten
exports without page overflow at 320, 390 and 1440 px. All 16 standalone
SVGs parsed. These checks do not measure recognition or legal clearance.
Heritage and Monogram advanced to comparisons at tab size, on a cover
and in an invitation.

## Identity skill review

19 December 2026. The initial review used temporary
checkouts and the existing Study 04 exports. `npx skills add` with each local
path and `--list` reported one skill per candidate. Discovery does not prove
that Codex will load it automatically. None provides a Doop connector.
Keep the existing Oakoss Brand Designer for identity systems, Icon Design
for interface symbols and the project skills for presentation, critique,
genealogy, wording and web behavior.

### Logo Design

**Installed with owner approval.** Study 05 used the local
[v1.4.5 lite release](https://github.com/kaankiziltug/logo-design-skill/releases/tag/v1.4.5).
The [instructions](https://github.com/kaankiziltug/logo-design-skill/blob/734090317a2155c5bf1ae8bd4cc85c6848a0128f/skills/logo-design/SKILL.md)
repeat discovery, variants, optical review and presentation. Python
geometry checks and pixel previews add value beyond the current workflow.
The ignored directory `.agents/skills/logo-design` includes the two notices
linked below. `npx skills list` reported `logo-design`.

The [MIT license](https://github.com/kaankiziltug/logo-design-skill/blob/734090317a2155c5bf1ae8bd4cc85c6848a0128f/LICENSE)
excludes the [1,432 reference logos](https://github.com/kaankiziltug/logo-design-skill/blob/9e92d677c1c4b971c13f492d62d81a3de7d27442/TRADEMARKS.md)
in the full checkout. The lite ZIP contained catalog metadata and no
SVGs. Its SHA-256 matched the publisher's release digest
`d852505386c460de4b9891a96b85dfc433f74f7a0ad25fb5a40910df355fb95b`.
Keep the license and trademark notice alongside it because both were
absent from the ZIP. Do not import the reference library into the project.

- `preview_sheet.py` produced a four-mark sheet with zero reference logos.
  Chromium painted all 24 canvases offline with no HTTP requests.
- `svg_audit.py` flagged the folded F's unequal horizontal margins and
  the modern mark's strokes. Check optical balance and reproduction by eye.
  The audit reported black on all 16 SVGs. An explicit green circle
  returned `#123f34` while the same fill via `currentColor` returned
  `#000000`. Chrome resolved the four actual primary colors correctly.
  Use browser colors and accessible names for review. Missing SVG titles
  alone do not establish that these labeled marks lack accessible names.
- In the full checkout, `export_variants.py` produced five Heritage SVGs.
  The white and black variants rendered as requested. The square wrapper
  dropped the root accessible label. Check the embedding context on export.

### SVG Logo Designer

**Skip.** The [skill](https://github.com/rknall/claude-skills/tree/ca7fbd0e07f824b119030f323da3409bc779f9bc/svg-logo-designer)
covers SVG examples, alternate layouts, color, clear space and handoff
already covered by Brand Designer. The target has two Markdown files
and no automated checks. The example Inkscape command produced a 1000 px
PNG on 1.4.4 with a deprecated export option warning. The spaced name
differs from the [standard directory naming rules](https://agentskills.io/specification).
The README describes Claude Code use. No explicit permission for Codex
reuse or redistribution was found.

### Brand Strategy

**Defer.** The [MIT-licensed](https://github.com/arnabbagxd/brand-building-skills/blob/4a0a8b5b7a0f64bf0fc551978a18a591670a5223/LICENSE)
[agency workflow](https://github.com/arnabbagxd/brand-building-skills/tree/4a0a8b5b7a0f64bf0fc551978a18a591670a5223/skills/brand-strategy)
adds competitor mapping and positioning. Its 18 questions and 12 report
sections overlap the product brief, naming research and voice guidance.
The three example evaluations cover the intake workflow. They do not
test recognition. Inferring missing audience details would weaken our
blind test. Revisit for launch positioning if needed.

## Folkledger Study 05

**Shortlist.** The owner advanced Heritage and Monogram. Modern and
Editorial remain comparison material.
A separate Doop canvas keeps Study 04 intact.
Compare the four color treatments with the one-ink sheet first. Then
compare covers, compact and wide research views and icons in the three
application boards. The screens are fictional identity specimens.

- **Heritage.** The open oak joins the trunk to the book gutter. The
  leaf and folio has fewer cuts but loses the branching family cue.
- **Monogram.** The folded F pairs a diagonal cut with a bookmark tail.
  A lower flourish read like a third arm during review. Moving the curve
  into the stem keeps the alternative legible but less distinctive.
- **Modern.** Two endpoints share a heavier continuous curve. The
  lowercase name helps distinguish the mark from an abstract link.
- **Editorial.** Eight turning shapes surround an open center. The
  ornament suits reports but could suggest loading in the app.

Recommend testing the open oak and folded F first. At 16 px the oak's
branches compress and the F's fold is easy to miss. Ask what people see
before showing the name. Compare recall after showing the cover.
The nine-name exercise below predates these marks. For the finalists,
alternate which symbol appears first. Hold lettering, size and color
constant, then swap palettes. Check whether the adjacent F and Folkledger
read as a repeated initial. Test each symbol among other app icons after
a delay and screen similar logos separately from the name.

Doop inspection returned zero problems on each of five frames. The five
PNG downloads matched the hosted captures byte for byte. After adjusting
angles and adding titles, `svg_audit.py` reported 100/100 for each of six
single-color SVGs. This heuristic covers geometry and markup. The
`preview_sheet.py` output and 16, 24, 32 and 48 px comparisons support
visual review. Recognition and accessibility still need human testing.

### Additional GitHub candidates

Source review only. Keep the current installation.

- [Design the Mark](https://github.com/wastedcode/truecast/tree/985fe561163bb91fc564cc0d66723d6e6cb7e6ca/personas/brand-designer/core/skills/design-the-mark)
  offers the most useful next step after selection, drawing distinctive
  letters and checking their spacing. Its workflow assumes a separate
  distinctiveness test. [Optical Kerning and Pairs](https://github.com/x3allamerican/design-skills/tree/1933a88e96d1901f944c74eedc07ae7ad71e053f/skills/optical-kerning-and-pairs)
  is a narrower spacing reference.
- [Brand Identity](https://github.com/rampstackco/claude-skills/tree/9d281db6e7a5c4a0084ba89c91633a07f5f7e42b/skills/brand-identity)
  and [Design Principles](https://github.com/zstvns/design-skills/tree/f873aab7a63638c17e37c96ce326e77315ab43af/skills/design-principles)
  overlap existing identity, hierarchy and critique guidance.
- [Wordmark Logo](https://github.com/pennydevilliers/skills-repository-/tree/1bc06c8358063ad9d7f994cf2cd8c4c95f536b13/skills/wordmark-logo)
  prioritizes lettering. [Brand Equity](https://github.com/EveryInc/Marketing-OS/tree/8d09c624a9a7123b44a70a028b6b0041b049e14f/marketing-science/brand-equity)
  depends on a wider marketing workflow. Reuse terms were unconfirmed
  for both.

## Folkledger Study 06

**Adopted.** The open oak connects family relationships with records.
The folded F was clearer at small sizes but repeated the initial beside
the name and lost its fold when simplified. Check whether people mistake
the oak for a school or library during recognition testing.

- **Lettering and color.** Both use the same Source Serif 4 outlines,
  a redrawn F with a curved foot and adjusted spacing. Compare close and
  wide spacing in black, then identical white marks on forest and plum.
  The oak sits naturally beside the name. A second F can look repetitive.
- **Small sizes.** At 16, 20 and 24 px compare the reduced branches and
  continuous F against their originals. The F has a clearer silhouette
  but loses its fold. Keep the full drawings at 32, 48 and 72 px.
- **Applications and longevity.** Compare invitation, report and research
  layouts, then oral histories, maps and an archive. The book can suggest
  records across formats. The F depends more on knowing the name. These
  are mockups. Physical printing, installed icons and long-term familiarity
  remain untested.
- **Recognition and recall.** Show the standalone offline test before
  the Doop boards. Alternate oak first and F first. Ask for descriptions
  after five unrelated minutes before showing either again. Both orders
  completed in Chrome with no network requests observed. No participant
  results exist. The earlier nine-name test uses different artwork.

All six frames passed Doop layout inspection. The PNGs matched the hosted
captures. The four symbol SVGs scored 100/100 in the geometry heuristic.
This does not establish recognition or accessibility.

### Favicon contrast follow-up

The [small oak](../design/identity/oak-small.svg) keeps the forest silhouette
on a rounded white background. A transparent version using a dark-mode
media query retained green in the Firefox image test. The fixed
background preserved solid green and white pixels at 16, 20 and 24 px
under light and dark emulation in Chromium, Firefox and WebKit. This
was an SVG image test. Inspect actual browser tabs and installed icons
before treating the small-size review as complete.

### US visual screen

19 December 2026. The [USPTO search](https://tmsearch.uspto.gov/) returned
the following live records. The description control
`SN:88505545 AND DE:bookmark` found Foreword. Search terms alone miss
designs, so I also checked [design codes](https://www.uspto.gov/trademarks/search/design-search-codes)
for a rounded tree with an open book and an F in the category that
includes bookmarks.

| Query | Results |
| --- | ---: |
| `DE:("open book" AND tree) AND LD:true AND IC:(009 OR 042)` | 7 |
| `DC:050102 AND DC:200505 AND LD:true AND IC:(009 OR 042)` | 8 |
| `DE:("letter F" AND bookmark) AND LD:true` | 1 |
| `DE:("letter F" AND ribbon) AND LD:true AND IC:(009 OR 042)` | 7 |
| `DC:200125 AND CM:F AND LD:true` | 3 |

I compared 23 distinct drawings after removing duplicate serials.
[Tyndale](https://tsdr.uspto.gov/#caseNumber=99171674&caseSearchType=US_APPLICATION&caseType=DEFAULT&searchType=statusSearch)
uses a geometric tree over a V for publications.
[ROOTLY AI](https://tsdr.uspto.gov/#caseNumber=50016640&caseSearchType=US_APPLICATION&caseType=DEFAULT&searchType=statusSearch)
also combines a growing plant and an open book for software. The shared
motif warrants specific clearance review before relying on the design.
Heritage relies on its solid canopy, branching cutout and separated pages.
[Foreword](https://tsdr.uspto.gov/#caseNumber=88505545&caseSearchType=US_APPLICATION&caseType=DEFAULT&searchType=statusSearch)
places a white F inside a horizontal bookmark for consulting and training.
Monogram builds the bookmark into the vertical serif letter itself.

Neither drawing was an exact match in the sample. The searches are
asymmetric and counts cannot rank risk. This was a manual comparison
without uploading artwork. It does not clear either mark, unregistered
uses, other markets or related services outside the filters.

The [Escondido Public Library genealogy packet](https://library.escondido.org/DocumentCenter/View/4422/Genealogy-Forms-English-PDF#page=1)
also pairs a tree with an open book. This example is separate from the
federal sample.

## Bell fixture differences

The hosted identity studies now use the [Bell desk](0083-doop-trial.md#interactive-bell-prototype)
fixture. Earlier exports can contain the following differences.

| Study | Original finding | Hosted correction |
| --- | --- | --- |
| 04 | Four research layouts used 1871 and 1874. Four invitations made Jo the approver. | Updated the dates and made Sam the inviter and approver. |
| 05 | Three comparison boards used 1884 and 1887. | Updated the dates, identified each cousin by parent and showed all five destinations. |
| 06 | Applications repeated 1884 and 1887 and made Jo the inviter. | Updated the dates, made Sam the inviter and showed all five destinations. |

For new screens use 1891 for Ruth’s son, 1893 for Henry’s son and age 19
for the census entry. Keep the address unresolved. Jo may annotate Print
04 only. Use a separate authorized inviter or approver in examples.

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

For a Folkledger-only pilot, use a separate group. Track accounting
associations without prompting participants. The offline
`impressions.html` offers English, Spanish, French and German drafts.
In the listening path say “FOHK-led-jer” once without spelling it.
The reading path asks for associations and pronunciation. Both collect
a purpose guess and delayed recall before showing the symbol. Compare the
answers before and after the symbol within each path. Ask native speakers
about local meanings and awkward sounds without suggesting examples.

Chrome exercised all eight paths at 360 px with synthetic answers and
downloaded responses. No HTTP requests were observed. Inserting the name
early into the listening path made the disclosure check fail. This tests
the form only. Translation quality, human reactions and clearance are open.
