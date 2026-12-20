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

## GEN-9 local baseline

[Production builds](dev-environment.md#exercise-each-host-in-gen-9) on
Apple Silicon with lockfile Git blob `d311350b`, no family records and
optional services off. Sizes sum individual files before and after Node
`gzipSync` with defaults. They exclude protocol overhead.

| Sample | Raw bytes | Gzip bytes |
| --- | ---: | ---: |
| Worker bundle directory, excluding source maps and static assets | 1,190,295 | 260,762 |
| Five initial subresources on either host, cold Chromium desktop over loopback, excluding HTML | 354,460 | 114,141 |

Actual upload size and phone performance remain unverified. The Linux
arm64 Node process used 94,964 KiB RSS in one post-smoke sample from
`/proc`. This gives no peak memory estimate.

[Node 26.15.1 SQLite](https://github.com/nodejs/node/blob/v26.15.1/doc/api/sqlite.md)
is a release candidate. In Compose, marker 77 survived a restart and
an online backup restored to a separate file with integrity check
`ok`. On the copy a second connection saw the committed value during
an immediate transaction. Its write failed with SQLite code 5 and
succeeded on retry after commit. A prepared marker lookup after 100
warmups took 2.208 µs p50 and 3.583 µs p95 over 1,000 reads. These
driver checks leave workload latency and full recovery unverified.
