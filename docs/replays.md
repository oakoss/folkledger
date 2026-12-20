# Reproducing the research checks

19 December 2026 · [Register](verification.md#verification-register)

The register has 51 findings marked Experiment, Partial or Failed.
The notes preserve outcomes. For the original register, the repository
contains the wireframe HTML but lacks the original trial harnesses.
The later [native worker comparison](service-worker.md#repeat-the-trial)
includes its complete loopback fixture. The
[dependency review](dependencies.md#testing-tool-follow-up) lists the
inputs for separate disposable resolution trials.

| Notes | What can be repeated from Git | Evidence still needed |
| --- | --- | --- |
| R06, R17, R76 | The four reconstructions below use only fictional inputs and in-memory state. | Original JavaScript run, production search, durable edits, permissions and measured usage remain separate questions. |
| R09–11, R13–16, R18–25 | Rebuild scenarios from the notes. | Capture the media commands, runtime versions and geographic dataset digest. Retain exact graphs, grants, clocks, import bytes and expected disclosures. Compare before and after a mistaken link, retry or withdrawal. |
| R38, R43–44, R79 | Open the [wireframes](research/0079-wireframes.html) and repeat the [width check](verification.md#checks-repeated). | Preserve browser automation, locale and zone data, fonts and keyboard or assistive technology observations. The HTML only covers R79. |
| R49–57, R59, R61–62 | Use the recorded commands and [version inventory](evidence-review.md#dependency-drift) as reconstruction inputs. | The external handoff’s SQLite fixture and first-request initializer used by R49 and R50 are missing from Git. Recover or rebuild lockfiles, migrations, schema fixtures, multi-package imports and failing builds. Keep local simulation separate from deployed results. |
| R05, R63–65, R68 | Review the recorded environment and permissions. | Rerun with disposable resources and explicit authorization where required. Record tool identity, account class, redacted outputs and cleanup. A login cannot prove execution rights. |
| R67, R69–75 | Recreate comparisons from their described conditions. | Preserve seeded payloads, compiler settings, client bundles, SSR responses, transaction failures and benchmark repetitions before relying on timings or compatibility. |
| R80–83 | Follow the same Bell tasks in a fresh document. | Retain editable exports, token definitions, version and role, then reopen independently and compare overrides. Existing local editor state is insufficient. |

For each repeat, record the [case ID](acceptance.md), source revision,
runtime and locked dependencies, command, synthetic inputs, expected result,
actual output and a deliberately broken control. Keep only sanitized material.
A reconstruction earns its own result. It cannot replace a historical failure.

## Reed database replay

The [database fixtures](replays/database/) cover the follow-up work in
[R49](research/0049-database-architecture.md#relational-queries-on-rc6),
[R48](research/0048-authentication-integration.md#session-revocation-with-joins)
and [R51](research/0051-database-performance-and-privacy.md#reed-performance-follow-up).
They are isolated research material. Do not import them into the application.

Copy that directory into an empty temporary directory outside the
checkout. In that copy, create a private ESM package with the
[46 exact versions](dependencies.md#reed-versions-and-ownership).
Use Node 26.15.1, pnpm 12.30.1, strict peers and minimumReleaseAge 1440.
Regenerate the table definitions inside the copy. The shared
[schema fixture](replays/database/schema.mjs) contains the original
six-table SQL and indexes. Compare two generated outputs before running.

```sh
pnpm install --ignore-scripts
pnpm exec auth generate --config ./auth.ts --output ./generated.ts -y
pnpm exec auth generate --config ./auth.ts --output ./generated-again.ts -y
cmp generated.ts generated-again.ts
node queries-node.mjs
node graph-node.mjs
node enroll-node.mjs
node session-node.mjs
pnpm exec vitest run --maxWorkers=1
node family.mjs
node lookup.mjs
```

For the type controls, copy negative.ts.txt to negative.ts in the temporary
directory. Run each check separately. The second must fail on the invalid
schema option, unavailable query keys, nonexistent edge and omitted token.
A missing module or config error does not count.

```sh
pnpm exec tsc --ignoreConfig --noEmit --strict --skipLibCheck --allowImportingTsExtensions --module nodenext --target esnext --types node positive.ts
pnpm exec tsc --ignoreConfig --noEmit --strict --skipLibCheck --allowImportingTsExtensions --module nodenext --target esnext --types node negative.ts
```

**Review run.** The generated files matched. The positive type check
passed and the negative one rejected the intended cases. These probes
use the driver's binding type. The earlier standalone workers-types
probe is separate. Six local Worker tests passed. The Node and Worker
cases retained eight query keys with the complete map, exposed both
trees in the deliberately unscoped join and counted two session queries
without joins versus one with joins. Only the cache-enabled control
reused a revoked session. A fresh database check denied it.

The family trial compares per-person, bulk and nested reads in that
order. On local D1, rows read went from 200060, 10241 and 200060 to
260, 280 and 260 after indexing. The SQLite zero in the row-count
column means unmeasured. Compare statement counts and result equality
before timings. The benchmark uses Miniflare from the selected Vite
plugin. Recheck that import on upgrades. Neither test covers deployed
D1 or Linux Compose. Dependency resolution can vary without the original
transitive lockfile.

## Oakoss consumer replay

The [form readiness trial](oakoss-ui.md#consumer-trial) uses the external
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

- [R06](research/0006-identity-resolution.md) compares every candidate set
  in record order. A missing mother withholds contextual suggestions.
- [R17](research/0017-search-and-retrieval.md) detects a privacy failure.
  A filtered index changes visible order after hidden inserts. The permitted
  corpus remains stable.
- [R76](research/0076-release-review.md) computes affected identifiers,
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

This separate design check models the [R49 failure](research/0049-database-architecture.md).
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
