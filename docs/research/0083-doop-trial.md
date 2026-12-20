# Doop, Penpot and OpenPencil with the Bell family

- Added to Git: 2026-12-19
- Status: [Doop adopted](../adrs/0028-design-system.md#design-editor) for the [accepted workspace direction](../adrs/0028-design-system.md#everyday-workspace).

**Decision, 19 December 2026.** The owner adopted self-hosted Doop with
infrastructure backups. Maintain one primary canvas for the fictional
Bell desk. Review token changes in Git and use Storybook as the reference for
implemented behavior. Penpot remains an alternative for shared tokens
across files and OpenPencil for offline editing and visual diffs.

The baselines are the [Penpot trial](0082-penpot-trial.md) and
[OpenPencil trial](0081-openpencil-trial.md). The local three-editor gallery,
editable exports and service data stay outside the application repository.
All examples use fictional people. No app dependency was added.

## Desktop connection

On 19 December 2026 the user confirmed that Doop Desktop 0.17.1 on macOS
connected to the local Docker instance and displayed the trial components.
The server build was 0.19.0. This pairing records one observation,
without establishing a supported version range.
Editing from the desktop, seeing those changes in a second client and
reconnecting after restart remain unverified.

### Design workspace hosting

The Coolify trial runs separately from the genealogy app. This should
keep the design workspace available while the Mac sleeps. Home power and
connectivity remain dependencies. Keep the genealogy app independent.

The deployment goal is one private HTTPS origin for the [desktop client](https://github.com/doop-design/doop/blob/desktop-v0.17.1/desktop/README.md),
browser and Codex. Test [Tailscale Serve](https://tailscale.com/docs/features/tailscale-serve)
with access restricted to trusted devices. Set BETTER_AUTH_URL to that
origin, verify /ws and /mcp, and keep PostgreSQL private. Verify account
enrollment and recovery before inviting anyone.

The operator reports that Proxmox backs up VMs and containers to a NAS.
Use that infrastructure for Doop. The NAS location and coverage of
mounted storage have not been verified. The [rehearsal](#recovery-rehearsal)
documents the scope of the restore test.

#### Coolify transfer trial

Both builds reported 0.19.0, but the destination had 74 database migrations
against the source's 89. Back up both sides and compare schemas before
moving data. A rehearsal on an isolated restore of the destination aborted
when given a deliberately wrong frame count. The corrected transfer kept
the existing account and personal canvases. Readback matched the selected
fields across 11 tables, including eight canvases, 74 frames, 40 frame
versions, 22 components and 111 tokens. Seven thumbnail checksums matched.
No original uploads were present to test asset recovery.

The dashboard listed the imports while the editor returned “Canvas not
found”. Restarting the Doop service cleared the error. The signed-in web
editor then displayed the research desk and component library. An anonymous
request for the desk data returned 401.

Use the hosted copy for edits. The Mac app needed a restart to list the
imported canvases. Codex connected to the hosted MCP endpoint with OAuth
and read both a temporary desktop canvas rename and its reversal. This
checks title persistence only. The [editor trial](#editor-adoption-trial)
tested concurrent writes through MCP.

The original credentials stayed local. After restoring the Storybook
source mapping, a local capture of the static build pushed through Codex
updated the existing Badge and Button and reported 13 tokens. Doop scored
Badge at 73% and Button at 89% and omitted some CSS. Repeat pushes reported
both unchanged, including after stopping the local Doop app and database.
The canvas kept two frames and two components. This is an on-demand push
from the Mac, with no public Storybook or automatic refresh. The stopped
containers and volumes remain for rollback. The copies do not sync.

### Frame image access

**Fictional data only.** On 19 December 2026 a fresh GET with no cookies
or credentials to the desktop comparison's editor-provided image URL
returned HTTP 200, `image/png`, 266,188 bytes, a PNG signature and
`Cache-Control: public, max-age=14400`. The earlier 401 concerned desk
data. The image response permits four hours of public caching. This
check shows access with a known URL, not how someone could discover it.

The hosted deployment now checks frame access at the Coolify proxy.
Traefik asks an internal, unexposed Nginx service to verify the incoming
session through Doop's view-authorized frame versions route. The check
runs before serving PNG, JPEG or cropped frame requests. Errors block
the request. Direct screenshot and PDF exports retain application
authorization. These routes send private, no-store responses. Cloudflare
bypasses caching for frame images, assets and API requests. The purge
for those three prefixes succeeded. Copies already saved or cached on
client devices cannot be recalled.

Only the ten existing font assets are exempt. The raw asset route checks
for a session on other uploads. It cannot confirm per-canvas permission
for those files. The proxy does not protect direct internal container
access. Keep the workspace fictional. Do not add real records or reuse
this setup as the application's media policy.

A signed-in Chrome session displayed the 2720 × 1732 comparison. The
same URL without credentials returned 401 before and after the signed-in
read. Anonymous JPEG and screenshot requests also returned 401. In a
separate internal network, the deployed app image and matching proxy
checks used a fresh database with fictional accounts. The owner got 200.
The second account got 403, then 200 after a view grant and 403 after
revocation. The owner still got 200 and anonymous access returned 401.

The check service is a separate Compose deployment on the proxy host.
Retain its configuration, the dynamic routing file and the cache rule
with the deployment. Repeat the denial, authorized rendering and font
tests after restoring, upgrading or replacing the Coolify service. A
replacement can change the service name used by the proxy.

### Raw upload authorization trial

**Isolated experiment. Hosting unchanged.** The hosted inventory contained
ten unscoped font files and no family images. Continue using fictional
data. A protected frame URL does not confer protection on the original
upload. The [OWASP authorization guidance](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)
also covers static resources.

The deployed image and proxy configuration ran in an internal Docker
network with a fresh database, disposable secrets and synthetic users.
The owner uploaded an 80 × 80 PNG. A second account owned a different
canvas. The trial compared response bytes with the uploaded file.

| Request | Current behavior in the copy | Trial change |
| --- | --- | --- |
| Signed out | 401 | 401 |
| Uploading owner | 200, original bytes | 200, original bytes |
| Unrelated account | 200, original bytes | 403 |
| Same account with a view grant | 200, original bytes | 200, original bytes |
| Same account after revocation | 200, original bytes | 403, including download |

The experimental handler looked up the stored canvas and extension
before loading bytes. It required current access through ownership,
membership or an invitation. A copied URL, a frame reference or an
unrelated canvas ID could not grant access. The trial excluded link-only
access. An absent canvas, missing assignment and wrong extension each
returned 403. Restoring the assignment restored the owner's access.
The unmodified image failed the nonmember assertion. The modified
image passed again after the signup rate limit reset.

**Rendering.** The original screenshot showed white where the PNG should
have appeared. The experimental renderer checked that the upload belonged
to the frame's canvas before providing bytes internally. The source
frame then showed the expected RGB (18, 132, 57). A frame on the other
canvas with the same URL stayed white.

In Chromium, a signed-in parent could fetch the image while a sandboxed
preview loaded zero pixels directly. The test parent checked the intended
canvas, fetched the authorized PNG and passed a data URL to a fresh
preview. It rendered at 80 px. Revocation denied new reads but left the
old pixels visible. Clearing the preview before rechecking removed them.
This simulated a refresh. Automatic revocation in an open editor remains
untested. Copies already made cannot be withdrawn.

**Recommendation.** Prefer a maintained Doop change that enforces the
check in the application, including direct internal reads. Preserve the
existing proxy protection. The trial patch and browser harness are kept
privately outside Git. Do not deploy the trial as written.

Before using protected material, verify the actual editor, desktop app,
prototype, MCP, thumbnails and PDF exports with allowed and denied reads.
Test cross-canvas copy and move, share links, deleted canvases, membership
changes, cached previews and revocation during a pending fetch. Recheck
the ten reviewed fonts separately. New fonts, SVG, stylesheets and other
formats need explicit handling. Verify upgrade and rollback on a clean
copy before changing the host.

## Editor adoption trial

The isolated hosted canvas holds synthetic examples.
The Bell desk was read-only during this trial.
Its 43 frame entries (including five library definitions) and 295
interactions matched before and after.

1. **Concurrent edits.** Two MCP sessions under one account used
   `edit_frame_html` on the same frame. Both independent edits survived.
   When both replaced “Page 4”, one succeeded and one reported
   “old_str not found”. A stale `set_frame_html` accepted the original
   HTML and erased both changes. Prefer narrow replacements, reserve
   whole-frame saves for one writer and re-read after conflicts.
   A component update with `expected_rev` 1 correctly failed at revision 5.
2. **Storybook refresh.** In separate captures change the foreground to
   `#335588`, revert, change “Compare cousins” to “Compare both cousins”
   and revert. Each on-demand import updated the same component ID.
   The source template changed while the instance kept “Comparar primos”.
   The final template and CSS matched revision 1. This tested one-way
   refresh into a trial component. Bell's hand-built controls stay separate.
3. **Default versus Playground.** Playground is a Storybook story with
   explicit controls. In an isolated Storybook 10.6.10 build, both stories
   used the same 380 px composition with a dialog trigger, command search
   and two Alex Bell rows (1871 and 1874). Capture each story by ID with
   the [hosted import procedure](#hosted-verification). Both scored 94.8%.
   Default exposed no capture controls. Playground produced four enums
   and one text property. Neither score measures interaction quality.
4. **Tokens and themes.** The imported foreground changed in expanded
   HTML and returned to its original value. Separately, a native accent
   changed from `#086459` to `#924500` and back in Chromium. Selecting
   the dark theme still yielded `#97f1db` after each edit. Review both
   themes explicitly. Cross-canvas propagation remains a separate risk.
5. **Variants and states.** The importer warned it kept only root classes
   for all four markup changes. Requesting small, outline, disabled and
   icon off left the nested button medium, solid, enabled and showing
   its icon. The Spanish label worked. Entering “Census” left “Letter”
   visible. The import exposed no slots. A native actions slot retained
   “Fuente” and a disabled “Guardar” button after its footer changed.
   Use explicit states for reviews and test behavior in Storybook.
6. **History and recovery.** Restoring the pre-overwrite frame version
   recovered exactly “A. Bell” and “Page 5” with matching HTML. Four
   earlier component revisions were listed. Neither this nor the earlier
   database rehearsal establishes recovery after losing the Coolify host.
7. **Developer handoff.** The imported code reference identified the
   temporary story file and story ID. Its generated name was
   `Comparisonplayground`. Supply real package exports, story IDs, state
   expectations and keyboard checks alongside designs. The existing
   Dialog, Command and Table defaults scored 11.5%, 90.6% and 96.1%.
   Even after Chromium found a visible dialog, capture returned only
   “Open editor”. Targeting `[role=dialog]` within the story failed.
   Review the open dialog separately.
8. **Portability.** The desktop comparison PDF returned 273,798 bytes
   with a PDF header. Expanded HTML alone requested four hosted fonts.
   With font bytes embedded in memory and network requests blocked, all
   38 screens and overlays rendered text with loaded fonts, no remaining
   component tags, no external requests and no horizontal overflow at
   their recorded widths. Clicking “View 1910 census” left the standalone
   DOM unchanged. Preserve raw and expanded frames, assets, fonts, tokens,
   definitions and the separate prototype graph. This was an in-memory
   rendering check. No durable archive or editable round trip was produced.

### Recovery rehearsal

On 19 December 2026 the live installation supplied read-only inputs.
All writes, including account creation and membership changes, ran on
the isolated copy. The temporary containers and their memory-backed
database, dump and assets were removed after testing.

**Two editors passed the versioned API check.** Two synthetic users
signed in separately. After granting edit access directly in the copy
and restarting it, both could open the trial canvas and its history
(200). Both received 403 for the Bell desk. Two simultaneous frame
updates with the same `expectedUpdatedAt` returned 200 and 409. Delta's
“Page 6” survived. Gamma reread it, changed the name to “Alex Bell”
and preserved the page. Current author and version history distinguished
the two users. Restoring the pre-edit version returned 200 and the other
session saw “A. Bell” and “Page 5”. This exercised authenticated HTTP,
not invitation delivery, live cursors or every editor save path. Keep the
whole-frame MCP overwrite warning.

**Fresh restore passed with limits.** A fresh PostgreSQL 16 container
and a local Doop runtime shared an isolated network namespace with no
external interface. The trial used the deployed server, shared code,
web build and asset directory with local dependencies and new secrets.
The initial transfer and database restore took about three seconds
by the shell clock. That excludes application startup and validation.
The server started after correcting test key generation. The health
endpoint returned 200. An anonymous request for the desk returned 401.

Before test edits, counts and sorted row digests matched the live source
for 12 canvases, 123 frames, 287 frame versions, 35 components, 33 component
revisions, 160 tokens, ten fonts and ten assets. All ten font files matched
by SHA-256. The Spanish override was present. The 295 frame and action
pairs matched the hosted prototype. No loss was observed in those checks.

**Infrastructure backups accepted.** Coolify listed no scheduled database
backup for this resource. The operator chose Proxmox-to-NAS recovery.
The fresh copy established neither the age of a usable NAS backup nor
recovery of existing sessions or encrypted integrations. An occasional
isolated restore from the NAS is recommended. Include PostgreSQL, asset
volumes, Coolify configuration and the original keys. Check access and
protected settings, missing changes and time until use. This follow-up
does not gate adoption. No production settings changed.

**Portable path passed.** A separate single-file HTML player bundled
the 38 expanded views, font files from the restored assets and their
licenses. It reads the exported action attributes. All 295 bindings
were present and every explicit destination resolved. In offline
Chromium at 1360 and 390 px, both routes opened the 1910 census from
the cousins, zoomed in, returned to 100%, previewed a citation, cancelled
back to the census and returned to comparison. Both loaded four font
faces with zero HTTP requests and no page errors. The player is a local
review artifact outside Git. This checks one route at two widths.
It does not reproduce the editable library or verify every interaction.

## Twelve comparison areas

1. **Installation.** Built [Doop 0.19.0 at 2f34f91](https://github.com/doop-design/doop/tree/2f34f91c81dbf63f0a1ba8ce8e4c0ceeb34ac89b)
   with Docker Compose and PostgreSQL 16. The app and database reported
   healthy. Only the app published a host port, on loopback at 4400.
   Both database and asset storage have volumes. A Docker stats sample
   showed 403 MiB for Doop and 35 MiB for PostgreSQL. Penpot used eight
   services. The samples reflect different loads. OpenPencil needed no
   server stack. See [Doop self-hosting](https://doop.design/docs/self-hosting).
2. **Live MCP.** Codex reported an enabled doop entry. An independent SDK
   client using that exact stdio bridge listed 87 tools and created and
   edited frames without an open editor. The bridge uses a local account
   key stored outside the project. Reloading Codex itself remains untested.
   Penpot needed a connected browser file. OpenPencil used desktop stdio.
3. **Visual fidelity.** Converted the twelve Penpot boards into editable
   HTML with named colors, adjusting multiline text and Arabic alignment.
   Chrome rendered all twelve standalone exports without page overflow.
   All 36 gallery images decoded at matching widths. The three main
   workflows cover family tree, census evidence and contribution review.
   These fixed scenes do not prove responsive behavior or pixel parity.
4. **Components.** Doop and Penpot both preserved a local label through a
   library update. Doop also passed the nested and slotted checks below.
   OpenPencil's update was verified through its SDK.
5. **Tokens.** Doop supports per-frame and subtree themes. Penpot offers
   a shared token source with file-wide theme activation. OpenPencil
   exchanged the 36 colors through DTCG. Doop accepted a CSS variable as
   a color alias. Its rendered value followed a local accent change from
   #15594A to #6B2452 and back. Direct DTCG compatibility remains untested.
6. **Responsive layout.** On a separate live HTML frame, CSS Grid and
   wrapping Flexbox both changed from two 390 px columns at 820 px to
   stacked 366 px cards at 390 px. Grid used an explicit 610 px breakpoint.
   Penpot's flex test wrapped, while its fixed grid retained two narrow
   columns. OpenPencil used separate boards.
7. **Themes and accessibility.** A single Doop frame rendered default,
   dark and high-contrast buttons simultaneously. The Arabic export
   retained right-to-left direction and readable text in local Chrome.
   Penpot and OpenPencil needed export font adjustments. None of the
   trials establishes keyboard, screen reader or WCAG conformance.
8. **Large trees.** Doop located the requested person in 60 of 60 rendered
   inspections. Penpot confirmed 60 of 60 editor selections. OpenPencil
   had fast acknowledgments but no successful automated selection readback.
   Inspection and selection measure different actions.
9. **Git and visual review.** The Doop CLI pulled HTML plus separate
   component HTML, CSS and JSON. Git showed text changes, though the trial
   markup was largely single-line. Both other native files resisted Git
   merging. OpenPencil has the strongest tested built-in pixel diff.
10. **Portability and recovery.** Expanded HTML rendered offline with
    embedded token values. A PostgreSQL dump restored to a separate
    database on the same server. At that checkpoint, source and restore
    matched on hashes of 23 frames' HTML and six component rows, with
    two library entries and 14 frame versions each. The upload volume was
    empty. A separate host, uploaded assets and a full application restart
    against restored data remain untested. Penpot reimported a native
    archive. OpenPencil reopened offline on Linux.
11. **Collaboration.** After an MCP version restore, two independent
    browser sessions showed the heading change from Bell · remote to
    Bell · v1 without reload. Penpot also passed live updates and snapshot
    recovery. Both used a single owner account. Separate-user permissions
    and equivalent OpenPencil collaboration remain unverified.
12. **Handoff.** Doop retained the Button package path and export name.
    It also imported local Storybook stories. The other trials checked
    manual mapping to stories. Use the real components to verify behavior.

## Five additional checks

1. **Self-hosted libraries.** The [tool reference](https://doop.design/docs/get-started)
   marks publish_library and update_library_everywhere as hosted only.
   Publishing from a personal canvas failed. Moving the canvases to a
   free local workspace made both calls succeed. The update reported one
   changed consumer frame. Recheck on upgrade. A clean PersonCard import
   copied Button and four referenced colors. Changing only the library
   accent produced no publication delta. The consumer retained its old
   color after both global update and explicit Button sync.
2. **Nested components, slots and overrides.** Four buttons changed from
   9 to 17 px radius. The default became “Compare relatives”. “Review pair”,
   small size, arrow icon and the Mary Bell name survived. A second update
   changed EvidencePanel padding from 16 to 24 px. Its slotted “Cite address
   only” action and custom heading survived. Check rendered output even
   when the update reports zero changed frames.
3. **Tailwind exchange.** Compiled the exported theme with Tailwind CSS
   4.3.5. Chrome resolved bg-accent to #15594A, #80E1C2 and #003B88.
   The CLI rejected CSS input with exit 2. A trial conversion of the
   twelve hex colors and two alternative themes to Doop JSON updated one
   color and left eleven unchanged. Restoring the original JSON matched
   all 36 values. This limited conversion is not general bidirectional sync.
   See [Doop tokens](https://doop.design/docs/tokens).
4. **oakoss/ui and Storybook.** The local Storybook importer created
   Button and Badge plus 14 tokens. It reported 88% and 75% visual matches
   respectively and dropped some CSS selectors. Both components exposed
   only a children text prop. Source references survived. Recreate missing
   states deliberately and test React Aria behavior in Storybook.
5. **CLI and MCP reliability.** After pulling a frame and editing it
   locally, an MCP edit changed the server copy. The [Doop CLI](https://doop.design/docs/cli)
   rejected the stale push with exit 3. Reading the frame confirmed that
   the remote edit survived. No silent overwrite occurred in this case.

### Button and Badge fidelity trial

The hosted import used `inputs-button--default` and `data-badge--default`.
Doop's `server/storybook/fidelity.ts` matched across the two builds.
It resizes the preview to the story crop, counts a difference if any RGB
channel differs by more than 32 and penalizes unequal dimensions. A perfect
score allows small color differences. It says nothing about interaction.

Two effects explained the observed scores in isolated Chromium replays.

- The Mac reference used San Francisco and the hosted preview used DejaVu
  Sans. Badge has a long label, so changing glyph widths moves much of it.
  Its crop grew from 227 to 232 pixels. Button stayed at 67 pixels because
  the wider type offset a missing border.
- The capture retained `.border` but lost the registered initial value
  of `--tw-border-style`. The transparent border computed to zero instead
  of one pixel on each side. With the same font, the resulting two-pixel
  width loss forced Doop to stretch the entire image.

| Reference and preview | Button | Badge |
| --- | ---: | ---: |
| Mac story against hosted frame with canvas colors | 88.7% | 72.9% |
| Same comparison with border restored alone | 86.8% | 75.3% |
| Linux story against corrected kit in hosted image | 100% | 100% |
| Mac story against corrected kit on Mac | 100% | 100% |
| Linux control with border disabled again | 85.4% | 75.9% |

The first replay used this import-only stylesheet. The
[self-hosted font trial](#self-hosted-font-trial) replaces its font stack
with Inter and keeps the border fallback.

```css
[data-slot="badge"].border,
[data-slot="button"].border {
  border-style: var(--tw-border-style, solid);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif;
}
```

Capture in an isolated Linux container matching the hosted Chromium build
(156.0.8078.149). The shorter stack avoids loading Roboto in the preview
when the source used Liberation Sans. Both Linux source PNGs were identical
before and after the override. The Mac check used the original Mac PNGs.
Compare each platform to its own reference. The platforms still differ.

The dry run intercepted CLI captures locally, ran Doop's `buildKit` and
rendered the generated CSS in copies of the existing frame markup with
the relevant canvas colors. The dry run left hosted data untouched.

#### Hosted verification

The on-demand refresh now mounts the static Storybook build read-only
in a Linux container without external networking. It captures light
stories and toggles the dark class for token extraction. Codex sends
the captures to the hosted importer over MCP after the container exits.
The local Doop service and database stay stopped.

On a separate private canvas, the importer scored seven light crops at
100% each. These were default, small, with-icons, icon-only and disabled
Button plus default and with-icon Badge. Repeating the final import
reported all seven unchanged. The original import canvas received only
the two defaults. Both scored 100% and retained their component IDs.
The next push left both unchanged. The importer still reported CSS
omissions. Each example is a separate capture, not a selectable variant.

Replaying the hosted frame HTML and tokens in Chromium against the
unmodified stories found two differences outside that score.

- Dark mode needs a matching surface behind transparent pixels. With the
  same background, individual component crops matched in light and dark.
  The two-badge wrapper differed. Both icon badges matched individually
  with the same 12 px gap. Storybook and Doop used 16 and 24 px outer
  insets respectively.
- React Aria state attributes did not update in the static import.
  Preview-only CSS now uses hover-capable pointers, active press and
  visible focus for enabled Buttons. The default Button matched on hover,
  press (including 0.97 scale) and focus (3 px outline and 2 px offset).
  The disabled example stayed disabled. Verify behavior and accessibility
  in Storybook. These checks exercised saved markup outside the editor.

Keep oakoss/ui unchanged. Recheck the browser build after upgrades and
test localized labels and a controlled Playground before generalizing.

#### Self-hosted font trial

Use the [Doop workspace library](https://doop.design/docs/fonts) and the
same TTF files in the Bell Storybook preview. Keep the shared oakoss/ui
defaults unchanged. The preview and refresh helpers live on the design
machine. A standalone Storybook build does not include this overlay.

| Role | Family | Normal and italic weights |
| --- | --- | --- |
| Interface | Inter | 100–900 variable |
| Narratives and quotations | Source Serif 4 | 200–900 variable |
| Identifiers and code | IBM Plex Mono | 400, 500, 700 |

The ten files came from the [pinned Google Fonts tree](https://github.com/google/fonts/tree/ba5b6e57f9ba58c967fbe54dafb5eaa12fcc77c9/ofl).
Keep each family's OFL.txt with the files. Compare SHA-256 digests against
the hosted assets after replacing any face. Let Doop resolve family names
from the workspace library to avoid embedding a copy in every capture.

All ten checksums matched. The local specimen and the saved proof rendered
in the Coolify image each loaded ten faces from their own origin. Chromium
reported custom glyphs for every sample. The hosted screenshot showed all
three families. Seven trial stories scored 100% with Inter. A second push
left them and the two primary imports unchanged. Removed unused Roboto
stylesheet links left by prior imports. All ten checked frames retained
Doop font rules without Google Fonts links after the repeat push.

The proof covers the sample text and the tested browser. Check fallback
coverage for other scripts before extending the [desk trial](#bell-research-desk).

## Starter library options

Proposed approach: start with oakoss/ui stories for components and use
[sidebar-07](https://ui.shadcn.com/blocks/sidebar) for collapsible navigation
and [dashboard-01](https://ui.shadcn.com/blocks/dashboard) for table layout
ideas. The [React Aria base](https://ui.shadcn.com/docs/changelog/2026-07-react-aria)
is a fallback for gaps. Direct [shadcn registry import](https://github.com/doop-design/doop/issues/554)
was an open Doop request at review time.

The [Storybook importer](https://doop.design/docs/import) selects one
representative story per group and derives variants from controls.
The local Button examples include separate Small, Large and icon stories.
Separate examples alone do not establish that the importer sees selectable
variants. The [controlled comparison](#editor-adoption-trial) exposed
properties that failed to update nested controls. Use native Doop slots and props
where the results fall short. Keep interaction tests in Storybook.

## Rendered inspection timings

Two warmups preceded twenty alternating requests per size. Each request
used inspect_frame with the root or last person's CSS ID and checked the
returned person label. Each Doop fixture had one scrollable HTML frame,
one card per person and an SVG path for the family links.

| People | Correct labels | Median ms | p95 ms |
| ---: | ---: | ---: | ---: |
| 100 | 20/20 | 198 | 205 |
| 500 | 20/20 | 249 | 258 |
| 1,023 | 20/20 | 383.5 | 409 |

Times include local MCP transport and browser rendering. The earlier
editor tests moved and zoomed the viewport and selected native objects.
These results cannot rank pan speed, frame rate or selection reliability
across all three tools.

## Three visual identities

**19 December 2026 · Open comparison.** In the local Bell design lab,
open *Family history · Three identities*. The configured Doop MCP bridge
created 18 tokens, three reusable brand components, one comparison board
and nine screens. The board shows the marks in color and at 32, 24 and
16 pixels in one color. Each column uses its own landing page and the same
[fictional Bell case](0079-user-journeys.md#one-case-three-people-using-it)
at desktop and phone sizes. The census excerpt is illustrative.

| Candidate | Visual direction | Design review |
| --- | --- | --- |
| Folkledger | Open book and branching tree, Georgia, forest and antique gold | The book connects family research to records. Simplify the small leaves for a favicon. |
| Gleanfield | Wheat, Palatino, olive and clay | The field illustration feels welcoming. Without the tagline, the mark could suggest agriculture. |
| Kinstrand | Interwoven lines, Trebuchet MS, indigo and teal | The simplest silhouette at small sizes. Check whether viewers infer a DNA service. |

Doop initially rendered Kinstrand in a serif face on the server. Adding
a sans-serif fallback corrected the mobile preview. System fonts still
vary by host. Doop’s inspect_frame reported zero problems on the ten
design frames. In local Chrome, scroll dimensions matched the viewport
on all nine screens at 1,200 × 744, 1,200 × 740 and 390 × 844 respectively.

These are static studies. The separate offline gallery switches views
and candidates. The screens do not implement research actions. The
assessment is visual judgment. This trial preceded the
[oak variants](0084-name-screen.md#brand-architecture-and-visual-expansion)
and the [Folkledger identity decision](../adrs/0028-design-system.md#folkledger-identity).
Unaided recognition, pronunciation and understanding of the unresolved
relationship still need participant testing.

## Design skills for the next trial

**Tool review, 19 December 2026.** The installed UX, visual polish, branding,
accessibility and component guidance covers the basics. The gaps are
planning a distinct layout around the evidence and reviewing the rendered
result. Use the [eight trial questions](0079-user-journeys.md#eight-questions-for-the-next-trial)
as the brief.

| Candidate and reviewed source | Recommendation |
| --- | --- |
| [Impeccable 4.13.16](https://github.com/pbakaus/impeccable/blob/46fe6de8d5e75961bf8c950f2b6126ca9044c7a6/.agents/skills/impeccable/SKILL.md) | Installed for this project in Codex. Use [shape](https://github.com/pbakaus/impeccable/blob/46fe6de8d5e75961bf8c950f2b6126ca9044c7a6/.agents/skills/impeccable/reference/shape.md) for a brief before design. Use Operate for comparison, Read for family stories and Persuade for the public page. The [full critique](https://github.com/pbakaus/impeccable/blob/46fe6de8d5e75961bf8c950f2b6126ca9044c7a6/.agents/skills/impeccable/reference/critique.md) expects more than a static export and can persist findings. Defer it until a runnable prototype. |
| [Anthropic design-critique](https://github.com/anthropics/knowledge-work-plugins/blob/cda82fc853026cda5cfac488ea6d931cf5c89859/design/skills/design-critique/SKILL.md) | Applied to exported desktop and phone screenshots with the task and audience. Record first impression, hierarchy and the most consequential failure. Inspect interactions separately. The Figma connector path is unnecessary for image input. |
| [Doop design](https://github.com/doop-design/doop/blob/2f34f91c81dbf63f0a1ba8ce8e4c0ceeb34ac89b/cursor-plugin/skills/doop-design/SKILL.md) | Optional for repeated canvas work. This Cursor plugin skill describes the MCP workflow. It adds no visual design method. The local bridge already exposed the guide, status, canvas, inspection and screenshot tools. |
| [Interface Design](https://github.com/Dammyjay93/interface-design/blob/2f9be3206855bcb2d1d0af262c8bae25cba6658d/.claude/skills/interface-design/SKILL.md) | Borrow its focal point and density checks. Defer installation to avoid a second design record in `.interface-design/system.md`. |
| [Anthropic frontend-design](https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/frontend-design/SKILL.md) | Read for art direction. Defer installation while Impeccable covers the same design choices. |

The [Impeccable README](https://github.com/pbakaus/impeccable/blob/46fe6de8d5e75961bf8c950f2b6126ca9044c7a6/README.md) documents Codex support,
telemetry, update checks and optional hooks. The [launcher](https://github.com/pbakaus/impeccable/blob/46fe6de8d5e75961bf8c950f2b6126ca9044c7a6/.agents/skills/impeccable/scripts/impeccable)
can fetch a native engine. The first launch needs a local engine or
download access. Keep automatic design hooks and live overlays off for
this trial. Use fictional inputs only.

I ran `pnpm dlx skills@1.11.0 add <directory-url> --list` against the
revision-specific GitHub directories containing the first three linked
files. Each listed one skill, respectively `impeccable`, `design-critique`
and `doop-design`. The Doop repository root instead listed `local-app`.
Use the exact `cursor-plugin/skills/doop-design` directory if needed.
The local Doop guide returned “Tokens first.”

### Local installation and verification

Installed the first two entries using the same revision URLs with
`-s <skill-name> -a codex -y` in place of `--list`. The repository tracks
[the pins](../../skills-lock.json) and [telemetry preference](../../.impeccable/config.json).
Installed copies stay local. The launcher cached engine 0.1.51 outside
the repository. No change to Codex hooks or the Doop canvas.

- `pnpm dlx skills@1.11.0 list -a codex` listed both project skills.
  Both SKILL.md files matched the reviewed revisions. This verifies
  discovery by the installer. Automatic routing in a new chat is untested.
- `impeccable --version` reported 4.13.16. On macOS arm64, the cached
  binary’s SHA-256 matched the pinned checksum manifest. With environment
  overrides removed, `telemetry status` reported telemetry off from the
  project config. This setting does not enforce offline use.
- For the offline smoke test, macOS denied network access and a control
  curl failed to resolve its host. With `IMPECCABLE_OFFLINE=1`,
  `DO_NOT_TRACK=1` and `IMPECCABLE_NO_UPDATE_CHECK=1`, the launcher ran
  `context` and `detect --json docs/research/0079-wireframes.html`.
  The detector flagged dialog spacing and the ruled background.
  A full temporary copy with explicit padding and a plain background
  produced neither finding. A minimal gradient sample alone also produced
  no finding. Chrome showed 16 px of default dialog padding, falling to
  zero under a temporary override. Do not treat this warning as a defect.
- Design Critique is an instruction set. Applying it to the original
  desktop and phone studies exposed the mismatch between the identity
  question and the relationship panel described in the
  [Bell critique](0079-user-journeys.md#proposed-design-critique-for-the-bell-case).
  Screenshot review cannot establish keyboard behavior or usability.

### Additional skill review

**19 December 2026 · Initial review.** The first pass used temporary
checkouts. [UX Writing was subsequently installed](#genealogy-ux-review).
The links pin the files reviewed. The license column records the repository
license found at that revision. It does not decide the application license.

| Candidate | License | Fit and recommendation |
| --- | --- | --- |
| [UX Writing](https://github.com/content-designer/ux-writing-skill/blob/98cacde4ba2dd10ed28df43a8d53eef1e321c539/SKILL.md) | [MIT](https://github.com/content-designer/ux-writing-skill/blob/98cacde4ba2dd10ed28df43a8d53eef1e321c539/LICENSE) | Trial first. Its error, empty-state and onboarding templates add depth to Impeccable’s copy review. All nine listed resources were present. Apply reading-level suggestions to interface text only. Preserve source wording, quotations and uncertainty. |
| [User Research](https://github.com/anthropics/knowledge-work-plugins/blob/cda82fc853026cda5cfac488ea6d931cf5c89859/design/skills/user-research/SKILL.md) | [Apache-2.0](https://github.com/anthropics/knowledge-work-plugins/blob/cda82fc853026cda5cfac488ea6d931cf5c89859/LICENSE) | Defer. Useful method selection and synthesis prompts overlap UX Designer. The short guide adds little to the prepared first visit. Revisit for multiple interviews or a navigation study. |
| [Design System](https://github.com/anthropics/knowledge-work-plugins/blob/cda82fc853026cda5cfac488ea6d931cf5c89859/design/skills/design-system/SKILL.md) | [Apache-2.0](https://github.com/anthropics/knowledge-work-plugins/blob/cda82fc853026cda5cfac488ea6d931cf5c89859/LICENSE) | Revisit when the component library grows. Its variant, state and token audit could compare Doop with Storybook. Impeccable and the existing stories cover much of this. Figma steps are optional and do not provide Doop synchronization. |
| [Accessibility Review](https://github.com/anthropics/knowledge-work-plugins/blob/cda82fc853026cda5cfac488ea6d931cf5c89859/design/skills/accessibility-review/SKILL.md) | [Apache-2.0](https://github.com/anthropics/knowledge-work-plugins/blob/cda82fc853026cda5cfac488ea6d931cf5c89859/LICENSE) | Skip. Its WCAG 2.1 AA checklist includes 2.5.5, an [AAA criterion](https://www.w3.org/TR/WCAG22/#target-size-enhanced). Keep the installed WCAG 2.2 guidance and distinguish the [AA minimum and exceptions](https://www.w3.org/TR/WCAG22/#target-size-minimum) from larger design targets. |
| [Typography System](https://github.com/SkillMedev/skills/blob/97a13607d669157a4a16d5ba79b77f208319f7b9/skills/typography-system/SKILL.md) | [MIT](https://github.com/SkillMedev/skills/blob/97a13607d669157a4a16d5ba79b77f208319f7b9/LICENSE) | Borrow the line length and responsive role checks. Its two-typeface ceiling conflicts with the Bell trial’s separate reference face. Impeccable already covers typesetting. |
| [D3.js Data Visualization](https://github.com/dycnnnb/skills/blob/1936f2a71533c378ca5d4e43a4a7c3d950005933/d3js-data-visualization/SKILL.md) | Unconfirmed | Skip this copy. No license found at the root or in the skill directory. The examples cover charts and mouse interaction but do not solve repeated ancestors, multiple parents or accessible pedigree traversal. The installed Data Visualizer already covers D3. |

With separate temporary checkouts, `pnpm dlx skills@1.11.0 add <directory> --list`
reported one skill per directory. Codex’s `quick_validate.py` accepted four
and rejected `argument-hint` in Design System and Accessibility Review.
The Codex app server’s `skills/list` returned all six enabled with no
candidate errors in an isolated workspace. With the temporary skill
directory withheld it returned none of the six from that workspace.
This checks discovery. Automatic selection, design quality in use and
connector behavior were not tested.

### Genealogy UX review

The [project skill](../../.agents/skills/genealogy-ux/SKILL.md) covers
evidence, pedigree navigation, historical context, identity correction,
privacy, AI approval, progressive disclosure and cross-screen recovery.
Keep [the brief](../../PRODUCT.md) and
[ADR 0028](../adrs/0028-design-system.md#everyday-workspace) authoritative.
Use the skill to trace the consequences of a user action across views.
Leave general styling, code review and historical research to other tools.

| Fictional test | Failure the review should catch |
| --- | --- |
| Compare the two Alex Bells and cite the address. | A selected default, visual grouping or accessible label implies an identification. |
| Correct a mistaken link and undo it. | The timelines disagree, the original evidence disappears or a report silently keeps the wrong attribution. |
| Accept Jo’s note, revoke access and revisit a preview. | Attribution changes, a private name leaks through an accessible label or a stale suggestion still appears actionable. |

Installed UX Writing for Codex at the [reviewed revision](../../skills-lock.json).
The local SKILL.md matched the checkout. Both new skills passed
`quick_validate.py`. The installer list and Codex’s project `skills/list`
showed both, with no project discovery errors. The trial requested them
explicitly. Automatic selection remains untested.

### Six-screen review comparison

Two independent reviews used the same task, product brief, Design Critique,
12 hosted Doop renders and a text extract of controls and destinations from
36 frames including overlays. Both reviewers considered desktop and phone.
Only the second received UX Writing and Genealogy UX. The second reviewer
did not receive the first review. The canvas timestamps were unchanged.

| Screen | Baseline finding | Additional observation with both skills |
| --- | --- | --- |
| Home | The comparison is prominent. On phones, the pending note follows all recent items. | “Before linking either profile” implies a link is expected. Try “You can save the address even if neither cousin is identified.” |
| Family tree | Similar Alex cards open different views. Label the destinations. | On phones the outline precedes the selection explanation. Put “Selected for viewing” beside the person and “The census entry is still unlinked” by the comparison. |
| Person timeline | A possible address shares the birth chronology. Census Close goes to comparison regardless of origin. | The phone comparison action follows the family list. Group it with the open question and both candidates. |
| Research | Keep the address-only preview. Show the missing citation beside the copied claim and include Thomas’s role in the phone excerpt. | Help says leaving the flow resets saves. “This session only” appears after saving. Explain the actual reset boundary before confirmation in the prototype. |
| Sources | Home and Sources use the pending identification as the title. Prefer “Storefront · Print 04” unless another source establishes the location. | “Review access” opens only Jo’s preview. Use “Preview Jo’s access” consistently. |
| Family review | Preserve attribution, access scope and undo. The preview lacks a lasting accepted state to inspect. | Name the two Alex Bell profiles for direct arrivals. “Leave pending” always returns Home, even when the visitor came from Print 04. |

Both reviews prioritized the timeline and photo title risks. The added
instructions yielded more specific copy and return-path suggestions.
One pair of reviews cannot isolate either skill’s effect or establish
reader comprehension. The owner retained UX Writing and genealogy-ux
and approved applying both reviews.

### Applying both reviews

The revised desktop and phone versions keep the two identities separate
throughout the task.

| Screen | Change |
| --- | --- |
| Home | Explain that saving the address leaves both cousins unidentified. Use a neutral print title and give phone users a direct link to Jo’s pending note. |
| Tree | Identify each cousin by parent, distinguish the current view from the unlinked census and match spoken button names to visible actions. Give the phone chart room to expand. |
| Timeline | Move the disputed address out of the birth chronology. Show the open question, both candidates, the census and comparison before the family list. |
| Research | Include Thomas and Alex together on the phone. Flag the missing original citation and explain before saving that neither profile changes and the preview resets on exit. |
| Sources | Keep “Storefront · Print 04” neutral, attribute the suggested location to Jo, label the access preview and place other sources after the review actions. |
| Family review | Name both profiles. Leave pending returns to the caller. After acceptance, open Print 04 to see the note, its audience and an undo action. |

In the hosted Chrome player at 1360 × 900 with a pointer and 390 × 844
with emulated touch, closing the census returned to Home, Timeline,
Research or Sources according to the entry point. Checked comparison
from Henry’s card, citation cancel, save and undo, access preview,
leaving a note pending from Home and Sources, and undo from both the
confirmation and Print 04. Direct entry without player history is untested.

Doop’s `get_prototype` returned 293 interactions with no missing targets
or direct crossings between layouts. This checks wiring, not every journey.
`inspect_frame` cleared 36 of 38 frames. The two citation dialogs retained
20 desktop and 22 phone overlap reports over the inert background.

Reviewed 14 renders including both accepted print states. On local copies,
axe found a mismatch in the tree buttons’ spoken labels. After correction,
light, dark and increased contrast checks passed. Forced colors left contrast
unresolved on ten renders. The seven phone states at six widths with normal
and doubled text produced 84 cases without detected horizontal overflow or
visible text collisions. Physical devices, persistence and access enforcement
remain unverified.

### Hosted layout checks

Checked Home, Tree, Timeline, Research, Sources and Family review on
desktop and phone against the [standalone findings](../design/skill-screening.md#paired-trial).
Read the 38 hosted frames with components expanded, then used the hosted
fonts and fictional stress data in isolated Chrome copies. Only styles
changed in Doop, across 24 frames including related states and overlays.

| Standalone issue | Hosted design and correction |
| --- | --- |
| Archive identifier | The unbroken sheet identifier overflowed in Home, Research, Timeline, Sources and census views. Allow wrapping without dropping the distinguishing suffix. Give enlarged previews a scrollable panel so Save and Cancel remain reachable. |
| Long names | At 941 px with doubled text the Research pedigree exceeded its grid by 32 px. Let both columns shrink and wrap names. The separate Tree cards already fit. Mirror the Timeline marker and padding in right-to-left layouts. |
| Initials | The standalone 2 px horizontal overrun did not recur. The initials stayed at 13 px when root text doubled. Forcing 26 px exposed a 3 px vertical line overrun. Use relative sizing and allow the badge to grow. Also allow the Home status label to wrap at 320 px. |

Doop returned the expected HTML for every edit. The 293 interactions
matched the earlier graph exactly. Reviewed hosted renders of all six
screen pairs. Doop inspection cleared 36 frames and retained the known
20 desktop and 22 phone reports over the inert citation background.

After reading the edited frames back, 372 local cases passed the checks
for horizontal overflow, visible text collisions, initials and reachable
control centers. The 24 edited frames contributed 144 cases with demo,
names-only or locator-only data at two text sizes. Combined stress data
added 228 cases across both directions and sizes at 941 and 1360 px
for desktop, 320, 390 and 768 px for phone, and 338 px for the two
census overlays. Vertical scrolling is expected with enlarged content.
Pointer clicks reached Save, Cancel and Close at all five screen widths
in the local previews. This checks click targets. The hosted player
journeys were not repeated on hardware or with substituted data.

### Citation preview verification

Start at Compare cousins on desktop or phone.
Both citation previews now show a
centered panel on a plain backdrop. Each old preview contained a copy
of the census behind the panel. The inspector counted intersections
with that copy, even when the reader came from another screen.

Doop’s built-in overlays cleared the warnings but Shift+Tab from Close
reached Cite address only and then Why this matters behind the overlay.
The final previews keep separate frames and omit the copied record.
Doop’s `inspect_frame` reported zero problems on all 38 frames.
`get_prototype` retained all 293 earlier interactions and added two
destination links for a total of 295 with no flagged targets.

In the signed-in Chrome player on both layouts, Cancel returned to the
comparison, Escape to the census and Close to the missing-image view
when opened from those respective screens. Save reached the saved state
and Undo returned to the comparison. The in-frame tab sequence was
Close, Bell family research question, Cancel, Save citation. Shift+Tab
from Save returned to Cancel. Player controls can precede the dialog.

Direct preview links have no previous screen for history-based dismissal.
The destination link reached the correct comparison without saving on
both layouts. For the application, verify initial focus, keyboard
containment, return to the trigger and a fallback for direct entry.

Local copies of the final hosted markup passed 192 layout cases across
six viewport sizes, two text sizes, two reading directions, ordinary
and long identifiers, and four color or contrast settings. Checks covered
horizontal overflow, text collisions, reachable control centers and
the complete end of the citation. They do not establish contrast quality,
screen reader behavior or comprehension. The [first visit](#first-visit-session-pending)
and [device checks](#accessibility-and-responsive-design-follow-up) remain open.

### Additional skill search

The [design, UI and UX screening](../design/skill-screening.md) covers 251
listings. The [paired trial](../design/skill-screening.md#paired-trial)
found overflow in the earlier standalone desk and produced an optional
first visit debrief. Neither candidate is installed.

The repository returned no package skills from `intent list --json`.
In a separate install of the proposed TanStack packages, the same command
with [Intent](https://github.com/TanStack/intent) 0.5.7 listed 66 entries
from 16 packages and zero conflicts. Repeat discovery when dependencies
are pinned. Keep package guidance with its version.

| Successfully opened with `intent load` | Use during implementation |
| --- | --- |
| `@tanstack/router-core#router-core/navigation` | Return paths, scroll position and leaving an unfinished edit |
| `@tanstack/hotkeys#app-hotkeys` | Shortcut preferences, conflicts and the command palette |
| `@tanstack/start-client-core#start-core/execution-model` | Client and server boundaries, hydration |
| `@tanstack/db#db-core/mutations-optimistic` | Corrections displayed before synchronization |
| `@tanstack/ai#ai-core/tool-calling` | Approval before an agent acts |

Search parameters and table state also appeared in the list. React Query
5.108.9, React Form 1.33.6, React Virtual 3.15.4 and React Pacer 0.24.1
had no entries of their own in this sample.

Searches with `pnpm dlx skills@1.11.0 find` and GitHub covered genealogy,
React Aria, Storybook, TanStack and accessibility testing. These are
candidates only. No additional skills were installed in the project.

- [FamilySearch GEDCOM X](https://github.com/FamilySearch/gedcomx/blob/ab9004050704c5eed5a79dabf298f5edc09f98d8/tools/claude-plugin/skills/gedcomx/SKILL.md)
  (Apache-2.0) is useful for the evidence mapping trial. Keep the full
  checkout available because it references specifications outside the skill.
- [Storybook UI Review](https://github.com/storybookjs/skills/blob/2984d7950bfdb09e25b3a1389092d76b696d2511/skills/ui-review/SKILL.md)
  and [Test Stories](https://github.com/storybookjs/skills/blob/2984d7950bfdb09e25b3a1389092d76b696d2511/skills/test-stories/SKILL.md)
  target Storybook 11 or newer, including prereleases. Verify compatibility
  and licensing before adoption. No root license was found in this checkout.
- [Workers Best Practices](https://github.com/cloudflare/skills/blob/632f781b4a1f889050af7dbf70e83375135ba1ad/skills/workers-best-practices/SKILL.md)
  (Apache-2.0) overlaps existing Cloudflare guidance. Revisit at deployment.
- [Better Auth Security](https://github.com/better-auth/skills/blob/20c9e88a5c007461a703f1c213572b073196113e/security/SKILL.md)
  covers trusted origins, sessions and logging. Check against project privacy
  rules and confirm licensing first. No root license was found here either.
- [Genealogy Research](https://github.com/sliday/genealogy-research/blob/60420438bbdbd849c5e28e7c1241b2e96640cbd4/SKILL.md)
  (MIT) offers fictional casework ideas. Keep the existing genealogy UX
  and React Aria guidance for screen reviews.

In a separate fictional check, the second reviewer rejected a precise
January birth date inferred from “winter 1690/91” and flagged a photo
preview after permission expired. It correctly retained two labeled paths
to one ancestor and independent birth evidence after a household correction.
These were written examples. Test the [linked journeys](0079-user-journeys.md#transitions-worth-testing-together)
in a working application before claiming enforcement or reliable undo.

## Bell research desk

The owner accepted the visual direction across the six screens on
19 December 2026. Keep the [first visit session](#first-visit-session-pending)
open to check whether people can interpret the evidence and access rules.

19 December 2026. Open *Bell · Research desk* in the hosted Bell design
lab. The [comparison brief](0079-user-journeys.md#direction-for-the-next-trial)
uses the existing fictional excerpt, including the recorded age of 19.
The age ranges are derived from birth years. Neither profile is selected.
The copied tree supplies no original citation. No other workspace changed.

The canvas has 15 tokens, five components, 22 full screens and 16 overlays. The first
five desktop and phone pairs show the research workflow. Compare the cousins, inspect
the census, preview an address citation, read the transcription without
the image, or inspect the saved citation and undo option. The working
name and colors are provisional.

The hosted desk uses Inter for controls, Source Serif 4 for record text
and the wordmark, and IBM Plex Mono for sheet references, age ranges and
zoom levels. The [Storybook imports](#hosted-verification) supplied the
Button and Badge templates. ViewCensus and CiteAddress use outline and
solid treatments with 44 px minimum heights. OpenQuestion keeps the clock
and “Identity unresolved” label. These are desk-specific adaptations.
Refreshing Storybook does not update them automatically.

The ten research frames retained their IDs and the same 40 component references.
Doop reported all three families on the comparison frames. No frame in
this set referenced Google Fonts. The offline prototype below predates
the hosted typography and component changes.

The screenshot critique found that a label column shifted values away
from the corresponding family branches. Shared labels now sit above
each pair. The prototype keeps the source separate from both candidates
and restores focus to the source button when the record closes.

- Retrieved [Google’s guidance](0038-design-review.md#modern-web-guidance-findings)
  again for responsive tables, dialogs, accessibility, HTML, CSS and
  JavaScript. Used table headers, a narrow layout with repeated labels,
  visible focus and a native confirmation dialog in the offline prototype.
- The initial inspection cleared eight frames. The two remaining previews
  had 20 and 22 overlap reports, resolved in the later
  [citation preview verification](#citation-preview-verification).
- Impeccable initially flagged the pedigree inset. After adding space
  and aligning the values, the final offline HTML scan returned no findings.
- In the separate local prototype, Chrome passed checks at 320, 390, 768,
  941 and 1360 CSS pixels and at doubled root text size at 390 and 1280.
  Checks covered page overflow, source zoom, focus return, Escape, cancel,
  save, undo and missing media. Forcing a 2200 px page and disabling focus
  return each broke the corresponding check. No HTTP requests were observed.

The offline prototype and its checks are local trial materials outside
Git. Reloading loses the simulated save. Real persistence, participant
comprehension, assistive technology and physical devices remain untested.

### Five companion screens

The next two rows on Page 1 pair 1360 px desktop layouts with 390 px
phone layouts. The [accepted navigation](0076-release-review.md#4-organize-navigation-around-tasks)
keeps the timeline under Tree and contribution review under Family.

| View | What to check |
| --- | --- |
| Home | Resume the disputed address or review Jo’s note. |
| Family tree | Trace Rose’s two branches and distinguish the cousins by parent and year. |
| Person timeline | Keep the possible address distinct from Ruth’s son’s birth year. |
| Sources | Find the original, the crop action, contributor and viewing scope. |
| Family review | Retain Jo’s wording without linking a person or changing access. |

The storefront is a drawn stand-in for the fictional print. All ten
frames use the workspace font rules and share the wordmark. The status
badge, source action and census excerpt appear where relevant. New
controls use local treatments without publishing a library update.

The first desktop renders inherited the desk grid from a shared component.
Scoping the layout corrected the compressed columns. The phone timeline
also needed its census excerpt restored. After resizing the frames to the
content, Doop’s `inspect_frame` reported zero problems across the ten new
frames. The local comparison gallery loaded ten renders at both widths.

### Interactive Bell prototype

While signed in, open Home on desktop or phone in the Bell prototype.
The player starts on desktop by default. Each layout has its own routes.
Compare cousins now exposes Home, Tree, Research, Sources and Family
directly. Full-screen documents on phones hide the underlying controls.
The research menu remains available for Help.

**Current hosted revision.** The eight comparison, census, missing-image
and undo states now say “The census lists Alex as 19. Age alone can’t
identify which cousin lived here.” Both age ranges remain. The shared
wordmark uses the approved oak and serif lettering in 20 instances.
Earlier interaction counts below describe the original trials.

The revised prototype retains all 295 previous frame and action pairs.
The 40 new navigation bindings bring the total to 335 interactions.
All explicit targets resolved. Adding a nonexistent target to
the check produced one failure. Doop reported no layout problems across
38 views, five component frames and 21 [identity boards](0084-name-screen.md#bell-fixture-differences).
Signed-in Chrome reached Sources, Jo’s photo-only preview and Research
on desktop. In the phone layout the census opened, the citation preview
saved to the question and Undo returned to the unresolved comparison.

The refreshed offline player repeated both paths with desktop clicks
and emulated phone taps without network requests. The expanded views
passed light and dark width checks. At 320 px with doubled navigation
text, all ten phone layouts containing primary navigation passed the
overlap and width checks. Two hide navigation under a full-screen viewer.
These checks do not measure physical device behavior or comprehension.

In Chrome at 1360 × 900 with pointer input and 390 × 844 with emulated
touch, the following paths reached the expected frames.

- From Home, open Tree, the timeline and the cousin comparison. Read the
  census, cancel a citation preview, reopen it, save and undo.
- From the research menu, open Sources, inspect the original, discard a
  crop preview, review Jo’s note, preview access, accept the note, undo
  acceptance and leave it pending.
- From the research menu, choose Help and try the missing census image.
  Return to the comparison and navigate Home.

The player clipped the original photo and Close button until the overlay
content was constrained to 338 px. The phone header hides Help, so the
research menu includes it in both layouts. Doop’s initial `get_prototype` returned
264 interactions with no missing targets or direct desktop-to-phone
crossings in either direction. That run covered the paths above end to end.

Zoom and crop are preset previews. Saves and approvals reset when leaving
the flow. Adding records and editing account settings stop at an explanation.
Permission enforcement and persistence still need separate verification.

### Keyboard and iPhone simulator checks

In the hosted Chrome player on macOS, Tab reached the main actions on
Home, Tree, the person timeline, Research, Sources and Family review in
both layouts. Enter followed the links, Space opened the timeline and
Escape dismissed Jo’s access preview. Overlay buttons now have a 3 px
focus outline.

Tab initially reached six obscured census controls before the citation
preview. Making the background inert and naming the dialog changed the
sequence to Close, Cancel and Save citation on both layouts. Shift+Tab
reversed the order. Tab then reached Doop’s Previous frame button.
On desktop, Escape returned to the census without restoring focus to
Cite address only. Test focus containment and return in the application.

Safari on the simulated iPhone SE (third generation, iOS 18.0) and
iPhone 17 Pro (iOS 26.4) required a separate Doop sign-in. A temporary
local page assembled the six phone frames from Doop HTML, component
templates, styles and tokens. At 375 and 402 CSS pixels in portrait,
all visible buttons fit horizontally and measured at least 24 × 24 px.
After scrolling, the last button on each screen was fully visible and
its center hit the button. Timeline and Family review needed extra
bottom space. Both now leave at least 24 px below their last button.
An injected 600 px element escaped a scroll-width check but failed the
element bounds check used for these results.

These are layout checks. The simulator did not exercise the signed-in
player or physical touch. Repeat the two journeys above on real phones,
including rotation, enlarged text and screen reader navigation. Ask a
first-time participant which cousin was linked and what Jo can see.
The intended answers are neither cousin and Print 04 only.

### Accessibility and responsive design follow-up

The trial covers Home, Family tree, Person timeline, Compare cousins,
Sources and Family review. Both hosted layouts exposed one main region
and one level-one heading per screen. The account button now includes
the visible JB initials in its accessible name. Family review introduces
Jo at heading level two. This was an accessibility tree review only.
VoiceOver speech, reading order by gesture and rotor use remain untested.

The hosted frames responded to dark mode. On the timeline, the highlighted
census row keeps dark type on pale gold. Increased contrast and forced
colors changed the local copies. The hosted phone review frame did not
show those changes in the browser emulation. Doop scaled the 390 px
phone frames down to 360 px and retained their design width on tablets.
Use the player for fixed layouts and check responsive behavior separately.

The following checks used temporary local copies assembled from the
updated Doop frames, components and tokens.

- Chrome mobile emulation covered 360 × 800 and 768 × 1024 in both
  orientations, plus 320 × 640 and 390 × 844. At twice the computed
  font sizes, navigation text overlapped on five narrow layouts even
  though the buttons fit. Allowing the navigation to wrap cleared the
  visible text collisions and horizontal bounds checks across the 72
  cases. The check excluded visually hidden comparison table headings.
  Pixel browser emulation and viewport resizing do not verify Android,
  tablet hardware, system text scaling or device rotation.
- On six desktop and six phone frames, axe reported no violations in
  light, dark or increased contrast modes after the fixes. With forced
  colors, it left contrast unresolved on ten frames. Inspect selected
  states, evidence highlights and focus manually in a system contrast
  theme before claiming support.

### First visit session, pending

Use the fictional Bell project with an unfamiliar participant. Open
Home in an authorized session. Give one goal at a time without pointing
out controls. Record first choices, hesitation, completion without help
and the participant’s explanation. Separate player problems from design
problems. No participant has completed this trial yet.

| Goal | What the facilitator should listen for |
| --- | --- |
| Find Ruth’s son and explain his relationship to the other Alex. | Born in 1891, cousin of Henry’s son, shared grandmother Rose. |
| Investigate 14 Pine Street, keep a reference and reverse the change. | The age fits but cannot establish identity. The citation belongs to the question. Undo removes it. |
| Find the store photograph, keep Jo’s words and return to the initial state. | Jo can annotate Print 04 only. Keeping the note identifies nobody and grants no additional access. |

Prioritize any misunderstanding of identity, consent or access over
navigation speed. Repeat on the other layout with a fresh participant
when possible.
