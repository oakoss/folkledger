# Local Penpot and OpenPencil comparison

- Added to Git: 2026-12-19
- Status: Historical comparison. [Doop adopted](../adrs/0028-design-system.md#design-editor).

**Two-editor comparison, 19 December 2026.** See the [three-editor trial](0083-doop-trial.md)
for the selection evidence. Of the two editors tested here, prefer Penpot for the shared
design file. The strongest evidence is a cross-file component update that
preserved an override and reliable selection of distant relatives through MCP.
Choose OpenPencil if solo file editing, fast commands and visual diffs matter
more than shared review. Maintain one editable master. Keep the
[interactive journeys](0079-wireframes.html) for behavior and Storybook
for implemented components.

## Twelve trial findings

The [OpenPencil 0.18.0 trial](0081-openpencil-trial.md) supplies the baseline.
Both trials used synthetic Bell family data. The local comparison bundle
contains an offline gallery and two native Penpot exports.

1. **Installation.** Ran the [Penpot 2.20.0 stack](https://github.com/penpot/penpot/blob/2.20.0/docker/images/docker-compose.yaml)
   with Docker on OrbStack. `docker compose ps` showed eight services up.
   The [earlier MCP probe](0080-design-tools.md) used a separate 2.15.4
   tool build. These version numbers describe different components.
   Only the editor and test mailbox published host ports, both on loopback
   (9001 and 8025). Telemetry was configured off. A Docker stats sample
   during testing totaled about 4.5 GiB. Measure idle usage separately.
   OpenPencil's desktop workflow avoids running this stack.
2. **Live MCP.** `codex mcp get penpot` reported an enabled stdio entry.
   An independent MCP client used the same mcp-remote 0.19.0 bridge and
   local HTTP endpoint to create, change and inspect shapes. The bearer
   credential stays outside the repository. Reopen Codex to load the new
   entry and use [MCP Connect](https://help.penpot.app/mcp/) in the target
   editor file. A fresh Codex session remains untested.
3. **Design fidelity.** Rebuilt the three higher-fidelity scenes from
   OpenPencil layer geometry, text and colors as editable Penpot boards.
   Nine fixed layouts at 1260, 820 and 390 px plus dark, high-contrast
   and Arabic examples yielded twelve pairs. The gallery loaded all 24
   images. Penpot file validation returned zero errors. These are samples
   of the journeys, not twelve distinct workflows.
4. **Shared components.** Accepted a library update in a second Penpot
   file. After reload both buttons changed radius from 9 to 17 and fill
   from #116859 to #15594A. “Compare cousins” became “Compare relatives”
   while the local “Review pair” override survived. OpenPencil passed the
   SDK update check. Its desktop review flow remains unverified.
5. **Tokens.** Mapped twelve OpenPencil DTCG colors in each of three modes
   into Penpot sets and themes. After editing the light accent, the bound
   fill remained stale until the binding was toggled off and on. Repacked
   the native token JSON by mode for OpenPencil's import_design_tokens.
   The DTCG re-export matched all 36 current hex values. Review imports
   and rendered results. Automatic sync, aliases and typography are unproven.
6. **Responsive layout.** Resized two Penpot containers from 820 to 390 px.
   With 12 px padding and a 16 px gap, flex wrapped two 390 px cards into
   stacked 366 px cards at a 285 px minimum. Grid kept two 175 px columns.
   Specify when to collapse the grid. OpenPencil's fixed boards did not
   exercise equivalent resizing.
7. **Accessibility and RTL.** Penpot used Inter and Source Serif 4 in
   place of the original font mix. Missing Arabic glyphs and clipping in
   the first export prompted a switch to Amiri and frame adjustments.
   The corrected export was readable. OpenPencil's Linux restore needed
   DejaVu Sans. Check fonts on the export host. Theme previews cannot
   establish contrast compliance, keyboard access or screen reader behavior.
8. **Large trees.** Penpot confirmed every requested selection in the
   table below. OpenPencil responded faster but failed selection readback.
   Verify the target ID before edits in either tool.
9. **Git and regression review.** Git merge-file reported binary conflicts
   for both formats. Expanded Penpot JSON permits object-level inspection.
   OpenPencil has the advantage of tested structural and pixel diffs.
   The gallery supports human review only.
10. **Portability.** Exported the first Penpot revision, imported a new
    copy on the same server and exported again. Of 789 page-object JSON
    paths, only one object changed. Its componentFile pointed to the new
    file ID. All 36 colors survived. OpenPencil has stronger offline
    evidence from the Linux restore. A separate Penpot host restore with
    linked libraries and a full [Docker backup](https://help.penpot.app/technical-guide/getting-started/docker/)
    recovery remain untested.
11. **Collaboration and history.** Two Penpot browser sessions saw each
    other's edits to the family and census board names. On the imported
    copy, a temporary rename persisted through reload. Restoring a snapshot
    brought back “01 Family” after another reload. Both sessions used the
    same account. Separate roles, conflicting changes and equivalent live
    OpenPencil collaboration remain unverified.
12. **Component handoff.** Opened Button, Badge, Avatar, Card and Table
    stories in the local oakoss/ui Storybook and verified rendered content.
    Map designs to these stories by hand and test interactions in code.
    Neither trial established automatic React Aria bindings.

## Component libraries and Figma-style variables

In Penpot 2.20.0, the linked Bell component library appeared in the layout
lab with one component, 36 tokens, three sets and three themes. The lab
still used its own empty token catalog. Choosing **Set as tokens source**
made the library themes available. Dark remained active after reload.
Switching themes and inspecting each corresponding set showed Bell.Accent
as #80E1C2 in Dark, #003B88 in Contrast and #15594A in Light. Restored the
original local source and verified it after reload. This checks the token
panel. Repainting all existing component instances remains unverified.

The [library guide](https://help.penpot.app/user-guide/design-systems/libraries/)
documents one token source per file. Consumers can select themes but edit
definitions in the source library. Token changes propagate immediately,
unlike the reviewed component update in the trial. Preview changes to shared
tokens in an isolated copy before editing the published source.

Penpot [design tokens](https://help.penpot.app/user-guide/design-systems/design-tokens/)
support aliases, calculations, spacing, typography and shadows. Theme
activation is shared across a file. Figma supports
[frame-level modes](https://developers.figma.com/docs/plugins/api/FrameNode/)
and [Boolean and string variables](https://developers.figma.com/docs/plugins/api/VariableResolvedDataType/).
The installed Penpot token panel offered neither general-purpose type.
[Boolean variant toggles](https://help.penpot.app/user-guide/design-systems/variants/)
can represent options such as showing an icon. Use text overrides for labels.

Proposed next test for oakoss/ui: switch a Button between sizes and states
inside a Person Card, preserve a custom label and icon, and verify the
rendered card against Storybook in all three themes. Keep genealogical
statuses as named roles with visible text independent of palette choices.

## Doop as a web design alternative

The [local Doop trial](0083-doop-trial.md) supersedes this documentation
review for the tested build. [Doop tokens](https://doop.design/docs/tokens)
are canvas-owned CSS variables. A default theme plus up to eight alternatives
can be selected per frame or subtree. This would let reviewers compare the
same evidence card in light, dark and high contrast on one page. CSS and
Tailwind v4 exports are documented. Verify aliases, DTCG interchange and
whether shared component updates preserve bindings across canvases.

[Doop components](https://doop.design/components) support props, slots,
variants, overrides and source file references. A link to an oakoss/ui
export does not demonstrate live React Aria behavior. The
[CLI](https://doop.design/docs/cli) offers local HTML edits and stale-write
checks, worth comparing with OpenPencil's visual diffs.

The [community edition](https://doop.design/pricing) is free to
[self-host](https://doop.design/docs/self-hosting) with an app container
and PostgreSQL. The [MCP reference](https://doop.design/docs/get-started)
lists individual component import and sync but marks publish_library and
update_library_everywhere as hosted only. Verify the actual self-hosted
tool list and editor controls separately. Before relying on cross-canvas updates, reproduce
the two-file Bell update with a nested button and local label, then change
one shared token and inspect the rendered result in both canvases.

## Tree navigation measurements

The full ten-generation fixture contained 1,023 people and 5,113 shapes
including labels and connectors. After two warmups, each run alternated
between the root and a distant relative, moved at 70%, zoomed to 120% and
selected a person. Read back the viewport and selection after 60 ms.

| Editor and people | Move median / p95 ms | Zoom median / p95 ms | Select median / p95 ms | Viewport | Selection |
| --- | ---: | ---: | ---: | ---: | ---: |
| Penpot 100 | 122 / 125 | 119 / 121 | 128 / 132 | 20/20 | 20/20 |
| Penpot 500 | 128 / 132 | 123 / 129 | 205 / 217 | 20/20 | 20/20 |
| Penpot 1,023 | 136 / 142 | 133 / 137 | 245 / 278 | 20/20 | 20/20 |
| OpenPencil 1,023 | 12.4 / 16.3 | 14.3 / 17.0 | 18.8 / 28.9 | 20/20 | 0/20 |

Times measure command acknowledgments and include transport. Penpot ran
through a local HTTP bridge and headless browser with other checks active.
OpenPencil used desktop stdio. Only the full tree had comparable structure.
These measurements do not predict interactive frame rates or application
performance. OpenPencil's manual selection control succeeded.
