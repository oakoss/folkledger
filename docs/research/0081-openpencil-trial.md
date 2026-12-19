# OpenPencil trial with the Bell family

**Evaluation only, 19 December 2026.** Retain the [interactive journeys](0079-wireframes.html)
for behavior. Use OpenPencil provisionally for visual iteration. The
[Penpot comparison](0080-design-tools.md) remains relevant for shared
editing. No design platform, production component or theme has been adopted.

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
   propagation across saved files remain unverified. The nine screens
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
   substitution and a clean-machine restore still need checks.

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

## Recommendation

The strongest case for adoption is a single designer working with Codex
on local files. Before making it a team dependency, change a component in
a shared library, accept that revision in a second saved file and restore
the handoff on another machine. Compare with Penpot if multiple people
need to edit the same design concurrently. Keep the manual investigation
usable independently of either editor.
