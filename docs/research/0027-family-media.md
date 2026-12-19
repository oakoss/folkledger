# Family media, photograph identification and preservation

- Added to Git: 2026-12-18
- Outcome: [All 15 principles accepted with the storage and integration safeguards](../adrs/0024-family-media.md)
- Related: [Preservation](../adrs/0010-portability-and-preservation.md), [document regions](../adrs/0019-document-intelligence.md), [oral history](../adrs/0021-family-oral-history.md) and [storytelling](../adrs/0023-family-storytelling.md)

A grandchild should be able to find a photograph, turn it over, learn
who identified someone and recover the permitted copy decades later.
The family should be able to start with a box of unidentified prints.

## Four Families in Nashville

Imagine a photograph of three people outside a store. One cousin scans
the front and the handwritten back of a print. Another uploads the same
front file with a different name for the person in the doorway. A third
has a wider print showing a street sign.

| What the family has | What to preserve |
| --- | --- |
| Two physical prints | Separate histories, dimensions, markings, custodians and locations |
| Two submissions of identical bytes | Each contributor, permission, caption and acquisition path |
| Front, back and album page | Side and page relationships, page order, caption placement and uncertainty about which print a note describes |
| Wider view | A possible common exposure. Compare edges, sign and damage before linking versions. |
| Person in the doorway | An unnamed region with two attributed proposals, even without a tree match |
| Restored copy | The source version, treatment history and which details were reconstructed |

First ask each willing relative what they recognize and why, without
showing proposed names. Record prior exposure. Compare the unaltered sign,
photographer's imprint, directory entries, dated street names, album
neighbors and inscriptions. Distinguish a name on the back from the claim
that it labels this person. A name may identify the intended recipient.
Keep disagreement visible. Even a verified identification outside the store
establishes neither employment nor ownership.

## Lessons from existing tools and archives

- [FamilySearch Memories](https://articles.familysearch.org/hc/en-us/articles/41131808691099-How-do-I-tag-memories-of-my-ancestors-or-relatives-in-the-Family-Tree) supports tagging people in photos, documents, stories and audio. Allow an unnamed subject to survive independently of a tree link and restrict who can see proposed names.
- [MyHeritage Photo Enhancer](https://www.myheritage.com/help/en/articles/12852484-what-is-and-how-do-i-use-the-myheritage-photo-enhancer) preserves the original and warns that simulated details can be inaccurate. Offer comparison and carry a visible reconstruction label into shared copies.
- [digiKam](https://docs.digikam.org/en/setup_application/metadata_settings.html) offers XMP sidecars for metadata outside a file. [IPTC Photo Metadata](https://iptc.org/std/photometadata/specification/IPTC-PhotoMetadata) describes image regions. Evaluate both for exchange and test what other readers retain. Keep conflicting identifications and private notes in the research archive.
- The [National Archives](https://www.archives.gov/preservation/family-archives/digitizing) recommends retaining physical originals after digitization. [FADGI](https://www.digitizationguidelines.gov/guidelines/digitize-technical.html) provides a reference for advanced capture quality assessment. Offer practical guidance for a phone capture and record when a better scan would help.
- The [Library of Congress](https://blogs.loc.gov/thesignal/2011/10/four-easy-tips-for-preserving-your-digital-photographs/) emphasizes selection, organization and copies. Use the [NDSA preservation levels](https://www.ndsa.org/publications/levels-of-digital-preservation/) to identify gaps and suggest concrete recovery checks.

## Accepted principles

1. Separate the depicted scene or work, physical carrier, digital file, acquisition, derivative and collection placement. Allow uncertain relationships and born-digital items without a physical carrier.
2. Preserve original order and context. Represent boxes, albums, pages, envelopes, front and back, loose items and missing positions. Support multiple curated collections through references with captions and order specific to each use.
3. Record custody, creator, contributor, dates, inscriptions, condition, dimensions, restricted storage location, loans and succession separately. Support an inventory entry even when digitization or redistribution is unavailable.
4. Make batch intake private, resumable and reversible. Estimate capacity, isolate untrusted content, preserve filenames and folder context, verify transfers and flag incomplete groups. Never delete the source on import.
5. Preserve permitted original bytes, embedded metadata and companion files. Distinguish exposure, printing, annotation, digitization, editing and import dates. Preserve conflicting clocks, time zones, uncertain ranges and the basis of each estimate.
6. Group exact file matches only within compatible access and retention boundaries. Treat visual similarity as a lead. Keep independent submissions, rights, markings and provenance. Never reveal a match in an inaccessible collection or count copies as corroboration.
7. Anchor observations to a versioned image region, page, track or time span. Keep an unnamed subject distinct from a person, place, object or event match. Map annotations through orientation, cropping and edits. Flag lost or uncertain mappings.
8. Record who proposed an identification, when, why, what they had seen, competing candidates and contradictions. Allow rejection, abstention, correction and human acceptance. Review affected captions, portraits and stories after a split or reversal.
9. Start with manual marking and non-biometric clues. Let authorized agents transcribe inscriptions, suggest date ranges and compare contextual evidence. Exclude biometric matching, persistent face templates and automatic identity assignment from the initial scope. Keep originals available for every review.
10. Separate capture corrections, interpretive restoration and generated reconstruction. Keep input and output versions, operator, tools, settings, affected areas and uncertainties. Show before and after. Exclude invented details from identification, transcription and evidentiary claims.
11. Preserve compound objects together. Examples include a motion photo and video, a raw file and companion image, a message and attachments, a tape and its sides, or a home movie with audio tracks, subtitles and chapter notes. Keep playable copies linked to source positions.
12. Recheck rights and consent for each item, region, segment, operation and audience. Album membership cannot widen access. Review thumbnails, metadata, reflections, alternate tracks, embedded previews and identifying filenames. Withhold unsafe exports.
13. Offer a private intake queue, album and list views, an unidentified items workspace and search by person, event, place, date range, source and status. Provide keyboard controls, descriptions, captions, transcripts and low-bandwidth previews. Include items without tree links.
14. Track independent copies, integrity checks, playback, format risks, migrations and custodian handoffs. Distinguish verified bytes from readable content and authentic attribution. Prioritize fragile, unique and inaccessible items. Test recovery without the application.
15. Keep preservation packages separate from audience editions. Include permitted originals, readable copies, relationships, annotations, restrictions, attribution, inventories and a plain-language guide as appropriate. Distinguish removing an album reference, withdrawing a contribution and erasing eligible files and derivatives.

## Restoration and research

| Treatment | Example | Research rule |
| --- | --- | --- |
| Viewing adjustment | Rotate, zoom or adjust contrast | Check the reading against the source and record consequential adjustments. |
| Repair | Remove a scratch crossing a sign | Preserve the damaged area and flag replacement pixels. Seek another print. |
| Reconstruction | Supply missing letters, sharpen a face with generated features or infer colors | Label the result in the display and export. A plausible letter, face or uniform color cannot settle a claim. |

An agent asked to read the sign should receive the permitted source region
and its provenance. If only a reconstruction survives, report the limitation
and look for earlier copies. Record preexisting edits as unknown when
necessary. The first file received by the application may already be altered.

## Operation on a family budget

See [storage choices and self-hosted integrations](0028-media-integrations.md)
for the accepted storage safeguards and provider comparison.

- Keep metadata and evidence links in the existing database. Allow self-hosters to choose encrypted local files, private hosted storage such as AWS S3, or both. Use stable identifiers across storage moves. Keep third-party processing optional and separately authorized.
- Start with managed copies. For a collection too large to ingest, allow inventory-only entries and report what is missing. A link to a relative's drive provides no verified backup.
- Show original, derivative and backup sizes separately. Generate expensive previews and playback conversions on demand. Limit concurrent work, reserve capacity for verification and evict only reproducible caches. Preserve irreplaceable edits and review decisions.
- As a hypothetical example using decimal units, 10,000 scans averaging 20 MB occupy 200 GB. Three full copies require 600 GB before videos, previews, version history and overhead.
- On a failed integrity check, isolate the suspect copy, compare independent copies and record any repair. Avoid propagating the damaged version. Recheck current permissions and erasure records before returning restored content to view.

## First workflow and evaluation

Start with a small mixed album, manual subject marking, front and back
pairing, independent family review, a simple compare view, preservation
inventory and a recipient export. Reuse existing jobs, evidence anchors,
privacy and recovery mechanisms. Defer specialized restoration services,
large-scale visual search and external library synchronization.

- Import the same front twice with different grants. Withdraw one contribution and verify the other retains only its own authorized context.
- Rotate and crop a group photograph. Confirm that the selected person remains correct or the tag returns to review. Reverse an identity and inspect every affected story.
- Add a generated shop name and remove the unaltered scan from the agent's scope. It should decline to transcribe the reconstructed letters as evidence.
- Share one album page with a restricted neighbor and private coordinates. Inspect the actual output, embedded previews, accessibility text, search results and any companion files.
- Interrupt a home movie transfer and omit its audio companion. Confirm that the incomplete item cannot be marked fully preserved. Resume without duplicate contributions.
- Recover an authorized collection offline on a clean device. Verify files, order, front and back links, playback, attribution and restrictions. Ask a relative to explain which identification is disputed.

These checks use fictional or synthetic material. [Deployment](../adrs/0041-deployment-and-recovery.md)
pairs private R2 with Workers and local storage with Compose. [Release scope](0076-release-review.md#3-bound-the-first-release-by-capability)
includes a private mixed album and resumable transfers. Additional
backends, media processors and exchange details remain open.
