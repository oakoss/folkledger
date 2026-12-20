# Project instructions

<!-- tm:start -->
This repo tracks its work in tm. Run `tm guide` for how to work with it.
<!-- tm:end -->

Run `tm prime` at session start. Hold off on expanding the tm backlog until
the architecture and scope are laid out.

Reuse `docs/research` for ongoing research and architecture work. When
implementation begins, create a branch for each independently reviewable
and releasable change.

Keep the [roadmap](docs/README.md), research notes, and decision records
current as findings and decisions emerge. Record proposals as open until
explicitly accepted.

Use the [specification baseline](docs/specs/README.md#change-control)
before creating implementation tasks. Resolve missing decisions first.
Reference the approved behavior, ADR clauses, acceptance cases and
release boundary in each task.

Before committing, review the staged diff, verify changed claims against
sources or observed results, and check links and relevant tests. Mark
unverified behavior explicitly.

## Repository checks

Install the pre-commit hook in a new clone with
`mise x lefthook@2.3.3 -- lefthook install pre-commit`.
Run `git hook run pre-commit` to check staged paths without rewriting files.
Use `mise x npm:markdownlint-cli2@0.24.2 -- markdownlint-cli2 AGENTS.md 'docs/**/*.md'`
for the full Markdown review.

Use Oxlint for primary linting and Oxfmt for formatting. Keep ESLint
limited to gaps in the pinned Oxlint rules. Recheck the overlap when
upgrading. Markdown follows the shared Oakoss markdownlint-cli2 rules.
