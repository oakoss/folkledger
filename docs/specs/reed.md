# Milestone A · Correct and resume the Reed investigation

**Approved scope and review split.** Codex is responsible for the
implementation checks. The project owner reviews the correction,
resumption and printed report. Approval of this case does not authorize
scaffolding or demonstrate readiness for protected personal research.

## Question and fixture

Did M. Reed own a Nashville store in 1904?

Use a single researcher, a private fictional tree and an unrelated
synthetic tree. Generate the page and index without real family data.
Use the [fixture identifiers](../research/0076-release-review.md#2-rehearse-a-correction-and-a-revocation)
in test reports. They are labels, not database keys.

| Input | What to retain | What it can support |
| --- | --- | --- |
| D | Directory scan, version, page 118, locator and source wording “M. Reed”, clerk | A recorded occupation |
| D search leads | Fictional “Cedar Quay Goods”, 18 Example Row. Retain “1904”, year precision, Gregorian calendar, English and uncertain identity. | Search terms only. Neither ownership nor an exact day follows. |
| I | Index entry 17, “Mary”, derived from D | An expansion to investigate, with a separate citation to the same origin |
| O | Reading anchored to D, initially mistranscribed as Mary Reed | A correction with both revisions and reason |
| H and L | A separate Reid household and a deliberately mistaken identity link | A reversible decision, never an overwrite of either person |
| J, K and S | Attributed employment, proposed relationship and dependent story | Consequences to flag after withdrawal |
| P, U and T | Independent register, residence and mixed narrative | A surviving residence citation and a passage needing review |
| X and Y | Ambiguous annotation and unrelated edit after linking | Private reassignment of X and preservation of Y |
| License register | Unavailable search attempt, date, scope and next lead | A gap in coverage, never proof of absence |

Seed J, K, S and T only after approving L. Use existing revisions for P and U.
Run each failure control on an isolated copy of its starting state.
Demonstration A does not require a complete narrative editor, multi-user
reconciliation or a media library.

Keep the [Bell comparison](../research/0079-user-journeys.md) separate.
The fictional 1910 Nashville census lists Thomas Bell as head and Alex
Bell, age 19, as a boarder at 14 Pine Street. A copied tree says son.
Seed a mistaken attribution to one cousin. Compare Ruth’s son (1891)
with Henry’s son (1893). Withdraw the attribution, retain the address
on the cited household entry and leave the boarder unidentified.
Neither age nor the copied relationship resolves the dispute.

## Operation contracts

These are logical operations shared by adapters. The
[common contract](README.md#shared-contract) supplies authentication,
scope, retry behavior and safe failures. Names describe behavior and
do not commit the application to public endpoint names.

| Operation | Required input | Result and invariant |
| --- | --- | --- |
| Open question | Permitted tree and question text or existing question reference | Return the saved question, state, current revision, permitted evidence and next action. No network research starts. |
| Attach evidence | Question, file, acquisition context, use rights and locator | Verify bytes, retain a version and anchor. Distinguish acquisition history from duplicate content. Failed verification cannot create a citable fragment. |
| Relate index | Index locator and inspected source reference | Keep two citations and one source origin. Unknown derivation requires review. |
| Propose correction | Operation ID, fragment, base reading revision, locator, proposed text and reason | Commit proposal, provenance, receipt, audit and pending work together. Leave O current. Failure schedules nothing. |
| Review correction | Exact diff, current versions and authorized human choice | Decline without superseding O. On acceptance append the corrected reading, preserve I and source bytes, and mark affected evidence uses stale before background refresh. Solo acceptance is not independent verification. |
| Draft argument | Question, versioned observations, evidence roles, contrary readings, coverage and reasoning | Save a private draft. Track derivation separately from support. Never change a person as a side effect. |
| Decide conclusion | Human decision on the reviewed argument and dependencies | Record acceptance, rejection or deferral and rationale. A supported occupation does not settle identity or ownership. |
| Preview link change | Both subject references, decision, basis and current revisions | Show affected claims, later edits, surviving support and uncertain consequences without writing a decision. |
| Apply or withdraw link | Human choice, reviewed impact and unchanged input revisions | Commit one decision and its dependent review states together. Check remaining paths before declaring a split. A changed dependency invalidates the preview. |
| Record search | Collection, attempted scope, availability, result and next step | Save the access barrier and actionable next search independently of any conversation. |
| Prepare report | Question revision, audience and current authorized evidence | Render a reviewable cited edition. Recheck authority before issuing. No external change or message follows. |
| Issue edition | Explicit human decision on the reviewed snapshot, permitted audience and current rights | Pin the edition history under [S26](research.md#s26). No acceptance or provider publication is implied. |

## Walkthrough and acceptance

| ID | Researcher action | Observable pass condition | Failure control |
| --- | --- | --- | --- |
| A.1 | Attach D and I. Log the index search and page inspection separately. Follow a claim to its fragment and back. | Retain the draft, focus, date expression, precision, calendar, language and uncertainty after editing. Two locators resolve to one origin. | Remove the derivation link. Independence becomes unknown. |
| A.2 | Propose “M. Reed”, compare the exact diff to the scan and accept as the authorized researcher. | Only acceptance supersedes O. Preserve both texts, actor, reason and locator. I still says Mary. Show stale dependencies immediately. | Decline, change the base revision or replace the scan in separate runs. None may apply the old proposal. A failed submission dispatches nothing. |
| A.3 | Approve L, add X and Y, preview withdrawal and cancel. | The preview explains loss of support and protected reassignment. Cancellation changes no record. | Edit a dependency after preview. The old confirmation fails without partial writes. |
| A.4 | Review again, withdraw L and repeat the submitted operation. | Both identities survive. Flag J, K, S and T. Hold X privately. Keep Y and U. D, I and P resolve. One withdrawal is recorded. | Interrupt the dependent update. Either all effects commit once or none commit. |
| A.5 | Log the inaccessible register. Draft the argument, accept only the supported occupation, defer ownership and identity, preview and approve the print edition. | Distinguish index search, page inspection and unavailable register. Print the notes, citations, name conflict, uncertainty and next search. | Preview cannot accept a conclusion. Exclude stale S and T and all unrelated tree data. No provider write follows issuance. |
| A.6 | Close the session, sign in again and reopen the question. | Resume with both D search leads at the license register and partnership filings without chat, provider access or paid work. | Switch trees during loading. A late response cannot restore the old result. |
| A.7 | Compare the two Alex Bells and correct a mistaken link. | Preserve the original census wording and both candidate histories. Verify keyboard return and narrow-screen reading. | A changed profile name must not rewrite the census transcription. |

## Evidence for review

Run the [first build checks](../verification/README.md#scaffold) on local
Workers/D1 and Compose/SQLite. Record separate results for each host,
including failed controls, database effects and remaining limitations.
Exercise S39, S43, S45 and S36 before relying on persisted corrections.
Include [S35.1–2](platform.md#s35) for the generated account schema
and the [SQLite connection control](../dependencies/README.md#host-and-database-checks)
when verifying which store receives each write.
Use these [acceptance references](acceptance.md#assign-a-case) for
the walkthrough. Include S08 access checks and applicable S46 and S48
safeguards from the first relevant action.

| Case | Behavior under review | Key source clauses |
| --- | --- | --- |
| A.1 | S04, S17, S19, S24, S26 | A04 decision 1 and 6, A19 decision 2 and 8, A26 decision 8 |
| A.2 | S19, S26, S45 | A19 decision 6–8, A45 items 23, 26 and 28, R75 section 5 |
| A.3–A.4 | S03, S01, S45 | A03 records and matching 6–10 and safeguards 1–5, R76 section 2 |
| A.5 | S01, S17, S26 | A01 decision, A17 decision 13, A26 decision 7–8, R75 section 7 |
| A.6 | S15, S17, S44 | A47 refinement 11, R75 section 12 demonstration A |
| A.7 | S03, S27, S28, S47 | A47 refinement 9 and personal alpha verification |

Codex supplies the build reference, repeatable fixture, before and after
histories, negative results and sample report. Automate repeatable A.2–A.6
checks on both hosts. The owner judges whether the correction and reversal
are understandable, compares D and I with the printout, assesses how easy
it is to resume and records acceptance or discrepancies. Use the
[owner walkthrough](../verification/reed.md#owner-walkthrough) to review
the evidence without repeating the setup or every interaction.
An unrun case stays unverified. No protected research, invitation,
distribution or external submission follows from that review.
