# Folkledger

Folkledger is a self-hosted family history research app in development.
The goal is to help families trace a conclusion back to its sources and
see what changes when someone corrects a record.

**Development preview · Fictional records only.** The app currently shows
a preview page. Keep real family data out of it.

## The first investigation

Did M. Reed own a Nashville store in 1904? A city directory lists
“M. Reed” as a clerk. An index expands the name to “Mary.” Both entries
come from the same page, and neither establishes ownership.

The [Reed walkthrough](docs/specs/reed.md) describes the first milestone.
A researcher will correct a transcription, review the conclusions it
affected, print a report and return to the investigation later.

## Run the preview locally

Use the Node version in [`.nvmrc`](.nvmrc) and the pnpm version in
[`package.json`](package.json). From the repository root in a POSIX shell,
start the development server with a local SQLite database.

```sh
pnpm install
pnpm dev
```

Use `pnpm dev:worker` for local Workers and D1 instead. Both commands
prepare their own database before serving. Ctrl+C stops the server and
keeps the data. See [local databases](docs/development/dev-environment.md#manage-local-databases)
for seeding, resetting and using an existing SQLite file.
Run `pnpm check` to verify the workspace, tests and builds.
The [environment guide](docs/development/dev-environment.md) covers
setup and the alternative hosts.

## Project status

- [Roadmap](docs/roadmap.md) and [documentation](docs/README.md)
- [Report a vulnerability privately](SECURITY.md)
- [Contributing](CONTRIBUTING.md) is limited to local work while the
  [license decision](docs/research/0012-licensing-and-costs.md) is open.
  We are not accepting outside contributions or distributing builds yet.
