# OpenPencil trial with the Bell family

- Added to Git: 2026-12-19
- Status: Evaluation only. No editor selected.

**Evaluation only, 19 December 2026.** Retain the [interactive journeys](0079-wireframes.html)
for behavior. This trial evaluated OpenPencil for visual iteration.
See the [three-editor comparison](0083-doop-trial.md) for the current
proposal. No design platform, production component or theme has been adopted.

The local trial bundle contains Bell-family.fig, a static index.html,
thirteen PNG previews, one sample SVG, a filesystem library and DTCG
tokens. The trial assets stay outside the application repository.

## Nine findings

1. **Live editing and permissions.** The signed macOS app and MCP server
   were version 0.18.0. Codex registered a user-level stdio entry named
   `openpencil`. A direct MCP client used its executable to change a
   disposable label to “Needs review”. The get_node response returned
   that text and save_document returned saved true. On the final document,
   list_documents returned 13 pages and list_components returned three
   components. A separate selection-only session exposed get_selection
   and withheld set_text and save_document. The configured entry permits
   editing. No cloud model, adapter or provider credential was needed for
   these calls. [MCP permission modes](https://openpencil.dev/developers/mcp-server)
2. **Shared components.** Page 13 contains three definitions and three
   instances. The CLI published a filesystem catalog. Its standalone
   insert_library_component call returned “No component library catalog
   is configured”. The SDK successfully loaded the published revision
   into an independent document graph. For each component the second
   insertion reused the first ID. Desktop library activation and revision
   update review remain unverified. The nine screens
   are independent layouts. [Library workflow](https://openpencil.dev/user-guide/component-libraries)
3. **Two-way tokens.** An MCP export, edit and import updated one test
   color to #336699. The full CLI DTCG export imported into a separate
   file with 12 additions and zero issues. Re-export matched all 12 color
   values in each of Light, Dark and Contrast. This is manual exchange.
   Alias preservation, typography and automatic synchronization with code
   remain open. [Token export](https://openpencil.dev/developers/cli/exporting)
4. **oakoss/ui mapping.** Local source inspection supports the mapping
   below. Component rendering, theming and keyboard behavior still need
   a browser trial against the pinned registry version.
5. **Responsive layouts.** Family, census and review each have fixed
   1260, 820 and 390 pixel boards. The chart inspector and evidence
   panels move below the main content on smaller boards. Narrow views
   omit the desktop navigation. Test a compact navigation control, text
   enlargement and focus restoration before considering this complete.
6. **Themes and writing direction.** Census dark, family contrast and an
   Arabic review excerpt are separate examples. Export inspection exposed
   a misplaced mobile inspector and clipped Arabic text. Both were fixed.
   Reopened text bounds fit their parent layers. Right alignment alone
   cannot establish correct bidirectional behavior or translation quality.
   Recheck mixed names and dates, screen readers and accessibility in code.
7. **Version control.** On disposable copies, openpencil diff files showed
   the title change from Family tree to Family overview. A separate
   one-name change in cloned frames yielded 240 changed pixels out of
   1,008,000 in openpencil diff visual. Git merge-file reported “Cannot
   merge binary files”. Use named layers, one active author per binary
   revision, preview images and reviewed token diffs.
   [Comparison commands](https://openpencil.dev/developers/cli/comparing)
8. **Scale.** Synthetic files contained a frame, two text nodes and a
   connector per person. Times below are individual local wall-clock runs
   including CLI startup and file I/O. Reopen counted both labels per
   person. These are file operations. Real family layout, interactive
   navigation, GPU cost and sustained memory use remain unmeasured.
9. **Preservation.** Reopened the native document in the desktop app and
   read it over MCP. Keep an editable master, the published component
   revision, per-page PNGs, token JSON and readable descriptions. The
   sample SVG is for inspecting one census view. A default PDF export
   produced just the first page. Another editor's round trip, font
   substitution on other machines and a physical second-machine restore
   remain open. See the isolated Linux test below.

| Synthetic cards | Nodes | Create and save | Reopen and count |
| --- | --- | --- | --- |
| 100 | 400 | 1.98 s | 0.85 s |
| 500 | 2,000 | 2.97 s | 1.00 s |
| 1,000 | 4,000 | 3.93 s | 1.23 s |

## Mapping to the existing UI project

| Surface | Candidate components in oakoss/ui | Genealogy work still required |
| --- | --- | --- |
| Family chart and inspector | Card, Avatar, ToggleGroup, Button | Equivalent list, keyboard traversal, namesake comparison and tentative links |
| Census | Table, Badge, Card, Button | Preserve the role as recorded and cite an address without confirming a parent |
| Contribution | Avatar, Badge, Dialog, Button | Preview recipient rights, attribution, revocation and partial acceptance |
| Navigation | Tabs for local view switches, Menu for additional actions | Use router links for destinations. Preserve the active tree and restored focus. |

## Follow-up validation

### Updating a shared component

Using temporary copies, `openpencil libraries publish` reported a revision
conflict without the previous revision. Supplying the actual base revision
published the change from ce67c4d to 1cc70f2. In a separate SDK document
two instances used the original button. One had a local label override.
The test exported native FIG bytes and parsed them again before applying
the update and after it. Both instance IDs survived both round trips.

| Instance | Before | After | Radius |
| --- | --- | --- | --- |
| Default | Compare cousins | Compare relatives | 9 → 17 |
| Local override | Review pair | Review pair | 9 → 17 |

The SDK reported one updated component and no missing or replaced assets.
This exercises the native file format in memory. The desktop library list
showed only shadcn/ui, so the [desktop review flow](https://openpencil.dev/user-guide/component-libraries)
for this custom catalog remains unverified.

### Live navigation and selection

On macOS, a local stdio client drove OpenPencil 0.18.0. After two warmups
per file, it alternated between the first and last cards 20 times, moved
the viewport at 70%, zoomed to 120% and requested selection. The first
three files used card grids. The fourth was a connected ten-generation
binary tree with 5,113 layers. Times include MCP round trips. The first
operation changes both center and zoom. They measure acknowledgments,
not rendered frame times or sustained drag performance.

| Cards | Move at 70%, median / p95 ms | Zoom to 120%, median / p95 ms | Final viewport checks | Selection readbacks |
| --- | --- | --- | --- | --- |
| 100 | 4.5 / 7.4 | 4.5 / 9.8 | 20/20 | 0/20 |
| 500 | 5.5 / 12.0 | 5.3 / 17.4 | 20/20 | 0/20 |
| 1,000 | 8.3 / 21.2 | 18.5 / 30.5 | 20/20 | 0/20 |
| 1,023 | 12.4 / 16.3 | 14.3 / 17.0 | 20/20 | 0/20 |

The [comparison table](0082-penpot-trial.md) also records 18.8 ms median and
28.9 ms p95 for selection acknowledgments at 1,023 cards. These timings
exclude verification that the selection changed.

All 80 set_selection responses returned the requested ID. After a 60 ms
pause, get_selection never confirmed it. In a separate control, clicking
Person 999 in the layer list changed the inspector and get_selection to
Person 999. An MCP request for Person 0 returned its ID, yet readback
still showed Person 999. Use document, page and node IDs directly. Check
the target before writing and read back the changed property afterward.
Stop if the target is ambiguous. Avoid edits that depend on current selection.

### Restoring without the original environment

Installed CLI 0.18.0 in a fresh ARM64 Linux container on the same Mac,
disconnected its network, verified zero mounts and copied in only the
original ZIP. This simulated a clean host without using another physical
computer. The container was removed after the trial.

- `openpencil pages` reported 13 pages. The SDK inspection via
  `openpencil eval` found three instances on page 13 and 12 variables.
  The library listed four assets. That inventory does not establish a fourth component definition. Re-exporting tokens and comparing the
  directories with `diff -rq` found no differences.
- All 13 regenerated PNGs kept their dimensions. Decoded RGBA comparison
  found different pixels on every page, ranging from 0.242% to 2.911%.
  Comparing an original to itself returned zero. The CLI attempted online
  font discovery and reported Georgia substitution. Exact pixel counts
  alone cannot establish readability or explain every difference.
- The worst case was the Arabic preview. Letters visibly overlapped.
  Assigning the installed DejaVu Sans face explicitly to its seven Arabic
  text layers in a disposable copy removed the visible overlap. Preserve
  reference images and specify tested fonts per script. Include fonts
  only where permitted. Verify complex scripts visually after restoration.

## Recommendation

Consider OpenPencil for local design work with one active editor per
file, explicit MCP targets and archived previews. Keep the browser study
for workflow verification. Reliable selection-driven automation, desktop
library review and equivalent rendering on another physical machine
remain open. Adoption requires a separate decision.
