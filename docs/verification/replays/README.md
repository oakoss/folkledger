# Reproducing the research checks

19 December 2026 · [Register](../README.md#verification-register)

The register has 51 findings marked Experiment, Partial or Failed.
The notes preserve outcomes. For the original register, the repository
contains the wireframe HTML but lacks the original trial harnesses.
The later [native worker comparison](service-worker.md#repeat-the-trial)
includes its complete loopback fixture. The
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
| [Relations and enrollment](#reed-database-replay) | GEN-11 · [S35](../../specs/platform.md#s35) | Verify generated types, permitted projections, nested reads and enrollment. Missing edges, excluded fields and an unscoped join must be detectable. |
| [Revoked sessions](#reed-database-replay) | GEN-15 · [S34](../../specs/platform.md#s34) | Compare cached and fresh reads after revocation across instances. Check tree authority separately. |
| [Query and session measurements](#reed-database-replay) | GEN-29 · [S36.3](../../specs/platform.md#s36) | Compare equivalent results and work with and without the index, including joined session reads. Preserve historical timings as observations. |
| [Migration prefix](#migration-history-control) | GEN-12 · [S36](../../specs/platform.md#s36) | Reject changed SQL, reorder and downgrade on both hosts. Detect the missing digest. Keep the GEN-4 first-request experiment separate. |
| [Early form input](#oakoss-consumer-replay) | GEN-18 · [S43](../../specs/foundation.md#s43) | Catch silent input loss in an unguarded control and compare the actual submitted value with the visible one. |
| [Affected records](#four-runnable-checks) | GEN-24 · [S03](../../specs/genealogy.md#s03) | Detect a one-hop traversal and preserve independent support. Keep the Brooks revocation case until [S08](../../specs/collaboration.md#s08) covers it in B. |
| [Search isolation](#four-runnable-checks) | GEN-29 · [S48](../../specs/operations.md#s48) | Hidden inserts must not change permitted ordering. Keep a control that detects ranking on the shared corpus. |
| [Native fallback](service-worker.md#repeat-the-trial) | GEN-30 · [S37](../../specs/platform.md#s37) | Check request selection, cache contents, update lifecycle, offline behavior and both digest and private-response faults against the built worker. |
| [Cost model](#four-runnable-checks) | GEN-30 · [S46.4](../../specs/operations.md#s46) | Preserve the rate assumptions. Check allowance boundaries separately from the manual path's usage report. |
| [Candidate matching](#four-runnable-checks) | Demonstration B · [S03](../../specs/genealogy.md#s03) | Recheck namesake candidate sets with a missing or conflicting parent. Reversing a seeded link alone cannot replace matching tests. |

GEN-31 reviews the handoffs for Reed. Record remaining research-only
checks and later-stage obligations separately. Do not count a replay
as a passing application case or require B coverage to complete A.

## Reed database replay

The [database fixtures](database/) cover the follow-up work in
[R49](../../research/0049-database-architecture.md#relational-queries-on-rc6),
[R48](../../research/0048-authentication-integration.md#session-revocation-with-joins)
and [R51](../../research/0051-database-performance-and-privacy.md#reed-performance-follow-up).
They are isolated research material. Do not import them into the application.

Copy the contents of `database/` into an empty directory outside the
checkout. Use Node 26.15.1 and pnpm 12.30.1. Create one package.json
with `private: true`, `type: "module"` and `packageManager: "pnpm@12.30.1"`.
From the [46 pins](../../dependencies/README.md#reed-versions-and-ownership)
put all 18 Runtime rows in `dependencies` and the 28 Development rows in
`devDependencies` at exact versions, ignoring the Owner column. Keep
the type-only package added below separate from the 46-pin trial.
Use these pnpm-workspace.yaml settings in the disposable directory.

```yaml
strictPeerDependencies: true
minimumReleaseAge: 1440
pmOnFail: error
```

Run from that directory. The environment setting and fixture `cf: false`
disable Miniflare's default Cloudflare metadata fetch. This is not a
network isolation test. Package downloads still require a populated cache
or registry access. The [schema fixture](database/schema.mjs) contains
the six-table SQL and indexes.

```sh
export CLOUDFLARE_CF_FETCH_ENABLED=false WRANGLER_SEND_METRICS=false
pnpm install --ignore-scripts
pnpm add -D -E --ignore-scripts @cloudflare/workers-types@5.20261216.1
pnpm exec auth generate --config ./auth.ts --output ./generated.ts -y
pnpm exec auth generate --config ./auth.ts --output ./generated-again.ts -y
cmp generated.ts generated-again.ts
node queries-node.mjs
node enroll-node.mjs
node session-node.mjs
pnpm exec vitest run --maxWorkers=1
node family.mjs
node lookup.mjs
```

Run the [type checker](database/check-types.mjs) in the same shell.
It loads Node and Workers declarations explicitly. Keep negative.ts.txt
unchanged when copying so the line-specific checks match.

```sh
cp negative.ts.txt negative.ts
pnpm exec node check-types.mjs
```

**Expected results.** Schema generation succeeds twice and `cmp` is silent.
The checker prints “Positive types passed and all expected diagnostics
matched.” It requires a clean positive build and eleven specific errors
for invalid schema options, missing query keys, unknown edges and excluded
token access. An unrelated failure or missing diagnostic fails the replay.
Changing the positive binding to `any` must fail. The diagnostic codes,
field names and source lines correspond to TypeScript 7.1.2 and the
unchanged negative fixture. Review each diagnostic after compiler or
fixture changes. A nonzero exit alone cannot establish coverage.
These are consumer checks
with `skipLibCheck`, not a full type check of dependencies.

Six local Worker tests passed. The Node and Worker
cases retained eight query keys with the complete map, exposed both
trees in the deliberately unscoped join and counted two session queries
without joins versus one with joins. Only the cache-enabled control
reused a revoked session. A fresh database check denied it.

The SQLite graph runner last appears in `8b71062`. The
[store tests](../../../packages/server/src/auth/store.test.ts) now exercise
prepared A/B/A reads and reverse links on SQLite and a local D1 binding.
Dropping tree scope from the parent join exposed the other tree on both.
Keep the standalone Worker case until its replacement runs inside workerd.
The lookup trial reports query plans and timing pairs.
The family trial compares per-person, bulk and nested reads in that
order. On local D1, rows read went from 200060, 10241 and 200060 to
260, 280 and 260 after indexing. The SQLite zero in the row-count
column means unmeasured. Both hosts must issue 21, 2 and 1 statements
in each phase and return equal results. Timings vary. In a disposable
copy skip the CREATE INDEX call while retaining the second measurement.
Expect an assertion on indexed D1 method 0 (200060 instead of 260).
Restore the fixture and verify a clean exit.

The exact read counts above are regression checks for the local fixture.
The review run resolved Miniflare 5.20261216.0 through the Vite plugin
and workerd 1.20261216.1. Transitive versions can change without the
original lockfile. If the counts change, compare the resolved versions,
query plans and results, then repeat the missing-index control before
revising expectations. These checks cover neither deployed D1 nor Linux
Compose.

## Oakoss consumer replay

The [form readiness trial](../../design/oakoss-ui.md#consumer-trial) uses the external
`Bell-immediate.zip` fixture. A Git checkout alone cannot run it. Check
the archive with `shasum -a 256 Bell-immediate.zip` before extraction.
The copy tested on 19 December 2026 had SHA-256
`7e644d363cafee3ce6198605b649feb54305cc09cdf6381bd4de1e2aec9c12eb`.
It includes both the Router guard and immediate submission routes.

1. Extract into an empty directory. Follow the included README for Node,
   pnpm, Chrome and Playwright browser prerequisites. Install from the
   lockfile, build, type-check and start the loopback preview on 45812.
2. In a second terminal in that directory run `node verify.mjs` and
   `node immediate.mjs`. Read the unguarded values even on a zero exit.
   The script warns on early input loss without requiring it to occur.
3. The clean extraction used the local pnpm cache with
   `pnpm install --offline --ignore-scripts --frozen-lockfile`.
   Chrome 159, Firefox 157 and WebKit 27.2 retained “Typed” in the
   native input. Four values cleared and one reverted to “Initial”.
   All nodes survived. The guarded checks passed. Immediate submission
   returned 200 and “Matched” with scripts disabled or delayed. A wrong
   second value returned 422 and “Different” in all three engines.

## Four runnable checks

All names, including Veldin and Landry, are synthetic placeholders.
They assert no family relationships.

Run the whole block as Python 3 with SQLite FTS5, without network access.
The reference run used Python 3.15.3 and SQLite 3.55.0. A missing FTS5
module blocks the ranking check. A changed ranking deserves investigation.

- [R06](../../research/0006-identity-resolution.md) compares every candidate set
  in record order. A missing mother withholds contextual suggestions.
- [R17](../../research/0017-search-and-retrieval.md) detects a privacy failure.
  A filtered index changes visible order after hidden inserts. The permitted
  corpus remains stable.
- [R76](../../research/0076-release-review.md) computes affected identifiers,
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
def first(table):
    return db.execute(f"""SELECT words FROM {table}
        WHERE {table} MATCH 'Veldin OR Landry' AND allowed=1
        ORDER BY bm25({table}), rowid LIMIT 1""").fetchone()[0]
for table in ("shared", "permitted"):
    db.execute(f"CREATE VIRTUAL TABLE {table} USING fts5(words, allowed UNINDEXED)")
    db.executemany(f"INSERT INTO {table} VALUES (?,1)",
                   [(w,) for w in ["Veldin Veldin", "Landry"] + ["Other"]*10])
    check(first(table), "Veldin Veldin")
db.executemany("INSERT INTO shared VALUES (?,0)", [("Veldin",)]*10)
check((first("shared"), first("permitted")), ("Landry", "Veldin Veldin"))
db.execute("DELETE FROM shared WHERE allowed=0")
check(first("shared"), first("permitted"))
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
print("R17", sqlite3.sqlite_version, "shared ranking changed and recovered")

inputs = dict(D="", I="D", O="D", H="", L="IH", J="OL", K="LH", S="J",
              P="", U="P", T="JU", X="L", Y="", G="", V="G", C="",
              F="", N="F", A="N", W="A", Q="")
check(len(inputs), 21)
def affected(start):
    seen = {start}
    while True:
        more = {k for k, v in inputs.items() if seen.intersection(v)} - seen
        if not more:
            return "".join(sorted(seen))
        seen.update(more)
check(affected("L"), "JKLSTX")
check(affected("F"), "AFNW")
print("R76", affected("L"), affected("F"))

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
and recovery, `JKLSTX`, `AFNW` and both cost rows. Five independent changes
each produced an assertion failure. Allow every mother, omit the hidden
inserts, omit Q from the 21 identifiers, stop after one hop or remove
the ten GB-month allowance. Apply
only one change per run and restore the reference block between runs.

## Migration history control

This separate design check models the [R49 failure](../../research/0049-database-architecture.md).
Keep the applied manifest independent of the candidate build. Accept an
unchanged prefix and reject same-name edits, reordering and downgrade.

```python
from hashlib import sha256

def manifest(files):
    return [(name, sha256(sql).hexdigest()) for name, sql in files]

def compatible(applied, build):
    return applied == manifest(build)[:len(applied)]

first = ("001.sql", b"CREATE TABLE source(id INTEGER);")
second = ("002.sql", b"CREATE TABLE claim(id INTEGER);")
applied = manifest([first])
assert compatible(applied, [first, second])
assert not compatible(applied, [(first[0], second[1])])
assert not compatible(applied, [second, first])
assert not compatible(manifest([first, second]), [first])
print("R49 prefix checks passed")
```

The reference run printed `R49 prefix checks passed`. Replacing the digest
with `None` failed the same-name assertion. This models a comparison only.
Still test trusted manifest storage, interruption and retry on both hosts.
