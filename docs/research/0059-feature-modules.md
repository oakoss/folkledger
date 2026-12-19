# Match feature modules across the web application and portable core

- Outcome: [Accepted workflow and combined web architecture](../adrs/0039-developer-workflow.md)
- Reviewed: 2026-12-18
- Related: [Workspace boundaries](0057-workspace-boundaries.md), [Finance Tracker review](0058-finance-tracker.md), [localization](../adrs/0031-multilingual-access.md) and [diagnostics](../adrs/0012-operational-diagnostics.md)

## One feature name, different responsibilities

Keep the four-package layout. Use Finance Tracker's feature organization
inside both apps/web and packages/core. An evidence correction illustrates
why the folders should share names while their contents differ.

| Example location | Responsibility |
| --- | --- |
| apps/web/src/modules/evidence | Comparison view, accessible form, query hooks, offline preview and UI tests |
| packages/core/src/modules/evidence | Domain types, competing readings, comparison rules and pure tests |
| packages/contracts/src/evidence | ArkType input and response schemas, versioned transport values |
| packages/server/src/evidence | Load permitted facts, invoke core, recheck authority and commit the review |

Expose core through a narrow evidence subpath. Keep internal imports
package-local and enforce boundaries between features. Core accepts
explicit values and returns facts or reason codes. Keep translated copy,
React, TanStack, Drizzle, session access and network calls out of it.
Distinguish domain types, API messages and database rows. Never assume a
client preview has complete evidence. The server recomputes the result
from authorized inputs before accepting a change.

Create only the modules a feature needs. A tree canvas may live entirely
in web. Calendar conversion can live in core without its own screen.
Share a rule once and test it alongside the implementation.

### Local trial

In the disposable workspace, node evidence.mjs imported the same core
evidence subpath from a browser preview and server review. Both identified
different readings of 1882 and 1883. A simulated restricted grant returned
only the first reading. The esbuild browser input list contained the
preview and core module. A deliberate relative re-export of a private
server file left the functional assertions passing but failed the import
graph assertion. Removing it restored the pass. This used synthetic
JavaScript modules and a simulated grant. Repeat on Start client chunks,
dynamic imports and serialized output before relying on the boundary.

## Finance Tracker technology review

The [reference build](https://github.com/oakoss/finance-tracker/blob/bc95565/vite.config.ts)
and [package manifest](https://github.com/oakoss/finance-tracker/blob/bc95565/package.json)
show integration choices. The following recommendations are specific
to genealogy. No library was added to the repository.

| Technology | Recommendation and verification |
| --- | --- |
| [Paraglide](https://paraglidejs.com/) | First candidate for typed UI messages. Compare with [Lingui](https://lingui.dev/) on English plurals, a synthetic RTL locale, extraction, offline loading and simultaneous SSR requests in different locales. Keep Intl for display and preserve original source text. |
| [React Compiler](https://react.dev/learn/react-compiler/incremental-adoption) | Trial on evidence lists and tree controls. Measure renders, interaction latency, build cost and keyboard behavior with the compiler on and off. Test graph layout and large-list rendering separately. |
| [React Doctor](https://github.com/millionco/react-doctor#telemetry) | Advisory local trial with telemetry disabled. Check network behavior and compare unique findings with Oxlint and ESLint before adding CI work. |
| [evlog](https://www.evlog.dev/) and [Pino](https://github.com/pinojs/pino/blob/main/docs/redaction.md) | Define allowed event fields first. Compare evlog's request events with minimal structured output on Workers and Pino on Node. Reject private nested fields and raw exceptions before formatting. Test both outputs and failure paths with synthetic markers. Keep required audit records independent. |
| [TanStack Devtools](https://tanstack.com/devtools/latest/docs/production) | Development builds with synthetic data only. Inspect the production bundle for panels, shortcuts and debug payloads. |
| [Varlock](https://varlock.dev/integrations/vite/) | Keep the original direction. Check secret isolation and cold starts on both hosts. [Cloudflare PR 1351](https://github.com/dmno-dev/varlock/pull/1351) was still open at review. Reproduce any initialization issue before copying a workaround. |
| [Nitro](https://tanstack.com/start/latest/docs/framework/react/guide/hosting) | Trial the documented Vite and Node path for Docker. Keep the Worker entry independent. Compare cookies, streaming, MCP cancellation and startup using the same synthetic workflow. |
| [Sonner](https://sonner.emilkowal.ski/toaster) | Try the existing Oakoss UI toast first. The local UI checkout ea7e3b50 includes a toast component, announcer tests and Storybook stories. Verify [status announcements](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html), focus and shortcuts. Keep sync failures and approvals available in the activity center. Use one notification system. |
| [Playwright](https://playwright.dev/docs/browsers) | Use for Chromium, Firefox and WebKit journeys. Test offline recovery, keyboard navigation, account changes and restricted records. Verify real mobile suspension separately. Keep traces synthetic. |
| [Renovate](https://docs.renovatebot.com/modules/manager/npm/) | Keep catalog-aware update groups. Verify version pins, frozen installs and cross-host tests before merging. Require review for schema, authentication, build permissions and agent changes. |
| [PostHog](https://posthog.com/docs/product-analytics/autocapture) | Omit the browser SDK, ingestion proxy, external logging drain and source map upload from the baseline. Verify no external analytics requests during build, login, offline replay or recovery. |

## What changes

The module convention sharpens the existing feature-ownership
recommendation. It adds no package or deployment. Prioritize the existing
Oakoss UI toast and keep Sonner as a fallback. No compiler, logger,
localization library or host adapter has been selected by this review.
