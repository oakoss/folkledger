# Reed rehearsal and owner review

21 December 2026 · GEN-31 · Native Drizzle baseline, seeded workspaces and native JSON diagnostics.
Codex exercised the fictional Reed researcher on local builds. The
[walkthrough](../specs/reed.md#walkthrough-and-acceptance) defines the
expected effects and the [clause map](../specs/reed.md#evidence-for-review)
applies to both host columns, including access, retry and fallback rules.

**Owner verdict pending.** The owner exercised correction, reversal,
search logging, argument review and edition preview on local Node/SQLite
at `3182702`. The remaining personal checks are the issued printout and
an unprompted return to Reed. Include the reported loss of place after
linking and withdrawal in the verdict. GEN-52 through GEN-56 track the
usability follow-ups.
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
   Can you tell what remains open and where to look next? Flag friction
   with scrolling, keyboard use or any assistive technology you use.

Record reviewer, revision, host, evidence, limitations and explicit
acceptance or discrepancies in GEN-32. Missing evidence or unresolved
acceptance discrepancies keep review open. Rerun affected checks after
corrections. Automation cannot grant approval.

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
before running other suites. Collect `reed-Letter.pdf`, `reed-A4.pdf`
and `reed-resume-{320,1280}.png` with the build and host. The browser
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
with seeded inputs and no existing questions. Copy `reed-Letter.pdf` and
`reed-A4.pdf` out before another run. Each of eight local Chromium PDFs
had two pages and eight named destinations. All 14 link annotations
resolved to four distinct targets per document. The text, link targets
and metadata contained no UUIDs. Physical printing, hosted D1,
independent review and paid services remain unverified.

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
