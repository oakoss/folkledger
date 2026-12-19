# Preserve family media and keep research usable during transfers

- Status: Accepted
- Date: 2026-12-18
- Research: [Family media](../research/0027-family-media.md) and [media integrations](../research/0028-media-integrations.md)
- Related: [Privacy](0008-authorization-and-privacy.md), [preservation](0010-portability-and-preservation.md), [diagnostics](0012-operational-diagnostics.md), [durable execution](0013-durable-execution.md), [extensions](0018-community-extensions.md) and [stories](0023-family-storytelling.md)

## Context

Relatives can submit identical files with different inscriptions, rights
and memories. They may work from a phone with intermittent service, an
existing gallery, a NAS or a cloud account. A family must be able to
recover its evidence independently of the original host or gallery.

## Decision

Adopt all [15 media principles](../research/0027-family-media.md#accepted-principles)
and [ten storage safeguards](../research/0028-media-integrations.md#ten-accepted-storage-safeguards)
as part of this decision. Preserve distinct artifacts, contributions,
originals, interpretations and reconstructions. Keep costs, privacy and
verified recovery visible throughout the lifecycle.

### Five integration clarifications

1. Keep local evidence IDs stable across moves, rescans, migrations and recovery. Verify content before reconnecting a reference.
2. Default to read-only connections. Authorize write, export, publication and deletion separately. Unlinking never deletes a provider original.
3. Identify one manager per original. Other applications reference it. Separate file storage, media libraries, processing and backup capabilities.
4. Estimate file counts, storage, transfers, requests, processing, time and unknowns before bulk work. Offer selective and metadata-only indexing. Pause outside approved budgets.
5. Preserve independently authorized work after disconnection. List missing originals and support relinking, migration and independent restoration.

### Deployment and cost

Keep local disk, NAS and user-selected hosted storage first-class. Support
managed, referenced and inventory-only items together. Aim for operation
without mandatory subscriptions, Oakoss infrastructure or a gallery.
For the project owner's installation, prioritize Cloudflare with no home
server dependency. Plan independent encrypted recovery to Docker. Optional
home workers and backups must tolerate outages. Keep account details private.

Separate irreplaceable originals and edits, costly derivatives and disposable
caches. [A48](0048-product-defaults.md) includes Minimal, Standard and Preservation
profiles, with Standard as the default. Research and Custom come later.
Authorize costly restores, AI and video work separately. Limit requests and variants,
check access before serving cached previews and never substitute an original
for a missing redaction.

### Mobile and offline work

Start with an installable, responsive web app. Support touch, keyboard,
camera and file selection, phone capture, tablet comparison, accessible
fallbacks and discreet opt-in notifications. Offer guided digitization from
physical inventory through verified backup. Preserve related files together.
Use shared authorized APIs and support pairing with independent installations.
Defer a native companion until device tests demonstrate a need.

1. Allow local edits for eligible tasks, with explicit availability and device-specific downloads. Default shared devices to minimal retention. Treat offline access as time-limited, encrypted and scoped to a trusted device.
2. Persist pending edits separately from cached records. Revalidate grants, identity and destination before replay. Deduplicate retries and preserve competing evidence for review.
3. Distinguish local saves, pending work, server confirmation and independently verified backups. Protect pending work under storage pressure. Explain browser eviction and delayed offline revocation. Apply expiry, logout and reconnection rules.
4. Version local schemas, protocols and checkpoints. Preserve unsent work through compatible upgrades, recover failed migrations and avoid interrupting recordings. Block unsafe replay by outdated clients.
5. Allow authorized handoff across devices. Identify work waiting for a particular device. Another device needs access to the same verified source to resume missing bytes.

### Transfers and activity center

Adopt the [non-blocking upload requirements](../research/0028-media-integrations.md#keep-working-during-uploads)
for all devices. Checkpoint batches, files and parts. Limit memory, bandwidth
and concurrency, adapt to unstable links and respect device capabilities,
battery and data preferences. Resume eligible work after reconnecting.
Reconcile uncertain results before retries. Support bulk reselection,
prioritization, individual failure recovery and cleanup of abandoned parts.
Keep drafts and verified items through outages. Explain when the browser
must remain open. Continue authorized server work after receipt.

Use one permission-filtered activity center for transfers, synchronization,
research, processing, exchange, preservation and collaboration. Show progress,
history, project filters and actionable failures without stealing focus.
Offer pause, resume, retry and cancel where supported. Apply the same
permissions to agents and MCP. Separate private status from operational logs.
Preview bulk actions and support selective undo that preserves later work.
Disclose costs and distributed copies that cannot be recalled.

## Consequences

Start with a mixed album, responsive capture, resilient transfers, offline
edits and a verified recipient export. Expand offline packs, connectors,
advanced restoration and synchronization in phases. Exchange descriptions
and higher-quality copies across installations only with permission.
Avoid public checksum registries and mandatory biometric identification.

Test real phones, tablets and desktops under large imports, repeated outages,
lock and restart, concurrent edits, revoked access, updates, quota exhaustion,
provider removal and recovery to another host. Measure responsiveness,
bytes resent and integrity. The research notes describe scenarios to test.
[A37](0037-offline-sync.md) selects TanStack DB for interactive views.
Transfer durability, processors, provider compatibility, costs and
performance still require demonstration.
