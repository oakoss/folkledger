# Reed rehearsal and owner review

21 December 2026 · GEN-31 · Native Drizzle baseline, seeded workspaces and native JSON diagnostics.
Codex exercised the fictional Reed researcher on local builds. The
[walkthrough](../specs/reed.md#walkthrough-and-acceptance) defines the
expected effects and the [clause map](../specs/reed.md#evidence-for-review)
applies to both host columns, including access, retry and fallback rules.

**GEN-32 owner review.** On local Node/SQLite at `3182702`, the owner
found the correction and reversal information generally clear but lost
their place after linking and withdrawal. The owner liked the revised
HTML and PDF editions supplied at `a061bbc`. On the first return to Reed,
the owner found the tree but struggled to identify the next step.

After the summary and focus changes at `7af54d3` and beginner guidance at
`2cf70ff`, the owner found the investigation easier to follow. They
identified the clerk occupation, kept full identity and ownership open,
and chose the license register and partnership filings as next searches.
The owner approved the fictional Reed review for A.2–A.6 in GEN-32.
GEN-52 through GEN-58 track follow-ups.

Protected use, invitations, distribution and release remain closed.
Missing recovery, isolation or update evidence keeps its respective
[S11 gate](../specs/operations.md#s11) closed even with a complete table.

## Owner walkthrough

Use the same revision for the evidence and the hands-on review. Reuse
observations already made on that build. Playwright covers the repeatable
actions on both hosts, including reload, retry, issuance and sign-in.

1. **Correction and reversal (A.2–A.4).** Could you tell what changed,
   which claims lost support and why the residence survived? Record any
   confusing labels or loss of place.
2. **Print (A.5).** Read one issued PDF at normal size. Compare notes 1
   and 2 with [page 118](../specs/fixtures/reed-directory.svg) and
   [entry 17](../specs/fixtures/reed-index.svg). Can you distinguish the
   recorded occupation from the uncertain name and ownership? Check that
   the privacy label, references and page breaks are easy to follow.
3. **Return (A.6).** On your usual device, sign out, sign back in and
   reopen Reed without guidance.
   Before getting hints, describe what the record supports, what is
   uncertain and one next step in your own words. No genealogy terminology
   is required. Flag friction
   with scrolling, keyboard use or any assistive technology you use.

Record reviewer, revision, host, evidence, limitations and explicit
acceptance or discrepancies in GEN-32. Missing evidence or unresolved
acceptance discrepancies keep review open. Rerun affected checks after
corrections. Automation cannot grant approval.

For the beginner review, try returning before opening **Quick start**.
Then try one explanation or search tip. Record which words or controls
still need outside explanation. Playwright checks dismissal, focus,
draft retention and changing suggestions. Only the owner can judge
whether the guidance makes the next decision clear.

### Optional manual reproduction

Use a disposable checkout of the revision containing this packet.
Follow [local setup](../development/dev-environment.md#manage-local-databases)
on a fresh store with no integrations. Run `pnpm db:seed reed` for
SQLite or `pnpm db:seed reed d1` for local D1. This creates the owner
and study inputs without creating the question. Ordinary bootstrap
alone leaves the workspace empty. Keep the password and signing secret
local. Use a separate store from the automated run.

1. Sign in, open Reed and ask “Did M. Reed own a Nashville store in 1904?”
   Attach [D](../specs/fixtures/reed-directory.svg) privately as “Study room copy”.
   Record inspection, check the transcription and deliberately save Mary Reed.
   Attach [I](../specs/fixtures/reed-index.svg) as “Manual lookup” for tree
   readers. Record lookup, link to the page and log both attempts separately.
2. Propose M. Reed because page 118 gives an initial. Inspect the page
   before accepting. Compare the old and new names and check entry 17.
3. Approve the exercise link, inspect the later edits and cancel the
   withdrawal preview. Open it again, explain the mistaken match and
   confirm. Check both people, residence and held annotation.
4. On the directory record, log a blocked license search and a partial
   partnership index search. Save an argument explaining the conflict.
   Accept clerk alone. Preview, issue privately and print. Compare the
   two originals to notes 1 and 2. Check ownership, identity and omissions.
5. Sign out, sign back in and resume without a conversation. Locate both
   next searches by business and address.

The automated sample deliberately includes three blocked attempts and a
partial partnership search. Preserve the owner's actual attempt history
when preparing a separate sample from a disposable fictional copy.

### Sample report

Excerpt from the fictional Worker rehearsal, with the printout supplied
separately in Letter and A4. Compare the readings and citations against
the originals. Issue times and search attempts vary.

> Did M. Reed own a Nashville store in 1904?
>
> Directory inspection · M. Reed, clerk [1]
>
> Index search · Mary [2]
>
> The index expands an initial. Both references trace to one origin.
>
> The name remains uncertain. Employment does not establish ownership or
> identify the person in the household.
>
> Ownership remains unresolved. An inaccessible register supplies no negative evidence.
>
> 1. Fictional study · Nashville, 1904 · Directory, page 118 · Source version 1 · Study room copy
> 2. Fictional study · Nashville, 1904 · Index, entry 17 · Source version 1 · Manual lookup

## Local evidence

Each row records the same observed effects independently on both hosts.
A.1–A.6 share one history per host. Bell uses its own tree. Use the
[fixture labels](../specs/reed.md#question-and-fixture) for the records.

| Case | Compose/SQLite | Worker/D1 | Before → after | Failure control observed |
| --- | --- | --- | --- | --- |
| A.1 | Passed | Passed | Blank → one question, separate lookup and inspection, D and I share one origin. Returning preserves focus, draft, uncertain identity and English Gregorian year 1904. | Damaged D rejected. Removing derivation in a fresh store leaves independence unknown and permits linking again. |
| A.2 | Passed | Passed | Proposal leaves O at Mary Reed. Solo acceptance appends M. Reed at revision 2 with reason and locator. Two uses stale, I still Mary. | Separate decline, competing revision and replacement runs refused old acceptance. Interrupted proposal left no receipt or refresh. |
| A.3 | Passed | Passed | Separate people → link L with dependent records and later edits. Cancel kept history unchanged. | Editing S during confirmation made the snapshot stale. No withdrawal or impacts. |
| A.4 | Passed | Passed | L withdrawn once across retry. Both people and D, I, P survive. J, K, S, T need review, X held privately, Y and U retained. | Interrupting Y left zero withdrawals and impacts. Retry produced one withdrawal and six impacts. |
| A.5 | Passed | Passed | Blocked register → private argument → clerk accepted alone. Preview precedes one issued edition with conflict, notes, citations and next searches. | Coverage change invalidated draft. Revoked authority blocked issuance. No stale story, mixed passage, mill data or outbound browser request. |
| A.6 | Passed | Passed | Closed session → fresh sign-in restored Cedar Quay Goods and 18 Example Row with license and partnership leads. | Late Reed response after switching to mill discarded in separate preview. Old cookie refused. Manual return also worked with service workers blocked. |
| A.7 | Passed | Passed | Two Alex Bells → mistaken attribution withdrawn. Both histories retained, boarder unidentified. Keyboard return and 320 px comparison checked. | Profile rename left “Alex Bell, 19, boarder.” intact. Restricted profile invalidated confirmation. |

## Reproduce and inspect

Keep each host's `open` output in a separate Playwright output directory
before running other suites. Collect `reed.html`, `reed-Letter.pdf`, `reed-A4.pdf`,
`forme-Letter.pdf`, `forme-A4.pdf` and `reed-resume-{320,1280}.png` with the build and host. The browser
compares the narrow view before and after a wide resize. Inspect the PDFs
for legibility and compare the two hosts' screenshots under matching
browser conditions. Keep private artifacts local.

Run `pnpm check` and `pnpm --filter @folkledger/web run test:controls`.
Follow the [host commands](../../.github/workflows/ci.yml) in disposable
workspaces. Migrate a fresh store for each of `host` (empty), `private`
(`preview` seed) and the production walkthrough (`all` seed). Run
`open`, `offline` and `bell` in order on the last store. Both hosts also
passed with Bell on a separately seeded store. Run the
[shared controls](../../packages/server/src/auth/access.cases.ts) with
`pnpm test`. Each store test starts independently. Lost browser responses
exercise real writes and retries within the continuous walkthrough.

| Build | Public and asset control | Private preview | Production walkthrough |
| --- | --- | --- | --- |
| Compose development | 3 passed | 2 passed | Outside scope |
| Worker development | 3 passed | 2 passed | Outside scope |
| Compose production | 3 passed | 2 passed | Open 1, offline 3, Bell 1 passed |
| Worker preview | 3 passed | 2 passed | Open 1, offline 3, Bell 1 passed |

Both production roots also returned Folkledger via curl outside Playwright.
Signed-out dashboard requests redirected to sign-in (307). Build checks cover
private markers, store readiness and migration refusal. The attachment
retry control must find the seeded workspace's “Study file” label.
Keep failure diagnostics and credentials out of the packet.

From apps/web with the host port and synthetic owner password set, run
`pnpm exec playwright test tests/smoke/open.spec.ts --workers=1 --output=test-results/reed`
with seeded inputs and no existing questions.

## Accessible editions

Choose **Read edition** for a focused HTML reader. Follow a citation,
press Escape from the note and check that focus returns to the opener.
Use **Save HTML edition** for a portable copy with adjustable text.
Reading and export refresh access and require a current private edition.
Review and reissue earlier formats before exporting. The standalone file
contains private notes and history. Keep it local. Revoking access cannot
recall a copy. Print from the issued edition, disable browser headers and
footers and check the author and path in the saved PDF before sharing.

**Save PDF (Letter)** and **Save PDF (A4)** generate optional private
copies on the device. The smoke test blocks the engine, saves HTML,
retries both sizes and interrupts the second access check. Verify that
the interruption releases no file. Check the PDFs independently with
`verapdf -f ua1 --format text forme-Letter.pdf forme-A4.pdf`.

On both local production builds, the issued Forme PDFs had three pages,
ten links and eight distinct destinations. All four passed veraPDF 1.30.4
UA-1 checks. Separate trials using each build's browser assets passed
the same check for a 201-search list and a mixed-script title. Removing a
note initially produced a broken PDF. Both builds now refuse that input,
an oversized heading and the unsupported emoji sample. The [Arabic font and layout
trial](../dependencies/README.md#arabic-names-in-pdf) used a separate
fictional draft on each host.

The build test extracts Arabic text from Letter and A4 with PDF.js.
Without the line-break protection both A4 outputs split مريم أحمد.
With it, PDF.js recovered the tested names, marks and adjacent year.
All four issued Arabic PDFs passed veraPDF UA-1. PyMuPDF stopped
duplicating letters but can move the year. Apple PDFKit found four of
five search strings, up from one. It still inserted spaces in مُحَمَّد.
PDF.js still reported a font offset repair.

On both hosts, compare the same Reed Letter sample from Forme and
Chromium print to distinguish file defects from reader behavior.

- Apple PDFKit missed the marked name in both exports. It inserted
  spaces even in an isolated Forme sample. Replacing the PDF's
  `ActualText` with the logical spelling did not restore search.
  Disabling mark positioning displaced vowels. Disabling required
  ligatures split another name in PDF.js. Keep Arabic shaping intact.
- PyMuPDF's default text extraction put 1904 before علي in both
  exports. The digits appear to the left of the name on the page.
  Keep the original Unicode order for readers that recover it.
- In PDF.js 6.5.438, use Tab and Enter to follow the first citation
  and its return. Both exports scrolled back to page one but left
  focus on the notes page. Replaying the viewer's page-one text layer
  event restored focus without changing the file. The smoke test
  checks all four pairs of PDF destinations in both paper sizes.
  Test keyboard focus separately in the viewer.

For exact copying use the HTML edition. Test all four citation round
trips in the reader. Chromium and Firefox followed the standalone links
with Tab. On the tested Mac, WebKit required Option+Tab. The original
Unicode and ten named links remained present at 320 CSS pixels.
Automated navigation does not establish spoken pronunciation.
Keep VoiceOver off unless the owner requests a new session.

The Reed smoke test opens the downloaded file, checks citation destinations
and keyboard return, runs axe at 320 CSS pixels with enlarged text and
spacing, and compares the isolated print document to the download. It
intercepts the print call. It checks Chromium PDF tags, bookmarks, language
and metadata separately. Removing tagging and outlines lost the structure
tree, heading and outline markers. These checks cannot certify PDF/UA.

The revised owner sample reflowed at 200% text and returned focus from
note 1 in Chromium, Firefox and WebKit. Check with VoiceOver in the intended
reader too. Navigate by heading, listen for the source and number at a
citation, follow it and return to the passage. Confirm that page furniture
does not interrupt the reasoning and the list entries remain intelligible.
Record reader and OS alongside any reading order or pronunciation problems.

### Offline PDF trial

Generate from the trusted fictional HTML in an offline environment with
WeasyPrint 70.0, DejaVu and Liberation fonts. Use an additional stylesheet
containing `@page { size: Letter !important }` for Letter. In the directory
with the exported file, run the following with veraPDF 1.30.4 installed.

```sh
weasyprint --pdf-variant pdf/ua-1 reed.html ua-A4.pdf
weasyprint --pdf-variant pdf/ua-1 -s letter.css reed.html ua-Letter.pdf
verapdf -f ua1 --format text ua-A4.pdf ua-Letter.pdf
```

Require a PASS for each file. Default list markers caused invalid list
bodies in this renderer. Block items with explicit attempt and note
numbers preserved list bodies. Both sizes passed on local Node/SQLite
and Worker/D1 exports and on an isolated copy of the owner's Reed study.
All link annotations resolved internally. The owner's sample had three
pages and ten links in each size. Longer histories can add pages.
All four tagged Playwright comparisons from the two hosts failed PDF/UA-1,
including link descriptions and metadata. Keep the renderer external to
both hosts pending a deployment decision. No report was uploaded.

[WeasyPrint](https://doc.courtbouillon.org/weasyprint/stable/common_use_cases.html#pdf-ua-universal-accessibility)
uses HTML order for PDF content.
[veraPDF](https://docs.verapdf.org/validation/) checks machine-verifiable
requirements only. Screen reader use, the native print dialog on this build,
physical printing, hosted D1 and independent review remain unverified.

## Replacement audit

The [replacement map](replays/README.md#replacement-map) links the suites.
These commit references identify historical checks and their original
limits. Current [migration cases](../../packages/database/src/migrations/migrations.cases.ts)
exercise edited SQL, changed journal hashes and interrupted native retries.
The retired application journal is outside this rehearsal.

| Introduced | Test or control | Observation and limit |
| --- | --- | --- |
| `58234e6` | Enrolls, decodes projected relations and signs out | Two [generations](../development/data-changes.md#change-the-database) matched tracked schema and each other’s SQL. Legacy output failed TS2724. Missing verification and cross-tree relations checked. SQLite explicit client read 77, wrong client failed. |
| `51527da` | Revocation denies the next read and write | Session and tree loss independently denied access. |
| `1f2749b` | Rejects changed SQL, reorder and downgrade | Interrupted migrations recovered on retry. Request-time repair remains forbidden. |
| `db042a3` | Native submission preserves early typing | Unguarded reset detected in isolated controls. Both built editors recovered early input. |
| `f79595e` | Review both identities and recheck dependency graph | Stale and interrupted changes covered above. Keep Brooks for B revocation and namesake matching for B candidate review. |
| `3a4759f` | Bounded family reads and hidden documents | Dropped index detected. Shared BM25 changed with hidden data, scoped order did not. Keep tokenizer probes until application search. |
| `4c62472` | Built worker guards navigation, storage integrity and waiting updates | Corrupt cache rejected on both builds. Keep R76 cost formulas until allowance and rate faults are tested at budget review. |

No research replay earns a pass here. Recheck earlier results after a
relevant change. A missing host result leaves the rehearsal incomplete.
