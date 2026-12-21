# Application architecture

One web application serves the public site and the private workspace.
Keep the evidence rules usable on both hosts. Follow
[A39](../adrs/0039-developer-workflow.md#five-clarifications) when
placing a feature and [A45](../adrs/0045-application-services.md#service-classification)
when deciding who owns an effect.

## Package boundaries

| Consumer | Allowed dependencies | Keep outside |
| --- | --- | --- |
| Web browser code | Public exports of contracts and portable core | Server modules, storage clients and host bindings |
| Web server adapters | Contracts, core and the appropriate server entry point | Independent copies of authorization or evidence rules |
| Contracts | Portable dependencies such as ArkType | Generated database imports and ambient host globals |
| Core | Pure domain rules at the root and isolated ID generation in `@folkledger/core/ids` | I/O, React, validators tied to a transport and system clocks |
| Server | Core, contracts, database and runtime-specific integrations | UI and routing dependencies |
| Database | Schema, relations, queries, migrations, host-specific drivers and `@folkledger/core/ids` | Server services, authentication policy and browser imports |

Keep Better Auth configuration in server. Generate its tables into database
without importing server back into database. Group application tables by
[domain inside the database package](data-changes.md#change-the-database).
Pass scoped operations through
[Start request context](https://tanstack.com/start/latest/docs/framework/react/guide/server-entry-point#request-context).
Keep identity and permissions local to each request.

## Trace one operation

For a correction proposal, the route collects the reading, locator, reason
and reviewed revision. The server function validates the operation input.
The application service resolves current authority and loads the exact
source. Core evaluates the change against supplied facts. The service
saves the proposal in [one atomic operation](../specs/foundation.md#s45)
and projects a safe result.
The UI shows the proposal awaiting review. The current reading stays intact.

An approval is a new command. A future sync or MCP caller must reach the
same service and recheck current access. Avoid adding those transports
to demonstrate the first web operation.

## Place the next file

Group related code by feature inside the existing packages. For research,
start in [web](../../apps/web/src/modules/research/),
[contracts](../../packages/contracts/src/research/),
[core](../../packages/core/src/research/),
[server](../../packages/server/src/research/) or
[database](../../packages/database/src/research/) according to the job.
Keep unit tests beside the implementation. Browser walkthroughs belong
in [tests/smoke](../../apps/web/tests/smoke/).

### Web modules

Give each feature a directory under `apps/web/src/modules/`. Add folders
as needed. Import files directly and keep tests beside the behavior they
exercise. For example, [research](../../apps/web/src/modules/research/) uses
these locations.

| Location | Responsibility |
| --- | --- |
| `api/` | One Start wrapper per `.functions.ts` file, with privileged request adapters in `.server.ts` files. |
| `components/` | Feature-specific controls, screen sections and accessible markup. |
| `hooks/` | React orchestration such as draft recovery, cancellation, retries and focus after submission. |
| `lib/` | Module helpers independent of React, such as response decoding and draft storage. |
| `validators.ts` | Adapt shared contracts to route search parameters. Keep the schemas in contracts. |

The dashboard keys `Question` by tree and question so changing either
discards the old view and cancels its read in `useQuestion`. `SourceDesk`
shares one pending operation and retry through `useSourceDesk` across
`SourceAttachment` and every `SourceCard`. Keep draft recovery in
`useOpenQuestion`. Use `researchTextLimit` from `@folkledger/contracts`
for the matching fields and draft validation.

The [auth module](../../apps/web/src/modules/auth/api/change-session.ts)
owns session changes. Keep shared product controls in
[components/folkledger](../../apps/web/src/components/folkledger/) and
installed Oakoss components in [components/ui](../../apps/web/src/components/ui/).

Use [src/server](../../apps/web/src/server/) for the shared Start handler
and the Node and Worker entries. Keep the Nitro lifecycle plugin in
[runtime](../../apps/web/runtime/). If an entry moves, update Start's
`server.entry` relative to `src/`, Cloudflare's worker entry relative to
the app, both TypeScript configurations and the client import checks.

### Package imports

Choose the constructor for the ID's purpose from [core/ids](../../packages/core/src/ids.ts).
Reuse the original operation on retry. See the [shared contract](../specs/README.md#shared-contract).

Use explicit public exports between packages. Import research persistence
from `@folkledger/database/research` and authentication and grant helpers
from `@folkledger/database/auth`. Keep internal imports package-local.

Keep feature names consistent where responsibilities overlap. A reading
comparison belongs in core if the same inputs always yield the same
result. Its dialog belongs in web. Loading the versions belongs in server.
The portable request and result belong in contracts. Create only the
modules the change needs.

Follow [A43 item 21](../adrs/0043-validation-and-hydration.md#additional-safeguards).
In web, use `.server.ts` for privileged helpers, `.client.ts` for device code and
`.functions.ts` for callable wrappers. Keep portable modules neutral and
never mix server and client exports in a barrel.

Use plain `.ts` inside database and server. Each package export has
`"browser": null` and a [consumer check](../../tests/architecture/exports.test.ts).
Direct file imports bypass package exports. Keep the
[Vite client check](../../apps/web/vite-boundaries.ts) active during
development and builds. Run the [boundary test](../../apps/web/tests/integration/boundaries.test.ts)
with `pnpm check:build`. It exercises direct client loads alongside
permitted portable and server loads.

Review the resolved imports, including lazy chunks and re-exports. Test a
deliberately forbidden edge. Inspect production assets for a synthetic
server marker even after the import check passes. See the
[workspace rules](../research/0056-developer-workflow.md#dependency-boundaries).
