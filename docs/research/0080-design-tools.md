# Penpot and OpenPencil for the Bell family study

- Added to Git: 2026-12-19
- Status: Historical comparison. [Doop adopted](../adrs/0028-design-system.md#design-editor).

**Initial comparison.** See the [later three-editor trial](0083-doop-trial.md)
for the selection evidence. The initial recommendation was to start with OpenPencil locally for editable
layouts and keep the [interactive study](0079-wireframes.html) for
behavior. Use Penpot instead if shared design reviews, centrally managed
libraries and linked flows outweigh local file automation. Avoid maintaining
two competing masters.

## Eight comparisons

| Area | Penpot | OpenPencil | Implication for this project |
| --- | --- | --- | --- |
| MCP and cost | [Unlimited MCP calls](https://penpot.app/ai/mcp-server) with [local plugin or remote connection](https://help.penpot.app/mcp/). Local MCP can work with a hosted file. | [No local agent call cap](https://openpencil.dev/overview/comparison/paper). [Desktop MCP](https://openpencil.dev/developers/mcp-server) offers tool controls and a selection-only read mode. [Codex can use an existing subscription](https://openpencil.dev/user-guide/coding-agents). | Both address the Paper quota. AI provider limits still apply. Local MCP alone does not keep prompts on the device. Prefer fictional records. |
| Components | [Component variants and overrides](https://help.penpot.app/user-guide/design-systems/variants/) for shared libraries. | [Instances, properties, variants and component sets](https://openpencil.dev/user-guide/components). | Create one person card and vary selection and uncertainty independently. Verify that changing a shared label preserves each cousin's name. |
| Tokens | [DTCG JSON import and export, aliases, sets and themes](https://help.penpot.app/user-guide/design-systems/design-tokens/). | [Variables and modes](https://openpencil.dev/user-guide/variables), [DTCG, CSS and Tailwind export](https://openpencil.dev/developers/cli/exporting). | Trial one semantic theme with light and dark modes. Check alias preservation and typography before picking a canonical format. Do not assume a lossless round trip. |
| Git | [A .penpot archive includes inspectable JSON](https://help.penpot.app/user-guide/export-import/penpot-file-format/). | [Structural and visual comparison](https://openpencil.dev/developers/cli/comparing) for .fig documents. | OpenPencil is easier to automate locally. Neither file gets a normal line-by-line merge by default. Review token JSON, named changes and previews. Keep one editor per binary revision. |
| Responsive layout | [CSS-oriented Flex and Grid](https://help.penpot.app/user-guide/designing/flexible-layouts/). | [Auto layout, rows, columns and grid](https://openpencil.dev/user-guide/auto-layout). | Penpot maps closely to the existing CSS. Test the 720px transition at 719, 720 and 721px, plus 320 and 1280px. Resizing a canvas cannot establish browser behavior. |
| Prototyping | [Flows, overlays, back navigation and shared preview](https://help.penpot.app/user-guide/prototyping-testing/prototyping/). | [Interactive component behaviours](https://openpencil.dev/user-guide/behaviours). [Advanced stateful flows are a roadmap item](https://openpencil.dev/development/roadmap). | Prefer Penpot for a shared click-through. Preserve the HTML study for changing roles, undo and conflict states. |
| Accessibility | A [contrast plugin](https://penpot.app/penpothub/plugins/contrast) is available. | [Built-in checks](https://openpencil.dev/user-guide/checking-designs) include readability and target size. | OpenPencil has a convenient first pass. Neither proves keyboard focus, screen-reader names, announcements or equivalent chart navigation. Verify in the browser. |
| Design to code | [Inspect measurements, SVG, HTML and CSS](https://help.penpot.app/user-guide/dev-tools/). | [CLI import, export and inspection](https://openpencil.dev/reference/cli), including React. | Use measurements, tokens and assets to implement the [accepted UI foundation](../adrs/0027-genealogy-ux.md). Preserve React Aria controls, localized messages and application permissions. |

## What ran locally

The existing [twelve journeys](0079-user-journeys.md) use one HTML document
whose script builds the active screen. Each experiment used temporary files
outside the repository, with no design account or real family data.

- **Direct import.** OpenPencil CLI 0.18.0 printed “pages: 1” for
  `openpencil import` on the original HTML. `openpencil tree` showed an
  empty screen frame. Successful conversion alone missed the journey.
- **Rendered import.** In Chrome, reload the study before each trial,
  select one of the twelve Actions and capture the current document with
  styles, removing scripts, the menu, hidden controls and the CSP meta tag.
  Use only these trusted fictional fixtures. Import each static HTML file
  with `openpencil import` and inspect it with `openpencil tree`. Twelve
  conversions completed. All twelve expected heading prefixes appeared as
  text. Screen 12 included “Continue your fieldwork”. These are opening
  states, without alternate branches or working event handlers.
- **Editing and review.** On screen 6, `openpencil eval` changed the heading
  to “What does the census establish?” in a copy. `openpencil diff files`
  reported the new text added and the previous text removed. Stable layer
  naming matters when reviewing these changes. `openpencil variables`
  returned “No variables found.” The import did not build a token library.
- **Handoff.** `openpencil export` produced a PNG showing the two census
  panels and a React export reporting “Exported 6 files”. In Main.tsx,
  “Cite address only” was text inside layout elements, with no button or
  click handler. `openpencil lint` reported “0 errors, 0 warnings, 75 info”,
  including spacing suggestions. This missed the exported interaction gap.
- **MCP.** OpenPencil MCP 0.18.0 listed tools including set_text and
  save_document. A page read returned “OpenPencil app is not connected.”
  Penpot MCP 2.15.4 initially hit missing Corepack and then
  ERR_PNPM_IGNORED_BUILDS. Running its common and server builds separately
  started a temporary local server. MCP tools/list returned execute_code,
  high_level_overview, penpot_api_info, export_shape and import_image.
  The server was stopped. The different tool counts do not measure editing
  power. Neither bridge edited a live document in this trial.
- **Penpot path, untested.** The third-party [HTML2PP plugin](https://penpot.app/penpothub/plugins/html2pp-html-converter-self-hosted)
  describes rendering pasted HTML with a local container and rebuilding
  editable boards. Try the same static fixtures in a disposable file.
  Verify layer editability, wrapping and layout before copying the rest.
  A local converter and a self-hosted Penpot installation are separate
  decisions. No Penpot canvas or plugin session was available for this run.

## How the twelve views translate

Numbers follow the study's Actions menu. Each row proposes the next design
exercise. Only the initial OpenPencil imports were measured across all rows.

| View | Penpot exercise | OpenPencil exercise | Keep in the browser |
| --- | --- | --- | --- |
| 01 Start | Link entry choices to independent flows | Reuse a choice panel across blank and practice states | Isolation of practice data |
| 02 Import | Overlay a loss summary before confirmation | Vary warning and acknowledgment states | Cancel, retry and duplicate handling |
| 03 Relative | Switch existing and new person variants | Try editable input behaviours and long names | Prevent conflicting choices |
| 04 Timeline | Link an event to its evidence board | Repeat an event row with uncertain dates | Restore selection and focus on Back |
| 05 Family | Compare chart and list boards | Build a person instance for each cousin | Keyboard parity and correct identity |
| 06 Census | Resize the source and claim columns | Edit a citation block and compare revisions | Save only the address |
| 07 Identity | Link comparison, correction and undo states | Vary tentative and unresolved links | Preserve citations and dependent edits |
| 08 Research | Overlay optional assistance | Compare manual and assisted panels | Dismissal and stale approvals |
| 09 Contribution | Separate owner and guest flows | Create distinct visibility examples | Check unsent notes and revocation |
| 10 Photo | Show original and crop together | Reuse media cards with attribution | Protect the original and sharing scope |
| 11 FamilySearch | Link evidence steps to summary | Reuse relationship rows across namesakes | No automatic transfer or eligibility inference |
| 12 Continuity | Link phone and desktop boards | Compare paused, received and conflicted cards | Simulated retry now, real transfer tests later |

## Decision trial

Start with **05, 06 and 09**. These test a relationship chart, dense
evidence and a change of audience. Build each shared element once. Change
one spacing token, rename one cousin and check the other cousin, switch to
a guest view and compare the revision. Record manual repairs, time, paid
requirements and whether the result survives reopening. Use only fictional
records even for the guest example. A visually hidden owner layer offers
no protection to someone with the design file.

Prefer OpenPencil if this works through a live local Codex session and
the file review stays understandable. Prefer Penpot if independent reviewers
can annotate and navigate the trial with substantially less coordination.
Keep the HTML study alone if neither canvas reduces repeated design work.
