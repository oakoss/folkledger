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
| Core | Pure domain code, with no runtime package dependencies | I/O, React, validators tied to a transport and system clocks |
| Server | Core, contracts, database and runtime-specific integrations | UI and routing dependencies |
| Database (before GEN-11) | Schema, relations, migrations and host-specific drivers | Server services, authentication policy and browser imports |

Keep Better Auth configuration in server. Generate its tables into database
without importing server back into database. Pass scoped operations through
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

Keep feature names consistent where responsibilities overlap. A reading
comparison belongs in core if the same inputs always yield the same
result. Its dialog belongs in web. Loading the versions belongs in server.
The portable request and result belong in contracts. Create only the
modules the change needs.

Follow [A43 item 21](../adrs/0043-validation-and-hydration.md#additional-safeguards).
Use `.server.ts` for privileged helpers, `.client.ts` for device code and
`.functions.ts` for callable wrappers. Keep portable modules neutral and
never mix server and client exports in a barrel.

Review the resolved imports, including lazy chunks and re-exports. Test a
deliberately forbidden edge. Inspect production assets for a synthetic
server marker even after the import check passes. See the
[workspace rules](../research/0056-developer-workflow.md#dependency-boundaries).
