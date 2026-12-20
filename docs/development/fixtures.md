# Fictional fixtures and clean starts

Choose the starting state that can expose the defect. Use only synthetic
records generated for the case. Keep the full [Reed fixture](../specs/reed.md#question-and-fixture)
as the source for labels, wording and expected relationships.

## Pick a starting state

Run `node tests/fixtures/cases.ts reed` from the repository root.
Choose `empty`, `reed`, `bell`, `drafts` or `isolation`. Each run prints a
new temporary directory. The generator takes no destination or credentials.
It uses Node built-ins and never connects to an application or database.
Run `pnpm test tests/fixtures.test.ts` to compare fresh copies and
exercise refusals. Discard only the generated directory after a manual run.

Read `inputs.json` as a recipe. Only `initial` records exist at the start
of each tree. Map labels to fresh storage IDs within that tree. Keep
`expected.json` outside the application. Reed and the separate `drafts`
control include a synthetic page image. The drafts control uses the
uncorrected reading in two arguments to test [S01.3](../specs/research.md#s01).

For every failure control, regenerate the case and repeat only the steps
before the fault. In Reed, open the prompt through the UI, attach the
sources and record the first two searches. Stop before accepting the
correction for A.2. For A.3 and A.4, continue through human approval of L
before applying `afterApproval` in order. Record the third search in A.5.
Use the [walkthrough](../specs/reed.md#walkthrough-and-acceptance) for
the remaining steps. Generated expectations do not demonstrate host behavior.

| State | Set up | Avoid |
| --- | --- | --- |
| Empty installation | Start a new local store and apply deployment migrations. Leave optional integrations off. | Preloading a question or requiring an import to reach first run. |
| Full Reed walkthrough | Create the question through the application. Follow the [Reed setup order](../specs/reed.md#question-and-fixture) before withdrawal. | Inserting the expected correction or withdrawal in advance. |
| Focused regression | Construct the smallest valid state immediately before the failing action. Use a fixed clock and fresh storage for each run. | Reusing a mutated store for another failure control. |
| Isolation check | Use a second fictional tree with overlapping local IDs and a unique private marker. | Passing a blank result when authorized evidence should remain visible. |
| Bell comparison | Use the separate census, both candidates and copied relationship. | Inferring kinship from the household or mixing Bell into Reed. |

## Protect existing work

Before populating a demo, identify the disposable target and confirm it is
empty. Refuse an unknown, remote or already populated target. Try a second
run against the populated copy. Compare record counts and revisions before
and after refusal. A reset must affect only the disposable fixture.
Keep repeatable input generation in GEN-8 independent of a running app.
Exercise the application setup path as it lands.

## Check for accidental disclosure

Run `pnpm test tests/architecture/privacy.test.ts` for the
[S40.1 personal-data scan](../specs/foundation.md#s40). It reads current
working contents for Git-tracked regular files. Stage new files before
checking. The scan flags email addresses, home directories, formatted
US identifiers and common North American phone formats. It reports the
first line per rule and file. Use example.org, example.net, example.com
or a .invalid domain for fictional email. The container home /home/node/
is also excluded.

The scan skips symlinks and files containing a zero byte. It does not
inspect history, untracked files or hosting logs. Review those separately
before publication. Avoid personal details in filenames and link targets.
Use synthetic positive and negative examples. Introduce a prohibited
test marker in a disposable tracked file, require a failure, remove it
and confirm the approved fictional case passes. Report the rule and
location without printing the matched value.

Review false positives narrowly. A familiar surname alone cannot establish
that data is real. Document uncovered formats and manually inspect images,
scans, metadata, logs and traces. A passing scan cannot certify anonymity.
Keep the [browser disclosure check](testing.md#scaffold-smoke-tests)
separate from repository scanning.
