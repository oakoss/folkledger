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

## GEN-16 browser bundles

Keep TanStack Start's automatic route splitting. Precompile ArkType contracts
with the `smallest` preset only for client builds. Keep normal validation in
development and on the server. Group React, React DOM and scheduler together
in the client output. Leave other dependencies to Rolldown. Keep Vite's
500 kB warning for individual minified chunks. It prompted investigation
of a 741,916-byte entry at `ae98e9f`. It is not a page budget.

Local Chromium, one cold context per page, fictional Reed revision 1.
The baseline used Node with runtime validators. The two precompiled builds
used local Worker preview. The selected build also matched on Node.
Cells show the sum of individually gzipped JavaScript files in bytes.

| Page | Baseline | Precompiled, automatic | Precompiled, React group | React group after edit |
| --- | ---: | ---: | ---: | ---: |
| Public home | 242,565 | 124,086 | 125,541 | 36,369 |
| Sign-in | 277,434 | 158,958 | 160,491 | 36,323 |
| Signed-in dashboard | 278,079 | 159,606 | 161,143 | 36,976 |

Precompilation accounted for the cold-load savings. Grouping React added
three requests (seven instead of four) and about 1.5 kB compressed per page.
It kept most files reusable after a dashboard edit. With automatic grouping
alone all four URLs changed on each page. The last column counts only new
URLs, assuming a fresh cache of the previous build. It models reuse without
measuring CDN hits or load time.

For GEN-29 and subsequent bundle changes, repeat on both production builds.

1. Record the revision and lockfile. Serve Nitro and Worker preview locally.
   Open each page separately in Chromium, signing in via the session endpoint
   before loading `/dashboard?treeId=reed&questionId=ownership`.
2. After network idle, record script URLs, request counts and decoded bytes.
   Sum Node `gzipSync` lengths per script. The selected build served 383,061,
   513,138 and 514,844 decoded bytes respectively.
3. In a disposable copy, change the dashboard heading from `leading-tight`
   to `leading-snug`, rebuild and count bytes at new URLs per page. Restore
   the heading and compare hashes again. Check valid and malformed payloads
   against the [validation guidance](arktype.md#translate-validation-results).

## GEN-9 host comparison

Disposable builds from `261a2d3`, Node 26.15.1, Distroless Linux arm64,
two CPUs and 768 MiB including the loopback client. Four alternating
five-second runs with eight clients measured the fictional page.

| Node host | Median requests/s | p95 |
| --- | ---: | ---: |
| srvx 1.0.11 with a custom launcher | 6,160 | 2.35 ms |
| Nitro 3.0.261211-rc | 5,946 | 2.50 ms |

Both passed stream drain, cookie, 32 MiB upload sink and SQLite close
checks. These short runs do not predict authenticated throughput.
The [decision](../adrs/0041-deployment-and-recovery.md#gen-9-host-decision)
prioritizes simpler lifecycle management. The standalone srvx CLI logged
the synthetic query and skipped explicit database cleanup.

In a separate macOS trial, ten concurrent requests per production host
shared one SQLite handle and read marker 77 twice. A delayed read completed
before shutdown closed the handle once. Missing SQLite files stopped both
before listening but exposed raw errors in logs. Two route edits and one
database edit left four handles in plain Vite and two with Nitro. Restart
restored one each. Restart development after changing database code until
reload cleanup is verified.

Two scheduler processes attempted eight claims for four slots. Database
uniqueness admitted four. Unstorage 1.17.6 and 2.0.0-beta.0 each listed
1,000 of 1,005 local R2 keys. Native cursor iteration returned all 1,005.
These were isolated probes. The integrated results follow.
Hosted Workers and Linux amd64 remain unverified.

## GEN-9 local baseline

[Production builds](dev-environment.md#exercise-each-host-in-gen-9) on
Apple Silicon with lockfile Git blob `4bb28812`, no family records and
optional services off. Sizes sum individual files before and after Node
`gzipSync` with defaults. They exclude protocol overhead.

| Sample | Raw bytes | Gzip bytes |
| --- | ---: | ---: |
| Worker bundle directory, excluding source maps and static assets | 1,190,374 | 260,779 |
| Five initial subresources on either host, cold Chromium desktop over loopback, excluding HTML | 354,460 | 114,141 |

Actual upload size and phone performance remain unverified. The Linux
arm64 Nitro process used 79,872 KiB RSS in one post-smoke sample from
`/proc`. The earlier launcher sample was 94,964 KiB. These single
readings establish neither peak memory nor a consistent reduction.
Compared with `d311350b`, Worker gzip grew by 17 bytes and browser
subresource bytes were unchanged.

[Node 26.15.1 SQLite](https://github.com/nodejs/node/blob/v26.15.1/doc/api/sqlite.md)
is a release candidate. In Compose, marker 77 survived a restart and
an online backup restored to a separate file with integrity check
`ok`. On the copy a second connection saw the committed value during
an immediate transaction. Its write failed with SQLite code 5 and
succeeded on retry after commit. A prepared marker lookup after 100
warmups took 2.500 µs p50 and 3.167 µs p95 over 1,000 reads. These
driver checks leave workload latency and full recovery unverified.
