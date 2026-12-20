# Contributor workflows

## Start from the issue

Run `tm prime` and inspect the issue, its parent and blockers. For Reed,
use `tm list parent:GEN-6`. Read the linked specification, ADR clauses
and failure case. Start the issue with `tm start KEY` when work begins.
Record progress and limitations with `tm comment`. Keep future experiments
separate from evidence about the application.

## Name a branch

Start independent changes from an up-to-date `main`. Use the suggestion
from `tm start KEY`, adjusting the type and shortening the description.
For example, for a documentation task the commands might be:

```sh
git switch main
tm start GEN-33
git switch -c docs/gen-33-publication
```

Use `<type>/gen-<number>-<short-description>` with the task or shared
parent ID. Choose a conventional commit type and lowercase words separated
by hyphens, such as `ci/gen-10-verification` or `feat/gen-11-database`.
For untracked maintenance use `chore/<short-description>`.

For GitHub reverts and web edits, replace suggested names like
`revert-1-ci/gen-10-verification` or `author-patch-1` with a valid branch
name before opening the PR. For example, use `revert/gen-36-restore-checks`
for a revert. If the web editor offers no choice, create the branch locally.

Lefthook checks the destination of every branch push. It leaves `main`
to the repository rules and skips tags and deletions. CI checks the
source branch of human pull requests, including forks. Bot-authored PRs
skip only the naming step. Neither check needs access to your tm database.
Use `git branch -m <new-name>` to rename an unpublished current branch.

## Review a change

Group work that ships and reverts together. Stack dependent branches
in dependency order.
Review the staged diff before each signed commit. Use
`type(scope): summary` and one logical, testable change per commit.
Follow [project instructions](../../AGENTS.md) for repository checks.

The `commit-msg` hook runs [Commitlint](../../.commitlintrc.yml) with
Conventional Commits rules. Choose a short scope that identifies the area
you changed, such as `docs(reed): clarify the correction step` or
`fix(auth): reject expired invitations`. The header can contain up to
200 characters. Body and footer lines can include long links and references.

To check a draft before committing, pipe it to the same linter.

```sh
printf '%s\n' 'docs(reed): clarify the correction step' |
  pnpm exec commitlint --verbose
```

Move work to review when the [completion checks](definition-of-done.md)
are ready. For each completed issue, put a standalone line such as
`Closes GEN-7` in the PR body. Keep it in the squash commit message.
For partial work, mention the key without a closing line. After merging,
run `git fetch origin`, inspect `tm git scan --dry-run`, then run
`tm git scan` to apply the expected closures. Keep GEN-32 for the owner's verdict.

## Update a dependency

1. Start with the [approved versions](../dependencies/README.md#reed-versions-and-ownership).
   Keep shared and coupled pins in the catalog and declare each importer's
   dependencies. Use `workspace:*` for internal packages.
2. Review the one-day age rule, peer ranges, lifecycle builds, advisories
   and lockfile delta. Keep Drizzle ORM and Kit aligned. Test schema changes
   on disposable copies.
3. Run the [S39.3 duplicate-version check](../specs/foundation.md#s39).
   Inject one conflicting version, then restore the approved graph.

## Keep local checks and CI aligned

Use `pnpm install` locally. In CI, use [pnpm/setup v3](https://github.com/pnpm/setup/tree/731dfb6463bbd11c11fd0ee11fe00ed0e36d48a1)
for both tools. Pin the action to a reviewed full commit SHA. Set
`node-version-file: .nvmrc` and omit `version` so the root
`packageManager` selects pnpm. Set `install: false` to check both
versions before running `pnpm install --frozen-lockfile --ignore-scripts` once.
When testing version drift, invoke the mismatched executable directly
so a version manager cannot mask the error.
Verify this on a clean hosted runner in GEN-10.

Use pnpm scripts for the shared interface. [Turbo](../../turbo.json)
caches only package typechecks locally. Changes to upstream packages
invalidate their consumers. Changes to `.nvmrc` or `tsconfig.base.json`
invalidate all four. Keep remote caching disabled and keep secrets and
private fixtures out of cacheable output.

Keep the two stages of `pnpm check` separate so failed source checks
prevent builds. Both Vite targets can regenerate the same route tree.
Keep the combined build sequential while they share that file. Pass
`FOLKLEDGER_MODE` through to development only.

Record which jobs ran. Route every required job into one CI Summary
with `needs` and `if: always()`. Check failure and cancellation explicitly.
Investigate unexpected skips before treating a result as evidence.
Verify hosted behavior once that environment exists.

At scaffold, include the [documentation layout](../README.md#adding-documentation),
directory index coverage and local link and heading checks in CI Summary.
Test each failure with a misplaced page, an omitted entry, a missing file
and a stale fragment. Confirm the repaired documents pass.
