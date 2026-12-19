# Storage choices and self-hosted media integrations

- Status: Research recommendation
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

- Evaluate local files and private S3-compatible storage together for the first release. Include Amazon S3 directly. Validate [Cloudflare R2](https://developers.cloudflare.com/r2/api/s3/api/) and [Backblaze B2](https://www.backblaze.com/docs/cloud-storage-s3-compatible-api) separately. Their documented compatibility differs, including versioning operations and object permissions. Keep provider-specific features optional.
- Use a private destination scoped to the installation. Separate read-only source access from writes to managed storage and backup permissions. Never let an agent receive provider credentials. Limit preview access to the authorized audience.
- Treat [S3 version IDs](https://docs.aws.amazon.com/AmazonS3/latest/userguide/Versioning.html) as optional provider references. An [S3 multipart ETag](https://docs.aws.amazon.com/AmazonS3/latest/API/API_Object.html) cannot serve as a file digest. Record a verified independent checksum when bytes are available and distinguish unverified inventory from verified copies.
- Keep working media immediately readable. [Deep Archive](https://docs.aws.amazon.com/AmazonS3/latest/userguide/archived-objects.html) requires a restore before reading. Show the expected delay, retrieval, temporary copy and transfer costs. Never let a browsing request silently launch a restore.
- Start connectors with selected read-only folders or albums. Use a [revocable Nextcloud app password](https://docs.nextcloud.com/server/stable/user_manual/en/files/access_webdav.html) with an account limited to the intended files. Test effective access separately. A credential that can see the whole library exceeds a single album grant. If access cannot be adequately constrained, offer a selected export instead.
- When the source controls access, recheck grants before showing cached content. Hide restricted previews when authorization cannot be established. An independently retained copy requires its own documented permission. Removing a local link must never delete a provider original.

## Ten proposed storage safeguards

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
The media principles and storage safeguards remain under review.
