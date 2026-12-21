# Validate research data and protect the browser boundary

- Status: Accepted
- Date: 2026-12-18
- Related: [API contracts](0038-api-architecture.md), [offline sync](0037-offline-sync.md) and [testing](0040-testing-and-preferences.md)

## Decision

Adopt all 24 recommendations. Items 1–10 are the
[validator decisions](../research/0069-validator-integrations.md#ten-accepted-recommendations).
Use ArkType as the primary validator. Precompile eligible static contracts
selectively. Reconsider full Zod 4 if maintaining compilation across
packages becomes too costly. Keep one primary application validator.

Separate input, domain and output validation. For example, preserve
“about 1841” as recorded, represent the uncertainty in the domain and
return only the evidence the recipient may see. Apply the same rules
to forms, sync and agent tools.

## TanStack Start imports and hydration

The [workspace and browser trials](../research/0070-start-imports-and-hydration.md)
found separate risks in imports, serialized responses and initial rendering.

11. Enforce server-only and client-only module boundaries across all
    first-party packages, including linked workspace sources.
12. Fail builds on prohibited imports. Test direct imports and re-exports.
13. Keep shared validators and domain rules independent of the runtime.
14. Authorize requests and explicitly select response fields before
    serialization. Include loader data, errors and dehydrated caches.
15. Resolve regional preferences per request. Reuse the initial language,
    direction and formatted labels during hydration.
16. Read device preferences and reconcile offline drafts after hydration.
    Check account, tree and revision before offering recovery.
17. Default to server rendering. Use accessible fallbacks for client-only
    controls and defer hydration only for secondary content. Keep navigation,
    approvals and recovery on the normal hydration path.
18. Run import leakage and hydration regression tests in CI. Include
    negative controls that expose deliberate violations.

## Additional safeguards

19. [TanStack Form](https://tanstack.com/form/latest/docs/framework/react/guides/submission-handling)
    supplies input values on submission. Explicitly parse when transformed
    output is needed. Independently validate the server request.
    Check the function result and stored effects on rejection. The
    [server trials](../research/0072-router-and-workspace-state.md) returned
    HTTP 200 for both accepted and rejected inputs.
20. Exercise older clients against newer contracts, including offline
    replay. Preserve incompatible drafts and block unsafe submissions.
21. In web, use `.server.ts` for privileged helpers, `.client.ts` for device code,
    [`.functions.ts` for callable wrappers](https://tanstack.com/start/latest/docs/framework/react/guide/server-functions)
    and neutral modules for portable code. Prohibit mixed barrel exports.
    Under the owner's 20 December 2026 organization decision, use plain
    `.ts` in the server-only database and server packages. Deny browser
    resolution of every entry point and reject direct client imports of
    their files in development and production on both hosts.
22. Isolate authentication, permissions, locale and private caches per
    request. Test concurrent users with different access to the same tree.
23. Handle [missing chunks after deployments](https://vite.dev/guide/build#load-error-handling).
    Protect unsaved edits before offering a reload. Avoid reload loops.
24. Count hydration mismatches by route template, release and browser
    family under existing telemetry preferences. Exclude identifiers,
    raw URLs, family text, DOM snapshots and error diffs.

## Form readiness

The [consumer trial](../design/oakoss-ui.md#consumer-trial) found that a field
can lose text during startup even when React retains the input node.
The owner accepted the following six decisions for the web application.
Rule 17 was reworded in `f383f4d` to reflect item 4. The earlier phrase
“immediately interactive” implied a guarantee before JavaScript starts
that the trial did not establish. Normal hydration rules out intentional
deferral. For immediate entry and submission, use item 6 and verify the
[native submission path](../design/oakoss-ui.md#immediate-entry-and-submission).

1. Keep server rendering enabled for forms and their surrounding pages.
2. Use `useHydrated()` from `@tanstack/react-router` for controls that
   require JavaScript. Keep affected fields read-only and dependent
   actions disabled until ready. Explain any delay.
3. For recoverable drafts, wait for reconciliation against the current
   account, tree and revision before enabling edits.
4. Hydrate critical interactions normally. Do not defer forms people
   need immediately, search, navigation, approvals or recovery.
5. In CI, delay scripts and try typing before hydration. Verify both
   the displayed value and the submitted value, or that the field
   blocks editing until ready. Include an unguarded failure case.
6. Keep native inputs available when immediate typing matters. Verify
   preservation across startup and submission for each chosen control.

## Consequences

A clean bundle cannot establish that a response is safe. Check browser
assets, serialized fields and the hydrated page separately. Repeat the
local trials on deployed Workers and Docker, including published package
layouts, assistive feedback, stale clients and interrupted draft recovery.
These checks remain outstanding.
