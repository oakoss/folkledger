# Verify protected workflows and give people control of regional display

- Status: Accepted
- Date: 2026-12-18
- Related: [Personalization](0030-onboarding.md), [multilingual access](0031-multilingual-access.md) and [workspace](0039-developer-workflow.md)

## Context

The same genealogy task crosses server rendering, offline editing and
printed reports. A translated label alone cannot demonstrate that a date,
relationship or disclosure retains its meaning across those boundaries.

## Decision

Adopt the [15 testing recommendations](../research/0060-testing-architecture.md#fifteen-recommendations),
[six refinements](../research/0062-testing-trials.md#six-accepted-refinements)
and eight safeguards below. These 29 decisions apply across the combined
web application, core, contracts and server. The isolated trials establish
selected behaviors. Production readiness still requires release checks.

Use the [Reed testing pins](../dependencies/README.md#reed-versions-and-ownership).
While [Stryker is on hold](../dependencies/README.md#testing-tool-follow-up),
introduce targeted faults manually, verify failure and rerun after removal.

### Eight safeguards

1. Track flaky tests with an owner and keep failures of critical checks blocking even when a retry passes.
2. Use synthetic genealogies exclusively in automated tests, screenshots and CI artifacts.
3. Add a reproducible regression test for each confirmed defect where practical.
4. Measure bundle size, memory, database operations and rendering against established budgets. Collect representative baselines before setting thresholds.
5. Version catalogs, flag stale translations and test cached clients through catalog upgrades. Keep reviewed approval wording tied to its revision.
6. Enforce the translation API with lint rules and dependency checks. Allow direct Paraglide imports only inside approved adapters.
7. Resolve each display preference independently. Apply an explicit document or report override within its scope, then device-specific choice, account preference, installation default, browser or OS and application fallback. An explicit follow-device choice uses the current device. Label UTC if device zone detection fails. Keep personal settings separate from family workspace and installation administration.
8. Make settings searchable and directly linkable. Provide command palette actions, individual resets and a recognizable language selector for recovery after an unfamiliar choice. Preserve drafts and restore focus.

## Translation and account settings

Choose **Paraglide** with the [typed message API](../research/0062-testing-trials.md#a-typed-paraglide-boundary).
Keep generated output untouched. Infer input types from ArkType schemas,
check IDs and placeholder keys in both directions and test invalid calls.
Validate external inputs and ranges at runtime. Use Intl for display.
Keep historical dates separate from instants and conversions separate
from formatting. Check rendered approvals and review translated meaning.

Adopt the [account menu and regional preferences](../research/0061-message-libraries.md#account-menu-and-regional-preferences).
The fields below specify what a user can override independently so a
language change need not alter the calendar or local time.
Show the active identity and group profile, contributions and research
projects separately from settings. Include AI preferences, notifications,
Language & region, appearance and accessibility. Separate sign-out.
Keep personal choices private and preserve the same access on mobile.

Allow independent language, region, time zone, calendar and measurement
system choices with date format, hour cycle, first day of week and number
format overrides. Preview changes and support undo. Changing presentation
must preserve recorded evidence, other readers' preferences and schedule
intent. Start with English and add reviewed languages.

## Consequences

Check the same two-relative scenario across service and browser paths.
Verify RTL, keyboard and touch access, offline upgrades, concurrent locale
isolation and account switching on both hosts. Keep optional live AI
evaluation separate from ordinary CI. This decision selects the library
and interface direction without scaffolding the application.
