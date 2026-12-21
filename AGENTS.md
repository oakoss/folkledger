<!-- markdownlint-disable MD032 -->
<!-- intent-skills:start -->
## Skill Loading

Use the repository’s installed Intent. If it is unavailable, report the missing dependency instead of downloading a replacement.
Before editing files for a substantial task:
- Run `pnpm exec intent list` from the workspace root to see available local skills.
- If a listed skill matches the task, run `pnpm exec intent load <package>#<skill>` before changing files.
- Use the loaded `SKILL.md` guidance while making the change.
- Monorepos: when working across packages, run the skill check from the workspace root and prefer the local skill for the package being changed.
- Multiple matches: prefer the most specific local skill for the package or concern you are changing; load additional skills only when the task spans multiple packages or concerns.
<!-- intent-skills:end -->
<!-- markdownlint-enable MD032 -->

# Project instructions

<!-- tm:start -->
This repo tracks its work in tm. Run `tm guide` for how to work with it.
<!-- tm:end -->

Run `tm prime` at session start. Inspect the Reed milestone with
`tm list parent:GEN-6`. Check the selected issue's blockers before starting.
The owner authorized the [GEN-7 scaffold](docs/roadmap.md#first-development-milestone).
Use fictional data only. Keep design reviews separate from implementation evidence.

Start independent work from `main`. Use [branch names](docs/development/workflows.md#name-a-branch)
like `feat/gen-11-database` for tracked work or `docs/update-installation`
when there is no local issue. Include a standalone
`Closes GEN-11` line in the PR body only when it completes that issue.

Keep the [roadmap](docs/roadmap.md), research notes, and decision records
current as findings and decisions emerge. Record proposals as open until
explicitly accepted.

Use the [specification baseline](docs/specs/README.md#change-control)
before creating implementation tasks. Resolve missing decisions first.
Reference the approved behavior, ADR clauses, acceptance cases and
release boundary in each task.

Before committing, review the staged diff, verify changed claims against
sources or observed results, and check links and relevant tests. Mark
unverified behavior explicitly.

## Guides by task

Start with the [development index](docs/development/README.md). Read the
relevant guides before changing an area. Use the linked ADR and spec for
scope and acceptance criteria.

| Task | Read |
| --- | --- |
| Prepare a contribution or review | [Contributor guide](CONTRIBUTING.md) and [PR template](.github/pull_request_template.md) |
| Implement a research operation | [Operation walkthrough](docs/development/operations.md) |
| Seed fictional data or measure a build | [Fixtures](docs/development/fixtures.md) and [performance](docs/development/performance.md) |
| Set up or troubleshoot a host | [Development environment](docs/development/dev-environment.md) and [configuration](docs/development/env.md) |
| Place a feature or change package exports | [Architecture](docs/development/architecture.md) and [code standards](docs/development/code-standards.md) |
| Change evidence, identity or research history | [Invariants](docs/development/invariants.md) and [development practices](docs/development/best-practices.md) |
| Add routes, loaders or search state | [Routing](docs/development/routing.md) and [security](docs/development/security.md) |
| Build a form or validate a request | [Forms](docs/development/forms.md) and [ArkType](docs/development/arktype.md) |
| Change a command, database or migration | [Data changes](docs/development/data-changes.md) and [architecture](docs/development/architecture.md) |
| Handle permissions, errors or diagnostics | [Security](docs/development/security.md) and [logging](docs/development/logging.md) |
| Add tests or reproduce a bug | [Testing](docs/development/testing.md) and [Reed cases](docs/specs/reed.md#walkthrough-and-acceptance) |
| Replace a research experiment | [Replay retirement](docs/verification/replays/README.md#replay-retirement) and [replacement map](docs/verification/replays/README.md#replacement-map) |
| Change dependencies, CI or prepare review | [Workflows](docs/development/workflows.md) and [definition of done](docs/development/definition-of-done.md) |

## Repository checks

Use the Node version in `.nvmrc` and pnpm for project tools. From the root,
run `pnpm install` to install dependencies and Git hooks.
Run `pnpm check` for the workspace, source and builds.
Use `pnpm test` for Vitest source tests and `pnpm check:build` for fresh
[build tests](docs/development/testing.md#run-the-tests).
Use `type(scope): summary` for [commit messages](docs/development/workflows.md#review-a-change).
Run `git hook run pre-commit` to check staged paths without rewriting files.
Use `pnpm dlx markdownlint-cli2@0.24.2 '*.md' .github/pull_request_template.md .agents/skills/genealogy-ux/SKILL.md 'docs/**/*.md'`
for the full Markdown review.

Use Oxlint for primary linting and Oxfmt for formatting. Keep ESLint
limited to gaps in the pinned Oxlint rules. Recheck the overlap when
upgrading. Markdown follows the shared Oakoss markdownlint-cli2 rules.
