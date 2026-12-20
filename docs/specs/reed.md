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
| I | Index entry 17, “Mary”, derived from D | An expansion to investigate, with a separate citation to the same origin |
| O | Reading anchored to D, initially mistranscribed as Mary Reed | A correction with both revisions and reason |
| H and L | A separate Reid household and a deliberately mistaken identity link | A reversible decision, never an overwrite of either person |
| J, K and S | Attributed employment, proposed relationship and dependent story | Consequences to flag after withdrawal |
| P, U and T | Independent register, residence and mixed narrative | A surviving residence citation and a passage needing review |
| X and Y | Ambiguous annotation and unrelated edit after linking | Private reassignment of X and preservation of Y |
| License register | Unavailable search attempt, date, scope and next lead | A gap in coverage, never proof of absence |

Seed downstream examples as existing revisions. A does not require a
complete narrative editor, multi-user reconciliation or a media library.
Use the separate fictional Bell comparison to catch census wording loss.
Do not combine Bell and Reed identities.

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
| Correct reading | Fragment and reading revisions, new verbatim reading and reason | Save the superseding reading with its prior value. Leave I, source bytes, person names and provider state unchanged. |
| Preview link change | Both subject references, decision, basis and current revisions | Show affected claims, later edits, surviving support and uncertain consequences without writing a decision. |
| Apply or withdraw link | Human choice, reviewed impact and unchanged input revisions | Commit one decision and its dependent review states together. Check remaining paths before declaring a split. A changed dependency invalidates the preview. |
| Record search | Collection, attempted scope, availability, result and next step | Save the access barrier and actionable next search independently of any conversation. |
| Prepare report | Question revision, audience and current authorized evidence | Render a reviewable cited edition. Recheck authority before issuing. No external change or message follows. |

## Walkthrough and acceptance

| ID | Researcher action | Observable pass condition | Failure control |
| --- | --- | --- | --- |
| A.1 | Open the question, attach D and I, inspect both locators. | One underlying entry, two navigable references. Return to the same reading and focus. | Remove the derivation link. The system cannot claim two independent confirmations. |
| A.2 | Correct O to “M. Reed” from the scan. | Both readings, actor, reason and original locator remain. I still expands the name. | Replace the scan version. Prior review cannot silently validate the new locator. |
| A.3 | Approve L, add X and Y, preview withdrawal and cancel. | The preview explains loss of support and protected reassignment. Cancellation changes no record. | Edit a dependency after preview. The old confirmation fails without partial writes. |
| A.4 | Review again, withdraw L and repeat the submitted operation. | Both identities survive. Flag J, K, S and T. Hold X privately. Keep Y and U. D, I and P resolve. One withdrawal is recorded. | Interrupt the dependent update. Either all effects commit once or none commit. |
| A.5 | Record the inaccessible register and print the report. | Show the clerk reading, index disagreement, search log, citations, unknown identity, unresolved ownership and next search. | Stale S or T cannot appear as current. No unauthorized material from the second tree appears. |
| A.6 | Close the session, sign in again and reopen the question. | Resume by business name and address at the license register and partnership filings without chat, provider access or paid work. | Switch trees during loading. A late response cannot restore the old result. |
| A.7 | Compare the two Alex Bells and correct a mistaken link. | Preserve the original census wording and both candidate histories. Verify keyboard return and narrow-screen reading. | A changed profile name must not rewrite the census transcription. |

## Evidence for review

Run the [first build checks](../verification.md#scaffold) on local
Workers/D1 and Compose/SQLite. Record separate results for each host,
including failed controls, database effects and remaining limitations.
Exercise S39, S43, S45 and S36 before relying on persisted corrections.
Trace A.1–A.6 through S01, S03, S04, S08, S17, S19, S24 and S26.
Use S27, S28 and S47 for the Bell regression. Include applicable S46
and S48 safeguards from the first relevant action.

Codex supplies the build reference, repeatable fixture, before and after
histories, negative results and sample report. The owner repeats A.2–A.6,
checks D and I against the printout and records acceptance or discrepancies.
An unrun case stays unverified. No protected research, invitation,
distribution or external submission follows from that review.
