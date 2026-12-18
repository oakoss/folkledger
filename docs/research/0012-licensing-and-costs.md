# Licensing and operating costs

- Status: Research recommendation
- Related: [Provider rights](../adrs/0002-provider-data.md) and
  [independent installations](../adrs/0007-family-collaboration.md)

## License choice

Recommend Apache-2.0 for original software and accompanying project
documentation. The goal is a free application that families can use,
modify, and host without asking permission. The
[Open Source Definition](https://opensource.org/osd) allows commercial
use. The project can remain free even if someone offers paid hosting.

| License | Consequence for someone building on the project |
| --- | --- |
| [Apache-2.0](https://www.apache.org/licenses/LICENSE-2.0) | Permits proprietary modifications and includes an express contributor patent license. Redistribution requires the license, notices of changed files, and applicable attribution notices. |
| [MIT](https://opensource.org/license/mit) | Short permissive terms. Preserve copyright and permission notices in copies or substantial portions. |
| [AGPL-3.0](https://opensource.org/license/agpl-v3) | Section 13 requires a modified network-interactive version to offer its corresponding source to users interacting remotely. Choose this if hosted modifications should remain available to those users. |

Keep imported trees, family media, research, and provider material outside
the project's license grant. Review dependencies and bundled assets before
distribution. Do not bundle provider credentials or assume a software
license grants [FamilySearch access](0003-familysearch.md).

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

Treat Cloudflare as an optional deployment target. [D1 Free](https://developers.cloudflare.com/d1/platform/pricing/)
can stop serving queries at daily limits. [R2 Standard](https://developers.cloudflare.com/r2/pricing/)
can incur charges beyond its free allowance. Keep metered media storage
opt-in. Verify representative import, search, media, and backup workloads
before promising a zero-cost hosted deployment.

The license, release process, and hosting defaults remain open.
