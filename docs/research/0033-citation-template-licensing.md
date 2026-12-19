# Citation templates, formatting and reuse rights

- Outcome: [Safeguards accepted](../adrs/0026-citations-and-reporting.md)
- Reviewed: 2026-12-18
- Related: [15 reporting principles](0031-citations-and-reporting.md), [six refinements](0032-citation-tools.md), [project licensing](0012-licensing-and-costs.md) and [extensions](../adrs/0018-community-extensions.md)

Start with original genealogy forms and note formats that work offline.
Evaluate Citation Style Language (CSL) for additional output styles. Keep
the family’s evidence usable without a particular renderer, template
library, provider account or hosted service.

## Evidence Explained

The [fourth edition](https://genealogical.com/store/evidence-explained-4th-edition/) organizes examples around 14 templates.
The public [lesson on online images](https://www.evidenceexplained.com/content/quicklesson-25-arks-pals-paths-waypoints-citing-online-providers-digital-images) illustrates why a
researcher needs both a record description and a way back to the image.
Apply that idea to our own forms. An index, an image of a register and a
physical visit can have different access details, even for the same entry.

The [US Copyright Office](https://www.copyright.gov/circs/circ33.pdf) distinguishes methods from the
expression used to explain them. That distinction does not clear a
particular template collection. The [publisher’s terms](https://genealogical.com/terms-of-use/)
restrict reproduction of site materials and redistribution of digital
purchases. Use public guidance for study. Write independent prompts,
examples, field arrangements and rendering rules. Do not import the book
into a model, reproduce its collection or claim official compatibility
without appropriate review and permission.

## What CSL can provide

The [CSL specification](https://docs.citationstyles.org/en/stable/specification.html) describes rendering citations and
bibliographies. Keep original-language names, uncertain dates, archive
hierarchies, multiple access layers, evidence roles and access decisions
in the application. Pass only permitted fields to a renderer. Warn about
unmapped information and offer a complete readable genealogy note.

| Component | Terms observed | Implication |
| --- | --- | --- |
| [Schema](https://github.com/citation-style-language/schema) | MIT on the current repository. [CSL developers](https://citationstyles.org/developers/) flag older releases. | Verify the pinned version and retain applicable notices. |
| [Specification documentation](https://github.com/citation-style-language/documentation) | CC BY-SA 4.0 | Track any redistributed documentation independently of the schema. |
| [Official styles](https://github.com/citation-style-language/styles) and [locales](https://github.com/citation-style-language/locales) | CC BY-SA 3.0 Unported | Credit and link the CSL project. Preserve authors, contributors and translators. Include license information and identify modifications. |
| [citeproc-js](https://github.com/zotero/citeproc-js/blob/master/LICENSE) | CPAL 1.0 or later, or AGPL 3.0 or later | Review the selected license against distribution, hosted use and the proposed application restrictions before integration. |
| [Hayagriva](https://github.com/typst/hayagriva) | MIT or Apache 2.0 for the Rust library. Its optional archive includes CC BY-SA 3.0 styles. | Evaluate separately for runtime fit, bundled assets and style fidelity. No processor selected. |

[CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) permits commercial reuse. Its
[collection and adaptation provisions](https://creativecommons.org/licenses/by-sa/3.0/legalcode.en) distinguish a collection
of separate works from an adaptation. Keep covered assets under their own
terms, avoid additional restrictions on them and follow ShareAlike for
distributed adaptations. Review the actual packaging. A separate folder
alone cannot settle whether something is an adaptation.

The stated preference is “prohibiting monetization of the application
itself while allowing reasonable expense recovery and independent
professional services.” Exclude independently licensed assets from any
such restriction. A ban on selling the application would conflict with
the [Open Source Definition](https://opensource.org/osd). The application license and
the license for original template contributions remain open.

## Genealogy collections and exchange models

| Candidate | What is useful | Reuse position |
| --- | --- | --- |
| Family Historian User Group’s [Stripped Bare collection](https://www.fhug.org.uk/kb/download/stripped-bare-guide-source-templates/) and [free-form templates](https://www.fhug.org.uk/kb/download/freeform-citation-source-templates/) | Structured entry by access route and a path for pasted citations | The knowledge base defaults to CC BY-NC-SA 4.0 with exceptions for external works. Verify each download and underlying examples. The [NonCommercial condition](https://creativecommons.org/licenses/by-nc-sa/4.0/) is not a custom exception for professional services. |
| [Cite-Builder](https://cite-builder.com/userguide/) | Browsing standard templates and managing personal ones | The [terms reviewed](https://cite-builder.com/terms-and-conditions/) did not establish redistribution rights to its catalog. Use as a workflow reference. |
| [RootsMagic templates](https://help.rootsmagic.com/RM12/source-templates.html) | User-defined templates can be exchanged | Export capability alone does not establish rights to redistribute built-in or imported material. |
| [RMCitecraft](https://github.com/miams/RMCitecraft) | Census-specific citation formatting and checks | The README states MIT. The referenced license file and provenance of individual examples were not verified. Do not bundle on that basis. |
| [GEDCOM X Citation Template Model](https://github.com/FamilySearch/gedcomx-citation/blob/master/specifications/citation-model-specification.md) | Field definitions, styles and citation variants | The draft specifies CC BY-SA 3.0 despite an Apache-2.0 label on the [repository](https://github.com/FamilySearch/gedcomx-citation). Treat it as design research. Support in receiving tools is unverified. |

## Five accepted safeguards

1. **Author a small original set.** Begin with a free-form fallback, a published volume, a register entry, a census household and a digital index. Use fictional fixtures and separate the access route from the record type.
2. **Keep formatting replaceable.** Render first notes, repeat notes and bibliographies locally. Preserve original citation text and structured evidence independently. Test CSL mappings before promising a style.
3. **Review each distributed asset.** Track origin, version, author, license, notices, modifications and parent works for templates, examples, translations, processors and embedded data. Require authority for community redistribution. Keep private imports out of the public catalog.
4. **Keep rights separate.** Distinguish use of a template, redistribution of its definition, sharing the resulting citation and publishing the underlying source. Evaluate copied excerpts, personal data and provider restrictions separately. Never apply an application-wide sales restriction to assets that allow commercial reuse.
5. **Test changes and removal.** Pin template and renderer versions. Preview changes before updating an edition. Keep permitted text readable after uninstall. Process data-only templates without network access and enforce permissions before formatting.

## Trial before integration

Use the fictional Nashville directory and index. Generate a first note,
short note and bibliography from each. Check that printed page 118 and
viewer image 132 remain distinguishable, the index expansion of a name
stays attributed and private access details never reach output. Repeat
offline, switch styles and remove the template. Compare the retained
evidence, rendered text, missing-field warnings and packaged notices.

This review covered public documentation and license statements. No
template files were incorporated, processors tested or licenses selected.
Verify exact release artifacts and legal compatibility before distribution.
