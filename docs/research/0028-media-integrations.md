# Storage choices and self-hosted media integrations

- Added to Git: 2026-12-18
- Outcome: [Accepted direction, ten storage safeguards and five integration clarifications](../adrs/0024-family-media.md). Technology choices remain open.
- Related: [Family media](0027-family-media.md), [preservation](../adrs/0010-portability-and-preservation.md), [extensions](../adrs/0018-community-extensions.md) and [authorization](../adrs/0008-authorization-and-privacy.md)

Keep hosted storage available to families who want AWS or another provider.
A self-hosted application can store its only working copy in a private
bucket, with independent backups elsewhere. A household can also run
entirely on its own disks. Neither arrangement requires a gallery service
or an Oakoss account.

## Three independent choices

| Question | Options |
| --- | --- |
| Where are the bytes? | Local disk, mounted NAS, private hosted object storage or an existing library |
| Who manages the item? | Managed copy, reference to a provider-controlled file, or catalog entry without file access |
| What role does this copy serve? | Working original, viewing copy, independent backup or long-term archive |

For example, a server at home could manage originals directly in Amazon
S3 and cache small previews locally. A second household could link a
Nextcloud folder and copy selected irreplaceable files into its own
archive with permission. A third could use the application alone on a NAS.
A preview, a mirror and two catalogs pointing at the same file cannot
substitute for independent recovery.

## What the integrations offer

| Application | Documented behavior | Proposed use and constraint |
| --- | --- | --- |
| [Immich](https://docs.immich.app/features/libraries/) | External folders can be mounted read-only. Its documentation warns that moves can create new assets and lose library metadata. | Reference selected photos and videos. Preserve identification history locally and verify moves before relinking. |
| [PhotoPrism](https://docs.photoprism.app/user-guide/library/) | Indexing originals retains paths. [Import](https://docs.photoprism.app/user-guide/library/import/) requires write access. [Storage](https://docs.photoprism.app/user-guide/backups/folders/) includes thumbnails, metadata sidecars and converted images. | Index in place if the family already uses it. Avoid a second import and estimate generated storage. |
| [Nextcloud](https://docs.nextcloud.com/server/stable/developer_manual/client_apis/WebDAV/basic.html) with [Memories](https://memories.gallery/config/) | WebDAV provides file identifiers, permissions and change indicators. Memories warns that indexing external storage can download every file. | Use folder-scoped access for mixed family records. Browse listings first. Ask before bulk retrieval, including background indexing. |
| [digiKam](https://docs.digikam.org/en/setup_application/collections_settings.html) | Desktop collections can use removable media and network shares. [XMP sidecars](https://docs.digikam.org/en/setup_application/metadata_settings.html) can carry edits separately. | Offer file and sidecar exchange without a server. Keep disputed or sensitive identifications private. |
| [Piwigo](https://doc.piwigo.org/organizing-albums/permissions-and-album-visibility/) | Album visibility can change between private and public. | Consider one-way publication of approved editions. Check the destination audience and exclude private originals. |
| [Gramps Web Sync](https://www.grampsweb.org/administration/sync/) | Its media sync docs warn that a different file at an existing local path can escape detection. | Exchange genealogical references and check content independently before attaching prior citations. |

[Immich's requirements](https://docs.immich.app/install/requirements/) estimate 10–20% average
additional storage for thumbnails and transcoded video. A 1 TB library
could therefore need roughly 100–200 GB extra before backups. Actual
overhead depends on the media and settings. Reuse a permitted preview
where reliable and expire regenerable copies under a budget.

Immich's [sidecar guide](https://docs.immich.app/features/xmp-sidecars/) describes writes for
selected metadata and warns of silent edit failures with read-only mounts.
Its external library guide also warns of database-only changes.
Test each field against the deployed version. Keep genealogy edits local
by default. A migration must preserve permitted evidence without needing
to reconstruct it from a gallery database.

## Storage providers and library connectors

A storage provider handles authorized byte operations, verification and
recovery. A library connector can expose albums, descriptions, remote IDs,
renditions and permissions. Neither gets direct access to another
application's database. Keep separate records for a file version, its
storage locations, each contribution and the evidence attached to it.

- Test local files and private R2 on their respective hosts. Enable direct Amazon S3 only after provider-specific testing under [A48](../adrs/0048-product-defaults.md). Validate [Cloudflare R2](https://developers.cloudflare.com/r2/api/s3/api/) and [Backblaze B2](https://www.backblaze.com/docs/cloud-storage-s3-compatible-api) separately. Their documented compatibility differs, including versioning operations and object permissions. Keep provider-specific features optional.
- Use a private destination scoped to the installation. Separate read-only source access from writes to managed storage and backup permissions. Never let an agent receive provider credentials. Limit preview access to the authorized audience.
- Treat [S3 version IDs](https://docs.aws.amazon.com/AmazonS3/latest/userguide/Versioning.html) as optional provider references. An [S3 multipart ETag](https://docs.aws.amazon.com/AmazonS3/latest/API/API_Object.html) cannot serve as a file digest. Record a verified independent checksum when bytes are available and distinguish unverified inventory from verified copies.
- Keep working media immediately readable. [Deep Archive](https://docs.aws.amazon.com/AmazonS3/latest/userguide/archived-objects.html) requires a restore before reading. Show the expected delay, retrieval, temporary copy and transfer costs. Never let a browsing request silently launch a restore.
- Start connectors with selected read-only folders or albums. Use a [revocable Nextcloud app password](https://docs.nextcloud.com/server/stable/user_manual/en/files/access_webdav.html) with an account limited to the intended files. Test effective access separately. A credential that can see the whole library exceeds a single album grant. If access cannot be adequately constrained, offer a selected export instead.
- When the source controls access, recheck grants before showing cached content. Hide restricted previews when authorization cannot be established. An independently retained copy requires its own documented permission. Removing a local link must never delete a provider original.

## Consumer cloud libraries

Keep a manual file and folder import available without OAuth, a native
companion or a central service. Preview omissions before accepting a batch.

| Source | Proposed connection | What to verify |
| --- | --- | --- |
| [Google Drive](https://developers.google.com/workspace/drive/api/guides/api-specific-auth) | Use the file picker and drive.file scope for selected files and app-created storage. | Check which files the grant covers. Avoid assuming it covers an entire existing folder tree. |
| [Google Photos](https://developers.google.com/photos/support/updates) | Use the Picker for selected imports. The Library API focuses on app-created content. Offer [Takeout](https://support.google.com/photos/answer/3024190?hl=en) for bulk transfers, pairing additional JSON metadata with the right files. | [Picker URLs](https://developers.google.com/photos/picker/guides/media-items) expire within an hour and image downloads omit location metadata. Record losses and avoid permanent links to these URLs. |
| [iCloud Drive](https://developer.apple.com/documentation/uikit/providing-access-to-directories) | Choose files on a device or reference a [downloaded Mac folder](https://support.apple.com/en-gb/guide/mac-help/-mchl1a02d711/mac) through a local connection. | Verify bytes are available. [CloudKit JS](https://developer.apple.com/documentation/cloudkitjs) accesses app databases. We found no equivalent general iCloud Drive bucket interface for a standalone web server. |
| [Apple Photos and iCloud Photos](https://developer.apple.com/documentation/photokit) | Start with [Mac exports](https://support.apple.com/en-ie/guide/photos/pht6e157c5f/12.0/mac/27) of unmodified originals and optional XMP. Consider a native PhotoKit picker later. | Keep the still and video components of Live Photos together. Preserve edits separately. For legacy iPhoto, work from exported or migrated copies and test album and keyword retention before claiming compatibility. |

[Google Photos policy](https://developers.google.com/photos/support/api-policy) excludes face clustering and
general gallery replacements. Limit the proposed connection to explicit
family research imports. Review retention, sharing, AI use and consent
before enabling a connector. Picking a file grants no blanket permission
for external analysis or publication.

## Cloudflare cost example

US dollar list prices checked 18 December 2026. Recheck before deployment.
Assume decimal GB, steady usage, a single copy and otherwise unused free
allowances. Exclude application hosting, backups, tax and excess operations.

| [R2 Standard](https://developers.cloudflare.com/r2/pricing/) | Current monthly storage | At announced 2027 rate |
| --- | ---: | ---: |
| 10 GB of previews | $0 | $0 |
| 55 GB of previews | $0.68 | $0.83 |
| 200 GB of originals | $2.85 | $3.52 |
| 1 TB of originals | $14.85 | $18.32 |
| 2 TB of originals | $29.85 | $36.82 |

The first 10 GB of Standard storage are free. The rate increases from
$0.015 to $0.0185 per GB-month on January 1, 2027 for new or restarted
pay-as-you-go subscriptions and March 15, 2027 for older ones. Contract
timing differs. Direct R2 egress is free.
Infrequent Access costs $0.01 per GB-month plus $0.01 per GB retrieved,
with separate operation fees, a 30-day minimum and no free tier. Reading
an entire 1 TB copy once adds $10 in retrieval to $10 of monthly storage.

Cloudflare advertises a [Starter bundle](https://www.cloudflare.com/developer-platform/solutions/video-on-demand/)
from $5/month including storage for 100,000 images and 1,000 video
minutes, with 500,000 image deliveries and 5,000 video minutes delivered
monthly. Check plan availability separately from standalone
[Images](https://developers.cloudflare.com/images/pricing/) and [Stream](https://developers.cloudflare.com/stream/pricing/) pricing.
[Images storage](https://developers.cloudflare.com/images/get-started/limits/) caps uploads at 10 MB.
[Stream](https://developers.cloudflare.com/stream/faq/) cannot return the exact input file.
Use these for allowed viewing copies only. Require [private video access](https://developers.cloudflare.com/stream/viewing-videos/securing-your-stream/).
Keep masters separately and generate previews locally when the original
must stay private. Check authorization before serving any derivative.

## Responsive image delivery

For a React frontend, evaluate [Unpic](https://unpic.pics/img/react/)
with a [custom transformer](https://unpic.pics/custom/) that generates
application URLs from a media revision and a small set of permitted widths.
The browser selects a suitable image. As the [TanStack Start migration
guide](https://tanstack.com/start/latest/docs/framework/react/migrate-from-next-js)
explains, the component still needs prepared files or a resizing service.

Try [Sharp](https://sharp.pixelplumbing.com/api-resize/) for local previews
and optionally the [Cloudflare Images binding](https://developers.cloudflare.com/images/optimization/binding/)
for approved processing of private bytes. The binding does not cache
responses automatically. Check access before serving even a cached copy.
Separate redacted versions by audience and revision. Never fall back to
an original when a preview fails.

Compare against plain responsive HTML using the same previews. Measure
album bytes, resize calls and retained storage on repeat visits. Test
revocation and verify that a grid request cannot fetch the master.

## Phones and tablets

Start with one responsive web application. An invited relative can open a
link and contribute without installing anything. Offer home screen installation
on [iPhone](https://support.apple.com/guide/iphone/iphea86e5236/ios)
and [Android](https://support.google.com/chrome/answer/9658361?co=GENIE.Platform%3DAndroid&hl=en).
Keep [iOS and iPadOS notifications](https://webkit.org/blog/13878/)
optional, with no sensitive detail on the lock screen.

- On a phone, photograph both sides of a print, add a note and save it
  as unidentified. Offer a [camera shortcut](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/capture)
  with a file picker fallback. Check format, resolution, metadata and
  companion files before calling an upload an archival original.
- On a tablet, compare the scan and transcript side by side, zoom into
  an inscription and mark a region by touch. Keep the same tasks usable
  with a keyboard or one pane at a time.
- Show local draft, transferring, interrupted, received and verified
  states. Use [multipart uploads](https://developers.cloudflare.com/r2/objects/upload-objects/)
  for large files. Persist confirmed parts on the server. If access to
  the source is lost, ask for reselection and verify the file before resuming.
  Continue authorized processing server-side once the upload is complete.
- [Background sync](https://developer.mozilla.org/en-US/docs/Web/API/Background_Synchronization_API)
  has limited browser support. Avoid promising unattended transfers or
  uninterrupted recording after screen lock. Keep a separate recording of
  irreplaceable interviews when permitted. [Browser storage can be evicted](https://webkit.org/blog/14403/updates-to-storage-policy/).
  Offer explicit, bounded offline field notes and selected research packs
  on trusted devices. Explain expiry and the limits of offline revocation.

Test a locked phone mid-upload, an interrupted interview, a cemetery visit
without service and a shared tablet after logout on real devices. If
unattended transfers or deeper photo-library access prove essential,
evaluate a focused companion using [Apple background sessions](https://developer.apple.com/documentation/foundation/downloading-files-in-the-background)
and [Android user-initiated transfers](https://developer.android.com/develop/background-work/background-tasks/uidt).
Keep the same permissions, evidence model and server APIs. No device
behavior has been tested for this project.

## Keep working during uploads

Users must be free to leave the upload screen immediately and keep
researching on any device. Closing the progress panel or navigating
within the app must leave transfers running. This requirement applies
regardless of the eventual client technology.

Use one transfer queue shared across screens. Keep a small, accessible
progress indicator with optional per-file details, pause, resume, retry and
cancel. A failed item should leave the rest of the batch running. Limit
concurrent transfers so the tree and editor stay responsive. Report
completion without stealing focus.

Keep the intended destination with each upload. Let someone record names
and notes against a draft while the file transfers. Recheck permissions
and the destination before attaching the verified file exactly once.
Preserve permitted draft work if a transfer fails. Apply the existing
[durable execution rules](../adrs/0013-durable-execution.md) to processing
after receipt, so closing the app cannot interrupt that work.

Treat closing or reloading the app separately from in-app navigation.
[Browsers can freeze or discard pages](https://developer.chrome.com/docs/web-platform/page-lifecycle-api).
Show when a transfer needs the app open. On return, reconcile confirmed
parts and resume where possible. Request the matching source only when
needed. Keep interrupted items visible without blocking other work.

Test with an album uploading to one person. Close the panel, switch to
another person and edit their record. Interrupt one file, then retry it.
Verify the edit survives, other files progress and each photo appears
once on the intended person. Repeat after screen lock and reopening.

### Large batches on intermittent connections

A family must be able to finish a large import across repeated outages
without restarting the batch or losing completed work. Keep navigation
and editing responsive throughout.

1. Build the file list incrementally. Keep a stable batch and item ID,
   destination, source identity and progress per item. Save pending work
   locally and reconcile with server checkpoints when online. Bound memory
   and concurrent transfers independently of the number of selected files.
2. Show verified files, confirmed bytes, items waiting for connectivity
   and items needing help. Pause network attempts during outages. Retry
   transient failures automatically with bounded backoff and jitter. Reduce
   concurrency on unstable links and increase it gradually after recovery.
3. Retry a small file individually. For a large file, retain confirmed
   part numbers and receipts. After a lost response, check for an already
   completed object or accepted part before resending. Avoid duplicate
   attachments, processing jobs and charges for repeated submissions.
4. Recheck permissions before renewing an expired upload URL. If access
   was revoked, stop the affected work. Leave completed items intact.
   A changed source must never supply the remaining parts of an older file.
5. Distinguish an expired URL from an expired multipart upload.
   [R2's default lifecycle](https://developers.cloudflare.com/r2/buckets/object-lifecycles/)
   expires incomplete uploads seven days after initiation. Check the actual
   policy and warn before expiry. If parts are gone, explain the extra
   transfer and restart only that file within the approved budget.
6. On return, resume eligible transfers automatically when source files
   remain accessible. Allow bulk reselection and verify matches before
   resuming. Keep unmatched items, conflicts and exhausted retries in one
   review list. Never claim a local queue entry protects the original file.

For a device test, queue 1,000 photos and a large video, cut connectivity
repeatedly, drop the final acknowledgement and reopen the app. Also test
expired parts, a replaced file and a revoked grant. Measure bytes resent,
peak memory and editor responsiveness. Verify that completed photos are
never resent, retained video parts are reused, each intended attachment
appears once and every unfinished item has a clear next action.

## Candidate offline workflow with TanStack

Evaluate [TanStack Start with Vite](https://tanstack.com/start/latest/docs/framework/react/build-from-scratch)
and a [PWA manifest and service worker](https://vite-pwa-org.netlify.app/guide/).
Cache the application shell separately from private data. A cold offline
launch must reach downloaded research without first requiring a network
loader. Limit offline access to authorized material on a trusted device.

1. Save selected records with [TanStack DB SQLite persistence](https://tanstack.com/db/latest/docs/guides/sqlite-persistence).
   Test browser storage support and recovery before offering offline mode.
2. Keep pending edits in the [offline transaction queue](https://tanstack.com/db/latest/docs/guides/offline-transactions).
   Scope it by installation, account and project. Distinguish saved on
   device from confirmed by server. Never replay a prior user's edits.
3. Reconnect through an authorized Worker API backed by D1. Recheck grants,
   deduplicate retries by operation ID and compare the edited revision.
   Preserve conflicting edits for review. Refresh remote records through
   a [Query collection](https://tanstack.com/db/latest/docs/collections/query-collection),
   including removals and changes from relatives. Keep pending work
   recoverable across refreshes.
4. Track media transfer IDs separately from file bytes. A pending caption
   can sync independently. Attach the photo only after verification.
   Test offline capture, closing the app, a concurrent edit by another
   relative, a lost server acknowledgement and a single successful retry.

This is a proposed combination. Browser persistence, cross-device sync
and recovery on the target devices still need a prototype.

## Ten accepted storage safeguards

1. Keep local and hosted storage optional and interchangeable without a required central service.
2. Support managed, referenced and catalog-only items side by side.
3. Allow separate destinations for working files, previews, backups and archives with independent failure and recovery planning.
4. Budget bytes, requests, processing, transfers and restores. Show estimates before large operations. Pause when costs are unknown or exceed authorization. Explain that application limits cannot cap unrelated provider charges.
5. Preserve original bytes and irreplaceable edits. Evict only verified reproducible caches.
6. Distinguish offline, moved, inaccessible, missing, archived, restoring and confirmed deleted items. Never propagate a missing listing as a deletion.
7. Deduplicate only across compatible retention and access boundaries. Avoid leaking the existence of a match. Preserve distinct contributions.
8. Migrate by copying, verifying and switching references with rollback. Keep local evidence identifiers stable and require explicit source removal.
9. Verify independent backups by restoring files, metadata, keys and relationships. Include time and cost in recovery planning.
10. Start with simple storage and read-only integrations. Defer automatic tiering, cross-household backup hosting and bidirectional sync until separately evaluated.

## Suggested evaluation order

1. Run one synthetic collection on local disk and a private AWS bucket. Verify interrupted uploads, independent checksums, restricted previews, quota stops and migration back to disk. Repeat on each advertised compatible provider.
2. Reference a mounted folder and a Nextcloud share through WebDAV. Rename an item, replace another at the same path, disconnect storage and revoke access. Check that only authorized material appears in UI, agents, search and exports.
3. Evaluate Immich for album selection and PhotoPrism for existing folder collections. Compare bytes transferred and generated, metadata retained, permissions and behavior after a rescan. Skip installing either for households that only want storage.
4. Remove the connector and recover permitted research on a clean installation. Verify an offline recipient package and list any originals that were only referenced.

This comparison uses published documentation. No live integrations,
provider bills, restoration times or round trips have been tested.
The implementation sequence and provider-specific behavior still need testing.
