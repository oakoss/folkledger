# Community extensions and source connectors

- Added to Git: 2026-12-18
- Outcome: [Accepted with ten safeguards and clarifications](../adrs/0018-community-extensions.md)
- Related: [Licensing](0012-licensing-and-costs.md), [authorization](../adrs/0008-authorization-and-privacy.md),
  [portability](../adrs/0010-portability-and-preservation.md), [planning](../adrs/0015-research-planning.md)
  and [source acquisition](../adrs/0017-archival-discovery.md)

## Direction

Let a historian contribute a collection description, a technical volunteer
map an authorized public index and a developer build a companion application.
Start with local data packages and a narrow read-only connector contract.
Keep the application responsible for disclosure, requests, evidence and
review. Make the first built-in sources exercise the same contract.
No central service, public marketplace or third-party code execution is
needed to test this direction.

## Lessons from existing ecosystems

| Project | Documented practice | Application here |
| --- | --- | --- |
| [Zotero translators](https://www.zotero.org/support/dev/translators) and [tests](https://www.zotero.org/support/dev/translators/testing) | Selective site detection, distinct web, search and import tasks, expected results alongside translators | Recognize a source narrowly, reuse standard metadata formats and ship examples that check exact record mappings. |
| [Gramps add-ons](https://github.com/gramps-project/addons-source/blob/maintenance/gramps61/CONTRIBUTING.md) | Release-specific branches, developer guidance and contribution workflow | Publish compatibility tests so volunteers can assess a change before maintaining another branch. |
| [webtrees modules](https://webtrees.net/download/modules) and [upgrade guidance](https://webtrees.net/faq/upgrade-modules/) | Community directory with author support and version-sensitive upgrades | Preview incompatible modules before an app upgrade. Allow startup with third-party extensions disabled. |
| [Home Assistant manifests](https://developers.home-assistant.io/docs/creating_integration_manifest/) and [quality scale](https://developers.home-assistant.io/docs/core/integration-quality-scale/) | Maintainer metadata, dependencies, documentation and explicit quality criteria | Surface ownership, test coverage and maintenance separately from review of historical interpretation. |

## Ten design areas

1. **Architecture.** Resolve capabilities through one application service
   used by UI, MCP, workers and companion clients. Separate data packages,
   declarative mappings and isolated executables. Expose fixed operations
   such as discovery, coverage, search, retrieval and citation. Do not
   register arbitrary package tools or grant direct database access.
2. **Declarative connectors.** Validate a closed manifest using a schema
   such as [JSON Schema](https://json-schema.org/draft/2020-12). Begin with
   fixed read-only HTTPS endpoints, explicit query fields, bounded pagination,
   response paths and a small set of typed transformations. The host owns
   request construction, credentials, redirects, deadlines, quotas and
   parsing limits. Reject unknown operations, arbitrary expressions, scripts,
   dynamic destinations and unbounded traversal. A schema alone cannot
   decide what a provider allows.
3. **Developer experience.** Define the interchange format first. Derive
   TypeScript types, documentation and validation examples from it. Test
   offline against synthetic responses and expected outputs. Include
   missing fields, pagination loops, unsupported filters, permission denials,
   schema changes and withheld records. Defer a dedicated SDK and CLI until
   two built-ins and an independent contributor expose real friction.
4. **Catalogs and playbooks.** Let historians edit and preview local files
   without GitHub. Catalogs describe holdings with provenance, uncertainty,
   rights and last verification. Playbooks propose bounded research steps
   by capability. Preserve conflicting descriptions. A Four Families
   playbook could suggest checking a film when surname coverage fails.
   Importing it cannot enable a provider, schedule, purchase or disclosure.
5. **Isolation and WebAssembly.** Prefer a separately authorized worker
   or companion for specialized parsing. If needed, test a
   [Wasmtime sandbox](https://docs.wasmtime.dev/security.html) with narrow
   imports, [execution limits](https://docs.wasmtime.dev/api/wasmtime/struct.Config.html),
   memory and output caps, cancellation and no ambient file, network or
   credential access. Start with pure transformations. Treat output as
   untrusted. Validate actual isolation before offering executable packages.
6. **Permissions and supply chain.** Review package identity, artifact
   digest, publisher, declared inputs, destinations, operations and costs.
   Separate install authority from each user's connection and each project's
   grant. Recheck on use. Require fresh review for expanded access, changed
   destinations or ownership. An approved signature does not establish
   genealogical accuracy. Provide local emergency disable and revocation.
7. **Distribution.** Start with explicit local file installation and
   inspectable previews. Evaluate opt-in indexes, private registries and
   mirrors with publisher-scoped IDs and immutable versions. [A18](../adrs/0018-community-extensions.md)
   specifies the intended support. This exercise did not test distribution.
   Pin exact artifacts. Reject conflicting files for the same identity
   and version. Evaluate [The Update Framework](https://theupdateframework.io/docs/security/)
   for compromised keys, stale metadata and rollback protection. Show
   last verification offline. Pause unverifiable updates while retaining
   permitted local research. No mandatory Oakoss account or telemetry.
8. **Browser capture.** Begin with a link, selected text or authorized
   file in the normal acquisition inbox. For a later companion, evaluate
   [Chrome activeTab](https://developer.chrome.com/docs/extensions/develop/concepts/activeTab)
   on deliberate invocation, paired to a chosen installation. Preview
   fields and destination. Strip URL secrets and exclude session cookies.
   [Chrome Web Store MV3 rules](https://developer.chrome.com/docs/webstore/program-policies/mv3-requirements)
   restrict remote logic. Bundle browser extraction logic and keep community
   mappings in the application. Preserve [FamilySearch restrictions](0003-familysearch.md)
   across every transport.
9. **Compatibility.** Version package, host contract, record format and
   provider mapping separately. Use [semantic versions](https://semver.org/)
   for published interfaces and test actual compatibility. Declare supported
   runtimes, required capabilities and migrations. Pin in-flight work to a
   permitted version or pause it. Never silently reinterpret earlier imports.
10. **Governance and licensing.** Record maintainer, support channel,
    attribution, review date and separate terms for software, documentation,
    datasets and provider content. Use [SPDX identifiers](https://spdx.dev/learn/handling-license-info/)
    where applicable. Preserve the preference for prohibiting monetization
    of the application itself while allowing reasonable expense recovery and
    independent professional services. Resolve SDK licensing, paid extensions,
    distribution and branding separately. A ban on commercial use conflicts
    with the [Open Source Definition](https://opensource.org/osd). No license
    choice or commercial exception is made here.

## Ten operational safeguards

1. **Independent lifecycle.** Stage releases, preview permission and mapping
   changes, test compatibility and allow pinning. Roll back only to a safe,
   still-authorized version with compatible data. Disable on failed upgrades.
2. **Health and failure isolation.** Distinguish provider outage, expired
   authorization, rate limit, schema drift, incompatible host and abandonment.
   Prefer last observed activity over paid probes. Report partial results.
   Startup, manual research and unaffected providers must remain available.
3. **Removal.** Stop dispatch, revoke grants, clear secrets and temporary
   data, and reject late writes. Preserve permitted evidence, mappings,
   citations and history in host-readable form. Honor required deletion.
   Reassociate a replacement connector after reviewing identity and rights.
4. **Common record format.** Include scoped IDs, repository, collection,
   record, representation, locator, retrieval time, rights, raw and normalized
   observations, roles, uncertainty, provenance and mapping version. Preserve
   permitted unmapped values or document omissions. Route claims to review.
5. **Federated search.** Before dispatch show which filters each connector
   applies, can enforce locally or cannot honor. Local filtering requires
   permission for broader retrieval. Otherwise skip or seek an explicit
   scope change. Keep partial, inaccessible and no-match outcomes distinct.
   Group shared origins without losing conflicting readings.
6. **Credentials and dependencies.** Bind credentials to installation,
   individual, delegated grant or device. Inject only at the authorized
   operation. Avoid package-to-package execution, install scripts, implicit
   downloads and dependency cycles. Playbooks request capabilities.
7. **Contribution and review.** Offer accessible editing, validation and
   export without a repository account. Review compatibility, security,
   privacy, fidelity, genealogical interpretation, accessibility and
   maintenance separately. Identify reviewer and reviewed version.
8. **Internationalization and portability.** Preserve original scripts,
   right-to-left text, local place structures, historical calendars,
   currencies and translated labels. Export package IDs, versions, safe
   settings, dependencies and reauthorization needs. Exclude credentials.
   On migration report unsupported features before enabling anything.
9. **Sustainability.** Publish specifications and fixtures, permit independent
   indexes and document abandonment, forks, ownership transfers and dispute
   handling. Keep private catalogs out of public packages. Never transfer
   an existing user's permissions automatically to a successor publisher.
10. **Companions and phases.** Offer scoped, revocable API or MCP access to
    separately running tools. Use the acquisition inbox and common rules
    for all transports. Add distribution and execution layers only after
    demonstrating a need and verifying deployment-specific limits.

## What a family would see

A volunteer updates a parish connector to query a new host and send a
given name in addition to a surname. Before activation show the old and
new destinations, fields, reasons and affected projects without exposing
private search values to the administrator. Keep the update inactive until
reviewed. A user's existing grant for the original destination cannot
authorize the new one. If the old route stops working, offer a manual
search and keep existing citations readable.

Separate technical changes from changes in meaning. A field called
“date” may switch from event date to registration date without changing
its type. A contributor should supply a cited field definition and example
where those dates differ. Flag inconsistent semantics for review even
when structural validation succeeds.

## Deployment implications

| Option | Docker | Cloudflare |
| --- | --- | --- |
| Data packages and bounded mappings | Test in application runtime | Test the same fixtures under Worker CPU, storage and request limits |
| Third-party executable transforms | Evaluate a separate constrained worker | Standard [Workers Wasm](https://developers.cloudflare.com/workers/runtime-apis/webassembly/) requires precompiled modules. Do not assume runtime installation of uploaded binaries. |
| Optional isolated code service | Family-controlled worker or companion | [Dynamic Workers](https://developers.cloudflare.com/dynamic-workers/getting-started/) expose binding and network controls and [require Workers Paid](https://developers.cloudflare.com/dynamic-workers/pricing/). Exclude from the free baseline. |

## Small mapping exercise

An in-memory JavaScript exercise supplied a fictional record with surname
Éloi and county code 01. The mapping preserved both strings and reported
number and note as unmapped. The simulated connector supported surname
and county, so year was reported unsupported. A changed destination and
an extra outgoing first-name field required review. A different contract
version and missing last_name input stopped mapping. Removing the
destination, field, version or required-input guard separately let its
case through. This exercised supplied rules only. It did not validate a
manifest parser, isolation boundary, extension runtime or provider.

## Suggested evaluation sequence

- First compare a local Nashville catalog with a synthetic public-index
  mapping. A Lane query outside an A–B index should produce a film lead.
  An unsupported year must remain visible. Verify the same outcome in MCP
  and the UI. Remove the mapping and read the permitted citation offline.
- Then ask an independent contributor to adapt a second fixture without
  editing application code. Test an incompatible upgrade, publisher change,
  revoked credential, interrupted refresh and migration between deployments.
- Evaluate an opt-in registry, browser companion and executable transforms
  separately. Require a concrete integration that simpler routes cannot
  support. Package format and framework remain open. [Release scope](0076-release-review.md#3-bound-the-first-release-by-capability) makes data-only catalogs and playbooks conditional and defers connectors.
