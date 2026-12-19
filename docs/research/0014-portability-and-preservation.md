# Data portability, GEDCOM exchange, and archival preservation

- Added to Git: 2026-12-18
- Outcome: [Accepted with additional safeguards](../adrs/0010-portability-and-preservation.md)
- Related: [Historical context](../adrs/0004-historical-context.md),
  [collaboration](../adrs/0007-family-collaboration.md),
  [privacy](../adrs/0008-authorization-and-privacy.md), and
  [recovery](../adrs/0009-recovery-and-succession.md)

## Choose the destination first

A researcher needs to send one branch to a cousin, move installations,
and leave a readable archive. Each copy has a different audience and a
different definition of completeness.

| User action | Proposed output | What it promises |
| --- | --- | --- |
| Open in another genealogy app | GEDCOM or GEDZIP and a separate compatibility report | A selected, interoperable representation with disclosed losses |
| Share work for review | Scoped contribution package | Selected claims, citations, authorship, rights, and revision references |
| Move or recover an installation | Encrypted, versioned backup | Restore permitted application state, including private history and original retention deadlines, into isolation |
| Leave a family archive | Independently readable, encrypted collection | Selected research, explanations, media, and preservation metadata, usable without the service |

Never use an archival export as proof of current access. Never send a
disaster backup to a relative as a substitute for a curated archive.

## Compatibility targets

The [official specifications](https://gedcom.io/specs/) list 7.0 and
older versions still in use. Treat the following as targets to verify.

| Format | Recommendation | Important differences |
| --- | --- | --- |
| GEDCOM 7.0 | Preferred exchange in both directions | UTF-8, declared extensions, structured citations, and media references. Preserve unknown meanings. |
| GEDZIP 7.0 (.gdz) | Preferred exchange with permitted local media | Root gedcom.ged and case-sensitive paths, including alternatives. Archive filenames and sizes can remain visible even with ZIP encryption. |
| GEDCOM 5.5.1 | Import in the first release. [Compatibility export requires round trips](0076-release-review.md#3-bound-the-first-release-by-capability). | Detect declared encodings including ANSEL. Distinguish CONC from CONT. Warn before approximating newer structures. |
| GEDCOM 5.5 and vendor variants | Evaluate import first | Detect deviations, preserve the original where allowed, and preview repairs. Avoid claiming generic coverage. |
| Gramps XML and other native files | Prioritize by migration demand and tested fidelity | Evaluate independently. A GEDCOM conversion can lose application-specific information before our importer sees it. |

Use the [7.0 specification](https://gedcom.io/specifications/FamilySearchGEDCOMv7.html),
[version changes](https://gedcom.io/changelog/), and [5.5.1 errata](https://gedcom.io/gedcom551-errata/)
for fixtures and mapping rules. GEDCOM X remains a separate provider
and data-model concern. Keep private research semantics independent of
any single interchange format.

## Lessons from applications

- [Gramps Web](https://www.grampsweb.org/administration/import/) recommends
  Gramps XML for native continuity and reports incomplete imports. Preserve
  source identifiers and let the researcher inspect unresolved lines.
- [RootsMagic](https://help.rootsmagic.com/RM12/exporting-data.html) offers
  switches for notes, sources, LDS information, media links, private
  information, and vendor tags. Explain the effect of each selection.
- [FamilySearch's former export page](https://www.familysearch.org/innovate/export)
  says its eight-generation tool is discontinued. Its [help article](https://articles.familysearch.org/hc/en-us/articles/41603549884187-How-do-I-create-a-GEDCOM-file)
  directs researchers away from direct Family Tree downloads. Its
  [upload workflow](https://articles.familysearch.org/hc/en-us/articles/41162757682075-The-new-GEDCOM-upload-experience)
  describes an editable tree. Treat file import, online tree creation,
  and shared-tree synchronization as separate operations. Importing a
  file does not grant permission to use provider content with AI.

## Basis for principles 1–14

The [decision record](../adrs/0010-portability-and-preservation.md)
also covers inspection, repeat imports, media provenance, returning
evidence, and independent archive recovery in principles 15–25.

1. Select destination, audience, scope, and purpose before preparing any
   output. Use equivalent previews and policy checks in the UI and MCP.
2. Offer version-specific adapters and publish support by source program,
   version, direction, and feature. Track parsing and understanding
   separately from the [seven exchange outcomes](../adrs/0010-portability-and-preservation.md).
   Map opaque retention to uninterpreted, and rights-based withholding
   to restricted. A successful parse alone proves no preservation.
3. Ingest into isolated staging with size, nesting, archive expansion,
   and file-count limits. Reject unsafe paths, conflicting normalized names,
   and unexpected links. Treat text as untrusted data. Never fetch remote
   media or extension definitions automatically. Decrypt and parse
   client-protected material only on an authorized endpoint.
4. Preserve original bytes where allowed, declared and detected encodings,
   file fingerprint, acquisition, parser version, line locations, extension
   context, and any repairs. Scope pointers to their originating dataset.
   An identical file can have distinct provenance. Expire staging and raw
   copies under the same privacy and deletion rules as their contents.
5. Stream records, then resolve forward references and validate the graph.
   Report duplicate IDs, missing sources, unresolved media, cycles, and
   invalid dates. Block ambiguous associations. Let users review safe
   subsets without manufacturing missing relatives or accepting guesses.
6. Offer a separate tree or comparison with existing research. Reconcile
   repeat imports against permitted baselines. Checkpoint interrupted work,
   keep partial changes invisible, and publish a reviewed batch atomically.
   Reverse the import as one operation while preserving later edits.
7. Export an authorized snapshot of reviewed revisions. Rebuild references
   from permitted dependencies. Check shared notes, witnesses, places,
   living relatives, submitter details, filenames, captions, extension
   fields, ordinance data, and embedded metadata. Block unsafe combinations.
   A restriction tag cannot enforce access in the receiving program.
8. Preserve multiple families, lineage roles, recorded dates, calendars,
   aliases, uncertainty, citations, and proxies where representable.
   Never silently convert a sealing into parentage or a disputed claim
   into an accepted fact. Keep private hypotheses and agent activity out
   of routine tree exchange. Never forward opaque tags without review.
9. Provide a before-export preview and a verified result. For each loss,
   give authorized users an affected item, reason, and remedy. Keep the
   private diagnostic report separate from recipient files. Recheck
   authority before release. Disclose plain-text output and offer a
   protected transfer route. Expire temporary downloads.
10. Test semantic round trips with an independent reader and real
    receiving applications. Compare relationships, evidence, original
    strings, media bytes, and privacy exclusions across remapped IDs.
    Byte identity is meaningful for retained originals. A successful
    parse alone cannot establish semantic fidelity.
11. Maintain a documented, versioned research export independent of live
    database tables. Preserve authorized questions, conflicting claims,
    source locations, negative searches, proof arguments, authorship,
    dependencies, rights, and corrections. Include migration instructions
    and reject unsupported versions safely. Exclude secrets and active
    sessions. Never silently discard unknown fields on upgrade.
12. Package approved material for both humans and software. Include an
    offline guide, static HTML or text with relative links, GEDCOM,
    documented structured data, original permitted media, and labeled
    access copies. Include no external dependencies or executable content
    in the reading copy. Protect the package and inventory together.
13. Evaluate [BagIt](https://www.rfc-editor.org/rfc/rfc8493.html) for file
    inventories and checksums and [PREMIS](https://loc.gov/standards/premis/v3/premis-3-0-final.pdf)
    for preservation events, agents, and rights. Keep the package
    self-contained. Verify completeness and integrity separately from
    creator authenticity, decryptability, and the truth of claims.
14. Keep independently recoverable copies in separate locations, including
    an offline copy. Verify at creation, after transfer, periodically,
    and after migration. Keep recovery material separate. Record failures
    and repairs, preserve permitted originals, and rehearse recovery on a
    clean device. Draw on [NDSA Levels](https://ndsa.org/publications/levels-of-digital-preservation/)
    and [Library of Congress personal archiving guidance](https://blogs.loc.gov/thesignal/2013/11/10-tips-to-preserve-your-holiday-digital-memories/).

## Worked example

An accepted birth year of about 1842 has a cited parish entry, a competing
1843 reading, and a private interview. A cousin can receive the permitted
date and citation. The owner sees which material was omitted. The cousin
receives no hint about the private interview. If the 1842 conclusion relied
on the interview, reassess it from permitted evidence before release. A
separately authorized research archive can preserve the conflict and its
reasoning. An ordinary GEDCOM export cannot be expected to rebuild this
review history.

## Observed checks and limits

In-memory Python checks used the [official GEDCOM samples](https://gedcom.io/tools/)
and fictional data. No private trees were used or uploaded.

| Check | Observed result |
| --- | --- |
| maximal70.gdz | FILE alone resolved three local files. TRAN under FILE added an audio alternative and a transcript. All five matched the ZIP inventory after URL decoding. Removing the transcript from the test inventory exposed the missing path. Two HTTP references were left untouched. |
| maximal70-lds.ged | A tag scan found ten occurrences across BAPL, CONL, ENDL, INIL, SLGC, and SLGS. This establishes fixture coverage only. |
| Fictional ZIP with Élodie, an approximate date, citation, and local transcription | UTF-8 text survived packaging. Omitting percent decoding or changing case lost the media match. Removing the source record left a detectable dangling pointer. |
| Fictional export selection | Selecting name, date, and citation excluded a private marker. Copying every field exposed it. This simple check did not inspect private content inside permitted fields. |
| Two-file SHA-256 inventory | Original inventory matched. A changed byte sequence, missing file, and extra file each failed comparison. This was not a BagIt validation. |

Before claiming compatibility, test 5.5.1 encodings and multiline notes,
independent validators, receiving apps, large interrupted imports, malicious
archives, revocation during download, and an offline successor restore.
Measure peak memory, rows read and written, temporary storage, and cost
on both Docker and Cloudflare. No parser, archive format, or supported
application version has been selected.
