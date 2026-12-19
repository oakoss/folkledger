# Document intelligence and structured evidence extraction

- Added to Git: 2026-12-18
- Outcome: [Accepted with ten safeguards](../adrs/0019-document-intelligence.md)
- Related: [Research and review](../adrs/0001-research-and-review.md),
  [historical context](../adrs/0004-historical-context.md), [verification](../adrs/0016-agent-verification.md),
  [acquisition](../adrs/0017-archival-discovery.md) and [extensions](../adrs/0018-community-extensions.md)

## Which date belongs to whom?

A parish register lists birth and baptism in adjacent columns. A clerk adds
a sponsor in the margin. An accurate reading of every word can still assign
a date to the wrong child or turn a sponsor into a parent. Preserve the
page, relationships between regions and alternative readings throughout
extraction. Allow manual review and correction with every processor off.

## Local experiment

Swift rendered a fictional four-column printed register in memory with
three entries, four headers, accented names, leading zeros and separate
birth and baptism dates. Apple Vision reported MLCPUComputeDevice for the
main recognition stage. The request used accurate mode, English and French,
and disabled language correction. Each resolution was rendered separately.
The same expected grid was used to evaluate all four images.

| Pixels | Exact strings found out of 16 | Correct positions in raw output order | Correct positions using known cell boundaries |
| --- | --- | --- | --- |
| 1400 × 420 | 16 | 4 | 16 |
| 448 × 134 | 16 | 4 | 16 |
| 308 × 92 | 11 | 1 | 11 |
| 252 × 75 | 5 | 1 | 5 |

The first result sequence began with Entry, 0017, 0018, 0019. Grouping
bounding boxes into known slots retained row and column assignments. At
308 × 92 the Born header disappeared. Simply sorting by row and flattening
gave two correct positions in a separate pass outside the table. Preserving empty slots gave eleven.

At that size a date-shaped pattern returned six candidates including two
readings of “Fcb” for “Feb”. Requiring a matching header left three including
one bad month. Checking English month abbreviations as well left two correct
baptism dates. Removing the header check while retaining month validation
admitted two more plausible dates under an unread heading. Retain permitted raw
readings and refer unresolved mappings for review. Even a valid month can
be a misreading.

This demonstrates a failure mode on one typeset fixture with known geometry.
It does not test automatic table detection, historical handwriting, real
archive scans, model accuracy across languages, Docker or Cloudflare.

## Candidate tools and standards

| Task | Candidate | What to test |
| --- | --- | --- |
| Mixed PDFs | [OCRmyPDF](https://ocrmypdf.readthedocs.io/en/latest/cookbook.html) | Its OCR sidecar omits existing text and skipped pages. Inventory each page and reconcile native text, scans, annotations and prior OCR. |
| Printed text | [Tesseract TSV or hOCR](https://tesseract-ocr.github.io/tessdoc/Command-Line-Usage.html) | Portable CPU baseline for words and coordinates. The [project cautions against handwriting use](https://tesseract-ocr.github.io/tessdoc/FAQ.html). Compare with manual entry and optional native recognition. |
| Layout | [Docling](https://github.com/docling-project/docling) | Compare local table and reading-order extraction with manual regions and fixed templates on multi-page schedules. |
| Historic handwriting | [Kraken and eScriptorium](https://kraken.re/main/) | Evaluate segmentation, transcription and correction on a particular script, language and period. Try existing permitted models first. |
| Handwritten lines | [TrOCR handwritten model](https://huggingface.co/microsoft/trocr-base-handwritten) | The model card describes IAM fine-tuning and single-line input. Test cropped lines separately from page segmentation. |
| Offline translation | [Argos Translate](https://github.com/argosopentech/argos-translate) | Verify language-pair availability, terminology and model licenses. Disclose intermediate languages when translation pivots. Leave unsupported languages for people. |
| Interchange | [ALTO](https://www.loc.gov/standards/alto/techcenter/structure.html), [Web Annotation](https://www.w3.org/TR/annotation-model/) and [TEI](https://www.tei-c.org/release/doc/tei-p5-doc/en/html/ref-unclear.html) | Test coordinate and text anchors, uncertain readings and [editorial additions](https://www.tei-c.org/release/doc/tei-p5-doc/en/html/ref-supplied.html) through export and reimport. |

## Accepted principles

1. Check rights for each operation and recipient, including local recognition,
   translation, model training, external inference and export. Recheck
   [FamilySearch restrictions](https://developers.familysearch.org/main/docs/ai-disclosure-addendum).
   Local execution does not establish permission for AI. Do not train on
   corrections by default.
2. Preserve the permitted source version. Track page order, printed labels,
   dimensions, orientation and missing pages. Isolate untrusted parsers and
   bound bytes, pixels, decompression, memory and execution time following
   [OWASP upload guidance](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html).
   Treat document instructions as content only.
3. Record deskewing, rotation, contrast and cropping as reversible views
   or separate derivatives. Map every region back to the source. Retain
   margins and color where relevant. Never use generated detail as evidence.
4. Inventory native text and recognize only needed regions. Route printed
   headers, handwritten entries and marginalia separately by language,
   script and layout. Report blank, missing, skipped, failed and unreadable
   regions distinctly. An OCR miss cannot prove a record absent.
5. Represent reading order, cells, header scope, empty slots, ditto marks,
   continuations, annotations and page breaks explicitly. Preserve raw
   marks and cite any antecedent when expanding them. Require review when
   the row, heading or referenced entry is ambiguous.
6. Keep machine readings, competing readings and human transcriptions as
   attributable revisions. Follow [NARA transcription guidance](https://www.archives.gov/citizen-archivist/transcribe/tips)
   for original wording, spelling, abbreviations and names. Mark illegible,
   uncertain, deleted and supplied text distinctly. Never silently complete
   a difficult surname from the current tree.
7. Separate literal transcription, expanded abbreviations, normalized
   search forms, translation and historical interpretation. Align translations
   to source spans. Preserve original names, calendars and terms with
   alternative readings, reviewer and glossary versions.
8. Extract document-local mentions first. Give each proposed field its
   best permitted locator, source revision, verbatim value where allowed,
   interpretation, role, uncertainty and processing history. Include the
   page, polygon or cell and text span when available. Link headers
   and contextual spans when needed. Permit multiple candidates or unknowns.
9. Start with typed mappings and validation. Optional model extraction must
   cite permitted spans and may abstain. Check anchors, field types, dates,
   negation and competing roles. Preserve contradictions. Distinguish what
   the document reports from an identity match or accepted tree conclusion.
10. Keep recognition confidence, layout certainty, translation uncertainty,
    identity and evidentiary weight distinct. Route ambiguous or consequential
    fields to a second reading. Agreement on a single image gives no new
    independent report.
11. Offer synchronized image and text review, keyboard navigation, zoom,
    accessible row and header context, alternative readings and partial
    acceptance. Support manual transcription from a permitted reference
    when no local image can be stored.
12. Checkpoint by page or region with source, model, language, settings and
    mapping versions. Reprocess affected derivatives only. Preserve human
    edits and flag dependent translations, indexes, embeddings, claims and
    narratives for reassessment. Apply source retention and revocation.
13. Minimize context sent to processors and MCP. Exclude neighboring families
    unless permitted and necessary. Check embedded text, metadata, thumbnails
    and adjacent regions for disclosures. Use permitted local processing or
    defer when safe extraction cannot be established.
14. Maintain a usable manual path and benchmark each optional processor
    against it. Evaluate code and model terms separately before distribution.
    Require explicit authorization for remote processing and charges.

## Example review

A fictional French entry reads “baptisée le 5, née le 3”. The month and
year appear in a heading. Link the birth assertion to “née le 3” and the
heading. Link the baptism separately to “baptisée le 5” and the heading.
If the heading is unresolved, retain both day readings without inventing a
month. A named godmother is a participant in that baptism. Parentage needs
separate evidence. A change to the heading reopens every dependent date.

## Deployment and evaluation

Start with manual regions. Printed OCR, field suggestions and translation
are conditional on [host checks](0076-release-review.md#3-bound-the-first-release-by-capability).
For Docker evaluate a resource-limited CPU
worker with models installed explicitly. For Cloudflare keep orchestration
and status in the app. The [Workers limits](https://developers.cloudflare.com/workers/platform/limits/)
list 128 MB per isolate and 10 ms CPU per Free HTTP request. Route intensive
work to an eligible personal worker or leave it pending. Require an approved
unlocked endpoint for client-protected content. No mandatory GPU or hosted
model is proposed.

Compare printed indexes, handwritten registers, mixed PDFs, obituaries and
multi-page census tables. Use fictional fixtures and separately permitted
samples with independently reviewed answers. Hold out entire volumes and
writers. Measure character and word errors, exact names and dates, incorrect
row and role assignments, missing entries, citation accuracy, justified
abstention, translation errors, human correction time, memory and cost per
reviewed page. Report results by script, era, layout and scan quality.
Test corrections, withdrawal, offline operation and interrupted processing
before choosing engines. Only the local printed-grid experiment ran.
