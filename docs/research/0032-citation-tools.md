# Citation reuse, reports and exchange in five tools

- Outcome: [Refinements accepted](../adrs/0026-citations-and-reporting.md)
- Follow-up: [Citation template licensing](0033-citation-template-licensing.md)
- Reviewed: 2026-12-18
- Related: [15 citation and reporting principles](0031-citations-and-reporting.md), [preservation](../adrs/0010-portability-and-preservation.md) and [transparency](../adrs/0025-genetic-genealogy.md)

The comparisons below come from documentation
and project discussions. They describe workflows worth testing. No desktop
application, migration or cross-application round trip was exercised.

## What each tool contributes

### RootsMagic

- [Templates](https://help.rootsmagic.com/RM12/source-templates.html) separate common master-source fields from details such as a page. They specify first notes, short notes and bibliography entries. Users can exchange custom templates with other RootsMagic users.
- [Reusing a citation](https://help.rootsmagic.com/RM12/citations.html) shares later corrections. Copying creates independently editable details. [Citation links](https://help.rootsmagic.com/RM12/using-sources-and-citations.html) let several facts point to the same item.
- [Report options](https://help.rootsmagic.com/RM12/source-options.html) can suppress repeated references. That choice concerns the printed list. It says nothing about whether two observations are independent.
- [GEDCOM export](https://help.rootsmagic.com/RM12/exporting-data.html) offers sources and extra RootsMagic tags as options. Test the destination separately for the readable reference, template fields and identity of shared citations.

### Legacy Family Tree

- The [SourceWriter help mirror](https://legacyfamilytree.se/WEB_US/hs84.htm) describes template-driven master and detail fields, a basic entry method and previews of formatted notes and bibliography entries.
- The [master list](https://legacyfamilytree.com/help/en/articles/12809929-does-legacy-have-a-real-sources-database) supports repeat use. The [Source Clipboard](https://legacyfamilytree.com/help/en/articles/12810286-sources-the-source-clipboard) holds multiple citations. [Advanced assignment](https://legacyfamilytree.com/help/en/articles/12810283-sources-advanced-source-citation) targets groups and fields, making a mistaken selection consequential.
- The [Source Citation Report help mirror](https://www.legacyfamilytree.se/WEB_US/source_citation_report.htm) describes tracing a master source to citing individuals, marriages and events. Offer the same reverse lookup before correcting a shared item.
- [Legacy’s transfer guide](https://legacyfamilytree.com/help/en/articles/12810045-gedcom-how-export-from-legacy-to-a-different-program) describes standard GEDCOM 5.5 export. It does not establish that SourceWriter rules survive. Verify the mirrored help against the target release before relying on precise behavior.

### Family Historian

- [Family Historian 8](https://www.family-historian.co.uk/help/fh8/sourcesandsourcetemplates.html) supports generic, free-form and templated sources. It allows customized first notes, shortened notes and bibliography entries. An occasional source can start with a written reference.
- [Copy and paste](https://www.family-historian.co.uk/help/fh8/howto_copyandpastesourcecitations.html) lets users cite a source on another field. Do not infer shared edit behavior from a paste operation.
- The [GEDZIP export dialog](https://www.family-historian.co.uk/help/fh8/exportgedzipfile.html) offers compatibility options that put rendered footnote details into generic fields and can copy details to notes. A legible result can still lose editable structure. Keep the original fields and label fallback text so reimport does not invent a second source.

### Gramps

- The [Gramps 6.0 manual](https://blog.gramps-project.org/wiki/index.php/Gramps_6.0_Wiki_Manual_-_What%27s_new%3F/pl) describes sharing a citation and attaching media to it. A page image can be relevant to several observations without applying to the entire volume.
- A [project discussion about formatters](https://gramps.discourse.group/t/citation-formatter-enhanced-line-item-in-preferences/7914) describes plug-ins for formatting references in reports. Coverage varies in the discussion. Verify each report before promising a consistent style.
- A separate [Gramps Connect discussion](https://gramps.discourse.group/t/citations-reimagined/10313) describes templates for parsing citation text and rendering fields. Treat this as an experiment for import assistance. Desktop support and reliable reconstruction of arbitrary prose remain unverified.
- The [Gramps 5.0 transfer manual](https://blog.gramps-project.org/wiki/index.php/Gramps_5.0_Wiki_Manual_-_Manage_Family_Trees) documents GEDCOM and native XML export, including a package with media. Test both against the same example. Use the native format as a comparison when assessing what an exchange file loses.

### Zotero

- [Citation Style Language styles](https://www.zotero.org/support/styles) control presentation. Our capture forms still need to represent genealogical fields and the route from a record to the copy inspected.
- The [Word integration](https://www.zotero.org/support/word_processor_plugin_usage) reuses library items with individual locators, refreshes citations and bibliographies and permits unlinking. Let writers preview a refresh and retain the approved edition separately.
- [Zotero’s export guidance](https://www.zotero.org/support/kb/exporting) warns that reimport can lose fields and links to existing document citations. Treat bibliographic exchange, live document links and recoverable backups as three distinct capabilities.

## Accepted refinements to the 15 principles

1. **Make reuse explicit.** Offer “Link this citation”, “Copy and edit” and “New citation from this source”. Show which fields remain shared. Store each claim's reasoning and evidence role on its own link.
2. **Show the impact before saving.** List authorized uses and affected drafts. If a user cannot edit a shared item, offer a permitted independent copy without disclosing hidden uses or counts. Flag approved editions for review.
3. **Make batch assignment reversible.** Preview exact people, events and fields. Exclude unsupported inferences, show duplicates, record one batch and undo its links without discarding later independent work.
4. **Separate capture forms from output styles.** Accept original citation text, propose field mappings beside it and highlight omissions. Keep unparsed content. Version forms and styles independently. Preview first note, repeat note and bibliography.
5. **Support flexible source granularity.** Let one researcher use a directory volume and another use individual entries. Preserve their original boundaries and link equivalent material for review without silently merging it.
6. **Show exchange losses before release.** For each recipient, identify what stays structured, becomes readable text, is omitted or requires review. Check rights before generating fallback text, notes or attachments. Keep a separate preservation package for authorized recovery.

## Four Families transfer test

Use the fictional Nashville directory in the [worked report](0031-citations-and-reporting.md#four-families-worked-report).

| Action | Expected result in our application |
| --- | --- |
| Link the same entry to occupation and workplace. Correct its locator. | Both links resolve to the correction. Each retains its own reasoning. Neither establishes ownership. |
| Copy the entry to cite another clerk on a different page. | The second locator changes independently. A shared volume title correction still reaches both. |
| Apply a citation to several people and undo it after a later manual edit. | Remove only the batch additions and preserve the later contribution. |
| Import a pasted citation whose page number could be an image number. | Keep the original and request review before assigning a locator type. |
| Generate a family edition after removing a private reference. | Rebuild numbering and bibliography. Block unsupported wording and check notes and metadata for disclosure. |
| Export, open in the target tool, edit and reimport. | Compare source identity, locators, shared links, roles, media, formatting, restrictions and omissions. Flag unexpected changes. |

For each trial record both application versions, export options and an
authorized before-and-after example. Inspect the file and the receiving
application separately. A readable footnote alone cannot establish that
editing the locator will still update every intended use.

Start with linked and copied citations, reverse lookup, a plain-text path
and an accessible printable report. Defer third-party template distribution,
live document integration and claims of lossless exchange until tested.
