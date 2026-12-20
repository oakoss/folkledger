# Choose a Cloudflare deployment path and keep storage ownership explicit

- Outcome: [Accepted deployment and recovery decisions](../adrs/0041-deployment-and-recovery.md)
- Reviewed: 2026-12-18
- Related: [Deployment architecture](0063-deployment-and-recovery.md), [seven refinements](0064-distribution-and-recovery.md), [database migrations](../adrs/0036-database-architecture.md) and [account access](../adrs/0034-account-access.md)

## Decision

Use the Cloudflare CLI (cf)
and a Deploy to Cloudflare button. Use a pinned project-local CLI, the
Cloudflare Vite plugin and a typed cloudflare.config.ts. Prove the guided
operator path first. Offer the button once first-owner enrollment, secret
provisioning and migrations work safely from a fresh account. Retain
Wrangler for tested fallback procedures. Keep Docker Compose independent.

Treat Alchemy v2 as an optional infrastructure alternative for operators
who want to manage a larger stack in TypeScript. Revisit it alongside
OpenTofu if repeatable provisioning across installations becomes a need.
Avoid maintaining three parallel deployment implementations.

| Question | Cloudflare CLI | Wrangler | Alchemy v2 |
| --- | --- | --- | --- |
| What does it own? | Worker project and explicit Cloudflare API operations | Worker project, local tooling and supported resource commands | Resource graph, provider operations and deployment state |
| How does it build? | [Framework command or installed build tool](https://developers.cloudflare.com/cf/projects/), reusable build output | [Wrangler configuration and bundling](https://developers.cloudflare.com/workers/wrangler/configuration/) | [TanStack Start via Website.Vite](https://alchemy.run/cloudflare/frontend/tanstack-start/) with its own integration |
| How do migrations run? | Explicit D1 command with directory, pattern and ledger | [D1 settings](https://developers.cloudflare.com/d1/reference/migrations/) in Wrangler configuration and an explicit apply step | [Optional automatic deploy migrations](https://alchemy.run/cloudflare/data/d1/) with its own ledger |
| What must be recovered? | Source, pinned tools, binding inventory, secrets and data backups | Equivalent inventory plus Wrangler configuration | Also state, state access and any separate encryption keys |
| Main risk | Default button commands bypass custom deployment scripts | Maintaining two project configurations invites drift | Additional state responsibilities, live development bindings and beta dependency changes |

## Four safeguards before distribution

1. **Separate first install and upgrade.** Publish an isolated release template with all workspace dependencies resolvable outside the monorepo. Exclude account identifiers, secrets and Wrangler configuration from the cf template. Inspect final build output, including metadata. Permit initial provisioning only on the new-install path. Verify account, Worker name, database, bucket and installation identity before updates. Stop on an unexpected empty database.
2. **Keep first boot closed.** The [button documentation](https://developers.cloudflare.com/workers/platform/deploy-buttons/) specifies cf build and cf deploy --prebuilt even with custom package scripts. Use a guided owner-only step for reviewed migrations, Better Auth secret provisioning and an expiring setup credential delivered through an authenticated operator channel. Until ready, disable ordinary sign-in, enrollment, API writes, scheduled work and external effects. Never let the first anonymous visitor claim ownership. No automatic first-request migrations.
3. **Assign one migration authority.** Keep reviewed Drizzle SQL and one ordered migration history per installation. Test retry, interruption and migration-ledger continuity before a tool switch. Never run Alchemy automatic migrations alongside the deployment runner. Keep a tested recovery path for prior artifacts. Require a separate migration approval in automation.
4. **Separate development, deployment and recovery.** Verify local-only bindings before testing. Keep grants narrow, redact plans and store recovery material separately. Preserve an offline release, binding inventory and independent backups outside any infrastructure state store. Test a missing state store, renamed Worker and disconnected provider before promising recovery.

## Local comparison

Disposable synthetic Worker, fake identifiers and two Drizzle-shaped
SQL files. No Cloudflare account, live migration or production deployment
was used. The installed cf reported 1.0.0-beta.9. All cf comparisons
below used a separate 1.2.0 install. Cloudflare documents the [1.0
transition](https://developers.cloudflare.com/changelog/post/2026-12-08-general-availability/).

- **Conversion.** With Wrangler 4.176.0, wrangler deploy --dry-run listed the synthetic DB and MEDIA bindings. cf migrate --dry-run exited 1 and flagged migrations_dir for manual migration. Omitting that setting in the fixture let cf migrate produce the typed config with the scheduled trigger and bindings. Both configuration files remained. The [documented button preference](https://developers.cloudflare.com/workers/platform/deploy-buttons/) for Wrangler when both exist was outside this dry run.
- **Build.** cf build first printed “Delegating to Wrangler”. With Vite 8.4.4 and the Cloudflare plugin 2.2.0 configured it printed “Delegating to vite build” and “Build complete”. The generated worker.config.json included the explicit D1 ID and R2 bucket name. A second build with empty binding options emitted only their types. Treat an operator's prebuilt configuration as installation-specific.
- **D1.** cf d1 migrations apply with --local --dir drizzle --pattern 'drizzle/*/migration.sql' applied both nested files. A repeat returned []. A pattern missing the directory prefix failed. cf d1 query --local returned “This command has no local equivalent” for the tested query. Independent read-only SQLite inspection confirmed both ledger entries and the id and note columns. With a separate local database, wrangler d1 migrations apply DB --local applied both and wrangler d1 execute DB --local returned the same columns. These trials do not establish shared local state or remote parity.
- **Alchemy.** alchemy --version reported v2.0.0-beta.88 after adding the Node Effect peer. The matching Cloudflare package exposed Website.Vite, D1.Database and R2.Bucket. Constructing a D1 declaration with RemovalPolicy.protect() succeeded locally. npm warned about conflicting transitive Effect peer ranges. No provider plan or deployment was executed. The [upstream project](https://github.com/alchemy-run/alchemy) identifies v2 as beta.

## When Alchemy earns its additional state

Alchemy can plan dependencies and [protect durable resources](https://alchemy.run/infrastructure-as-code/resource-lifecycle/)
against replacement. Retain alone can redirect consumers to a new object.
Require explicit review of adoption, replacement and removal. The
[default state](https://alchemy.run/state-store/) lives locally in .alchemy.
The recommended Cloudflare backend adds a Worker, Durable Object and
Secrets Store dependencies. Back up state independently and test recovery
of the encryption material. Keep the deployment dependency graph outside
the browser and portable genealogy core.

The Alchemy TanStack guide removes the Cloudflare Vite plugin and describes
development against live bindings. Use an isolated build profile and
synthetic resources for any future trial. Confirm ordering and identity
of nested Drizzle files before relying on its migration import behavior.

## Remaining release checks

Run an actual TanStack Start build from the isolated release, exercise
the button in a disposable account, interrupt setup, re-run migrations,
verify secret isolation, then upgrade without changing the installation.
The [Reed baseline](../adrs/0039-developer-workflow.md#decision) defers
the Varlock integration. At review, gh pr view
1351 returned OPEN with no merge date for [cf and Vite plugin v2 support](https://github.com/dmno-dev/varlock/pull/1351).
This is a compatibility check to perform, not evidence of a failed build.
