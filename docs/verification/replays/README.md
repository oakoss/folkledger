# Reproducing the research checks

19 December 2026 · [Register](../README.md#verification-register)

The register has 51 findings marked Experiment, Partial or Failed.
The notes preserve outcomes. For the original register, the repository
contains the wireframe HTML but lacks the original trial harnesses.
The [native fallback](service-worker.md#built-worker-verification)
now runs against both production builds. The
[dependency review](../../dependencies/README.md#testing-tool-follow-up) lists the
inputs for separate disposable resolution trials.

| Notes | What can be repeated from Git | Evidence still needed |
| --- | --- | --- |
| R06, R17, R76 | The four reconstructions below use only fictional inputs and in-memory state. | Original JavaScript run, production search, durable edits, permissions and measured usage remain separate questions. |
| R09–11, R13–16, R18–25 | Rebuild scenarios from the notes. | Capture the media commands, runtime versions and geographic dataset digest. Retain exact graphs, grants, clocks, import bytes and expected disclosures. Compare before and after a mistaken link, retry or withdrawal. |
| R38, R43–44, R79 | Open the [wireframes](../../research/0079-wireframes.html) and repeat the [width check](../README.md#checks-repeated). | Preserve browser automation, locale and zone data, fonts and keyboard or assistive technology observations. The HTML only covers R79. |
| R49–57, R59, R61–62 | Use the recorded commands and [version inventory](../evidence-review.md#dependency-drift) as reconstruction inputs. | The external handoff’s SQLite fixture and first-request initializer used by R49 and R50 are missing from Git. Recover or rebuild lockfiles, migrations, schema fixtures, multi-package imports and failing builds. Keep local simulation separate from deployed results. |
| R05, R63–65, R68 | Review the recorded environment and permissions. | Rerun with disposable resources and explicit authorization where required. Record tool identity, account class, redacted outputs and cleanup. A login cannot prove execution rights. |
| R67, R69–75 | Recreate comparisons from their described conditions. | Preserve seeded payloads, compiler settings, client bundles, SSR responses, transaction failures and benchmark repetitions before relying on timings or compatibility. |
| R80–83 | Follow the same Bell tasks in a fresh document. | Retain editable exports, token definitions, version and role, then reopen independently and compare overrides. Existing local editor state is insufficient. |

For each repeat, record the [case ID](../../specs/acceptance.md), source revision,
runtime and locked dependencies, command, synthetic inputs, expected result,
actual output and a deliberately broken control. Keep only sanitized material.
A reconstruction earns its own result. It cannot replace a historical failure.

## Replay retirement

A research replay is temporary scaffolding for a question. Keep the finding,
decision, assumptions, measurements and limitations available after its
test moves into the application. Use the relevant tm issue to track the
handoff. The checks below are pending until the replacement runs.

1. **Research.** Keep a reproducible example with synthetic inputs, expected
   results and a fault that exposes the risk. Run it in isolation. Keep
   research files out of workspace builds and routine test discovery.
2. **Implementation.** Give the behavior a permanent test in the package
   or integration suite that owns it. Carry over the meaningful fixture,
   positive assertions and failure controls. Exercise the real code path.
3. **Verification.** Run the replacement on the applicable hosts. Introduce
   the original fault in isolation and confirm the intended assertion fails.
   Restore the guard and rerun. Record the case, replacement path and test
   name, build, hosts and observed results in tm. A setup failure, a skipped
   host or a passing happy path alone cannot establish equivalence.
4. **Retirement.** Remove the superseded script, code block and obsolete
   instructions with the verified replacement. Update this map and incoming
   links to point to the test. Record the last Git revision containing the
   example. Recheck links and run the replacement without the old fixture.
   Preserve the historical result and any remaining gaps.

Retire individual checks when coverage is partial. Keep shared setup until
its last consumer moves. If a check still has a unique purpose, record the
gap and next verification point in tm. Keep an external archive's provenance
and digest even after retiring its instructions. This policy applies to
research harnesses only. Retain product tests, source evidence and research
history under their own rules.

### Replacement map

GEN-7 keeps research code out of the build. GEN-10 checks application
test discovery for accidental inclusion and empty runs. Follow the
[test discovery checks](../../development/testing.md#replace-a-research-replay).

| Research check | Implementation owner | Evidence needed before removal |
| --- | --- | --- |
| [Relations and enrollment](#reed-database-replay) | GEN-11 · [S35](../../specs/platform.md#s35) | Replaced by [driver type checks](../../../packages/database/src/auth/auth.test.ts) and [shared store tests](../../../packages/server/src/auth/store.cases.ts) on SQLite and local Workers/D1. |
| [Revoked sessions](#reed-database-replay) | GEN-15 · [S34](../../specs/platform.md#s34) | Replaced by [cross-instance sessions](../../../packages/server/src/auth/store.cases.ts) and [tree grant cases](../../../packages/server/src/auth/access.cases.ts) on SQLite and local Workers/D1. |
| [Query and session measurements](#reed-database-replay) | GEN-29 · [S36.3](../../specs/platform.md#s36) | Replaced by [shared performance cases](../../../packages/server/src/auth/performance.cases.ts) on both local runtimes. |
| [Migration prefix](#migration-history-control) | GEN-12 · [S36](../../specs/platform.md#s36) | Replaced by [both-store migration cases](../../../packages/database/src/migrations/migrations.cases.ts) and built host checks. GEN-4 stays separate. |
| [Early form input](#oakoss-consumer-replay) | GEN-18 · [S43](../../specs/foundation.md#s43) | Replaced by [native and guarded controls](../../../apps/web/tests/controls/controls.spec.ts) and the [Reed editor](../../../apps/web/tests/smoke/open.spec.ts). |
| [Affected records](#four-runnable-checks) | GEN-24 · [S03](../../specs/genealogy.md#s03) | Reed moved to the [shared host tests](../../../packages/server/src/auth/access.cases.ts) and [browser walkthrough](../../../apps/web/tests/smoke/open.spec.ts). Last combined replay at `d910e43`. Keep Brooks until [S08](../../specs/collaboration.md#s08) covers revocation in B. |
| [Search isolation](#four-runnable-checks) | GEN-29 · [S48](../../specs/operations.md#s48) | [Shared performance cases](../../../packages/server/src/auth/performance.cases.ts) reproduce the shared BM25 failure on both stores. Keep tokenizer probes until application search exists. |
| [Native fallback](service-worker.md#built-worker-verification) | GEN-30 · [S37](../../specs/platform.md#s37) | Replaced by [browser checks](../../../apps/web/tests/smoke/offline.spec.ts) on both local builds. Last isolated script at `3a4759f`. |
| [Cost model](#four-runnable-checks) | GEN-30 · [S46.4](../../specs/operations.md#s46) | Keep R76. The [usage report](../../development/performance.md#reed-monthly-usage) counts operations but cannot detect a broken allowance or rate formula. |
| [Candidate matching](#four-runnable-checks) | Demonstration B · [S03](../../specs/genealogy.md#s03) | Recheck namesake candidate sets with a missing or conflicting parent. Reversing a seeded link alone cannot replace matching tests. |

[GEN-31 reviewed the handoffs for Reed](../reed.md#replacement-audit). Record remaining research-only
checks and later-stage obligations separately. Do not count a replay
as a passing application case or require B coverage to complete A.

## Reed database replay

For GEN-11, [generate twice](../../development/data-changes.md#change-the-database)
and run `pnpm check`. The [SQLite](../../../packages/server/src/auth/store.test.ts)
and [Worker](../../../packages/server/src/auth/store.worker.test.ts) suites
exercise the same enrollment, projected reads, sign-out and A/B/A tree
lookups. Reversing the relation merge, exposing the session token, losing
milliseconds or dropping tree scope failed on both hosts. Type checking
also rejected an untyped D1 binding. The last revision with the SQLite
graph runner was `8b71062`. The remaining standalone relation, graph and
type probes last appear in `9b1c402`.

GEN-15 replaced the [R48 session replay](../../research/0048-authentication-integration.md#session-revocation-with-joins)
last present at `902d1ec`. The shared suites compare cookie caching on
and off with both join settings. Only the cache-enabled control reused a
revoked session. A fresh read denied it. Allowing a revoked grant in a
disposable copy failed both host suites. GEN-29 enabled joins after the
[authorization matrix](../../development/performance.md#optimized-application-reads)
passed on Node SQLite and local Worker D1. Cookie caching remains off.

GEN-29 replaced the remaining R51 family, enrollment and session
fixtures and R17 ranking reconstruction last present at `20e08b8`.
Run the [workspace benchmarks](../../development/performance.md#gen-29-scoped-reads)
on SQLite and local Worker/D1. Keep the original [R51 observations](../../research/0051-database-performance-and-privacy.md#reed-performance-follow-up)
separate. The new page uses a cursor and caps children. Disabling joins
in the joined case, omitting the lookup index or using the shared corpus
for permitted ranking failed the corresponding test on each host.
These are database controls. Repeat them through application search
when it exists.

## Oakoss consumer replay

The [form readiness trial](../../design/oakoss-ui.md#consumer-trial) used
the external `Bell-immediate.zip` fixture. Its instructions last appear
in `7a69f44`. The archive was never in Git.
The copy tested on 19 December 2026 had SHA-256
`7e644d363cafee3ce6198605b649feb54305cc09cdf6381bd4de1e2aec9c12eb`.
Chrome 159, Firefox 157 and WebKit 27.2 retained “Typed” in the
native input. Four values cleared and one reverted to “Initial”.
All nodes survived. The guarded checks passed. Immediate submission
returned 200 and “Matched” with scripts disabled or delayed. A wrong
second value returned 422 and “Different” in all three engines.

Run `pnpm --filter @folkledger/web run test:controls`. Chromium checks
the delayed field against the native POST and detects the unguarded
reset to “Initial”. The [CI host runs](../../../.github/workflows/ci.yml)
use production Compose and Worker preview for blocked scripts, a simulated
preload failure, incompatible storage, malformed success and a lost reply.
Keep the cross-browser and deployed checks open. GEN-22 repeats the
workflow with a real correction.

## Four runnable checks

All names, including Veldin and Landry, are synthetic placeholders.
They assert no family relationships.

Run the whole block as Python 3 with SQLite FTS5, without network access.
The reference run used Python 3.15.3 and SQLite 3.55.0. A missing FTS5
module blocks the tokenizer check.

- [R06](../../research/0006-identity-resolution.md) compares every candidate set
  in record order. A missing mother withholds contextual suggestions.
- [R17](../../research/0017-search-and-retrieval.md) checks tokenization,
  accent folding, prefix matches and short names.
- [R76](../../research/0076-release-review.md) computes affected Brooks identifiers,
  including the starting item. Review is different from deleting descendants.
  This checks reachability only. It does not exercise independent source
  counting, actual revocation or offline clients.
- R76 also calculates incremental dollars on the existing paid plan using
  millions of CPU milliseconds, D1 GB and R2 GB-month. Other modeled usage
  stays within allowances. Both rate scenarios exclude the base fee.

```python
import sqlite3
from decimal import Decimal as D, ROUND_HALF_UP

def check(actual, expected):
    if actual != expected:
        raise AssertionError((actual, expected))

profiles = [("A", "Marie Landry", 1868, "Richard"),
            ("B", "Marie Landry", 1869, "Bernard"),
            ("C", "Jean Roy", 1871, "Martin")]
rows = [("Marie Landry", 1868, "Richard"), ("Marie Landry", 1868, "Bernard"),
        ("Mary Landry", 1869, "Richard"), ("Marie Landry", 1869, None),
        ("Jean Roy", 1871, None), ("Marie Richard", 1868, "Richard"),
        ("Marie Landry", 1868, None)]
def match(name, year, mother, mode):
    key = name.replace("Mary ", "Marie ") if mode else name
    return "".join(i for i, n, y, m in profiles
                   if n == key and abs(year-y) <= min(mode, 1)
                   and (mode != 2 or mother == m)) or "-"

results = [" ".join(match(*row, mode) for row in rows) for mode in range(3)]
check(results, ["A A - B C - A", "AB AB AB AB C - AB", "A B A - - - -"])
print("R06", results)

db = sqlite3.connect(":memory:")
names = ["Élodie", "O'Neil", "Veldin", "Veldinot", "Velden", "Li"]
for table, tokenizer in (("words", "unicode61"), ("grams", "trigram")):
    db.execute(f"CREATE VIRTUAL TABLE {table} USING fts5(name, tokenize='{tokenizer}')")
    db.executemany(f"INSERT INTO {table} VALUES (?)", [(name,) for name in names])

def hits(table, term):
    return [row[0] for row in db.execute(
        f"SELECT name FROM {table} WHERE {table} MATCH ? ORDER BY rowid", (term,)
    )]

check(hits("words", "Elodie"), ["Élodie"])
check(hits("words", "ONeil"), [])
check(hits("words", "Veldin*"), ["Veldin", "Veldinot"])
check(hits("grams", "eldi"), ["Veldin", "Veldinot"])
check(hits("grams", "Li"), [])
check(hits("words", "Li"), ["Li"])
print("R17", sqlite3.sqlite_version, "tokenizers")

inputs = dict(F="", N="F", A="N", W="A", Q="")
check(len(inputs), 5)
def affected(start):
    seen = {start}
    while True:
        more = {k for k, v in inputs.items() if seen.intersection(v)} - seen
        if not more:
            return "".join(sorted(seen))
        seen.update(more)
check(affected("F"), "AFNW")
print("R76", affected("F"))

def extra(rate, cpu, storage, objects):
    total = (max(cpu-30, 0)*D(".02") + max(storage-5, 0)*D(".75")
             + max(objects-10, 0)*D(rate))
    return str(total.quantize(D(".01"), rounding=ROUND_HALF_UP))
sizes = [(D(".48"), D(".25"), 8), (6, 1, 100), (72, 6, 1000)]
for rate, expected in [(".015", ["0.00", "1.35", "16.44"]),
                       (".0185", ["0.00", "1.67", "19.91"])]:
    totals = [extra(rate, *size) for size in sizes]
    check(totals, expected)
    print("R76", rate, totals)
```

The run returned all three expected candidate lists, the ranking reversal
and recovery, `AFNW` and both cost rows. Five independent changes
each produced an assertion failure. Allow every mother, omit the hidden
inserts, omit Q from the Brooks identifiers, stop after one hop or remove
the ten GB-month allowance. Apply
only one change per run and restore the reference block between runs.

## Migration history control

The [R49](../../research/0049-database-architecture.md) Python comparison
last appears in `3e1cc82`. Its same-name control failed when the digest
was omitted. Run `pnpm check` for its replacement.

The [shared cases](../../../packages/database/src/migrations/migrations.cases.ts)
exercise native SQLite and local D1 migrations. They reject edited SQL
before writing, interrupt deployment with a failing statement and retry
with the original files. Removing hash comparison in a disposable copy
failed the edited-file and altered-journal cases on both hosts.
The built [Worker](../../../apps/web/tests/integration/migrations.test.ts)
returns 503 without repairing D1. [Nitro](../../../tests/integration/build-output.test.ts)
rejects altered history before listening and leaves the file unchanged.

These checks use disposable stores. They do not establish release
authenticity, hosted D1 recovery or physical backup restoration.
