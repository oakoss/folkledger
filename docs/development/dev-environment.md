# Development environment

The preview starts with a fictional Reed store and empty auth tables.
Keep real data out.

## Bootstrap the fictional Reed owner

Stop the local host and migrate the selected store through
`003-reed-access`. Set `FOLKLEDGER_MODE=fictional` and supply a fresh
synthetic `FOLKLEDGER_OWNER_PASSWORD` (16–128 characters) through the
command's private environment. Keep it out of shell history and Git.
For SQLite set `FOLKLEDGER_SQLITE_PATH` to the existing absolute file.
Run only the command for the selected store.

```sh
pnpm --filter @folkledger/web run bootstrap:owner sqlite
pnpm --filter @folkledger/web run bootstrap:owner d1
```

Remove the password from the environment after setup. If the store is
not ready, confirm the selected file or binding and migration history
before retrying. A second attempt on a ready store must fail with
`Reed owner setup refused`. Other write failures can also cause that
message. Never reset an existing installation to change credentials.
The D1 command targets local Miniflare state. Run SQLite setup against
the intended file with the server stopped, including when using the
Compose development image and its mounted volume.

The [server service](../../packages/server/src/auth/access.server.ts)
uses a fixed synthetic identity, a trusted application origin and a
separate random `FOLKLEDGER_AUTH_SECRET` of at least 32 characters
shared by the instances. Only the bootstrap command takes the initial
password from the environment. Keep the signing secret server-side.
The public shell does not expose sign-up, invitations or a login route.
GEN-16 connects the private route. GEN-17 must recheck authority in
the write transaction.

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
3. From the repository root, create a disposable local SQLite file.

   ```sh
   pnpm install
   pnpm check
   export FOLKLEDGER_SQLITE_PATH="$(mktemp -d)/reed.sqlite"
   node apps/web/scripts/migrate-sqlite.ts
   FOLKLEDGER_MODE=fictional pnpm dev
   ```

Local installs allow only Lefthook's dependency build to install the
pre-commit and commit-msg hooks. CI uses a frozen lockfile and skips
install scripts. To repair missing hooks in an existing checkout, run
`pnpm exec lefthook install`.

Open the loopback URL printed by Vite. Expect the Folkledger preview.
Stop it with Ctrl+C. Migrate with the server stopped. Retrying the same
release checks history and resumes at the first unapplied step.
The server opens the configured absolute path read-only.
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
([Nitro](../adrs/0041-deployment-and-recovery.md#gen-9-host-decision)
entry in `apps/web/.output/server/index.mjs`) or `pnpm build:worker`
(bundle and assets under `apps/web/.cloudflare/output/v1/workers/default`).
Neither command deploys. Review generated changes to `apps/web/src/routeTree.gen.ts`
with the routes that produce them.
Serve only `.output/public` as static files. Restart development after
editing the SQLite plugin or driver to release old connections.

## Exercise each host in GEN-9

Install Chromium if needed with
`pnpm --filter @folkledger/web exec playwright install chromium`.
Run the [smoke tests](testing.md#scaffold-smoke-tests) from a second
terminal for each server, substituting its port.

```sh
FOLKLEDGER_PORT=5178 pnpm --filter @folkledger/web smoke
```

For local D1, use a clean checkout per trial. Migrate with the server
stopped. Miniflare uses the local Vite state in
`apps/web/.cloudflare/state/v3`. The command never connects to hosted D1.
Stop development with Ctrl+C before building the preview.

```sh
pnpm --filter @folkledger/web run migrate:d1
pnpm --filter @folkledger/web dev:worker --port 5178 --strictPort
pnpm build:worker
pnpm --filter @folkledger/web preview:worker --port 4178 --strictPort
```

For Linux SQLite, run the sequence separately for `development` and
`production` with a new Compose project each time. Test port 3000 before
and after restart. Run `docker compose down` when finished. Add `-v` only
to discard the verified disposable project volume.

```sh
export FOLKLEDGER_TARGET=development
export COMPOSE_PROJECT_NAME="reed-$FOLKLEDGER_TARGET-$(date +%s)"
docker compose build
if [ "$FOLKLEDGER_TARGET" = development ]; then
  docker compose run --rm --no-deps web node apps/web/scripts/migrate-sqlite.ts
else
  docker compose run --rm --no-deps web apps/web/scripts/migrate-sqlite.ts
fi
docker compose up -d --no-build
docker compose restart web
```

Distroless starts Node directly, so pass only the script path in production.
Both images use UID 1000 for the private volume. Migrate before starting
each release. Confirm the store identity before reuse. Exercise
real cookie, session and revocation behavior when authentication lands.

Keep private credentials, family files and real volumes out of the trial.
Apply schema changes through the [deployment step](data-changes.md#change-the-database).

If migration fails, keep the server stopped. Confirm the path or binding
and the reviewed build before retrying. A store from the marker-only
preview has no history. Preserve it and use a new disposable SQLite path,
Compose project or local D1 checkout. For changed or missing history,
restore a verified matching backup in isolation. Never edit receipts
to make an upgrade pass.

If only one build fails, compare [configuration](env.md), runtime imports
and the selected store first. Record the affected host and failing step.
Keep simulated, local and deployed evidence separate.
