# ArkType and Zod 4 for genealogy contracts

- Status: Open recommendation, reviewed 2026-12-18
- Related: [Accepted API architecture](../adrs/0038-api-architecture.md), [database projections](0055-api-contracts.md) and [MCP discovery](0066-ai-execution.md#zod-4-and-arktype-discovery)

Prefer Zod 4 as the single application validator if revising ADR 0038.
It exposed strict MCP inputs directly, stripped unexpected fields in a
default projection and required less compiler work in this trial.
ArkType remains viable with strict boundaries and a small MCP adapter.
The accepted ArkType choice stands pending an explicit decision.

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
