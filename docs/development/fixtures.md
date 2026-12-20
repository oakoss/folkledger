# Fictional fixtures and clean starts

Choose the starting state that can expose the defect. Use only synthetic
records generated for the case. Keep the full [Reed fixture](../specs/reed.md#question-and-fixture)
as the source for labels, wording and expected relationships.

## Pick a starting state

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

GEN-10 implements the [S40.1 personal-data scan](../specs/foundation.md#s40).
Use synthetic positive and negative examples. Introduce a prohibited
test marker in a disposable tracked file, require a failure, remove it
and confirm the approved fictional case passes. Report the rule and
location without printing the matched value.

Review false positives narrowly. A familiar surname alone cannot establish
that data is real. Document uncovered formats and manually inspect images,
scans, metadata, logs and traces. A passing scan cannot certify anonymity.
Keep the [browser disclosure check](testing.md#scaffold-smoke-tests)
separate from repository scanning.
