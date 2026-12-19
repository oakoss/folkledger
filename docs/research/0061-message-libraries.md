# Compare Paraglide and Lingui on approval messages

- Status: Open recommendation
- Follow-up: [Browser and Worker trials](0062-testing-trials.md#6-verify-both-translation-candidates-in-real-render-paths) and [typed message boundary](0062-testing-trials.md#a-typed-paraglide-boundary)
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

## Required capabilities

The project requires RTL support, type safety and integration with formatting
libraries for time, numbers and other conversions. Evaluate the complete
interface against these requirements. The library choice remains open.

1. **RTL and mixed scripts.** Set lang and dir during server rendering and keep them consistent through hydration, locale changes and offline use. Follow [W3C direction guidance](https://www.w3.org/International/questions/qa-html-dir). Use logical CSS properties, isolate embedded names and identifiers with bdi and allow independent source direction. Review dialogs, keyboard navigation, tree connections and printed reports with Arabic and Hebrew examples. Preserve map orientation and the meaning of chronological axes.
2. **Type safety.** Require compile-time failures for unknown message IDs, missing arguments and invalid value types. Use typed application functions for counts, instants, historical dates and measurements where generated types are too broad. Validate untrusted input at runtime. Include negative type tests that fail if an invalid call becomes legal.
3. **Formatting and conversion.** Share explicit locale, time zone and formatting options across TimeDetails, forms, messages and reports. Use Intl for dates, relative time, numbers, percentages, currency, units and lists. Keep numeric inputs available for plural selection. Convert quantities separately before [formatting units](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat). Preserve original values, units and precision. Never turn an approximate birth year into an instant or assume a historical measure has a unique modern equivalent.

### Account menu and regional preferences

Give each person independent access to language, region, time zone,
calendar and measurement system. The following layout is proposed.

Use the account avatar as a labeled menu button. Show the active account
first, then Profile and Settings. Group direct links to Language & region,
Appearance and Accessibility together. Separate Sign out at the end.
Keep the menu short. Open the same Language & region panel from Settings
or the avatar in two actions. Let the [command palette](../adrs/0030-onboarding.md)
focus an individual control, including searches for “units” or “time zone”.

| Control | What it changes |
| --- | --- |
| Language | Interface wording and direction. Start with English and offer reviewed translations as they become available. Show language names in their own language. |
| Region | Defaults for date order, number separators and hour cycle. Keep explicit choices when region changes. Offer a separate 12/24-hour override. |
| Time zone | Follow this device or select a named zone. Show the effective zone and current local time. Preserve [schedule intent](0044-time-and-localization.md#which-clock-answers-the-question). |
| Calendar | Choose a regional default or a supported display calendar. Label converted dates and retain the recorded date, calendar and uncertainty. |
| Measurement system | Choose regional defaults, metric, US customary or imperial. Label conversions and preserve original units when the historical meaning is uncertain. |

Preview a sample date, local time, number and distance together before
saving. Offer a reset for each field and an undo after saving. Keep
preferences private to the account. Sync the choice to follow the device
without copying one device's detected zone to another. A display change
must leave shared evidence, other readers' views and saved report settings
intact.

On phones use a full-screen panel with a visible Back action. Preserve work
and return focus to the opener. Test changing only one preference, switching
accounts on a shared tablet and recovering from an unfamiliar language.

### Follow-up observations

In the same Node environment, calling Paraglide getTextDirection from
node --input-type=module returned ltr for en and rtl for ar. Formatting
1.609344 kilometers with Intl produced “1.609 km” and “1.609 كم”.
This verifies direction selection and formatting only. Browser layout,
assistive technology and conversion accuracy require separate checks.

In a separate catalog trial with [Paraglide number and datetime
declarations](https://paraglidejs.com/en/formatting), both generated value
types were NonNullable<unknown>. Running tsc --noEmit --strict --module
nodenext --skipLibCheck formatted.mts exited 0 even with false and “bad”
passed to each formatter. Generated argument names alone do not satisfy
the type requirement. [Lingui's core documentation](https://lingui.dev/ref/core)
also recommends using Intl directly for dates and numbers. Compare typed
application calls for both candidates before selecting one.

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
