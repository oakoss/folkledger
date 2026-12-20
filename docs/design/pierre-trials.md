# Pierre trials for Folkledger

20 December 2026 UTC · Recommendations open. Companion to the
[version review](../dependencies/version-review.md) and [icon study](icon-study.md).
These disposable comparison packages are outside the dependency register.
No change to Reed, the application scaffold or the Oakoss UI backlog.

**Recommendation for Reed.** Use labeled before and after text with a
reason, a source link and explicit correction controls. Start with a
searchable list of sources. The subsequent [Tabler decision](../adrs/0028-design-system.md#interface-icons)
settled the icon comparison.
Consider Diffs for long transcripts and Trees for large archival file
collections only when those workflows need them.

## 1. Icon candidates

Checked the published [stable icons](https://registry.npmjs.org/@pierre%2ficons/0.9.0)
and [redesigned beta](https://registry.npmjs.org/@pierre%2ficons/2.0.0-beta.6).
Both declare Apache-2.0. A native Node ESM import of 0.9.0 installed
under an alias failed with ERR_MODULE_NOT_FOUND resolving dist/types.
The stable sample bundled in esbuild. Reproduce in the target bundler
before assuming compatibility. The beta package root and its /beta
entry exported different sets. Use /beta for the redesign.

Eight roles in order are person, tree, source, search, edit, history,
private and back. Omit Family and Cite from the prior ten-role study.
For Pierre use IconPerson, IconFileTree, IconBookOpen, IconMagnifyingGlass,
IconPencil, IconClockArrow, IconLock and IconArrowLeft. FileTree represents
folders. No direct People or QuoteBlock equivalents were identified in
the redesigned entry. Verify any replacements in context.

| Package and entry | Minified gzip bytes for eight exports | Assessment |
| --- | ---: | --- |
| @pierre/icons 2.0.0-beta.6, /beta | 10,008 | Clear book shape. Optical variants cost more in this sample. |
| @phosphor-icons/react 2.1.10 | 5,402 | Preferred for its quieter shapes and editorial character. |
| @tabler/icons-react 3.60.0 | 1,238 | Strongest compact alternative. |
| @hugeicons/core-free-icons 4.5.0 and React 1.1.11 | 2,166 | The family hierarchy is evocative but busy at 12 px. |

Use the [original build method](icon-study.md#five-react-trials).
This compares named exports, not installed size or production routes.

## 2. Optical sizes and genealogy symbols

Follow [Pierre's design process](https://pierre.computer/writing/on-drawing-icons)
by checking independent drawings at reading size. All eight beta exports
rendered through React DOM at 12, 16 and 24 px. Passing 20 directly to
each in JavaScript threw while reading viewBox. The IconPerson type
restricts size to 12, 16 or 24. This was a deliberate invalid input.
A 20 px control slot can center a supported 16 px glyph.

Preserve the oak identity. Prototype a cited passage, conflicting readings
and an unresolved relationship at all three sizes. The opposed arrows
could imply a swap and a broken branch could mean removal. Keep visible
labels, require recognition testing and avoid encoding conclusions in a
symbol. Keep custom SVGs local, with semantic names, explicit sizes and
text alternatives on the surrounding controls. The optical board is a
design study with no user validation.

## 3. Transcription and AI review

[@pierre/diffs 1.7.3](https://diffs.com/docs) is a candidate for optional
long-form review. Try MultiFileDiff from /react with reading.txt,
plain text, split layout, wrapping, word differences and the header
hidden. Show the original scan, source locator and both readings outside
the renderer. Prefer stacked text on narrow screens. Expose the complete
change as accessible prose. Avoid treating code line numbers as source
anchors.

Using parseDiffFromFile, identical Mary strings returned zero hunks.
Each of the following produced one. Joining the returned old and new
lines reproduced each input exactly.

- Mary to M. and, separately, M. to M
- Added trailing space and, separately, a final newline
- Composed to decomposed É and, separately, an Arabic vowel mark
- CRLF to LF and, separately, a literal markup change

The rendered sample kept literal em tags as text. A decline button
worked by keyboard offline. It changed only local status. Actual approval,
revision checks and authorization were outside the fixture. Keep them in
Folkledger. Bind proposals to authorized source revisions, show AI origin
and impact, recheck on submit and preserve the prior reading. Compare
dates, kinship and identity as structured claims.

One changed middle line in numbered Reed records, Node 26.15.1, one
warm-up and five samples. Median wall times are independent calls.

| Lines | Parse in ms | preloadMultiFileDiff in ms |
| ---: | ---: | ---: |
| 10 | 0.23 | 2.8 |
| 1,000 | 1.19 | 7.8 |
| 10,000 | 12.18 | 42.0 |

This omits browser layout, high change density and long OCR lines.

## 4. Tree navigation and large lists

Prefer [React Aria Tree](https://react-aria.adobe.com/Tree) for a small
hierarchy with stable record IDs and custom labels. Use its Virtualizer
with ListLayout if needed. [TanStack Virtual](https://tanstack.com/virtual/latest/docs/introduction)
provides windowing for a flat list. The application supplies structure,
selection, keyboard behavior and focus. Avoid combining virtualizers.

[@pierre/trees 1.4.0](https://trees.software/docs) is an alternative for
file-shaped collections. Opening Archive with ArrowRight invoked one
local loadOnExpand callback and exposed Reed.txt at level two. Repeating
an identical path threw Duplicate path. Case variants and composed versus
decomposed names remained separate. A slash introduced a hierarchy.
Use opaque identifiers and a tested display-name mapping before handling
duplicate titles or sensitive paths. No folder tree represents a pedigree.

Production-mode esbuild harness in Chromium. For 10,000 flat siblings
in a 195 px viewport, time from render request to the first animation
frame observing rows. One warm-up, five runs with order reversed between
runs. Input arrays prebuilt. No server or scrolling latency included.

| Implementation | Median ms | Range ms | Mounted rows |
| --- | ---: | ---: | ---: |
| Pierre Trees | 16 | 14–17 | 17 |
| React Aria 1.23.0 Tree with Virtualizer | 60 | 51–79 | 11 |
| TanStack React Virtual 3.15.4, plain rows | 16 | 11–17 | 11 |

The last sample lacks tree behavior. The data does not predict nested,
variable-height or remote performance.

## 5. Keyboard, RTL and accessibility

Playwright 1.66.1, Chromium, Firefox and WebKit. ArrowRight opened both
trees in English. At 375 px the page width stayed within the viewport
and both Pierre shadow roots inherited RTL direction. The Arabic search
label was discoverable after setLabels. In Chromium the RTL directory
still opened with ArrowRight, while ArrowLeft left it closed. Confirm
directional expectations with RTL readers.

Scoped axe 4.14.1 scans found aria-required-children on Pierre Trees in
all three engines. The tree contained a search input with aria-controls.
Disabling built-in search removed the finding. Keep any search field
outside the tree and verify the tree's accessible name. The host label
did not name the inner tree in the observed snapshot. React Aria exposed
a named treegrid. Neither it nor the diff had scoped axe findings.
The diff exposed two code blocks without equivalent change narration.
Manual screen-reader, keyboard traversal under recycling, real-device
and forced-color checks remain open.

## 6. Start rendering and hydration

Disposable TanStack Start 1.170.1, Router 1.171.0, React 19.3.1 and
Vite 8.4.4 on Node, macOS arm64. Build via pnpm exec vite build, serve
the production handler and client assets on loopback. No hosted tests.

- With ordinary rendering the icon and React Aria treegrid were in
  the initial HTML. The Pierre tree and diff appeared after hydration.
- In a second build use a Start server function from the route loader.
  Pass preloadFileTree id and shadowHtml to FileTree as preloadedData,
  plus preloadMultiFileDiff prerenderedHTML to MultiFileDiff. Use the
  same deterministic IDs and inputs on both sides. Disable tree search.
  Chromium with JavaScript disabled exposed the tree and both readings.
  All three engines hydrated and handled actions without captured
  page or console errors.
- The sample HTML grew from 3,968 to 265,984 bytes, 59,733 compressed
  in the second case. Changes included serialization and search settings.
  Prefer server-rendered plain text and links, enhancing only on demand.
  Avoid serializing restricted data even when an overlay hides it.

## 7. Delivery, offline operation and privacy

Standalone esbuild 0.28.2 browser ESM with splitting, React and React DOM
external. Sum individually gzipped files reachable through static imports.
MultiFileDiff measured 111,541 bytes, FileTree and useFileTree 83,324,
React Aria Tree, TreeItem, TreeItemContent, Button and Collection 49,026,
and useVirtualizer 13,505. The React Aria figure excludes its Virtualizer.
The full Diffs output including dynamic chunks was 2,344,628 bytes.
Do not precache the whole graph. Even the plain text Start sample
requested local Shiki, engine and theme chunks.

After the page loaded, switch the browser context offline and decline
a proposal, open a synthetic folder and switch direction. These passed
with local data. No external requests were observed in the routed
page trials. No cold offline launch, remote fetching or durable sync was
tested. Keep assets local, authorize before embedding paths or text,
cancel stale requests and discard model state on access changes.
The expanded pnpm fixture returned zero audit advisories at review time.
This does not establish safety of untrusted documents.

## 8. Oakoss UI, Storybook and Doop

Oakoss UI source at 057a6ad. Storybook 11.0.7 initially failed with
multiple entries detected in Start's manifest plugin. Building the
preview without the Start plugin succeeded. Keep Storybook and app
build configuration separate. No change requested to Oakoss UI.

Using the [isolated capture process](../dependencies/version-review.md#local-doop-bridge),
the Oakoss Button with a 16 px Pierre book matched at 127 × 36 px with
zero differing pixels above the existing threshold. The transcript
and repository imports warned that only light DOM was captured.
The converted components lacked the clerk text and Archive row.
Use representative static examples for Doop and test actual interactions
in Storybook and browsers. No hosted canvas or shared library was changed.
