# Choosing icons for Folkledger

20 December 2026 UTC · Open proposal for the research desk.

The [optical-size follow-up](pierre-trials.md#1-icon-candidates) compares
Pierre's redesigned icons with three finalists using eight shared roles.

**Try Phosphor Regular first and Tabler second.** Phosphor's open book,
square quotation marks and sideways tree suit the desk. Tabler has a
stronger history arrow and a compact vertical tree. Its smaller sample
also makes it attractive for an offline shell. Hugeicons deserves a look
for its person-based hierarchy. At 16 px the details compete, and the
tested privacy symbol looks like a keyhole without the familiar padlock.

Keep the oak as the identity. Use one action family at a time. Aim for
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
[Storybook and Doop trial](version-review.md#browser-and-component-trial).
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
web shortlist. Preserve Lucide as the comparison baseline until a choice is made.
