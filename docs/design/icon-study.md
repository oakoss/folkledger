# Choosing icons for Folkledger

20 December 2026 UTC · [Accepted in A28](../adrs/0028-design-system.md#interface-icons).
The owner selected **Tabler as Folkledger's sole icon library**.
The earlier trials below explain how the recommendation changed.

The [optical-size follow-up](pierre-trials.md#1-icon-candidates) compares
Pierre's redesigned icons with three finalists using eight shared roles.

The [final Doop comparison](#tabler-and-nodo-linear) supports Tabler
alone. Verify generated controls against [S28.3](../specs/experience.md#s28).
Tabler led the [six-screen comparison](#six-screen-doop-comparison).
The initial symbol review favored Phosphor. Its open book,
square quotation marks and sideways tree suit the desk. Tabler has a
stronger history arrow and a compact vertical tree. Its smaller sample
also makes it attractive for an offline shell. Hugeicons deserves a look
for its person-based hierarchy. At 16 px the details compete, and the
tested privacy symbol looks like a keyhole without the familiar padlock.

Keep the oak as the identity. Use Tabler for interface actions. Aim for
20 px beside labels, 16 px in dense metadata and 24 px in mobile controls
with larger hit areas. Pair the tree and citation symbols with words.
An icon cannot communicate evidence quality or authorize an action.
Mirror navigation by reading direction and review historical timelines
separately. Keep icons local and decorative SVGs hidden from assistive
technology. Give icon-only controls a translated accessible name.

## Five React trials

Oakoss UI's local mappings at 057a6ad in `packages/ui/src/components/icons.tsx`
made these the lowest-effort candidates. Each package exported all 25
mapped names in an ESM check. Separately, ten actions per family rendered
to static SVG through React DOM 19.3.1. Only Phosphor went through the
[Storybook and Doop trial](../dependencies/version-review.md#browser-and-component-trial).
The comparison uses default weights. No family has user-test results.

| React package | Version | Ten exports, gzip bytes | Notice or condition |
| --- | --- | ---: | --- |
| [Lucide](https://github.com/lucide-icons/lucide/blob/main/LICENSE) | 1.94.0 | 2,755 | Retain ISC and applicable Feather MIT notices |
| [Phosphor](https://github.com/phosphor-icons/react) | 2.1.10 | 6,739 | MIT |
| [Tabler](https://github.com/tabler/tabler-icons) | 3.60.0 | 1,380 | MIT |
| [Hugeicons](https://github.com/hugeicons/hugeicons) | React 1.1.11 + free core 4.5.0 | 2,964 | Both installed packages declare MIT |
| [Remix](https://github.com/Remix-Design/RemixIcon/blob/master/License) | 4.9.0 | 1,972 | Review custom license before redistributing assets or a kit |

The ten roles were person, family, tree, sources, search, cite, edit,
history, private and back. For repeatability, use the following named
exports in that order. Re-export them from each package in a separate
entry, adding HugeiconsIcon from @hugeicons/react to the free core entry.
Bundle with esbuild 0.28.2, browser ESM, minification, React and React DOM
external, then gzip the output with Node 26.15.1. This measures a tiny
library entry. It excludes route splitting, hydration and real interactions.

- lucide-react — `UserRound`, `Users`, `Network`, `BookOpen`, `Search`, `Quote`, `Pencil`, `History`, `Lock`, `ArrowLeft`
- @phosphor-icons/react — `UserIcon`, `UsersIcon`, `TreeStructureIcon`, `BookOpenIcon`, `MagnifyingGlassIcon`, `QuotesIcon`, `PencilIcon`, `ClockCounterClockwiseIcon`, `LockKeyIcon`, `ArrowLeftIcon`
- @tabler/icons-react — `IconUser`, `IconUsers`, `IconSitemap`, `IconBook`, `IconSearch`, `IconQuote`, `IconPencil`, `IconHistory`, `IconLock`, `IconArrowLeft`
- @hugeicons/core-free-icons — `UserIcon`, `UserGroupIcon`, `HierarchyIcon`, `BookOpenIcon`, `Search01Icon`, `QuoteIcon`, `PencilIcon`, `HistoryIcon`, `LockIcon`, `ArrowLeft02Icon`
- @remixicon/react — `RiUserLine`, `RiGroupLine`, `RiNodeTree`, `RiBookOpenLine`, `RiSearchLine`, `RiDoubleQuotesL`, `RiPencilLine`, `RiHistoryLine`, `RiLockLine`, `RiArrowLeftLine`

## Screening the full list

The [Inspireca article](https://inspireca.design/blog/best-free-icon-libraries-for-ui-ux-designers)
supplies the 25 entries and the initial license screen. The five above
had package checks. The other twenty received a design and fit review
only. Verify exact asset licenses before adoption.

| Entry | Assessment |
| --- | --- |
| 1. Lucide | Useful baseline. Familiar shapes offer little distinction here. |
| 2. Tabler | Finalist for density, strong tree and low transfer cost. |
| 3. Feather | Shares much of Lucide's outline vocabulary. |
| 4. [Iconoir](https://iconoir.com/) | Distinctive light outlines. First outside candidate if a custom mapping is worthwhile. |
| 5. Akar | Simple outlines. Check specialized record and relationship coverage before mapping. |
| 6. Hugeicons Free | Strong family metaphor. Check the free subset for every new action. |
| 7. Lineicons Basic | Review limits on repackaging before sharing a design library. |
| 8. Phosphor | First choice for editorial shapes and selectable weights. Largest measured sample. |
| 9. Heroicons | Small optical sizes merit a look if dense tables dominate. |
| 10. Remix | Clear solid quotes. Custom terms add review work for a reusable kit. |
| 11. Boxicons | Mixed icon, font and code terms complicate distribution. |
| 12. Font Awesome Free | Broad vocabulary. Heavier visual emphasis and attribution handling. |
| 13. Eva | Useful paired states with less benefit for documentary actions. |
| 14. MingCute | Friendly silhouettes. Test detailed shapes before shrinking to metadata size. |
| 15. Material Symbols | Variable optical sizes. Strong association with Google's interface language. |
| 16. [Fluent](https://github.com/microsoft/fluentui-system-icons) | Useful optical variants and friendly curves. Additional mapping work. |
| 17. Carbon | Strong for technical tables. More angular than the family workspace. |
| 18. Octicons | Good history and branching vocabulary. Branches may suggest software revisions. |
| 19. Radix | Good 15 px controls. Limited appeal as the only family across screen sizes. |
| 20. Bootstrap | Practical 16 px baseline. Modest visual differentiation. |
| 21. Ionicons | Good mobile controls. Desktop research tools need separate coverage checks. |
| 22. Material Design Icons | Broad fallback catalog. Check stylistic consistency across contributors. |
| 23. Simple Icons | Reserve for approved provider branding with trademark checks. |
| 24. Iconify | Discovery and local extraction option. Each underlying set has its own terms. |
| 25. Streamline open sets | Interesting editorial alternatives. Check the specific credit and link requirements. |

The article discusses SF Symbols separately. Keep it outside the cross-platform
web shortlist. Lucide served as the comparison baseline.

## Six-screen Doop comparison

20 December 2026 UTC · Initial comparison. **Tabler at its default
stroke** is the strongest fit for the working desk. The earlier
preference for Phosphor came from isolated symbols. In context the
vertical hierarchy matches the actual pedigree, while small metadata
and navigation marks carry more weight than Phosphor Regular. Bold
gives clear silhouettes but competes with names and supporting text.

Open *Folkledger · Icon comparison* in the Bell design lab. Pages 01–06
each have desktop frames above phone frames. Read each row left to right
as Phosphor Regular, Phosphor Bold and Tabler. Inspect at 100% zoom.

| Page | What changed the assessment |
| --- | --- |
| 01 Home | Regular keeps the recent list quiet. Tabler makes the photo and navigation marks clearer on the phone. |
| 02 Family tree | Tabler's Sitemap echoes Rose above the two branches. Both Phosphor trees run sideways. |
| 03 Person timeline | Tabler separates the family silhouettes from the names. Bold gives repeated chevrons more emphasis than needed. |
| 04 Compare cousins | Regular is comfortable beside the census type. Tabler's Quote matches the closing-quote metaphor better than its paired Quotes symbol. |
| 05 Sources | Tabler's photo outline reads well beside View original. All variants leave the print as the focus. |
| 06 Family review | Bold makes the privacy lock conspicuous. Tabler keeps it clear without making the unchanged-access row dominate. Retain the words. |

The static study used the fictional [Bell desk](../research/0083-doop-trial.md#bell-research-desk).
Copy the 15 tokens, preserve the wordmark, census and illustration and
isolate the three icon-bearing shared controls by family. Replace only
the action glyphs, retaining each box, color and text. Omit prototype
navigation to keep the three variants independent. Leave the original
prototype and shared library untouched.

The comparison used 22 roles. Pair Phosphor and Tabler exports in
this order, omitting Phosphor's Icon suffix and Tabler's Icon prefix.

- House/Home, TreeStructure/Sitemap, MagnifyingGlass/Search, Folder/Folder,
  Users/Users, Bell/Bell, Question/HelpCircle, Lock/Lock, Plus/Plus
- ArrowRight/ArrowRight, FileText/FileText, CaretRight/ChevronRight,
  Image/Photo, Check/Check, ListBullets/List, Eye/Eye, Clock/Clock
- List/Menu2, MapPin/MapPin, Minus/Minus, CornersOut/Maximize, Quotes/Quote

Using the package versions and esbuild settings above, bundle one exported
array of React elements per variant with explicit Phosphor weight or
default Tabler props. Node gzip measured 11,863 bytes for Regular,
11,865 for Bold and 2,100 for Tabler. These are separate samples.
Adding two Phosphor estimates would double count shared code.

All 36 hosted screenshots decoded at the original dimensions, 1360 px
wide on desktop and 390 px on phone. Doop inspection reported zero
problems. Matched body, main and navigation rectangles were identical
within each trio. The inspector did not return the requested nested
SVGs, so judge their silhouettes from the screenshots. The local
comparison viewer passed 48 screen, device and style selections
including the combined view. No participant recognition, interaction
or physical-device test is implied.

## Wider comparison

These four advanced to the Bell screens alongside Tabler. Each offers
a different way to show relationships.

| Family | What to look for | React package | Gzip bytes |
| --- | --- | --- | ---: |
| [Nodo Linear](https://github.com/NodoIcons/nodoicons) | The family tree shows people. Can readers still see them at 16 px? | @nodo-icons/react 0.2.0 | 1,750 |
| [Gravity UI](https://gravity-ui.com/icons) | The 16 px grid gives the branches and lock more weight. Check whether they compete with the names. | @gravity-ui/icons 2.24.1 | 3,794 |
| [Keyline](https://github.com/keyline-icons/keyline-icons) | Two boxes above one suggest parents and child. Does it read as a workflow? | @keyline-icons/react 3.9.1 | 2,451 |
| [coolicons](https://github.com/krystonschwarze/coolicons) | A compact hierarchy stays simple. Test whether the blockquote suggests formatting instead of citation. | @coolicons/react 5.5.0 | 2,093 |

The other four plausible 22-role sets were Biskit, Iconaut, ProIcons
and TDesign. Flowbite mapped 21, Myna UI and Griddy 20 each, and
Sargam 15. A gap means we found no persuasive match in the sample.
Keep Nodo to its free Linear set and clarify the
[Sargam terms](https://github.com/planetabhi/sargam-icons) before reuse.

The local Folkledger-icon-exploration.html viewer pairs the twelve
[Iconify collections](https://github.com/iconify/icon-sets/blob/master/collections.md)
with Phosphor Regular and Tabler. Hide names, shuffle rows and compare
two Bell examples before revealing the libraries. Playwright checked
296 mapped symbols, the five sizes from 14 to 24 px, dark surface and
selection controls in Chromium, Firefox and WebKit at 390 and 1360 px.
These are static samples outside Doop. Recognition remains untested.

Separately, native React server rendering and the same 22-export bundle
method as above gave the four table results, iconaut-react 2.8.0
(3,934 bytes) and @proicons/react 4.13.7 (3,616 bytes, with React
child-key warnings). tdesign-icons-react 0.6.12 lacked the exact List
or ListIcon export. No Biskit React trial. The viewer uses static
artwork, so verify native rendering and Oakoss UI integration before
adoption. None of the twelve has a built-in Oakoss icon mapping at
057a6ad.

## Five-family Doop trial

20 December 2026 UTC · Shortlist comparison. Tabler is the strongest
single set for consistent recognition at small sizes. Nodo Linear is
the alternative if a more distinctive family tree matters most.
These are visual judgments. No participant recognition test has run.

Open *Folkledger · Five icon families* in the Bell design lab. Read
each page left to right as Nodo Linear, Gravity UI, Keyline, coolicons
and Tabler, desktop above phone. The local viewer
*Folkledger-five-icon-families.html* opens on the citation comparison.
Switch families in place and use the detail strip at 100% browser zoom.

| Screen | Reading the desktop and phone samples |
| --- | --- |
| Home | Nodo gives the recent person row character. In phone navigation the people inside its tree become difficult to separate. Gravity has the heaviest outlines. |
| Family tree | Tabler and coolicons show one node above two, matching Rose and her branches. Keyline shows the reverse. Nodo works better beside the Tree label than alone. |
| Person timeline | Gravity's repeated people draw attention away from Ruth's name. Nodo and Keyline leave the name prominent. Tabler and coolicons keep the two profiles distinct. |
| Compare cousins | Gravity's closing quotes almost touch on the green button. Nodo's narrow outlines lose definition. Keyline uses opening quotes. The coolicons blockquote suggests formatting. Tabler's two compact closing marks stay separate. |
| Sources | The framed photo beside View original works in all five. Gravity gives it more emphasis than Nodo, especially on the phone. |
| Family review | All five locks read clearly beside Keep access unchanged. Gravity gives the lock the most weight. Retain the label to explain what access stays unchanged. |

The owner flagged Gravity's Cite symbol before this trial. Keep the
visible wording **Cite address only**. If Gravity advances, compare a
text-only button before adding an exception from another library.

Copied the prior Tabler layouts to a separate canvas, preserving the
22 roles, 15 tokens, type and icon boxes. Shared the wordmark and census
and made three component variants per family. Corrected a missing inner
rectangle in the imported Nodo photo and repeated the affected Home
and Sources checks. All 60 hosted screenshots decoded at the original
dimensions. Doop reported zero problems and matching rectangles for
returned body, main, navigation and primary controls within each group.
The inspector missed nested SVGs, so compare the rendered pixels.
The local viewer passed 72 selections each in desktop Chromium and
phone-width WebKit. These are static frames without prototype actions.

## Tabler and Nodo Linear

20 December 2026 UTC · Accepted. Use Tabler at its default stroke of 2
for the 22 desk roles. Both sets cover these roles, and neither needs
a borrowed icon.

Open *Folkledger · Tabler and Nodo Linear* in the Bell design lab or
the local *Folkledger-Tabler-Nodo.html* viewer. Pages 01–06 show Tabler,
Nodo Linear and tuned Nodo from left to right, desktop above phone.
Page 07 compares strokes on white and green at 14, 16, 17, 18, 20 and
24 px. Review at 100% zoom. These are visual judgments at screenshot
resolution. Recognition and physical-device testing remain open.

Rendered the Nodo symbols with @nodo-icons/react 0.2.0. Raising the
FamilyTree stroke from 1.5 to 2 crowded its small faces. For the tuned
screens use 1.75 throughout, DecisionTree for Tree and ArrowsExpand
for View census. Scale Quote from 17 to 20 px inside its existing slot.
Keep the text labels in every variant.

| Screens | What the comparison showed |
| --- | --- |
| Home and Family tree | DecisionTree makes the two branches easier to distinguish in phone navigation. It loses the people motif and its diamond suggests a flowchart. Tabler's Sitemap matches the pedigree without that ambiguity. |
| Person timeline and Family review | The intermediate stroke helps Nodo's people and locks stand out. Both families leave the names and access labels prominent. |
| Compare cousins | The larger Nodo quotes separate cleanly on green and the simpler diagonal arrows are clearer than Fullscreen. Tabler's compact quotes work at the original size. |
| Sources | Both framed photos read clearly beside View original. The tuned Nodo outline gives the small landscape more definition. |

Doop reported no problems on 36 static screen frames and one size
study. All screen screenshots matched the baseline dimensions.
Returned body, main, navigation and primary control rectangles matched
within each trio. Checked icon details in rendered screenshots. The
viewer decoded the size study and passed 48 screen, layout and family
selections each in desktop Chromium and phone-width WebKit.
