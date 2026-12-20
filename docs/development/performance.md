# Performance measurements and budgets

Start with a reproducible observation. Use the
[operating targets](../research/0075-first-release.md#11-set-measurable-operating-targets)
and [testing safeguards](../adrs/0040-testing-and-preferences.md#eight-safeguards).
Freshbos's upload thresholds apply to its own deployment. Folkledger
needs measured baselines for both hosts before setting new build limits.

## Compare like with like

1. Record the build, lockfile, host, fixture revision, device class,
   network, sample count and warm-up procedure. Hold them constant
   between baseline and candidate except for the change being tested.
2. Measure development and production builds separately. Use production
   builds for size comparisons. Record compressed and uncompressed Worker
   sizes separately from initial browser assets, lazy chunks and Node
   runtime memory. Identify the measurement method and units.
3. Run cold and warm search, profile opening and tree expansion at 1,000,
   10,000 and 50,000 fictional people. Vary visible relatives and media
   size independently. Report desktop and phone results separately.
4. Compare query plans, statements and rows read or written for a bounded
   page. Remove the lookup index on a disposable copy. Verify the check
   detects extra work. Recheck permissions and returned fields after tuning.

## Interpret a change

| Measurement | Decision |
| --- | --- |
| Warm filtered search at 10,000 people | Compare p95 with the existing target below one second on a declared reference device and network. |
| Worker, browser and Node resource costs | Record the baseline and delta. Investigate growth before proposing a threshold and a CI failure control. |
| Field experience | Keep consenting field p75 separate from synthetic lab runs. Record insufficient samples as a gap. |
| Privacy and correctness | Reject hidden-record leakage, altered ordering from inaccessible rows or an incorrect result regardless of speed. |

GEN-9 captures initial build measurements. GEN-29 compares representative
workloads when the views exist. Record baseline, candidate, difference,
host and explanation in the review. Leave unavailable paths unverified.
See [S36.3](../specs/platform.md#s36) and [S46.3](../specs/operations.md#s46).
