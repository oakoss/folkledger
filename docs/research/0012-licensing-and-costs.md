# Licensing and operating costs

- Added to Git: 2026-12-18
- Status: Research recommendation
- Related: [Provider rights](../adrs/0002-provider-data.md) and
  [independent installations](../adrs/0007-family-collaboration.md). See [extension licensing](../adrs/0018-community-extensions.md) and the [release boundary](../adrs/0046-first-release.md).

## License choice

The maintainer leans toward “prohibiting monetization of the application
itself while allowing reasonable expense recovery and independent
professional services.” Keep self-hosting and modification available.
An enforceable restriction on selling the application
would mean describing the project as source-available. The
[Open Source Definition](https://opensource.org/osd) allows commercial
use. Even a correctly attributed, unmodified open-source copy can be sold.

If restricting commercial use takes priority, evaluate
[PolyForm Noncommercial 1.0.0](https://spdx.org/licenses/PolyForm-Noncommercial-1.0.0.html).
It permits noncommercial use and modification, including personal hobbies
and religious observance without anticipated commercial application.
It allows broad use by specified institutions. Its distribution grant
does not expressly prohibit charging for copies. It requires passing
along specified notices but lacks AGPL's network source offer.
Review resale, paid hosting, professional research, donations, and cost
recovery explicitly before selecting terms.

If maintaining open-source status takes priority, prefer AGPL for the
application, backend, and MCP server. Sections 7 and 10 preclude adding
a binding noncommercial restriction. The AGPL-specific proposals below
apply only to this option.

| License | Consequence for someone building on the project |
| --- | --- |
| [Apache-2.0](https://www.apache.org/licenses/LICENSE-2.0) | Permits proprietary modifications and includes an express contributor patent license. Redistribution requires the license, notices of changed files, and applicable attribution notices. |
| [MIT](https://opensource.org/license/mit) | Short permissive terms. Preserve copyright and permission notices in copies or substantial portions. |
| [AGPL-3.0](https://opensource.org/license/agpl-v3) | Section 13 requires a modified network-interactive version to offer its corresponding source to users interacting remotely. Choose this if hosted modifications should remain available to those users. |

## Genealogy projects compared

| Project | Published terms and practical difference |
| --- | --- |
| [TreeMonk](https://github.com/n1kozor/Tree-Monk/blob/main/LICENSE) | PolyForm Noncommercial 1.0.0 with an introductory statement against resale and paid services. It directs commercial users to seek a separate license. The statement goes beyond the standard text's express distribution wording. |
| [Gramps Web](https://github.com/gramps-project/gramps-web/blob/main/LICENSE) and [API](https://github.com/gramps-project/gramps-web-api/blob/master/LICENSE) | AGPL v3. [Grampshub](https://www.grampshub.com/) sells managed hosting. Source availability and paid access coexist. |
| [webtrees](https://github.com/fisharebest/webtrees) | GPL v3 or later. [GPL section 4](https://opensource.org/license/gpl-3-0) permits charging for copies. |
| [Genea](https://github.com/genea-app/genea-app/blob/main/LICENSE) | MIT permits sale with the required notices. |
| [Family Tree by rzpmaster](https://github.com/rzpmaster/familytree/blob/main/LICENSE) | CC BY-NC-SA 4.0. [Creative Commons](https://creativecommons.org/faq/) advises against using its licenses for software. |
| [Ancestral Quest for Windows](https://ancquest.com/policies/win-eula.htm) | Its end-user agreement restricts charging for unregistered copies and prohibits modification. Too restrictive for community forks. |

[RootsMagic](https://www.rootsmagic.com/RootsMagic) offers a free edition
and a one-time purchase. [Goldie May](https://www.goldiemay.com/terms)
offers a free plan and subscriptions. Those pricing pages alone establish
no right to modify or redistribute the software.

## Policy examples for review

Ask what the customer receives. A genealogist can charge for a cited
research report while using the software internally. A paid login bundled
with a nominal report would still sell access. A family could divide
documented hosting and storage bills without markup. Consider allowing
optional setup, training, and migration on a customer's own installation
when the customer keeps access after the engagement ends.

No reviewed license clearly covers every example. The [Commons Clause](https://commonsclause.com/)
can reach consulting and hosting fees and has no express cost-sharing
exception. The [Elastic License 2.0](https://www.elastic.co/licensing/elastic-license)
restricts qualifying hosted services even without fees. Before selecting
terms, review explicit permissions for family hosting, shared expenses,
and paid labor alongside restrictions on sale, paid access, and paid forks.
Keep application rights separate from restrictions on third-party records.

## Credit and official identity

Keep accurate copyright notices, a visible credits and license page, and
a link to the official free release. Consider narrow additional terms
under [AGPL section 7(b) and (c)](https://opensource.org/license/agpl-v3)
for material whose copyright holders authorize them. These can preserve
reasonable attribution, prohibit misrepresenting origin, and require
reasonable marking of changes. Review the wording before adoption.
Section 13 alone does not require every hosted copy to advertise the
original project or send changes upstream.

Once the project has a name, publish guidance distinguishing official
releases from independently operated services. Allow accurate references
to the project and address misleading claims of endorsement. See the
[USPTO overview](https://www.uspto.gov/trademarks/basics/what-trademark)
for the scope of US trademark rights.

Keep imported trees, family media, research, and provider material outside
the project's license grant. Review dependencies and bundled assets before
distribution. Do not bundle provider credentials or assume a software
license grants [FamilySearch access](0003-familysearch.md).

## Before accepting contributions or distributing builds

Decide the project license before distributing a build or accepting an
outside contribution, whichever comes first.

- Prefer [AGPL-3.0-only](https://spdx.org/licenses/AGPL-3.0-only.html)
  if the project wants to review future license versions before adopting
  them. The “or later” option lets recipients choose a later published
  version.
- Credit the actual authors and copyright holders. A GitHub organization
  name alone does not document ownership. Propose contributions under the
  published project terms without requiring copyright assignment. See
  [GitHub's contribution terms](https://docs.github.com/en/site-policy/github-terms/github-terms-of-service)
  and the [US Copyright Office overview](https://www.copyright.gov/what-is-copyright/).
- Keep the standard license text intact. If adopting section 7 terms,
  state them or point to them in each affected source file. Avoid
  compulsory advertising, exclusive branding, and resale restrictions.
- Ship each downloadable build with access to its matching source,
  build scripts, and installation instructions. Include a visible source
  link for that version. A modified server used remotely by relatives
  can trigger the same source offer as a commercial service. Provide a
  way for operators to publish their modified source separately from
  credentials, local configuration values, and family data. See
  [AGPL sections 1, 2, 6, 7, 13, and 14](https://opensource.org/license/agpl-v3).
- Check dependencies, copied UI components, fonts, and assets for
  redistribution compatibility and required notices. Keep external
  integrations optional. FamilySearch's [review criteria](https://developers.familysearch.org/main/docs/compatibility-review-process)
  flag some open-source distribution models as likely to be rejected.
  Confirm eligibility before committing to an integration.

## Authorship and release verification

Keep the development history that shows human-authored code, revisions,
and creative choices. The [US Copyright Office](https://www.copyright.gov/newsnet/2025/1060.html)
distinguishes human expression in assisted work from prompting alone.
Avoid assuming that every generated element carries enforceable copyright.

Give families one published location for free official downloads. Identify
the official repository, release version, and matching source there.
Consider [immutable releases](https://docs.github.com/en/code-security/concepts/supply-chain-security/immutable-releases)
for archives and [build attestations](https://docs.github.com/en/actions/concepts/security/artifact-attestations)
for container images. These can verify origin. Anyone can redistribute
a genuine build, so verification alone cannot establish endorsement of
a hosting service.

## Proposed cost boundary

Make local use on existing hardware possible with local storage and no
required paid service. Account for power, hardware, and backup capacity.
No maintainer-funded login, mail relay, model proxy, storage, or discovery
service. Support manually delivered invitations and portable exchange.
Keep AI optional and use each operator's own accounts for optional services.

For public releases, [standard GitHub-hosted runners](https://docs.github.com/en/billing/concepts/product-billing/github-actions)
in public repositories and [public packages](https://docs.github.com/en/billing/concepts/product-billing/github-packages)
offer a low-cost distribution route. Avoid larger paid runners and review
retention and billing settings before enabling automation.

Operators can choose either host. Stable verification covers both. [D1 Free](https://developers.cloudflare.com/d1/platform/pricing/)
can stop serving queries at daily limits. [R2 Standard](https://developers.cloudflare.com/r2/pricing/)
can incur charges beyond its free allowance. Keep metered media storage
opt-in. Verify representative import, search, media, and backup workloads
before promising a zero-cost hosted deployment.

## Small invitation-only installation

Keep public registration off. One installation can serve several relatives
with separate accounts. Test two routes with synthetic data.

- For private network access, use existing hardware, local media and
  backups, and a private connection such as [Tailscale Serve](https://tailscale.com/kb/1312/serve).
  The [Personal plan](https://tailscale.com/pricing) covers up to six
  users for noncommercial use. Restrict invitees to the app. Budget for power and backup storage.
- For browser-only access, [protect production and preview URLs](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/)
  with Cloudflare Access and allow only invited addresses. The login
  endpoint is internet-facing. Check [Access seats](https://www.cloudflare.com/plans/zero-trust-services/),
  [Worker CPU limits](https://developers.cloudflare.com/workers/platform/limits/),
  and [D1 database size](https://developers.cloudflare.com/d1/platform/limits/)
  before moving real records.

Keep recurring agent jobs and paid services off initially. Do not share
the owner's inference budget by default. [Workers spending limits](https://developers.cloudflare.com/billing/manage/spend-management/)
do not cap R2 or other products. Test a large import and backup restore
before relying on either route.

The license remains open. Use [A41](../adrs/0041-deployment-and-recovery.md)
for release procedures and hosting defaults.
