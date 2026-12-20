# ArkType contracts

## Define the operation first

Use [A43](../adrs/0043-validation-and-hydration.md) to separate three
questions. Can this request be parsed? Does the proposed change make
sense for this record? What may this caller see?

| Boundary | Correction example | Failure to exercise |
| --- | --- | --- |
| Input in contracts | Operation ID, fragment, base revision, locator, proposed text and reason | Reject an extra actor or approval field. |
| Domain and service | Compare supplied revisions with the authorized reading and source | Reject a stale scan even when the request is well formed. |
| Output in contracts | Explicit permitted result, current review state and safe issues | Check that a nested private field cannot reach serialization. |

## Compose schemas without widening authority

Reuse portable leaf schemas for references or date expressions. Define
each command's allowed keys explicitly. Keep proposals and approvals
separate. A missing property, an explicit clear and a value can have
different meanings. Accept only the states the operation defines.

Keep Drizzle-derived schemas in server code. Compare the selected
projection to the portable contract. Adding a database column must
never expand an accepted request or public response automatically.
Check inferred types from the importing package and test runtime data
through the same export.

## Translate validation results

Bound payload size and nesting independently. Use explicit codecs for
serialized values. Preserve “about 1841” and its uncertainty. Map
validation issues to stable application codes and approved field paths.
Render Paraglide feedback for the viewer. Keep raw inputs and validator
internals out of errors and logs.

For eligible precompiled schemas, compare valid and invalid results with
the original and measure bundle size and validation time. Keep the
[integration checks](../research/0069-validator-integrations.md#ten-accepted-recommendations)
with the consuming build.
