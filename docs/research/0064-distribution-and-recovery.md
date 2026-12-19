# Distribute one application and recover without the original infrastructure

- Status: Open recommendations
- Follow-up: [Cloudflare CLI, Wrangler and Alchemy v2 comparison](0065-cloudflare-tooling.md)
- Reviewed: 2026-12-18
- Related: [Initial deployment proposal](0063-deployment-and-recovery.md), [workspace](../adrs/0039-developer-workflow.md) and [recovery](../adrs/0009-recovery-and-succession.md)

Keep the 15 proposed deployment decisions. The following seven refinements
describe how a family operator could install, update and recover the same
release without a project-operated service. All experiments used temporary
fixtures outside the application repository.

## 1. Give each Cloudflare resource one owner

| Tool | Proposed role | Main constraint |
| --- | --- | --- |
| [Wrangler](https://developers.cloudflare.com/workers/wrangler/configuration/) | Reference Worker build and deployment trial with explicit D1 and R2 bindings | Automatic provisioning can create resources when identifiers are omitted. Check the intended installation before any write. |
| [Cloudflare CLI](https://developers.cloudflare.com/cf/) | Compare typed cloudflare.config.ts and build reuse before scaffolding | Resource commands can coexist with Wrangler. Choose one source of Worker project configuration. |
| [Terraform](https://developers.cloudflare.com/terraform/) | Optional provisioning for operators already managing DNS, databases, buckets and policies as code | [Import existing resources](https://developers.cloudflare.com/terraform/advanced-topics/import-cloudflare-resources/) before applying changes. Protect and back up state. |
| [OpenTofu](https://opentofu.org/docs/language/state/encryption/) | Preferred independent infrastructure trial if repeatable multi-installation provisioning becomes worthwhile | Test the pinned Cloudflare provider and imports first. Keep state encryption keys recoverable outside the managed account. |

Begin with explicit guided provisioning. Check the account, environment,
database identity, bucket and public exposure. Never silently create a
replacement database for an existing installation. If infrastructure
automation owns resources, pass its outputs to the deployer and reject
plans that replace durable storage without an approved migration.

Wrangler 4.176.0 running wrangler deploy --dry-run --outdir dist listed
“env.DB (fixture-db)” and “env.MEDIA (fixture-media)” and exited without
deployment. This proves packaging only. Neither account access nor provider
compatibility was tested. The Cloudflare CLI, Terraform and OpenTofu were
reviewed from documentation.

## 2. Build minimal images and verify each architecture

Use separate dependency, build and runtime stages. Start with a supported
Debian slim Node image pinned by digest. Copy the runtime closure, assets
and reviewed migrations. Exclude developer tooling, credentials and test
families. Run as a non-root user with explicit writable data and temporary
paths. Keep the migration entry point in the matching release.

Target linux/amd64 and linux/arm64 using [Buildx](https://docs.docker.com/build/building/multi-platform/).
Check each platform on native hardware before advertising support. Open
SQLite, migrate, write a synthetic record, restart, read it back and
exercise any native image dependency. Measure compressed bytes and cold
start before considering smaller bases. Publish the image index digest,
platform digests, [SBOM and provenance](https://docs.docker.com/build/metadata/attestations/).
Verify after registry publication. No image was built in this review.

## 3. Keep Compose portable under Coolify

Use one reviewed Compose definition with a documented standalone ingress
option. Under [Coolify networking](https://coolify.io/docs/applications/builds/docker-compose),
route only web through the domain proxy. Avoid publishing database, job
or administration ports. Give jobs that need external access a deliberate
outbound path. Keep the SQLite volume on the VM and backup storage
separately managed. Check [persistent storage](https://coolify.io/docs/knowledge-base/persistent-storage)
identity before starting or replacing a service. Keep drills on different
volumes and networks without production credentials.

Docker Compose 5.5.0 returned exit 1 for docker compose config --quiet
with the required IMAGE unset. With a placeholder digest, docker compose
-p primary config --format json and the drill equivalent reported
primary_data and drill_data, an internal backend and no published ports.
The Docker daemon was unavailable. Verify the effective configuration
after Coolify applies its changes, proxy reachability, persistent data,
outbound restrictions and rollback on a disposable VM.

## 4. Coordinate one application release with Oakum

Keep internal packages private. Pin Oakum, opt into private versioning
and mark the web package as resolving dependencies at build time.
Use the web version for a single family-facing release containing both
deployment targets. Keep internal package versions in the manifest.

In a disposable two-member npm workspace, Oakum 0.12.0 produced these
results with a core dependency range of ^0.1.0.

| Experiment | Observed result |
| --- | --- |
| oakum init with private packages | “every selected package is private” and a warning that a release would do nothing |
| Enable private versioning, leave tagging off and request a core patch | oakum status listed only core moving from 0.1.0 to 0.1.1 |
| Set resolves-dependencies-at to build for web | oakum status added web with “cascade from core (npm)” |
| Apply oakum version in the fixture | Both packages reached 0.1.1 and both changelogs were written |

A second fixture used the four planned workspace units, workspace:*
dependencies and pnpm 12.30.1. With the same build declaration, oakum
version moved core, server and web to 0.1.1, leaving contracts at 0.1.0.
The following pnpm install --frozen-lockfile --offline --ignore-scripts
reported “Lockfile is up to date”. Test build-only inputs and migrations
again in the real workspace. No tags, publication or remote CI were exercised.

Use GitHub Actions to check the plan and prepare the version change.
After review, build from the exact release commit. Test both targets,
verify image digests and attach the release manifest, Worker assets,
Compose definition, migrations, checksums and recovery instructions to
a [draft release](https://docs.github.com/en/repositories/releasing-projects-on-github/managing-releases-in-a-repository).
Publish once all assets are verified. Keep one publisher responsible for
tag and release creation. Trial a separate assembly job before enabling
any automatic Oakum publishing. [Immutable releases](https://docs.github.com/en/code-security/concepts/supply-chain-security/immutable-releases)
protect published assets and tags. Verify registry images separately.
Retain [offline verification material](https://docs.github.com/en/actions/how-tos/secure-your-work/use-artifact-attestations/verify-attestations-offline)
with trusted roots obtained independently.

## 5. Give operators a reversible upgrade path

1. **Inspect.** Select Workers or Compose. Check permissions, writable storage, supported versions, HTTPS, public URL, mail and backup destination. Distinguish a new installation from a missing volume. Show costs and optional services before provisioning.
2. **Initialize once.** Bind first-owner setup to a short-lived operator secret. Close setup after use. Default to invitation-only access. Require a recovery method and a verified backup exercise before entrusting irreplaceable originals.
3. **Review an update.** Show installed and target versions, breaking changes, migration effects, required space, offline client compatibility, last verified recovery point and expected downtime. Make network update checks optional. Permit a local artifact.
4. **Apply and verify.** Serialize updates, stop dispatch, protect drafts, verify the backup, migrate and test readiness plus an authorized and denied operation. Resume only on success. If data is incompatible with the prior release, explain recovery options before any destructive action.

Keep a local recovery entry point when the UI cannot start. Do not give
the web application the Docker socket or account-wide deployment keys.

## 6. Choose a backup tool for the data it can recover

| Candidate | Fit | Verification |
| --- | --- | --- |
| [restic](https://restic.readthedocs.io/en/stable/045_working_with_repos.html) | First choice for scheduled encrypted snapshots pulled to independent storage | Read repository data and restore an older set into a clean directory. |
| [Kopia](https://kopia.io/docs/getting-started/) | Alternative for operators who prefer a graphical interface and snapshot policies | [Full file verification](https://kopia.io/docs/advanced/consistency/) checks content beyond structure. Still rehearse restoration. |
| [Litestream](https://litestream.io/how-it-works/) | Optional shorter recovery intervals for self-hosted SQLite with local WAL access | Exercise [point-in-time restore](https://litestream.io/reference/restore/) and reconcile media. It cannot read hosted D1 WAL or protect an R2 media collection. |

Use one snapshot manager per repository. Feed it the consistent recovery
set from [the backup proposal](0063-deployment-and-recovery.md#backups-and-disaster-recovery).
For large collections, keep stable paths per original and transfer only
missing immutable versions. Verify the complete manifest before declaring
success. Avoid packaging all originals into a newly encrypted monolithic
file each night. Bound and protect staging storage.

A local restic 0.20.0 trial backed up three synthetic files. A wrong
password returned exit 12. After an unwanted scan replacement, a second
snapshot was saved. restic check --read-data reported “no errors were found”
across both snapshots. Restoring the first snapshot by ID with --verify
verified three files. diff -r matched the first restore and distinguished
the replacement. Repository integrity cannot identify the last trustworthy
research state. Kopia, Litestream and remote storage were not exercised.

## 7. Separate backup authority from production and rehearse total loss

Keep the production account unable to delete prior backups. A home job
pulls authorized recovery data into a restricted destination. Keep deletion
and pruning credentials off the routine writer. Where supported, use
[append-only access](https://restic.readthedocs.io/en/stable/060_forget.html)
and review suspicious snapshot counts, timestamps or size changes before
pruning. A compromised writer could submit misleading snapshots. Limit
retention by data class and preserve permitted revocation information
independently. Document when protected copies expire.

Follow [ransomware-resistant backup principles](https://www.ncsc.gov.uk/collection/ransomware-resistant-backups).
Keep a disconnected copy and separate recovery material. A VM and NAS
sharing an administrator or building can fail together. Alert independently
when offsite protection is stale. Add another destination if the proposed
24-hour recovery point cannot be met.

Rehearse a clean-host restore with Cloudflare, DNS, original email, GitHub,
Oakoss and the normal password manager unavailable. Retain installers,
image archives for supported architectures, verification tools, trusted
roots, instructions and separately protected recovery factors. Begin
isolated with outbound effects disabled. Verify data and reconcile later
restrictions before enabling any account. Keep the old writer disabled
before reopening edits. Record which steps still needed outside access.
