# Contributing to Folkledger

Folkledger is preparing its first fictional research walkthrough. The
owner must [authorize scaffolding](docs/roadmap.md#first-development-milestone)
before GEN-7 begins. The [documentation index](docs/README.md)
links the roadmap, specifications and decisions. The [development guides](docs/development/README.md)
describe the intended workspace and the checks that will establish it.

## Before contributing

The [license decision](docs/research/0012-licensing-and-costs.md#before-accepting-contributions-or-distributing-builds)
is open. Resolve it before accepting an outside contribution or distributing
a build, whichever comes first. The following workflow is for local work.

Use fictional data throughout. Keep family records, credentials, private
hostnames and identifying screenshots out of issues, commits and review
materials. Report suspected vulnerabilities privately. Before publishing
the repository, the maintainer must document and verify a private contact
route in SECURITY.md.

## Start a change

1. Read the [project instructions](AGENTS.md). Inspect the issue, blockers
   and linked acceptance case. Start with the [Reed walkthrough](docs/specs/reed.md)
   for a concrete example of the expected behavior.
2. Follow the [environment guide](docs/development/dev-environment.md).
   Use a clean checkout and [isolated fixtures](docs/development/fixtures.md).
   Local development must work without a family import or paid service.
3. Keep changes that ship together on one branch. For a new research
   action, follow the [operation walkthrough](docs/development/operations.md).
   Resolve changes to scope or authorization through
   [change control](docs/specs/README.md#change-control) first.

## Verify and hand off

Run the [repository checks](AGENTS.md#repository-checks). For application
work, record which [tests](docs/development/testing.md) ran, the host and
the result of a deliberate failure. Include [before and after measurements](docs/development/performance.md)
when a change affects loading, queries or bundle size.

Review the staged diff and use the [review template](.github/pull_request_template.md)
for a handoff. Mark unrun checks explicitly. Keep the
[owner's Reed review](docs/development/definition-of-done.md#before-closing-reed)
separate from implementation results.
