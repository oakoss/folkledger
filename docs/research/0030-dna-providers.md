# DNA provider policies and permitted imports

- Outcome: [Provider safeguards accepted](../adrs/0025-genetic-genealogy.md)
- Reviewed: 2026-12-18, US-facing public materials where available
- Related: [Genetic genealogy](0029-genetic-genealogy.md), [provider data](../adrs/0002-provider-data.md), [privacy](../adrs/0008-authorization-and-privacy.md) and [extensions](../adrs/0018-community-extensions.md)

Start without a test, kit number, provider login or collection of raw DNA.
A researcher can record a question, independently authored conclusions
and permitted source references. Treat imported match reports as a later,
provider-specific capability. A person may control their own DNA while
having limited rights to copy another person's profile or a vendor's report.

These are published positions, not guarantees of enforcement or a legal
determination. Separate ordinary matching, research consent, investigative
comparisons and compelled disclosure. A matching preference cannot promise
protection from legal process. Check the tester's region, actual agreement,
account role and consent at the time of use.

## Privacy, ownership and investigative access

| Service | Control, use and retention | Investigative access |
| --- | --- | --- |
| AncestryDNA | [Ancestry describes user ownership](https://www.ancestry.com/c/dna-learning-hub/5-myths-about-ancestrydna-tests/) and [retention exceptions](https://www.ancestry.com/c/legal/privacystatement). Distinguish contributed content licensed to the service from its proprietary database. | [Prohibits investigative use of its platform](https://www.ancestry.com/c/privacy-center). [Requires at least a court order or search warrant](https://www.ancestry.com/c/transparency/govt-and-law-enforcement?geo-lang=en) before considering DNA disclosure. |
| 23andMe | [Access, download and deletion controls](https://www.23andme.org/legal/privacy/full-version/). Account deletion ends research participation and discards the sample, subject to retention of certain records. The policy contemplates changes of ownership. No broad license for reuse of other people's reports established. | [No voluntary release](https://www.23andme.org/transparency-report/). The [US guide](https://www.23andme.org/law-enforcement-guide/) describes possible compulsory disclosure through valid orders, subpoenas or warrants. |
| MyHeritage | [DNA terms](https://www.myheritage.com/terms-and-conditions) disclaim ownership of samples, results and genetic information in reports. [Privacy policy](https://www.myheritage.com/privacy-policy) describes deletion and sharing choices. Website content restrictions still apply. | The privacy policy prohibits law enforcement use of DNA services and identifies valid court orders or subpoenas as possible grounds for compulsory disclosure. |
| FamilyTreeDNA | [Describes data as belonging to the customer](https://help.familytreedna.com/hc/en-us/articles/4419316976783-Data-Deletion). Data deletion and sample destruction can be requested separately. Review delegated kit and project permissions. | [Investigative Genetic Genealogy Matching](https://help.familytreedna.com/hc/en-us/articles/4413980253967-Investigative-Genetic-Genealogy-Matching-IGGM-Introduction) requires matching and investigative opt-ins and an actual match. Covers qualifying violent crimes and unidentified remains. [Additional access](https://help.familytreedna.com/hc/en-us/articles/4413980686863-IGGM-Frequently-Asked-Questions) requires legal process. |
| GEDmatch | A comparison service for uploaded data. [Terms](https://www.gedmatch.com/terms-of-service-november-22-2024/) say raw uploads and contributed genealogical data remain the uploader's property. That does not establish authority over another tester. [Privacy policy](https://www.gedmatch.com/privacy-policy/) allows compulsory disclosure. | [Kit settings](https://www.gedmatch.com/privacy-security/) govern matching. Opt-in includes violent crime and unidentified remains. Opt-out excludes perpetrator searches but still includes remains. Personal Research hides the kit in others' results. Private disables matching. |

Do not collapse these choices into one privacy score. For example, a relative
may agree to family matching and decline investigative matching. Never
transfer a file to another provider on the assumption that equivalent
settings exist there. Avoid capturing kit numbers where a local alias works.

## Exports and integration restrictions

| Service | What public instructions establish | Proposed application boundary |
| --- | --- | --- |
| AncestryDNA | [Raw DNA TXT](https://help.ancestry.com/hc/en-us/articles/53933317283603-Downloading-DNA-Data) and [account download](https://help.ancestry.com/hc/en-us/articles/53933330503187-Requesting-a-Download-of-Your-Account-Data) are separate. No supported bulk match or segment export verified. | [US terms](https://www.ancestry.com/c/legal/termsandconditions?language=en_US) restrict bulk or automated collection and model training. No automated account access. Keep independently authored research and permitted citations. |
| 23andMe | [Account settings](https://support.23andme.org/hc/en-us/articles/42964506513943-What-s-In-Your-Account-Settings) lists a raw TXT file, ancestry composition CSV and family tree JSON. Ancestry composition coordinates do not document pairwise matches. Current availability of a relative segment CSV remains unverified. | Defer connection and direct file ingestion. Review [US terms](https://www.23andme.org/legal/terms-of-service/), third-party rights, retention and the [breach and operator change](0029-genetic-genealogy.md#what-the-23andme-incident-changes). |
| MyHeritage | [Chromosome Browser](https://www.myheritage.com/help/en/articles/12851466-how-can-i-download-the-shared-dna-segments-data-from-the-chromosome-browser) documents a CSV of selected shared segments and reported triangulations where present. | [Terms §§2.6.1–2.6.2](https://www.myheritage.com/FP/Company/legal-documents-viewer.php?force_lang=EN&type=terms_conditions) prohibit AI access, harvesting, AI proxies and use of service data to operate AI models. Website copying and database restrictions warrant separate clearance for storage. Block AI use and defer import pending permission. |
| FamilyTreeDNA | [Chromosome Browser](https://help.familytreedna.com/hc/en-us/articles/360004591836-Chromosome-Browser-Introduction) documents selected or all matching segment downloads. [Raw data downloads](https://help.familytreedna.com/hc/en-us/articles/14860944283407-Downloading-Your-Family-Finder-Data) are separate. | First candidate for a synthetic segment import test. [Group project administrator rules](https://help.familytreedna.com/hc/en-us/articles/4503232822287-Group-Project-Administrator-Terms-Policies) forbid automated collection of member information. That role-specific rule does not settle ordinary user rights. Verify [general terms](https://www.familytreedna.com/legal/terms-of-service), consent and intended processing before real import. |
| GEDmatch | [Terms under DNA Data and site content](https://www.gedmatch.com/terms-of-service-november-22-2024/) state the site provides no raw or other DNA data download. Do not count on recovering an upload from the service. | Terms restrict manual and automated scraping and require prior written permission for storage of site content beyond site use. No copied tables, screenshots, scraping or connector. Allow independent reasoning and references only where permitted. |

No approved general-purpose API for our proposed DNA match sync was
verified for any of these five. This review did not test logged-in exports,
subscription entitlements or partner agreements. The public pages did not
fully establish FamilyTreeDNA general integration terms or 23andMe US
automation rights. Older guides, visible buttons and third-party tools
cannot resolve those uncertainties.

## Accepted provider safeguards

1. Separate permissions for viewing, storing, normalizing, comparing, displaying to collaborators, exporting, AI inference and training. Record source, policy version, jurisdiction, tester authority and allowed purposes. Default unresolved uses to unavailable.
2. Keep provider content out of general uploads, OCR, search embeddings, MCP and model input unless the operation is independently permitted. Apply restrictions to derived data, local models and BYOK. Manual copying cannot bypass source terms.
3. For a future authorized file, preview selected rows locally, discard unneeded fields and confirm the tester and rights before persistence. Distinguish self-reported tree links, predicted relationships and direct comparisons. Reject unexpected raw or health records.
4. Maintain separate records for service disconnection, local erasure, remote deletion, research withdrawal and sample destruction. Explain what remains after each. Suspend affected transfers when terms, ownership or authority change.
5. Test a revoked manager, a second person's profile in an export, an unknown source, an attempted AI summary and a mixed health and family report. Use fabricated data. Verify that denial leaves no private excerpts in logs, search or job history.

No provider integration has been approved.
Before enabling an importer, verify a current sample format, obtain any
needed permissions and test withdrawal, restricted sharing and recovery.
