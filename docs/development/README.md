# Developing Folkledger

Wait for [owner authorization](../roadmap.md#first-development-milestone)
before scaffolding. To review planned work, match a GEN-6 task to the
[Reed walkthrough](../specs/reed.md#walkthrough-and-acceptance).
The first milestone uses fictional data. The application workspace and
its commands are still to be created. Paths below describe the target layout.

| If you're working on | Read first | First example |
| --- | --- | --- |
| First contribution or review | [Contributor guide](../../CONTRIBUTING.md) and [PR template](../../.github/pull_request_template.md) | GEN-7 |
| A complete application operation | [Operation walkthrough](operations.md) | GEN-13, GEN-17 and GEN-22 |
| Synthetic data and clean starts | [Fixtures](fixtures.md) | GEN-8 and GEN-10 |
| Build size or query costs | [Performance](performance.md) | GEN-9 and GEN-29 |
| A clean checkout or host setup | [Development environment](dev-environment.md) and [configuration](env.md) | GEN-7 and GEN-9 |
| A new module or package export | [Architecture](architecture.md) and [code standards](code-standards.md) | GEN-7 and GEN-13 |
| Evidence or identity rules | [Invariants](invariants.md) and [development practices](best-practices.md) | GEN-20 and GEN-24 |
| A request or response schema | [ArkType](arktype.md) | GEN-13 |
| Permissions or diagnostics | [Security](security.md) and [logging](logging.md) | GEN-15 and GEN-16 |
| CI, dependencies or a handoff | [Workflows](workflows.md) and [definition of done](definition-of-done.md) | GEN-10 |
| Workspace or feature boundaries | [Development practices](best-practices.md) | GEN-7 and GEN-13 |
| Navigation, loaders or search | [Routing](routing.md) and [security](security.md) | GEN-16 |
| An edit, service or migration | [Data changes](data-changes.md) and [architecture](architecture.md) | GEN-11, GEN-12 and GEN-17 |
| A form or component | [Forms and components](forms.md) | GEN-14 and GEN-18 |
| A fixture, regression or CI check | [Testing](testing.md) | GEN-8 and GEN-10 |
| A change ready for review | [Definition of done](definition-of-done.md) | GEN-31 and GEN-32 |

When replacing a research experiment, check the
[replay retirement policy](../verification/replays/README.md#replay-retirement) and record
the replacement on the implementation issue.

## Follow a correction

For GEN-22, read [A.2](../specs/reed.md#walkthrough-and-acceptance).
Open the cited scan, compare the exact change, propose a new reading,
then review it. Trace each step through the guides. The most revealing
test is to replace the scan between preview and approval. Can the old
approval still change the reading?

## Keep the sources aligned

Use the [decision records](../adrs/README.md) for
scope and the [specifications](../specs/README.md) for observable behavior.
These guides explain how to apply them. When a change affects permissions,
retention or a researcher's choices, resolve the contract first under
[change control](../specs/README.md#change-control).

Use `tm show GEN-7` to inspect the workspace task and `tm list parent:GEN-6`
to see the milestone. Check blockers before starting. Record implementation
results in the relevant issue. Keep credentials and real family records out
of examples, issue comments and captured output.
