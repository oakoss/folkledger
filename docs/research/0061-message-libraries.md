# Compare Paraglide and Lingui on approval messages

- Status: Open recommendation
- Reviewed: 2026-12-18
- Related: [Earlier comparison](0044-time-and-localization.md#translation-library-comparison), [multilingual access](../adrs/0031-multilingual-access.md) and [verification](0060-testing-architecture.md)

## Recommendation

Prefer Paraglide for the next TanStack Start trial. Its generated calls
caught a missing input and its separate catalog check caught a translation
that dropped the recipient. Keep Lingui as the alternative if translators
prefer source extraction and ICU messages or the production build performs
better with separately loaded catalogs. Keep English first, Intl for
display and source evidence in its original language.

For either choice, show the actual recipient, scope and cost as separate
review fields bound to the operation. Reject a changed approval payload.
If reviewed wording is unavailable, identify the fallback language and
require an understood, reviewed version before execution. A complete
catalog can still say the wrong thing.

## Matched trials

Outside the repository, node -v returned v26.15.1. npm ls --depth=0
reported Paraglide 3.5.1, inlang CLI 3.9.1, message-format plugin 4.6.4,
Lingui core, CLI and JSON formatter 6.13.0 and TypeScript 7.1.2.
Use a local inlang plugin and Lingui minimal JSON, English as the source,
ar for plural rules and en-XA for expanded labels. Four synthetic messages
covered approval with {name}, search, a count and a fallback. ASCII markers
identify locales. This does not evaluate Arabic copy or right-to-left layout.

| Change or experiment | Observed result |
| --- | --- |
| Remove one Arabic message | paraglide-js compile --outdir gen printed “1 missing translation in ar” and exited 0. inlang check --project ./project.inlang reported missing-translation and exited 1. lingui compile --strict reported “Missing 1 translation(s)” and exited 1. Ordinary compilation allowed English fallback in both runtimes. |
| Restore the message and remove {name} from Arabic approval | inlang check returned 1 with missing-variable. lingui compile --strict returned 0. Both rendered 40 incorrect approvals in 120 requests. Restoring {name} returned both checks to 0 and restored all approvals. |
| Omit name at the call site | tsc --noEmit --strict --skipLibCheck --module nodenext args.mts reported TS2741 for Paraglide approve({}). Lingui's direct string-ID lookup had no matching diagnostic. Both accepted a string for this count. Enforce numeric types in the application. This test excluded Lingui macros. |
| Exercise Arabic plurals | node trial.mjs returned zero, one, two, few, many and other respectively for 0, 1, 2, 3, 11 and 100 with both libraries. |
| Interleave 120 requests | node trial.mjs printed “wrong P,L [ 0, 0 ]”. Cycle the three locales, delay by request index modulo five milliseconds and compare the complete approval after awaiting. Use cookie middleware for Paraglide and one setupI18n instance per request for Lingui. |
| Break request isolation deliberately | Recompiling with --disable-async-local-storage gave 81 incorrect Paraglide responses. node trial.mjs shared reused one mutable Lingui instance and gave 80 incorrect Lingui responses. Counts depend on scheduling. Neither is the recommended configuration. |
| Render without network APIs | node bundle.mjs produced the expected approval, command and count for all three locales in a fresh Node VM with no fetch. Minified esbuild 0.28.2 browser bundles with all locales embedded measured 4,599 gzip bytes for Paraglide and 2,729 for Lingui. Four messages cannot predict application size. |

These disposable scripts measured generated message functions and request
context. They did not exercise React hydration, a service worker or a deployed
host. The inlang check explicitly reported “unused-message not checked”
without a usage plugin. Require proof that each intended check ran.

## Current caveats and next comparison

- **Routing.** The [Paraglide changelog](https://paraglidejs.com/en/changelog) records a fix in 3.3.0 for custom server strategy order. URL detection can still resolve every path before a later preference runs. Keep private record links stable. Test account preference, cookie, guest language and explicit report locale separately. Verify [Start middleware](https://paraglidejs.com/en/tanstack-start) and [request context](https://paraglidejs.com/en/server-side-rendering) during streaming and hydration on both hosts.
- **Translation workflow.** Use [inlang check](https://paraglidejs.com/en/checking-translations) with usage analysis. Compare authoring variants and reviewing changed text with [Lingui static extraction](https://lingui.dev/guides/message-extraction), translator comments and ICU plurals. Test command aliases through a static registry. [Lingui strict compilation](https://lingui.dev/ref/cli) considers configured fallbacks. Check the target catalog directly and validate placeholders separately. Use [request-local instances](https://lingui.dev/ref/core).
- **Privacy.** The Paraglide 3.5.1 release notes describe sending nearby source code with the optional General Translation provider. Keep automated translation out of ordinary builds. Send only approved UI strings to an authorized provider and require human review. Exclude family data and credentials.
- **Release trial.** Compare cold and incremental builds with a realistic catalog, changed keys, missing variants and rich text. Measure initial and deferred bytes. Disconnect a real browser, reopen a report, change locale and recover from a stale catalog. Check screen readers, mirrored layout and a reviewer switching accounts. Keep message IDs and reviewed revisions independent of compiler output.
