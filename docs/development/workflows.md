# Contributor workflows

## Start from the issue

Run `tm prime` and inspect the issue, its parent and blockers. For Reed,
use `tm list parent:GEN-6`. Read the linked specification, ADR clauses
and failure case. Start the issue with `tm start KEY` when work begins.
Record progress and limitations with `tm comment`. Keep future experiments
separate from evidence about the application.

## Review a change

Group work that ships and reverts together. Start independent changes
from the default branch. Stack dependent branches in dependency order.
Review the staged diff before each signed commit. Use
`type(scope): summary` and one logical, testable change per commit.
Follow [project instructions](../../AGENTS.md) for repository checks.

Move work to review when the [completion checks](definition-of-done.md)
are ready. Use a closing reference such as `Closes GEN-7` only when that
change completes the issue. After integration, refresh the tracked main
branch when a remote exists and inspect `tm git scan --dry-run` before
applying the scan. Keep GEN-32 for the owner's verdict.

## Update a dependency

1. Start with the [approved versions](../dependencies/README.md#reed-versions-and-ownership).
   Keep shared and coupled pins in the catalog and declare each importer's
   dependencies. Use `workspace:*` for internal packages.
2. Review the one-day age rule, peer ranges, lifecycle builds, advisories
   and lockfile delta. Keep Drizzle ORM and Kit aligned. Test schema changes
   on disposable copies.
3. Reproduce a frozen install and check for duplicate React, React DOM,
   Router, Better Auth and Drizzle ORM versions. Inject one conflicting
   version to test the check, then restore the approved graph.

## Keep local checks and CI aligned

Use pnpm scripts for the shared interface and Turbo for ordering and
local caching. Keep secrets and private fixtures out of cacheable output.
Record which jobs ran. Route every required job into one CI Summary
with `needs` and `if: always()`. Check failure and cancellation explicitly.
Investigate unexpected skips before treating a result as evidence.
Verify hosted behavior once that environment exists.

At scaffold, include the [documentation layout](../README.md#adding-documentation),
directory index coverage and local link and heading checks in CI Summary.
Test each failure with a misplaced page, an omitted entry, a missing file
and a stale fragment. Confirm the repaired documents pass.
