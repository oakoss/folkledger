# Reuse Finance Tracker patterns in the genealogy workspace

- Outcome: [Accepted workflow and combined web architecture](../adrs/0039-developer-workflow.md)
- Follow-up: [Matched feature modules and supporting technologies](0059-feature-modules.md)
- Reviewed: 2026-12-18
- Related: [Workspace boundaries](0057-workspace-boundaries.md), [offline sync](../adrs/0037-offline-sync.md) and [shared operations](../adrs/0038-api-architecture.md)

## Evidence and scope

Reviewed [Finance Tracker at bc95565](https://github.com/oakoss/finance-tracker/tree/bc95565e04f28aac426e0a9b5778c498dc85888c).
The [comparison with the local checkout](https://github.com/oakoss/finance-tracker/compare/f4270dc...bc95565)
showed ten additional commits changing only package.json, pnpm-lock.yaml
and pnpm-workspace.yaml. The source and workflow files matched. The
[upstream push run](https://github.com/oakoss/finance-tracker/actions/runs/49945180081)
reported successful static analysis, unit and integration tests, both
full browser shards, report generation and CI Summary. The smoke job
was skipped. No local Finance Tracker tests, migrations or resets ran.

## Preserve feature ownership across four packages

The [accounts module](https://github.com/oakoss/finance-tracker/tree/bc95565e04f28aac426e0a9b5778c498dc85888c/src/modules/accounts)
groups UI, queries, validators, services, schema and tests around one
feature. Keep that discoverability through matching feature names across
the workspace. Create folders only as the feature needs them.

| Example for a disputed birth year | Owner |
| --- | --- |
| Evidence comparison, navigation, form and query hooks | apps/web/src/modules/evidence |
| Permitted reading, citation and correction request schemas | packages/contracts/src/evidence |
| Compare claims, preserve uncertainty and identify conflicts offline | packages/core/src/modules/evidence |
| Check tree access, load current records, commit the decision and record provenance | packages/server/src/evidence |

Keep route modules thin. An MCP proposal and a web proposal should reach
the same service. Keep Drizzle tables and generated row validators on
the server. Avoid a second set of application rules in UI hooks.

## Patterns worth adapting

1. **Layouts.** [Finance Tracker routes](https://github.com/oakoss/finance-tracker/tree/bc95565e04f28aac426e0a9b5778c498dc85888c/src/routes) already separate _public, _auth and _app. Keep apps/web. Use Storybook for isolated components. Add a synthetic demo route only for whole workflows, excluding it from production output.
2. **Navigation and authentication.** Pair the [app guard](https://github.com/oakoss/finance-tracker/blob/bc95565e04f28aac426e0a9b5778c498dc85888c/src/routes/_app/route.tsx) with the [auth guard](https://github.com/oakoss/finance-tracker/blob/bc95565e04f28aac426e0a9b5778c498dc85888c/src/routes/_auth/route.tsx). Return to an approved internal destination after sign-in. Avoid carrying private titles, query strings or invitation secrets in a redirect URL. Allow offline unlock only under the existing device grant.
3. **Request protection.** Use [explicit Start middleware](https://github.com/oakoss/finance-tracker/blob/bc95565e04f28aac426e0a9b5778c498dc85888c/src/lib/start/csrf.ts) and its negative tests. The filter targets server functions. Specify protections for cookie routes, provider callbacks and MCP separately. Recheck permission at the operation boundary.
4. **Queries and saves.** Adapt the [router factory](https://github.com/oakoss/finance-tracker/blob/bc95565e04f28aac426e0a9b5778c498dc85888c/src/router.tsx), [query keys](https://github.com/oakoss/finance-tracker/blob/bc95565e04f28aac426e0a9b5778c498dc85888c/src/modules/accounts/hooks/use-accounts.ts) and [mutation helper](https://github.com/oakoss/finance-tracker/blob/bc95565e04f28aac426e0a9b5778c498dc85888c/src/hooks/use-resource-mutation.ts). Partition by installation, account, tree and access scope. A failed refresh after a committed write should prompt a refresh without repeating the mutation. Keep a single durable retry queue and clear stale views on scope changes.
5. **Commands and audit.** Follow the [account command](https://github.com/oakoss/finance-tracker/blob/bc95565e04f28aac426e0a9b5778c498dc85888c/src/modules/accounts/api/create-account.ts) into its [injected service](https://github.com/oakoss/finance-tracker/blob/bc95565e04f28aac426e0a9b5778c498dc85888c/src/modules/accounts/services/create-account.ts). Commit required audit entries with accepted edits. Separate safe diagnostics from protected revision data. Expose only approved error fields and avoid copying entire records into logs.
6. **Import review.** Adapt the [import components and services](https://github.com/oakoss/finance-tracker/tree/bc95565e04f28aac426e0a9b5778c498dc85888c/src/modules/imports) for GEDCOM and archive ingestion. Preview the mapping, stage observations with original locators, flag possible duplicates, review individually and commit resumable batches. A matching import fingerprint cannot establish identity or independent corroboration. Preserve competing readings. Use a reviewable change set for undo.
7. **Provider boundaries.** The [CSV parser](https://github.com/oakoss/finance-tracker/blob/bc95565e04f28aac426e0a9b5778c498dc85888c/src/modules/imports/lib/parse-csv.ts) demonstrates a small replaceable parser. The [sync adapter decision](https://github.com/oakoss/finance-tracker/blob/bc95565e04f28aac426e0a9b5778c498dc85888c/docs/adr/0023-sync-plugin-architecture.md) is design precedent. Keep source discovery, acquisition and tree publication separately authorized. Verify each provider's rights before accepting credentials or enabling AI access.
8. **Testing.** Reuse the [factories and scenarios](https://github.com/oakoss/finance-tracker/tree/bc95565e04f28aac426e0a9b5778c498dc85888c/test), [browser suites](https://github.com/oakoss/finance-tracker/tree/bc95565e04f28aac426e0a9b5778c498dc85888c/e2e) and [tag validation](https://github.com/oakoss/finance-tracker/blob/bc95565e04f28aac426e0a9b5778c498dc85888c/scripts/check-e2e-tags.mjs) approach. Require disposable test targets before reset. Keep database isolation dialect-specific. Run actual WebKit and mobile recovery checks alongside Chromium viewport tests. Use one [CI Summary](https://github.com/oakoss/finance-tracker/blob/bc95565e04f28aac426e0a9b5778c498dc85888c/.github/workflows/ci.yml) covering every required job.

## Avoid copying deployment assumptions

- [Finance Tracker's manifest](https://github.com/oakoss/finance-tracker/blob/bc95565e04f28aac426e0a9b5778c498dc85888c/package.json) declares Drizzle 0.45, standalone drizzle-arktype and Base UI. Retain genealogy's Drizzle RC.6 integration, strict ArkType projections and Oakoss UI with the React Aria fallback.
- The [import commit service](https://github.com/oakoss/finance-tracker/blob/bc95565e04f28aac426e0a9b5778c498dc85888c/src/modules/imports/services/commit-import.ts) uses a PostgreSQL row lock. Test concurrent commits with each host's conditional write mechanism. A batch with rejected rows needs an explicit partial result.
- [Finance Tracker's Vite configuration](https://github.com/oakoss/finance-tracker/blob/bc95565e04f28aac426e0a9b5778c498dc85888c/vite.config.ts) combines Paraglide, Varlock, Nitro and analytics integrations. Review locale plumbing separately. Keep telemetry local by default and reproduce any runtime problem before adopting the [Nitro workaround](https://github.com/oakoss/finance-tracker/blob/bc95565e04f28aac426e0a9b5778c498dc85888c/src/lib/varlock-env-shim.ts).
- Use the [Playwright configuration](https://github.com/oakoss/finance-tracker/blob/bc95565e04f28aac426e0a9b5778c498dc85888c/playwright.config.ts) as a guide for separate development and production test ports. Restrict screenshots, traces, diffs and reports to synthetic material.

## First reuse trial

Import two independent documents with different birth years. Interrupt
the response after commit, retry the operation, then switch from the
owner to a restricted helper. Require two cited observations, one accepted
change set, no duplicate effects, a recoverable review and no restricted
scan in cached views, diagnostics or test artifacts.
