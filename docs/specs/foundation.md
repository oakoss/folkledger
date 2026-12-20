# Workspace, validation and services

A maintainer can build both runtimes from a clean checkout. A researcher gets the same decision through every supported entry point.
Use the scaffold checks before accepting any dependent feature. No integration needs production credentials to exercise the fictional case.

Apply the [shared contract](README.md#shared-contract) to each operation.

## S39

**Build a clean workspace** · [A39](../adrs/0039-developer-workflow.md) · Demonstration A

Build from the [approved versions](../dependencies/README.md#reed-versions-and-ownership), the root `.nvmrc` and `packageManager` pins and the reviewed pnpm lockfile. Apply the dependency age policy. Put public, authentication and application layouts in apps/web with one owner for / and a signed-in /dashboard.

Keep rules in packages/core, portable operation types in packages/contracts and trusted integrations in packages/server. Before GEN-11 move schema, migrations and drivers into server-only packages/database. Reject browser imports and database imports of server services. Public navigation can preload only public content. Private navigation waits for authorization.

- **S39.1** — Build Workers and Node without secrets. Start Workers/D1 and Compose/SQLite with empty application data and optional integrations off. Record separate results for development and local production on each host. The public root must show the expected content and load required assets. Inspect HTML, preloads and chunks for private markers. Break a required asset, observe failure, restore it and pass again. Once sign-in is available, follow a private deep link signed out, sign in and return to the authorized read. Switch trees and discard the previous response.
- **S39.2** — Introduce a server re-export into a browser module and a mismatched package manager separately. Each must break the appropriate check. Remove each change and rebuild.
- **S39.3** — Check resolved versions of React, React DOM, Drizzle ORM, Better Auth and TanStack Router in CI. Introduce a second version in one test package and require the check to identify the package and version. Restore alignment and verify a clean result.

Related requirements — No prerequisite feature.

## S43

**Validate and hydrate a form** · [A43](../adrs/0043-validation-and-hydration.md) · Demonstration A

Use strict ArkType inputs and explicit output projections. Compile eligible schemas and verify the consuming package. Translate field issues with owned message keys. Derive persistence types separately.

Render the same initial locale, timezone and values on both sides. Hydrate essential forms normally. Reconcile recoverable drafts before enabling changes. Preserve a usable focus target and explain pending state.

- **S43.1** — Delay scripts and type a correction. The actual saved value matches what was visible, or the field stayed unavailable with a reason. Repeat on each target.
- **S43.2** — Send an extra private field and a changed tree through a crafted submission. Check the returned outcome and unchanged rows even on HTTP 200. Fail a build containing the seeded secret.
- **S43.3** — Keep server rendering on. Use `useHydrated()` for JavaScript-dependent forms with read-only fields, disabled dependent actions and an accessible explanation until ready. For immediate input, compare native field values before startup, after hydration and at submission. Exercise an unguarded failure fixture and confirm the test detects lost text.
- **S43.4** — Reopen an interrupted draft from a stale client. Check account, tree, authorization and revision before unlocking. Preserve eligible input through recovery without submitting it automatically.

Related requirements — [S39](foundation.md#s39).

## S45

**Apply one research operation** · [A45](../adrs/0045-application-services.md) · Demonstration C

A query returns the permitted reading and revision. A command accepts one reviewed change. A workflow holds checkpoints, waits and delegated limits. Authorize each step against current state.

Commit the proposal or revision, provenance, required audit record, receipt and pending work together. A failed write rolls back the entire operation. Return the committed result on a permitted identical retry. Reject reuse for different content. Explain a stale review and offer comparison.

- **S45.1** — Interrupt after commit and retry the same correction. Observe one revision and one logical follow-up. Read it from a separate session.
- **S45.2** — Fail the dependent insert. No write from the operation survives. Revoke before retry and withhold even an earlier successful result.

Related requirements — [S43](foundation.md#s43), [S36](platform.md#s36), [S08](collaboration.md#s08).

## S38

**Expose equivalent interfaces** · [A38](../adrs/0038-api-architecture.md) · Demonstration D

Map Start functions, HTTP, MCP and eligible WebMCP actions to the same services. Bind credentials to the caller, audience and scope. Advertise only supported inputs. Return independently projected text, structured data, metadata and errors.

Use a visible review for external effects. Disabling an interface removes its operations without disabling manual research. Ship scoped MCP in stable builds with operator control.

- **S38.1** — Compare one allowed reading and one rejected correction across transports. Verify actual credential issuance, cancellation and grant expiry before D.
- **S38.2** — Seed a private marker in nested data and an exception. Require absence in every output. A forged caller or changed target cannot write. Tool discovery alone fails the check.
- **S38.3** — Verify remote access is off on a fresh install. In D run MCP enabled and disabled. Confirm manual work remains available and disabled tools cannot execute. Repeat without WebMCP support.

Related requirements — [S45](foundation.md#s45), [S34](platform.md#s34).

## S40

**Make checks repeatable** · [A40](../adrs/0040-testing-and-preferences.md) · Demonstration B

Run isolated fixtures with fixed clocks and storage reset. Validate typed Paraglide keys and formatter arguments. Route every required workflow into CI Summary with explicit failure and cancellation handling.

Report the affected case and host without family data. Record which jobs actually ran.

- **S40.1** — Pass valid plural and date examples and a mixed-grant matrix. Repeat on a fresh database. From scaffold onward, automatically scan tracked content for personal data. Introduce a prohibited synthetic marker in a tracked file. Fail with the rule and location without exposing the value. Remove the marker and pass the approved fictional fixtures. Document exclusions, false positives and manual checks for uncovered media and metadata. Verify a green aggregate with every required job complete.
- **S40.2** — Change AND to OR, retain a prior test row, pass the wrong formatter type and cancel a required job in separate runs. Each must prevent a clean result.
- **S40.3** — Resolve each display preference independently. Remove one conflicting value at a time and verify document or report override within scope, device, account, installation default, browser or OS, then application fallback. Follow-device uses the present device. Label UTC if zone detection fails. Closing the document removes only its override.

Related requirements — [S39](foundation.md#s39), [S43](foundation.md#s43).
