# Development environment

The GEN-7 workspace serves a public preview with fictional data only.
Local host integration and data reset checks belong to GEN-9.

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
3. From the repository root, run the following. No login or database is needed.

   ```sh
   pnpm install
   pnpm check
   FOLKLEDGER_MODE=fictional pnpm dev
   ```

Local installs allow only Lefthook's dependency build to install the
pre-commit and commit-msg hooks. CI uses a frozen lockfile and skips
install scripts. To repair missing hooks in an existing checkout, run
`pnpm exec lefthook install`.

Open the loopback URL printed by Vite. Expect the Folkledger preview.
Stop it with Ctrl+C. There is no stored application state to reset.
The server rejects a missing mode or any value other than `fictional`.
The local Worker configuration supplies that value.

`pnpm check` runs two stages in order.

- `pnpm check:source` lets Turbo run lint, formatting checks, type checks
  and Vitest source tests concurrently, including dependency and package
  boundary checks. Use `pnpm typecheck` for package and tooling types alone.
  Use `pnpm format` to apply formatting changes.
- `pnpm check:build` runs after source checks pass. Turbo builds Node and
  Workers in sequence before running Vitest against the fresh output.
  Use `pnpm test:build` to inspect an existing build without rebuilding.

For a focused dependency check, run `pnpm check:workspace`. See the
[testing guide](testing.md#run-the-tests) for watch mode and coverage.

For a single target use `pnpm build:node`
(Fetch handler in `apps/web/dist/node/server/server.js`) or `pnpm build:worker`
(bundle and assets under `apps/web/.cloudflare/output/v1/workers/default`).
Neither command deploys. Review generated changes to `apps/web/src/routeTree.gen.ts`
with the routes that produce them.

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
