# Design review for family exploration and evidence work

- Outcome: [Refinements accepted](../adrs/0028-design-system.md)
- Reviewed: 2026-12-18
- Related: [15 design principles](0036-design-system.md#fifteen-accepted-design-principles), [accepted UX](../adrs/0027-genealogy-ux.md) and [kinship](../adrs/0006-relationships-and-kinship.md)

The original comparison proposed Stone and teal with system type and
Lucide. Follow [A28](../adrs/0028-design-system.md#interface-icons) for
the current icon choice.
The strongest visual cue should be the
person or record currently being examined. A relative should be able to
follow a name from a photograph to the tree, compare evidence and return
without losing the original photograph or changing anyone's profile.

## 1. Consumer and professional interfaces

[Apple Photos](https://support.apple.com/en-us/121870) offers pinned collections. [Linear](https://linear.app/docs/display-options)
lets a user choose visible information, layout and personal or shared
defaults. [Zotero](https://www.zotero.org/support/pdf_reader) links
annotations to the corresponding page. Their useful common ground is
control over what stays close at hand.

Give a returning relative a direct route to a pinned album. Give a
researcher the same pin action for an unfinished question or a filtered
source list. Use the same person name, dates and distinguishing place in
both. Keep pins personal unless deliberately shared. Recheck permissions
before restoring thumbnails, titles, counts or last position.

Test the same profile with a portrait, a picture of a building and no
image. Leave family photos uncropped in the viewer. Keep unidentified
people unidentified. Put the contributor and uncertainty beside a caption.
On a narrow screen give the photo room by collapsing secondary tools.
Keep the audience and primary action visible without stacking sticky bars.

## 2. Tree aesthetics and relationship meaning

[Gramps Web](https://www.grampsweb.org/user-guide/tree/) shows why a person can appear more than once.
The [Lineage design study](https://vdl.sci.utah.edu/publications/2018_tvcg_lineage/) aligned a genealogy graph with
a table to display attributes without crowding the graph. It studied
specialist analysis. Test transfer to family readers independently.
[TimeNets](https://idl.uw.edu/papers/timenets) suggests a dated view when the question concerns
changes in household and family structure.

| Meaning | Proposed appearance | Equivalent description |
| --- | --- | --- |
| Person being explored | Stable name, dates and distinct frame | “Viewing M. Reed” |
| Keyboard focus | Separate high-contrast outline on the active control | Control name and action |
| Selected relationship path | Heavier teal line with numbered steps | Ordered list of people and labeled relationships |
| Same ancestor on two branches | Two occurrences with a shared identity and a link to the other permitted occurrence | “Also appears on another branch” only when authorized |
| Unresolved link | Explicit wording in the research view, with a secondary dashed connector | “Proposed parent, under review” and an evidence link |
| Parent, partner or household member | Label the connection and relevant period | Relationship role, direction and dates in words |

Keep hypotheses out of the accepted family view by default. A repeated
appearance never indicates another source or another person. Expand only
permitted paths. Hidden links must not alter spacing or counts. Use
strong foreground roles for necessary lines. The measured teal border
on the page falls below 3:1 in both modes. Verify actual adjacent surfaces
and forced colors. Keep buttons for expansion, zoom and recentering plus
a relationship list. Test [alternatives to dragging](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) with
touch alone. A keyboard alternative by itself does not cover that test.

## 3. Dense tables and research workspaces

[Carbon](https://www.carbondesignsystem.com/building-blocks/core/components/data-table/guidelines) separates row actions, expansion and batch work.
Use an ordinary semantic table for reading. Reserve an interactive grid
for tasks that justify [managed cell focus and arrow navigation](https://www.w3.org/WAI/ARIA/apg/patterns/grid/).
A table with a sort button alone does not need spreadsheet navigation.

In the fictional Nashville case, keep the claim “M. Reed owned the store”
marked unresolved. Compare the directory entry and the index as two
rows with one underlying report. Selecting the directory row highlights
page 118 on image 132. The name M. Reed stays visible beside the index
expansion Mary Reed. Keep the source's exact wording as well as any
normalized value used to sort. Preserve missing and ambiguous dates
and explain the ordering when date ranges overlap.

| Available space | Default arrangement |
| --- | --- |
| Wide | Source and reading side by side, optional plan, selected row linked to its evidence |
| Narrow pane on any device | Keep identity, evidence role and conflict visible. Expand secondary details in place. |
| Phone or high zoom | Offer a labeled, keyboard-scrollable comparison table and a stacked reading view. Carry the same record and draft across both. |

Use [container queries](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_queries) so a narrow desktop panel behaves
like a narrow panel. Start with a readable single column. Scope horizontal
scrolling to comparisons that require it. Freeze a header or name only if
there is room for the focused value. Preserve stable row identity, focus,
selection and pending edits when sorting. Announce the resulting order
once. Before bulk changes distinguish selected rows, this page and all
matching records. Show the affected set and recheck permission at execution.

## 4. Microinteractions and perceived performance

| Action | Immediate response | Completion or recovery |
| --- | --- | --- |
| Expand a family | Mark the branch busy and hold the selected person in place | Reveal the branch without shifting focus. Retry at the same branch if loading fails. |
| Select a source | Mark the row selected and reserve viewer space | Replace only the matching preview. Ignore late results from earlier selections. |
| Sort a table | Update the header and keep its focus | Preserve selection by record ID and announce order once. |
| Save while offline | Show “Saved on this device” only after durable local storage succeeds | Distinguish waiting, synced, conflict and failed. Keep a retry action. |
| Share a report | Show the audience and edition before release | Confirm only after a successful response. Keep the draft if sending fails. |

Allow optional short fades for context changes. Avoid automatic flights
over a tree, row motion during comparison and animations that delay input.
Make spatial movement opt-in when the system allows motion. Convey the
final state without animation. Respect [reduced motion](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html) in
chart code as well as CSS. Do not rely on an animation ending to save,
restore focus or remove a panel.

Keep the accepted provisional feedback budget under 100 ms. Measure time
to usable content separately. [Interaction to Next Paint](https://web.dev/articles/inp)
uses a good threshold of 200 ms or less at the 75th percentile, split
by mobile and desktop. It cannot indicate whether the correct source
finished loading. Start with synthetic local traces. No external analytics
are required. Check rapid A–B–A selection, cold images, slow connections,
long names, repeated ancestors and a modest phone.

## 5. Governance and visual regression

The local oakoss/ui checkout at `ea7e3b50` describes pinned registry
releases in `ARCHITECTURE.md`. Its `docs/best-practices/testing.md`
distinguishes fixed visual examples from interaction tests, including
forced-color scenarios. These are source observations. No Oakoss suite
was run during this review.

1. Record the registry release and original source for each copied component, including shadcn fallbacks. Keep local differences explicit. Compare the old upstream version, the local copy and the candidate update. The [shadcn CLI documentation](https://ui.shadcn.com/docs/changelog/2026-03-cli-v4) describes preview and diff tools. Registry behavior has not been tested here.
2. Review dependent styles, icons, keyboard bindings and accessible names together. Prefer one implementation per control. Keep genealogy logic local. Consider upstreaming a generic change when multiple uses and accessibility evidence support it, following the reasoning in [GOV.UK contribution criteria](https://design-system.service.gov.uk/community/contribution-criteria/).
3. Capture stable stories with synthetic content, fixed dates, fonts, viewport and browser environment. [Playwright](https://playwright.dev/docs/test-snapshots) explains why rendering environments affect comparisons. Use separate [Storybook interaction tests](https://storybook.js.org/docs/writing-tests/interaction-testing) to reach those states through actual controls.
4. Inspect the changed image and task behavior before refreshing a baseline. Deliberately break a connector, focus return or selected row in a test fixture to prove the check detects it. Block disclosures, wrong-person actions, missing evidence and inaccessible controls. Investigate cosmetic differences before approving them.

## Modern Web Guidance findings

Reviewed the installed [Modern Web Guidance](https://developer.chrome.com/docs/modern-web-guidance/get-started)
skill and retrieved its content, accessibility, layout, type, color,
icons, table, motion and performance guidance. Use [Baseline Widely available](https://web.dev/baseline)
as the proposed default for essential browser features. For newer features
keep a usable ordinary path and verify it without enhancement.

- **Keep** relative type sizes, 60–75 character reading lines for Latin prose, text alongside meaningful icons and 44 CSS pixel targets for frequent touch actions. Balance short headings selectively. Let names and transcriptions wrap without hiding differences.
- **Change** the reduced-motion review. Oakoss `packages/ui/src/styles/base.css` shortens animations and transitions globally to 0.01 ms under reduced motion. The motion guide cautions against that blanket pattern. Start genealogy interactions in their static state. Test dialogs, branch expansion, progress and focus with the inherited rule before proposing an upstream change.
- **Reuse** Oakoss table behavior after verification. The local scroll-region hook, data-table header and announcer already address overflow focus, primary sort state and announcements. Avoid a second live region or direct DOM sorting behind React. Keep ordinary button sorting available when animation or newer browser features are unavailable.
- **Measure** layout work before adding rendering technology. Give input a chance to paint before heavy processing. Move substantial calculations to a worker or break them into smaller tasks, with a timer fallback for unsupported scheduling APIs. Do not let deferred rendering hide a focused row, break find or change reading order.
- **Defer** the experimental panning feature gated by the skill. Keep standard scroll and explicit controls. No volatile feature, origin trial, renderer or new dependency is needed for this recommendation.

## Eight accepted refinements

1. Keep personal pins and familiar controls stable. Make shared defaults explicit.
2. Distinguish focus, selection, repeated appearances and uncertainty in words and visually.
3. Link tree, list and source selection without copying people or multiplying evidence.
4. Adapt each component to its available width and preserve a complete comparison route.
5. Preserve row identity, keyboard focus and the exact scope of bulk actions.
6. Show immediate, truthful feedback. Cancel or discard stale results and support static interactions.
7. Measure responsiveness and task completion separately. Require usable fallbacks.
8. Review pinned component updates with visual, behavioral, accessibility and privacy checks.

Validate the four [reference scenes](0036-design-system.md#reference-scenes-for-review)
with relatives and researchers before fixing the palette, density or layout.
