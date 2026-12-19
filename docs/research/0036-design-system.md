# A visual system for family records and research

- Outcome: [Design principles accepted](../adrs/0028-design-system.md) with the [React Aria fallback](../adrs/0027-genealogy-ux.md).
- Follow-up: [Five-area review and Modern Web Guidance findings](0038-design-review.md)
- Reviewed: 2026-12-18
- Related: [Accepted UX and UI foundation](../adrs/0027-genealogy-ux.md), [direct navigation](0035-ux-discoverability.md) and [reporting](../adrs/0026-citations-and-reporting.md)

Test a family album and a research desk in the same visual language.
Let people recognize an ancestor by name, dates, place and an optional
photograph. Let researchers recognize the same person in a dense table
or a source comparison. Change the amount of detail with the task.

## Evidence from oakoss/ui

The [release audit](../oakoss-ui.md) compares the published v0.10.0
files with the checkout, maps all 64 UI entries to genealogy tasks
and records the browser tests. Consumer integration remains open.

Reviewed checkout `ea7e3b50`. The registry lists a Stone family and
runtime theme selectors in `packages/ui/src/styles/themes.css`. The
default typography in `packages/tokens/src/typographies/default.ts`
uses a system sans stack for headings and body. Vega's standard and
large control heights are 2.25rem and 2.5rem. The button recipe also
defaults to an expanded target with minimum size utilities of 11 on
both axes in `packages/ui/src/lib/recipes.ts`. Visible height alone
cannot establish the hit area. Check actual clipping, overlap and
adjacent actions in the browser.

### Starting before the Oakoss components are ready

The [official shadcn React Aria base](https://ui.shadcn.com/docs/changelog/2026-07-react-aria)
offers Vega. The [oakoss/ui fork study](https://github.com/oakoss/ui/blob/ea7e3b50ff5874708c9af2132202ec8f02f978f5/docs/research/0002-shadcn-aria-fork.md)
describes how that project adapted the base.
Use shadcn React Aria if oakoss/ui is not ready for the first workflows.
Vega is the proposed starting style for visual comparison.

At implementation time, check person preview, source comparison and
command search with the pinned Oakoss release. Verify focus return,
keyboard handling, narrow layouts, forced colors and touch targets. If
one component falls short, isolate that gap. If several core controls
block the workflows, start with upstream React Aria and migrate
related components together. Keep one theme and one active
implementation per control. Avoid wrapping every primitive speculatively.

Shared ancestry does not guarantee interchangeable APIs. For example,
[shadcn's React Aria button](https://ui.shadcn.com/docs/components/aria/button)
uses the destructive variant. Oakoss at `ea7e3b50` separates destructive
intent from the visual variant in `packages/ui/src/components/ui/inputs/button.tsx`.
Check destructive actions, token mappings, focus, contrast and shortcuts
again after replacement. No migration or compatibility test has been run.

### Stone and teal contrast trial

Read the opaque Stone and teal role values from the generated stylesheet
for each mode. Used the local Culori library's OKLCH to sRGB gamut mapping
and WCAG contrast calculation following `packages/tokens/src/contrast.ts`.
Ratios use unrounded colors. Hex values are approximate visual references.

| Pair | Light | Dark |
| --- | --- | --- |
| Foreground on background | #0C0A09 on #FFFFFF · 19.75:1 | #FAFAF9 on #0C0A09 · 18.92:1 |
| Muted foreground on muted surface | 7.01:1 | 5.87:1 |
| Primary text on background | #005F5A · 7.53:1 | #00D5BE · 10.59:1 |
| Primary foreground on primary fill | #F0FDFA on #00786F · 5.18:1 | Same · 5.18:1 |
| Primary border on background | 1.26:1 | 2.62:1 |

The last pair is too faint to carry the only relationship cue. Try
muted foreground for ordinary connectors and primary text for the active
path. Add weight, labels and a path list. Check every actual surface.
WCAG AA generally calls for [4.5:1 for normal text and 3:1 for large text](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)
and [3:1 for necessary graphical cues against adjacent colors](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html).
The measurements cover token pairs only. They do not establish component
or application conformance.

## Fifteen accepted design principles

1. **Visual identity.** Use family photographs, readable names and clear dates as the main visual elements. Avoid invented portraits, decorative parchment and a logo tied to the placeholder name. Provide an equally legible text-only identity.
2. **Consistent person references.** Reuse the same name, lifespan, distinguishing place and relationship context across tree, profile, record and search. Label uncertain matches in words. Preserve historic spelling and never depend on a photo to distinguish people.
3. **Component ownership.** Keep pinned Oakoss primitives close to upstream. Compose them into application patterns such as a person reference, source link, audience preview and save indicator. Keep evidence interpretation, privacy decisions and uploads in application services. Give components only permitted data.
4. **Shared visual roles.** Reuse Oakoss surface, text, border, focus and action roles. Define genealogy-specific roles only for recurring distinctions such as the active relationship path and selected source region. Keep keyboard focus distinct from selection and research status.
5. **Typography.** Trial the existing system sans with 1rem body text, 1.125rem long readings, 1.5rem section headings and 1.875rem person titles. Reserve 0.875rem for supporting labels. Use tabular figures for comparable dates and monospace for identifiers. Test 60–75 characters per line in Latin prose against [USWDS typography guidance](https://designsystem.digital.gov/components/typography/). Let names wrap. Verify accents, multiple scripts, right-to-left text and [user spacing overrides](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html).
6. **Color.** Compare Stone with teal actions against the default neutral theme using the same content. Keep warning and destructive colors for consequences. A contradiction is a research finding. Pair it with a label and explanation. Never encode sex, parentage, privacy or proof by [color alone](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html).
7. **Iconography.** Start with Lucide, the local registry's documented default for new projects. Pair common actions with words. Give every icon-only control a meaningful accessible name. Hide decorative glyphs from assistive technology and check direction in right-to-left layouts. See [Lucide accessibility](https://lucide.dev/guide/accessibility).
8. **Themes.** Follow the system with explicit light and dark overrides. Support forced colors, reduced motion, type scaling and print. Keep display preferences separate from family data. Preserve original document colors in every theme. Label any optional viewing filter and leave the evidence unchanged.
9. **Spacing and density.** Trial 4, 8, 12, 16, 24 and 32 pixel equivalents in relative units. Use whitespace to group evidence, dividers for lists and cards for independently actionable groups. Offer comfortable and compact arrangements without removing controls or making important text smaller.
10. **Responsive layout.** Adapt to available pane width and text size. Show plan, source and analysis together when they fit. Collapse the plan first. At narrow widths keep the question and draft status visible with a direct switch between source and analysis. Preserve focus, position and drafts through changes. Test [320 CSS pixel reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) outside genuinely two-dimensional content.
11. **Interaction.** A visible relative opens a preview without moving the chart. Separate “Center tree” from “Open profile”. Put “View source” and “Compare readings” beside the claim. Show the same command name and current shortcut across entry points.
12. **Focus and touch.** Style React Aria's [interaction states](https://react-aria.adobe.com/styling) consistently. Restore focus when a panel closes and keep focused controls clear of [sticky panels](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html). Aim for 44 CSS pixel touch targets on frequent controls. Verify [AA minimum size and spacing exceptions](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) and provide alternatives to dragging.
13. **Motion and feedback.** Keep the selected person steady through branch expansion. Honor reduced motion for chart movement as well as CSS transitions. Prefer immediate state updates for local exploration and accurate pending states for network changes. See [WCAG motion guidance](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html) for the additional AAA consideration.
14. **Consequences and recovery.** Keep audience, uncertainty, assistance and unsynced changes visible where decisions happen. Distinguish saved locally, queued, synced, blocked and failed. Keep recovery actions available after transient messages disappear. Require an audience preview before release.
15. **Verification.** Use isolated component stories plus complete task tests. Compare light, dark, forced colors, reduced motion, touch, keyboard, voice, screen reader, zoom, offline and restricted states. Test actual reading order, focus return, touch overlap and data leakage alongside screenshots.

## Reference scenes for review

| Scene | What should stand out | Failure to look for |
| --- | --- | --- |
| Parent's photograph on a phone | Photo, contributor, audience and allowed next action | A private name in the caption, notification or accessible label |
| Repeated ancestor on a tablet | Focus person, active path and labeled alternative | Both instances appear to be different people or the chart jumps |
| Nashville directory on desktop | Printed page 118, image 132, clerk entry and unresolved ownership | Styling implies proof or a panel covers the source |
| Printed family edition | Names, citations and permitted photographs | Hidden material, cropped text or meaning lost in grayscale |

Review the same scenes with and without photographs. Check whether people
can locate a parent, read the evidence and return unaided. Validate visual
identity, typography, palette, density and layout before adopting them.
No theme, new dependency, brand name or implementation has been selected.
