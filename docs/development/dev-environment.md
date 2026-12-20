# Development environment

The repository currently contains the design baseline. GEN-7 introduces
the workspace. Follow the first section now and use the remaining sections
as acceptance checks when the corresponding build exists.

## Work on documentation today

From the repository root, check `git status -sb`, run `tm prime` and
inspect the task with `tm show`. In a fresh clone, follow the
[hook and Markdown instructions](../../AGENTS.md#repository-checks).
These checks need no running database or external service account.

## Bootstrap the workspace in GEN-7

1. Provision the [approved Node and pnpm versions](../dependencies/README.md#reed-versions-and-ownership)
   through mise. Compare the active tools with the root package manager
   declaration. Exercise a mismatch and require it to fail.
2. Use one pnpm workspace and one root lockfile. Review initial resolution
   and dependency builds. Verify a frozen install in a second clean checkout
   without credentials, private registry access or Docker.
3. Run the portable checks before starting services. Verify the four
   [package boundaries](architecture.md#package-boundaries) and compare
   resolved versions across consumers.
4. Document the commands that passed, their working directory, the expected
   result and how to reset synthetic state. Keep one task interface in pnpm.

## Exercise each host in GEN-9

| Target | Verify independently |
| --- | --- |
| Local Workers and D1 | Bind only local resources. Verify the Worker can read the expected synthetic marker without reaching a hosted database. |
| Node and SQLite in Compose | Verify the database path and client identity. Restart and check the same marker through the application. |

Use separate disposable stores. Confirm the target before resetting one.
Keep private credentials, family files and real volumes out of the trial.
Apply schema changes through the [deployment step](data-changes.md#change-the-database).

If only one build fails, compare [configuration](env.md), runtime imports
and the selected store first. Record the affected host and failing step.
Keep simulated, local and deployed evidence separate.
