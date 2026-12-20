# Development environment

The repository currently contains the design baseline. GEN-7 introduces
the workspace [after owner authorization](../roadmap.md#first-development-milestone).
Follow the first section now and use the remaining sections
as acceptance checks when the corresponding build exists.

## Work on documentation today

From the repository root, check `git status -sb`, run `tm prime` and
inspect the task with `tm show`. In a fresh clone, follow the
[hook and Markdown instructions](../../AGENTS.md#repository-checks).
These checks need no running database or external service account.

## Bootstrap the workspace in GEN-7

1. Install the Node version in [`.nvmrc`](../../.nvmrc) using your preferred
   manager. [nvm](https://github.com/nvm-sh/nvm#nvmrc) and
   [fnm](https://github.com/Schniz/fnm/blob/master/docs/commands.md) accept
   `nvm install` and `fnm install` from the root. [mise](https://mise.jdx.dev/lang/node.html)
   reads the file when Node version files are enabled. With standalone
   [pnpm](https://pnpm.io/cli/runtime), `pnpm runtime set node "$(cat .nvmrc)" -g`
   changes the global Node version. Use it only if you want that global change.
2. Use the [pinned pnpm release](../dependencies/README.md#reed-versions-and-ownership)
   locally and in CI. Check `pnpm --version` against the root `packageManager`.
   Test a mismatched executable directly so a version manager cannot mask
   the error. Use one pnpm workspace and one root lockfile. Review the
   initial resolution and dependency builds. Verify a frozen
   install in a second clean checkout without credentials, private registry
   access or Docker. Check the Node version in the shell and a workspace
   script against `.nvmrc` before running the suite.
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
