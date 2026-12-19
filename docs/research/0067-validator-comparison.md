# ArkType and Zod 4 for genealogy contracts

- Added to Git: 2026-12-18
- Status: Comparison supporting [ADR 0043](../adrs/0043-validation-and-hydration.md) alongside the [integration trials](0069-validator-integrations.md).
- Related: [Accepted API architecture](../adrs/0038-api-architecture.md), [database projections](0055-api-contracts.md) and [MCP discovery](0066-ai-execution.md#zod-4-and-arktype-discovery)

The comparison supports retaining ArkType under ADR 0038. Zod 4 exposed strict MCP inputs
directly, stripped unexpected fields in a default projection and required
less compiler work. ArkType led on nested import throughput and had the
smallest precompiled client fixture. The [integration follow-up](0069-validator-integrations.md)
favors ArkType with precompiled browser contracts and dynamic server schemas.

## Trial design

Disposable fixtures outside the repository used Node 26.15.1, ArkType
3.0.11 and Zod 4.6.7. Both strict schemas required a string source and
a safe integer year. The valid input was source A and year 1841. The
invalid input quoted the year. This tests data types only. Historical
dates still require the project's calendar and uncertainty model.

### 1. TypeScript inference and compile cost

TypeScript 7.1.2 ran with strict checking, no emit, skipLibCheck, NodeNext,
ES2022 and extended diagnostics. Three runs of tsc on 100 independently
extended schemas with typed assignments gave these medians.

| Measure | ArkType | Zod 4 |
| --- | ---: | ---: |
| Type instantiations | 63,555 | 28,232 |
| Check time | 20 ms | 7 ms |

Both rejected missing source and string year assignments. In types73.mts,
both generated select types matched Drizzle's inferred row in both directions.
TanStack Start and AI inferred numeric years for both direct schemas and
the ArkType Standard Schema wrapper. Removing the expected-error directives
produced six TS2339 errors on number.toUpperCase. The absolute timings are
small and cannot predict editor latency across the planned monorepo.

### 2. Runtime and browser size

Two runs of node bench73.mjs measured synchronous Standard Schema validation.
Each discarded one warmup and took the median of seven batches of 100,000
valid or 10,000 invalid records. The loop counted rejected inputs without
formatting messages. Sizes cover a standalone schema export built with
esbuild 0.28.2, minified browser ESM targeting ES2022.

| Measure | ArkType | Zod 4 |
| --- | ---: | ---: |
| Valid input, microseconds | 0.019–0.021 | 0.052–0.054 |
| Invalid input, microseconds | 0.522–0.545 | 0.214–0.221 |
| Minified bytes | 389,799 | 453,965 |
| Gzipped bytes | 129,527 | 93,006 |

ArkType led on valid rows and raw size. Zod led on invalid rows and transfer
size. Recheck production route chunks and realistic nested imports before
using these measurements for a performance budget. No Zod Mini trial.

#### What the projects measure

[Zod 4's release benchmarks](https://zod.dev/v4) compare with Zod 3.
Their string, array and object parsing gains were 14.71×, 7.43× and
6.5× respectively. [Zod 4.6](https://zod.dev/blog/zod-4-6) reports up to
35× for boolean validation against safeParse().success on compiled
invalid inputs. That path does not produce field errors.

[ArkType's benchmark](https://arktype.io/docs/precompile/benchmarks) compares
precompiled ArkType across 32 scenarios with median advantages of 15×
over default Zod 4 and 5.3× over compiled Zod. Neither project's figures
predict elapsed time for a particular import. [ArkType precompilation](https://arktype.io/docs/precompile)
uses a build plugin. [Zod compilation](https://zod.dev/compile) can fall
back when dynamic code generation is unavailable. Verify the chosen mode
in the target runtime.

#### Nested batch comparison

On an Apple M2 Max, node --expose-gc run75.mjs validated synthetic people
one at a time. Each had an ID, a name and two events with a kind, safe
integer year, place and one citation ID each. Strict objects rejected
extra keys. Mixed batches quoted every tenth person's second year.
Standard Schema calls consumed valid IDs or checked the first error's
path and message. Controls checked extra keys, invalid years and counts.

Median milliseconds per batch, lower is faster.

| People | Invalid | ArkType | Zod 4 | ArkType precompiled | Zod compiled |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 100 | 0% | 0.0055 | 0.0295 | 0.0061 | 0.0085 |
| 100 | 10% | 0.0344 | 0.0451 | 0.0229 | 0.0252 |
| 10,000 | 0% | 0.514 | 4.725 | 0.446 | 0.522 |
| 10,000 | 10% | 3.010 | 4.167 | 1.594 | 2.494 |
| 100,000 | 0% | 4.30 | 28.89 | 4.32 | 5.47 |
| 100,000 | 10% | 22.45 | 35.52 | 14.20 | 16.08 |

Each cell takes the median of three fresh processes in varied order.
Each warmed up on 5,000 rows and took seven timed samples with garbage
collection before each, reporting the median. Small batches repeated
100 times per sample. Excludes setup, compilation, file parsing, storage
and relationship resolution. Default validation can differ in copying
and error construction. Results cover each library's normal behavior.

For a separate boolean-only check, one seven-sample process per mode
on 100,000 valid rows measured 4.34 ms for ArkType allows, 28.03 ms for
Zod validate, 4.47 ms for precompiled ArkType and 3.62 ms for compiled
Zod. On the mixed batch these were 4.21, 27.15, 4.26 and 5.34 ms.
Use this path only where a yes or no suffices.

| Mode | Peak RSS valid, MiB | Peak RSS mixed, MiB | Browser gzip bytes |
| --- | ---: | ---: | ---: |
| ArkType | 116 | 126 | 129,562 |
| Zod 4 | 131 | 133 | 93,022 |
| ArkType precompiled | 116 | 153 | 4,429 |
| Zod compiled | 131 | 135 | 93,051 |

Memory is the median process peak for 100,000 rows including Node, input
and warmup. It cannot isolate validator allocations. Node build75.mjs
used @ark/aot 3.0.11 with esbuild and confirmed arktype/runtime imports.
Zod used z.compile with strict compilation. Node sizecheck75.mjs bundled
the single nested schema with the same browser settings as above and
loaded each bundle in Node to check valid, invalid and extra-field cases.
The size advantage depends on keeping the dynamic ArkType parser out of
the client. These compiled variants have not been measured on Workers.

### 3. Drizzle and privacy

Node integration73.mjs exercised the [ArkType](https://orm.drizzle.team/docs/arktype)
and [Zod](https://orm.drizzle.team/docs/zod) generators in drizzle-orm
1.0.0-rc.6 with a SQLite table. Both required the full select shape,
accepted an insert omitting a nullable note and allowed a primary key update.
Picking source and year then validating a full row retained privateNote
with ArkType and stripped it with Zod. Node strict73.mjs rejected that row
with both explicit strict policies.

Select permitted columns in the query, construct an explicit response and
validate it strictly. Allowlist editable fields separately. Never treat a
generated update schema or field stripping as authorization.

### 4. Better Auth

The same trial used [Better Auth](https://better-auth.com/docs/concepts/database)
1.7.31 with its memory adapter and an additional region field restricted
to US or CA. Both input validators rejected XX with BAD_REQUEST and zero
users, then stored US. Removing the validators allowed XX in both runs.
OAuth profile synchronization and production storage were outside this trial.

### 5. TanStack Form, Start, AI and MCP

- [Form](https://tanstack.com/form/latest/docs/framework/react/guides/validation) core 1.33.6 submit and Start client core 1.170.40 execValidator accepted the valid record and rejected both the string year and an extra field for each strict schema. No browser or end-to-end Start transport was exercised.
- [AI structured outputs](https://tanstack.com/ai/latest/docs/structured-outputs/overview) 1.15.0 generated equivalent required properties, integer bounds and extra-field restrictions. Both passed simulated output checks below.
- [AI MCP](https://tanstack.com/ai/latest/docs/mcp/server) 1.5.0 with MCP server 2.6.0 advertised the required ID directly for Zod strict objects. Direct callable ArkType advertised empty properties. Passing `{ "~standard": schema["~standard"] }` restored discovery and retained runtime refinements. Keep validation executable even when publishing JSON Schema.

### 6. JSON Schema and OpenAPI

Node integration73.mjs embedded each generated schema in a minimal document.
Swagger Parser 13.1.0 accepted both under OpenAPI 3.1.0. Under 3.0.3,
[Zod's OpenAPI 3.0 target](https://zod.dev/json-schema) passed and the raw
[ArkType export](https://arktype.io/docs/json-schema) failed. Removing
the $schema key in strip73.mjs passed for this example. That edit does
not establish general dialect compatibility. Validate full documents
and individual schemas, including nullable fields and unions.

### 7. Cloudflare Workers

Vitest 4.1.12 with @cloudflare/vitest-plugin 1.13.0 ran local workerd
with nodejs_compat and compatibility date 2026-10-01. The edge73 suite
passed both fake AI output and request-time schema checks. Changing the
invalid output to a valid number made both rejection tests fail in the
negative control. The mcp73 suite passed both discovery and HTTP execution
for wrapped ArkType and strict Zod. Changing both custom rules to allow B
made both tests fail with “scan B” in mut74. No deployed Worker, live
provider, remote client or production CPU measurement was involved.

### 8. Errors and localization

Both identified the year path. ArkType reported domain and Zod invalid_type.
Both rendered German through [ArkType summaryIn](https://arktype.io/docs/i18n)
and [Zod per-parse errors](https://zod.dev/error-customization).
Zod also rendered French. Importing arktype/locales/fr returned
ERR_PACKAGE_PATH_NOT_EXPORTED in this installation. Custom translations
remain possible. Map issues to stable application codes and safe field
paths, then render via Paraglide for the current user. Avoid global locale
changes on shared servers and exclude raw family data from diagnostics.

#### Request isolation and precompiled validators

The installed Zod 4.6.7 exposed 63 locale exports, including aliases.
ArkType 3.0.11 exposed en and de locale entry points. Dynamic ArkType
supports custom locales. Its [precompiled validators](https://arktype.io/docs/precompile/validators)
require a dynamic runtime for native translated messages. Calling
summaryIn(de) on the precompiled fixture failed even with arktype/i18n
imported. The same fixture still produced usable issue codes and paths.

Node i76.mjs interleaved 120 asynchronous operations per case with
delays of zero to four milliseconds. Locales were English, German,
French and Arabic except for the two-language dynamic ArkType check.
The expected text was the isolated output for each locale. This checks
request isolation, without certifying translation quality or RTL layout.

| Approach | Wrong language |
| --- | ---: |
| Changing global Zod configuration before awaiting, deliberate negative control | 90/120 |
| Zod per-parse locale, default and compiled | 0/120 each |
| Dynamic ArkType summaryIn with explicit English or German | 0/120 |
| Explicit Paraglide locale after a JSON round trip, four validator modes and two error cases | 0/960 |

Use [typed Paraglide messages](0062-testing-trials.md#a-typed-paraglide-boundary)
for user-facing validation. In a separate Paraglide 3.5.1 catalog,
strict tsc accepted valid76.mts and rejected an unknown error code, an
unsupported locale and a missing event index in wrong76.mts. These
fixtures cover two messages in Node. Test actual forms, SSR, Workers,
right-to-left focus order and assistive announcements before release.

#### Error contract example

- Validate the field path against the operation. An invalid year at
  events[0].year became a stable invalid_year code and a checked index.
  In editable lists bind errors to the submitted revision so reordering
  cannot attach one person's error to another. Unknown keys received a
  generic invalid_record response.
- Derive meaning from the field and rule. A missing, string or fractional
  year produced the same Zod invalid_type code. ArkType distinguished
  required, domain and divisor. A missing required value needs different
  wording from an invalid number. Preserve uncertain historical dates.
- Never forward raw issues. An unexpected key containing a synthetic
  marker appeared in serialized failures from both validators, in an
  ArkType path and Zod's error text. The allowlisted responses excluded
  the marker. Apply the same boundary to logs, agent tools and sync.
- Translate at display time using the viewer's locale. Carry only approved
  typed parameters across requests. Keep machine codes stable for agents.
  Resolve regional input conventions separately from translated messages.
  Keep validation available offline with the English fallback catalog.
