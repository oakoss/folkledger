# Development environment

The preview starts with an empty fictional store and empty auth tables.
Keep real data out.

## Manage local databases

Run from the repository root. Stop the server with Ctrl+C before any
database command. Each checkout has separate local stores. No database
daemon needs a shutdown command. The managed Vite hosts and database
commands lock each store independently. A leftover sibling `.lock` file
is safe to leave in place. Other SQLite clients do not take this lock.

| Task | Node and SQLite | Worker and local D1 |
| --- | --- | --- |
| Apply pending migrations and start | `pnpm dev` | `pnpm dev:worker` |
| Apply migrations without serving | `pnpm db:up` | `pnpm db:up d1` |
| Create the preview owner and questions | `pnpm db:seed` | `pnpm db:seed d1` |
| Start over with empty migrated tables | `pnpm db:reset sqlite --confirm` | `pnpm db:reset d1 --confirm` |

SQLite uses `apps/web/.local/sqlite/reed.sqlite`. The single local D1
binding uses `apps/web/.cloudflare/state/v3/d1`. Both locations are
ignored by Git. These commands leave hosted D1 and Compose volumes alone.
For an explicit `FOLKLEDGER_SQLITE_PATH`, follow the manual migration
steps below and set `FOLKLEDGER_MODE=fictional` before `pnpm dev`.
Unset the path to return to managed SQLite.

Seeding runs migrations first. Supply `FOLKLEDGER_OWNER_PASSWORD` only
to the seed command, then supply a separate `FOLKLEDGER_AUTH_SECRET`
to the server as described [below](#bootstrap-the-fictional-reed-owner).
Choose a [scenario](../../fixtures/scenarios.ts) on a fresh store.
Append `d1` to any seed command for local Workers.

| Command | Initial data |
| --- | --- |
| `pnpm db:seed reed` | A writable research tree, source catalog and related material. The researcher creates the question. |
| `pnpm db:seed bell` | A census comparison with two candidates and no review events. |
| `pnpm db:seed all` | Both walkthroughs, without isolation questions. |
| `pnpm db:seed isolation` | Overlapping Reed and mill question references with different grants. |
| `pnpm db:seed` | The existing combined isolation and comparison preview used for private-route tests. |

Seeding an occupied installation fails. Never point the local tool at
a retained store. The seed prepares inputs only. Follow the
[acceptance steps](../specs/reed.md#walkthrough-and-acceptance) through the application.

The native Drizzle baseline replaces the provisional migration chain.
Startup refuses databases with the old Folkledger journal. For a
disposable preview, stop the host, reset the selected store and seed
the same scenario again. Save pending drafts with the old build first.
Check the target before resetting. Reset moves the entire selected
directory into a sibling backup and prints its location before migrating
a blank store. It preserves the other host and does not seed. With the
server stopped, you can move the new directory aside and restore the
saved directory to its original path. Remove old backups when no longer
needed. Never reset to work around unexpected migration drift.

### UUIDv7 cutover

Stop both local hosts. Finish pending edits and save draft text with the
old build before switching. An empty store needs only `db:up`. For a
disposable pre-v7 preview, use the matching reset and seed commands above.
For a walkthrough, choose the `all` scenario and replay the fictional
case. Start a fresh browser session. Old retries and Bell predecessors
cannot be reused. Incompatible encrypted drafts stay untouched.

On builds that still accept the old journal, a successful startup does
not establish compatibility. A pending refresh with a UUIDv4 operation
can make the whole question unavailable. Check the store's origin
before retrying a read or submitting another edit.

Reset archives the previous store and starts a new history. If any work
must survive, keep the old build and store together until a reviewed
migration preserves references and retry receipts. Never edit applied
migration SQL or use a reset for retained records.

## Bootstrap the fictional Reed owner

Stop the local host and apply the [current baseline](data-changes.md#check-a-schema-change). Set `FOLKLEDGER_MODE=fictional` and supply a fresh
synthetic `FOLKLEDGER_OWNER_PASSWORD` (16–128 characters) through the
command's private environment. Keep it out of shell history and Git.
For SQLite set `FOLKLEDGER_SQLITE_PATH` to the existing absolute file.
Run only the command for the selected store.

```sh
pnpm --filter @folkledger/web run bootstrap:owner sqlite
pnpm --filter @folkledger/web run bootstrap:owner d1
```

Without a scenario, bootstrap creates a blank research workspace with no
study or census data. Append `reed`, `bell`, `all` or `isolation` after
the host to select the same inputs as the local seed command.

For the [private link smoke test](testing.md#scaffold-smoke-tests) only,
append `preview` to the chosen command on a **fresh disposable store**.
This creates the owner, a Reed question and an unrelated mill question
in a single transaction. Both use the local ID `ownership`. The preview
refuses existing data. Ordinary bootstrap leaves the questions empty.
Keep the walkthrough separate so the researcher creates its question.

On a saved question, attach the fictional [directory page](../specs/fixtures/reed-directory.svg)
and [index entry](../specs/fixtures/reed-index.svg) from the checkout.
Describe where each copy came from and choose its audience. Only the
exact files pass verification. Record the index lookup and directory
inspection separately. Check the transcription against the visible copy.
The single researcher cannot claim independent review. Withdrawing
access hides that copy and preserves its private acquisition history.

For [Reed A.1](../specs/reed.md#walkthrough-and-acceptance), enter
**Mary Reed** as the exercise reading after inspecting the directory.
Open **View cited page** and press Escape. Check that focus returns and
the draft remains intact. Save the reading, then link the index to the
inspected copy. Reload and verify two locators share one origin. Withdrawing
the directory leaves the index with unknown independence.

Remove the password from the server environment after setup. If the store is
not ready, confirm the selected file or binding and migration history
before retrying. A second attempt on a ready store must fail with
`Reed owner setup refused`. Other write failures can also cause that
message. Never reset an existing installation to change credentials.
The D1 command targets local Miniflare state. Run SQLite setup against
the intended file with the server stopped, including when using the
Compose development image and its mounted volume.

The [server service](../../packages/server/src/auth/access.ts)
uses a fixed synthetic identity, a trusted application origin and a
separate random `FOLKLEDGER_AUTH_SECRET` of at least 32 characters
shared by the instances. Only the bootstrap command takes the initial
password from the environment. Keep the signing secret server-side.
Supply the secret to the local server process before launch. The root
`pnpm dev` task passes `FOLKLEDGER_AUTH_SECRET` through to the server.
Keep `FOLKLEDGER_OWNER_PASSWORD` confined to bootstrap and smoke tests.
Use the same loopback hostname throughout the session. With a missing or
too-short secret only the public page is available. Registration and
invitations are disabled.

For the Reed walkthrough, use `reed` or `all`, sign in at `/dashboard`, enter the
[Reed question](../specs/reed.md#question-and-fixture) and choose **Open
question**. Keep the resulting link to reopen this question. The Reed tree
link opens the latest saved question. No research starts automatically.
For the seeded isolation test only, use
`/dashboard?treeId=reed&questionId=ownership`.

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
3. From the repository root, start the managed SQLite preview.

   ```sh
   pnpm install
   pnpm check
   pnpm dev
   ```

Local installs allow only Lefthook's dependency build to install the
pre-commit and commit-msg hooks. CI uses a frozen lockfile and skips
install scripts. To repair missing hooks in an existing checkout, run
`pnpm exec lefthook install`.

To use a separate disposable SQLite file, run the following instead of
the final command above.

```sh
export FOLKLEDGER_SQLITE_PATH="$(mktemp -d)/reed.sqlite"
node apps/web/scripts/migrate-sqlite.ts
FOLKLEDGER_MODE=fictional pnpm dev
```

Open the loopback URL printed by Vite. Expect the Folkledger preview.
Stop it with Ctrl+C. Migrate with the server stopped. Retrying the same
release checks history and resumes at the first unapplied step.
Nitro checks the configured absolute path read-only at startup.
The request handler needs write access for sessions.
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
terminal for each server, substituting its port. Supply the preview
password privately to the test process as `FOLKLEDGER_OWNER_PASSWORD`.
For a public-only setup, run `pnpm --filter @folkledger/web exec playwright test tests/smoke/host.spec.ts`
with the same port instead.

```sh
FOLKLEDGER_PORT=5178 pnpm --filter @folkledger/web smoke
```

For local D1, use a clean checkout per trial. Migrate with the server
stopped. Miniflare uses the local Vite state in
`apps/web/.cloudflare/state/v3`. The command never connects to hosted D1.
Insert the optional preview bootstrap after migration and before serving.
Stop development with Ctrl+C before building the preview.

```sh
pnpm db:up d1
pnpm dev:worker --port 5178 --strictPort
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

Docker forwards loopback traffic through its network. If Nitro asks for
[development access](https://nitro.build/docs/cli#nitro-approve), open the
page in your browser and use the code from `docker compose logs web`.
Keep the development server protected. CI runs `nitro approve --token`
inside the development container for its readiness probe and Playwright
checks. Production and Workers need no development token.

Distroless starts Node directly, so pass only the script path in production.
Both images use UID 1000 for the private volume. Migrate before starting
each release. Confirm the store identity before reuse. For preview tests,
use the development image for bootstrap on the migrated volume before
starting either image, as in [CI](../../.github/workflows/ci.yml).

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
