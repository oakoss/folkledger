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

## GEN-29 scoped reads

Run `pnpm test performance --no-file-parallelism --reporter=verbose --silent=false`
for the [shared cases](../../packages/server/src/auth/performance.cases.ts).
The [Node adapter](../../packages/server/src/auth/performance.test.ts)
uses in-memory SQLite. The [Worker adapter](../../packages/server/src/auth/performance.worker.test.ts)
uses disposable local D1 inside workerd. No remote service or paid fallback
is involved. Keep timings informational.

### Application paths

Fictional preview owner on `20e08b8` plus these tests, lockfile blob
`3445d1c`, macOS arm64 desktop, 12 logical CPUs, Node 26.15.1, pnpm
12.30.1. Each call checks the same signed-in account or projection.
The read totals come from replaying the captured SELECTs with the same
parameters outside the timer on local D1. Only query plans, counts and
durations are printed. SQLite provides plans here without row telemetry.

Rotate execution order. Record the first call, discard the next four
and take the median and nearest-rank p95 of 50 warm calls. Time through
result materialization, excluding assertions, browser and network.
Cold here means the first invocation after setup or increasing the
population. Connections and OS caches survive. A Worker zero is below
the observed millisecond resolution. Background load varied substantially.
Use the counts for decisions and treat latency differences as inconclusive.

The application and scaled probe tables give the baseline first call /
warm p95 in milliseconds from the second of two consecutive runs after
background activity subsided.

| Path | SELECTs | D1 rows read | SQLite | Local D1 |
| --- | ---: | ---: | ---: | ---: |
| Session alone, separate | 2 | 2 | 2.092 / 0.282 | 2 / 1 |
| Session alone, joined | 1 | 2 | 2.068 / 0.331 | 10 / 1 |
| Reed preview question with access checks | 8 | 10 | 5.255 / 0.688 | 9 / 4 |
| Bell list or tree with access checks | 3 | 6 | 0.941 / 0.298 | 2 / 2 |

### Optimized application reads

Compare `a304ac8` with the same measurement cases added against the
optimized service. Run `pnpm test packages/server/src/auth --no-file-parallelism --silent=false`
for the authorization matrix and both adapters. The [Reed workflow](../../packages/server/src/auth/access.cases.ts)
uses two source copies and four activity entries. Measure after withdrawal,
after issuing the reviewed report and after a correction makes it stale.

| Path | SELECTs before → after | Local D1 rows before → after |
| --- | ---: | ---: |
| Session | 2 → 1 | 2 → 2 |
| Reed preview | 8 → 6 | 10 → 10 |
| Reed withdrawn | 17 → 13 | 120 → 120 |
| Reed issued | 17 → 13 | 123 → 123 |
| Reed corrected | 17 → 13 | 120 → 120 |
| Bell list or tree, empty history | 3 → 2 | 6 → 7 |

- Joined sessions retained both unique lookups and passed revocation and
  tree checks with cookie caching off. Reed still checks access after
  reading. Joining sessions alone took the full workflow to 15 SELECTs.
- Reuse the prepared grant statement per database handle. Bind account
  and tree on every execution and never reuse an authorization result.
  A temporary comparison alternated 50 warm samples of 20 Reed lookups
  after five warmups per variant. Rebuilding the same projection versus
  reusing it took 0.202 versus 0.034 ms median per sample on SQLite.
  Local D1 had the same median (3 ms) and p95 (5 ms) for both.
- Group ordered activity per fragment. Two source bodies appeared twice
  each before and once each after. Serialized source rows fell from
  4,851 to 3,018 UTF-8 bytes on both hosts.
- Read argument evidence, draft and review together. Combine the current
  report and issued editions in a second statement. These saved two
  SELECTs but offset the two local D1 row reads saved by grouping sources.
- Bell returns one latest operation ID and checks retries in SQL. For a
  restriction followed by 1,000 renames the serialized history fell from
  163,077 to 64,038 bytes. The latest ID lookup raised local D1 reads
  for that statement from 1,004 to 1,005. History still grows linearly.

Byte counts measure serialized query results, excluding transport overhead.
These changes reduce statements and repeated data. They establish neither
a lower total D1 bill nor a deployed latency improvement. In disposable
copies both hosts rejected a fixed tree binding, duplicated source rows,
an ignored retry reason and the return to separate session and edition reads.

### Scaled database probes

These are fictional database measurements, separate from the two-person
Bell UI. The filtered query asks for up to 20 names after ID 1. Only
19 match, forcing a scan to the end of the scoped range. Repeat after
adding matching names in a second tree with identical IDs. The ordered
result and count must stay fixed. Reuse the profile statement across
trees A, B and A. The page has 20 parents with ten events each from
10,000 events per tree. Compare ordered fields including child ownership.

| Store | People | Filter | Profile | Nested page | Bulk page |
| --- | ---: | ---: | ---: | ---: | ---: |
| SQLite | 1,000 | 0.11 / 0.109 | 0.016 / 0.006 | 0.428 / 0.264 | 0.246 / 0.159 |
| SQLite | 10,000 | 0.614 / 0.607 | 0.003 / 0.005 | 0.196 / 0.213 | 0.13 / 0.141 |
| SQLite | 50,000 | 3.353 / 4.943 | 0.009 / 0.01 | 0.351 / 0.302 | 0.149 / 0.159 |
| D1 | 1,000 | 0 / 1 | 1 / 1 | 1 / 1 | 1 / 1 |
| D1 | 10,000 | 1 / 1 | 0 / 1 | 1 / 1 | 1 / 2 |
| D1 | 50,000 | 3 / 4 | 1 / 1 | 0 / 1 | 1 / 1 |

At 10k, the two quieter runs gave warm filtered p95 of 0.606 and
0.607 ms on SQLite and 1 ms on local D1 both times. Under heavy CPU
contention the previous two runs ranged from 18.489 to 44.278 ms on
SQLite and 58 to 71 ms on local D1. All four database probes were
below 1,000 ms. The application target remains unverified.

| Strategy | Statements | D1 rows read without lookup | With lookup |
| --- | ---: | ---: | ---: |
| Per person, control only | 21 | 200,240 | 240 |
| Bulk range with overflow check | 2 | 10,221 | 221 |
| Drizzle nested | 1 | 180,230 | 220 |

Dropping the fixture index changed the nested plan from a tree and
person seek to a tree-only seek. Recreating it restored the counts.
One event insert cost three D1 writes with the index and two without.
No application schema change. Two auth regenerations matched Git.
One profile read cost one row. Filtered search read the full population
at every scale. For a simulated month of 1,000 searches at 10k, 1,000
profile reads, 1,000 nested pages and 100 indexed event inserts, those
reads total 10,221,000 rows plus 300 writes. This model excludes insert
reads, authentication, CPU, storage and transfer. It is not a bill.

In the separate FTS5 case, ten hidden inserts reversed shared BM25
ranking even after filtering. Deleting them restored the order. The
permitted corpus preserved both hits in order throughout. Keep scoring
scoped before ranking. Repeat through production search when available.
The actual Bell list and tree share one read. Neither provides scalable
person search, profile loading or recursive expansion. Those end-to-end
targets, mixed reviewer and agent access, phone, media and fan-out
variation, deployed D1 and consenting field p75 remain unverified.

### Build deltas

One cold Chromium context per route over loopback on the Nitro and
Worker production builds. Both returned the same totals. Sum per-file
Node gzip sizes excluding HTML, maps and protocol overhead. The last
column counts JavaScript served under changed URLs after the heading
edit described below. Restoring the heading restored all initial JS URLs
on both hosts.

| Route | JS requests | Decoded JS bytes | Gzip JS bytes | Changed gzip JS bytes |
| --- | ---: | ---: | ---: | ---: |
| Home | 9 | 399,232 | 127,543 | 34,934 |
| Sign-in | 9 | 530,276 | 162,946 | 35,625 |
| Reed dashboard | 11 | 609,706 | 184,160 | 55,115 |
| Bell | 9 | 577,371 | 178,577 | 49,973 |

Compared with GEN-9, the Worker bundle directory grew from 260,779
to 1,126,271 gzip bytes (+865,492, 5,148,693 raw). Home assets including
CSS and the mark grew from 114,141 to 144,628 gzip bytes (+30,487,
507,447 raw, eleven requests). These cumulative differences include
sign-in, validation and research features. They do not isolate a single
dependency. Keep new budgets open. The GEN-9 Linux RSS, throughput
and marker-only timings have no like-for-like measurement here.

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

## Reed monthly usage

GEN-30 simulates 1,000 already signed-in reads of the issued Reed
question and 100 clean installs of the public fallback. Use the
[issued workload](#optimized-application-reads) on each host separately.
This is a read-only scenario, excluding bootstrap, session rotation,
editing, CPU, backups and other page assets.

| Category | Compose and SQLite | Worker and local D1 |
| --- | --- | --- |
| Application | 1,000 question reads | 1,000 question reads |
| Database | 13,000 SELECTs, row count unavailable | 13,000 SELECTs, 123,000 rows read |
| Public fallback | 292,500 script bytes before compression | 292,500 script bytes before compression |
| Browser storage | One 941-byte public body per install | Same |
| External storage, email and notifications | Zero operations | Zero operations |
| AI, catalog providers, remote tools and paid retries | Zero dispatches | Zero dispatches |

The scenario adds no recurring commitment. Keep the [R76 allowance
calculation](../verification/replays/README.md#four-runnable-checks)
for rate and overage controls. Usage counts cannot establish a bill.

The [browser walkthrough](../../apps/web/tests/smoke/open.spec.ts) blocks
external HTTP, signs out and back in, checks both leads and filters the
recorded search attempts. An invalid inline image tests metadata and
retry separately. The [host cases](../../packages/server/src/auth/access.cases.ts)
deny outbound fetches with zero allowance and expire a session separately.
The checkpoint survives the first case. The second denies reads and
writes without renewal. Existing approval tests change the evidence.

Reed has no provider credentials, remote agent, semantic index, external
media store or home infrastructure dependency. These checks exercise
the manual path with those capabilities absent. Repeat independent
disconnects and real budget enforcement when each integration exists.
Local D1 does not demonstrate Cloudflare availability during a home outage.
