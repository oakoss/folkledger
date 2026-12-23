# Implement a research operation

Work through the proposal in [Reed A.2](../specs/reed.md#walkthrough-and-acceptance).
The researcher proposes “M. Reed” for reading O. Success means the proposal
is ready for review. O remains “Mary Reed” until explicit acceptance.

## Trace the proposal

| Step | Responsibility | Check |
| --- | --- | --- |
| Define the intent | In contracts, require an operation ID, fragment, base reading revision, locator, proposed text and reason. Define a safe result for each outcome. | Reject an injected actor, grant or approval flag. |
| Adapt the request | In web, validate the server function input and pass the authenticated request context to the service. | Submit directly without the form. The same checks apply. |
| Load the evidence | In server, resolve the current actor, grant, tree, fragment and source revision. | Use the same local ID in a second tree. No other tree's wording or metadata may appear. |
| Evaluate the change | In core, compare the supplied facts and reviewed revision. Keep the index reading independent of the correction. | Replace the scan after opening the form. The researcher must review again. |
| Save one intent | The outer command owns the [atomic write](../specs/foundation.md#s45). | Fail a dependent insert. Verify that every write rolled back. |
| Show the result | Project only permitted fields. Present the pending proposal and return focus to the review action. | A validation error over HTTP 200 must never show a successful save. |

Follow the [operation contracts](../specs/reed.md#operation-contracts)
and [service safeguards](../adrs/0045-application-services.md#final-safeguards).
The example specifies behavior without reserving a URL or adding a transport.

## Run the contract checks

Run `pnpm exec vitest run apps/web/src/modules/research` from the workspace root.
The [shared cases](../../apps/web/src/modules/research/api/research.cases.ts) exercise
question creation, reading and correction proposals on Node and workerd
with an in-memory receipt store. They check response bodies even on HTTP
200. They do not establish database atomicity or test a signed-in route.

The [Start function](../../apps/web/src/modules/research/api/submit-research.functions.ts)
uses the server request context. Bind a fresh
[ResearchStore](../../packages/server/src/research/service.ts) to the
authenticated request when connecting the private workspace. Without that
binding valid inputs return `denied`. Never pass a grant from the browser.

For durable question creation and correction review, run
`pnpm exec vitest run packages/server/src/auth/store packages/database/src/migrations`.
The [access cases](../../packages/server/src/auth/access.cases.ts) and
[migration cases](../../packages/database/src/migrations/migrations.cases.ts) use real
SQLite and local D1. Follow with the
[blank-tree walkthrough](testing.md#scaffold-smoke-tests) on both hosts.

## Complete the review

Use a separate command for the decision. Show the exact diff against the
scan. On decline, leave O current. On acceptance, recheck authority and
all reviewed versions, retain both readings and mark dependent arguments
stale immediately. I still says Mary. No provider write follows.

Lose the response after commit. Retry the same intent and verify one
revision and one logical follow-up from a second authorized session.
Revoke access and repeat. The receipt must not reveal the earlier result.
See [recovery outcomes](data-changes.md#handle-an-uncertain-result).

In the fictional tree, inspect the directory, record “Mary Reed” and
link the located index to the inspected page. Choose **Propose a correction**,
enter “M. Reed” and explain the initial on the scan. Save the proposal,
reopen the cited page and compare the two names before deciding. A solo
decision leaves independent verification outstanding.

The [two drafts](fixtures.md#pick-a-starting-state) cite reading revision 1.
After acceptance, inspect both warnings before choosing **Refresh draft
references**. The demonstration runs this work on demand in bounded steps.
Refreshing records which uses were reached. It cannot approve the revised
support or invalidate the independent residence evidence.

For the replacement control, import and inspect another copy of the
verified directory under a different acquisition label. On the original,
choose **Replace this scan** and select the new copy. Check that the
earlier scan and locator remain available, old proposals cannot apply,
and existing anchors require review. The demo accepts only the verified
fictional files.

## Preview a mistaken identity link

Continue [Reed A.3](../specs/reed.md#walkthrough-and-acceptance) on the
linked index. Compare the directory and index with Martha Reid’s household
and the independent residence register. Explain the decision. **Neither
candidate** records uncertainty without asserting the people are distinct.
**Approve exercise link** creates the fictional link and its dependent
records in one transaction. The two profiles retain separate IDs.

Choose **Preview withdrawal**. Check that the mixed passage loses its
employment attribution but keeps the residence citation. The annotation
needs private reassignment. The household locator stays with the household.
**Close preview** hides the comparison. Reopening the same preview keeps
your unsent reason until the comparison changes or you leave the page. **Check for changes**
rechecks the reviewed versions and remaining paths without writing.
A stale result requires a fresh review. Applying a withdrawal is a
separate operation in A.4.

Migration `010-reed-identity` adds the fixed fictional references and
empty history tables. Use the [local database commands](dev-environment.md#manage-local-databases)
to upgrade. No new credentials or seed reset are needed.

## Withdraw the Reed–Reid link

Upgrade through `011-reed-withdrawal` before [Reed A.4](../specs/reed.md#walkthrough-and-acceptance).
Open the preview, review both records and the affected passage, then give
a reason and choose **Confirm withdrawal**. A remaining identity path
blocks confirmation. If evidence or authority changes, review again.

After a lost response, choose **Try again**.
[useSourceDesk](../../apps/web/src/modules/research/hooks/use-source-desk.ts)
reuses the submitted operation.
Reload and compare both IDs and the original citations. Employment, the
household relationship, the story and the mixed passage need review.
Residence and the household edit survive. Only the private hold appears
for the ambiguous annotation. A combined reference requires a choice of
person. Local undo cannot reverse the decision. Reassignment and editing
the story are outside this walkthrough.

## Review a private Reed argument

Apply `012-reed-arguments` on both hosts before starting the new build.
Keep existing data. The upgrade creates an empty argument history.
After withdrawing the link, log the inaccessible license register on
the inspected directory if it is missing. Open the private argument
on the linked index copy.

Compare the page, index, household and residence register. Explain the
occupation and the conflicting names, then save the draft. Reload it,
give a reason and choose **Accept clerk only**, **Reject occupation**
or **Defer occupation**. Identity and ownership stay deferred in all
three cases. Only the author with current write access and both copies
can review the argument. No decision updates people or publishes data.

Log another search while the draft is open. Review the changed evidence
and choose **Revise argument** before deciding. A new draft supersedes
the previous review without deleting it. A lost response can be retried
with **Try again**. Withdrawing a copy hides the dependent argument.

## Issue a private Reed edition

Apply `013-reed-editions` before starting either host. The upgrade
creates an empty edition history and preserves the existing decisions.
In the [Reed walkthrough](../specs/reed.md#walkthrough-and-acceptance),
accept the supported occupation first. Only the reviewing owner with
write access and both permitted copies can issue this private report.

Choose **Preview edition** on the index copy. Follow the numbered notes
to page 118 and entry 17, then use their return links. Check the name
conflict, competing evidence, inaccessible register and next search.
The report includes private reasoning. Unreviewed narratives, other trees
and material outside the owner's access are excluded. The link warning
checks malformed web addresses and reserved `.invalid` names locally.
No external link is fetched.

Choose **Approve and issue** to record the edition. Expand its timestamp
under **Issued editions** and choose **Print issued edition**. Printing
checks access and freshness again. Use the browser's print dialog to print
or save a PDF. Turn off browser headers and footers if they include the
private page address. Check the preview for the audience label, complete
names and all four references. Supporting browsers add **Private** and
page numbers in the bottom margin. Keep every page private even if those
footers are missing. The app cannot recall a paper copy or a saved PDF.

After a correction, open the earlier edition under the same permissions
to see its original wording. Review a revised argument and preview the
changes before issuing again. Withdrawing either source removes access
to the dependent edition. No issue or print action publishes, changes
a conclusion or contacts a provider.

## Start a first investigation

Choose **Quick start** on the new question form or in the open question.
The three steps cover asking one question, comparing an index with a
page and recording a search. **Previous** and **Next** move between steps.
**Close guide**, Escape and **Finish** return to the launcher. The guide
starts at the beginning each time. It stores no progress and submits
no research.

Expand the questions beside the directory, linked index and private
argument to learn what a transcription, independent evidence and a
research argument mean. Under the latest saved attempt for each source,
**How can I follow up on this result?** explains what to do with that
outcome. Filtering out the latest attempt hides its tip.

## Resume the Reed question

Sign out, sign back in and open **Reed tree**. **Where you left off**
uses fixed wording for the Reed v1 exercise. Its only accepted finding
is employment as a clerk. Full identity and ownership remain open.
The server makes that review available only after the mistaken link
is withdrawn. The summary requires a current accepted review and access to the
directory. It separates the recorded name and job from the questions of
identity and ownership. **What to try next** shows search terms and the
next step from the latest permitted attempt for each collection. Expand
**What you checked and how to follow up** for the outcome, coverage and
a suggested way to continue. A collection with no recorded attempt
offers a starting point. An inaccessible volume and a
limited index cannot settle ownership. No chat or provider is needed.

From the question heading, press Tab and Enter on **Review search history**.
**View directory** and **View report** move focus to their headings.
Use **Back to summary** near each destination to return without reloading.
Decisions and retries show feedback near the task when the source remains
available. A new correction proposal takes focus at its review.

Filter the directory log by terms, collection, coverage, outcome or next
step. Clearing the field shows every permitted attempt. The filter stays
on the page and resets when you leave the question. Back reopens the
question with a fresh access check.

A saved private argument follows the author's access to both copies.
An unfinished new question is recoverable in the same tab with the same
account, actor and write grant when protected storage is available.
After an uncertain submission, use **Try again** to reconcile that
operation. Signing back in does not submit it automatically. Closing
the tab can discard local work.

## Compare the Bell cousins

Use a disposable fictional store for [A.7](../specs/reed.md#walkthrough-and-acceptance).
Apply the [current migrations](dev-environment.md#bootstrap-the-fictional-reed-owner) and choose `bell` or
`all` on a fresh store. Open **Census review** from the dashboard.
The legacy `/bell` path resolves a single comparison. A selected tree
scopes its own predecessor chain, permissions and decision history.
Research operations cannot use that grant.

**Research** compares the profiles. **Tree** and **Family** provide
branch and list views. **Inspect census** opens household 12 and its
copied claim. Escape returns to the invoking control. In **Help**,
change Alt + Shift + C to Alt + Shift + E or disable it for the tab.

**Leave pending** keeps the disputed attribution. **Withdraw attribution**
and **Neither candidate** preview different decisions. Each requires
a reason and confirmation. Both remove the mistaken attribution without
assigning the boarder to another profile. The fictional case keeps a
single decision and the name history. A later edit or restriction
invalidates an earlier confirmation.

Use only fictional text. The private note is temporary and can be lost
on a save, access change or reload. Shared-screen preview and print omit
the note and decision reason. The preview stays in the signed-in tab.

Exercise **Restrict profile** only on a disposable copy. Confirmation
removes that profile from future reads and disables comparison. There
is no in-app restore. Use another fresh test store to repeat the case.
