# Architecture decisions

Each record explains a choice and its consequences. See the
[specifications](../specs/README.md) for required behavior and the
[acceptance map](../specs/acceptance.md) for the checks.

| Record | Decision |
| --- | --- |
| [0001](0001-research-and-review.md) | Organize research by question and require separate decisions for accepting and publishing conclusions. |
| [0002](0002-provider-data.md) | Track permitted uses by origin and compare local and remote changes against a common baseline. |
| [0003](0003-reversible-identity.md) | Treat identity as a reversible conclusion and preserve later work when correcting a match. |
| [0004](0004-historical-context.md) | Preserve historical names, dates, calendars, places, and event roles through research and exchange. |
| [0005](0005-temple-workflows.md) | Support optional temple preparation through independent research and a human handoff to FamilySearch. |
| [0006](0006-relationships-and-kinship.md) | Preserve relationship evidence and independent paths. Share contributions without requiring a tree merge. |
| [0007](0007-family-collaboration.md) | Share selected research across independent trees and distinguish assistance from direct contributions. |
| [0008](0008-authorization-and-privacy.md) | Enforce purpose-specific access and privacy throughout research and phase ASVS verification through Level 3. |
| [0009](0009-recovery-and-succession.md) | Separate decryption, recovery, and succession. Make ordinary mistakes reversible and respect erasure. |
| [0010](0010-portability-and-preservation.md) | Make imports reversible, disclose exchange losses, and preserve readable research independently of the application. |
| [0011](0011-phased-security.md) | Verify security in phases as exposure grows, from personal use to optional public access. |
| [0012](0012-operational-diagnostics.md) | Diagnose failures and monitor health and spending without exposing family research. |
| [0013](0013-durable-execution.md) | Resume authorized work safely across interruptions and introduce execution infrastructure in phases. |
| [0014](0014-search-and-retrieval.md) | Protect evidence search, include optional semantic and hybrid search at launch and adopt the Four Families reference scenario. |
| [0015](0015-research-planning.md) | Keep research plans, evidence and handoffs usable by people and authorized assistants across sessions. |
| [0016](0016-agent-verification.md) | Coordinate bounded assignments and distinguish fresh review from independent evidence. |
| [0017](0017-archival-discovery.md) | Discover archival material, acquire permitted sources and report exactly what was inspected. |
| [0018](0018-community-extensions.md) | Support community integrations while preserving private research, independent hosting and safe removal. |
| [0019](0019-document-intelligence.md) | Preserve original readings, layout and evidence anchors through transcription, translation, extraction and review. |
| [0020](0020-fan-cluster-research.md) | Investigate historical associations, test uncertain identities and explain indirect proof without inventing kinship. |
| [0021](0021-family-oral-history.md) | Preserve family testimony under narrator control and verify recovery by the next generation. |
| [0022](0022-historical-geography.md) | Use dated geography to test movement, trace land interests and locate records. |
| [0023](0023-family-storytelling.md) | Connect stories to evidence while preserving perspectives, editorial control and audience permissions. |
| [0024](0024-family-media.md) | Preserve family media, work offline and manage transfers across devices and providers. |
| [0025](0025-genetic-genealogy.md) | Protect optional genetic research and explain data use across the application. |
| [0026](0026-citations-and-reporting.md) | Trace claims to inspected evidence, reuse citations safely and preserve correctable research reports. |
| [0027](0027-genealogy-ux.md) | Make family exploration direct and research resumable with oakoss/ui, a shadcn React Aria fallback and TanStack Hotkeys. |
| [0028](0028-design-system.md) | Design in Doop, verify behavior in Storybook and preserve meaning across views and in print. |
| [0029](0029-ai-interaction.md) | Keep AI assistance in context and human decisions specific across people, agents and devices. |
| [0030](0030-onboarding.md) | Help people find, learn and repeat tasks through navigation, command search and optional guidance. |
| [0031](0031-multilingual-access.md) | Preserve evidence across languages, time zones and accessible views. |
| [0032](0032-family-communications.md) | Keep family communication private and account recovery available across delivery failures. |
| [0033](0033-better-auth.md) | Use Better Auth for authentication while retaining application control over family access. |
| [0034](0034-account-access.md) | Keep account access, revocation and shared limits database-backed with Redis optional. |
| [0035](0035-drizzle.md) | Use Drizzle ORM and Kit 1.0.0-rc.6 with Better Auth Relations v2. |
| [0036](0036-database-architecture.md) | Preserve evidence, tree isolation and access across database upgrades, retries and restores. |
| [0037](0037-offline-sync.md) | Preserve offline edits and conflicting evidence, isolate device access and keep diagnostics private. |
| [0038](0038-api-architecture.md) | Share research operations across Start, HTTP, MCP and optional WebMCP with caller-specific access and strict contracts. |
| [0039](0039-developer-workflow.md) | Combine the landing page and workspace in apps/web and separate core, contracts, server and database responsibilities. |
| [0040](0040-testing-and-preferences.md) | Verify protected workflows, use typed Paraglide messages and expose independent regional settings. |
| [0041](0041-deployment-and-recovery.md) | Use cf for Cloudflare, support independent Docker Compose installs and verify recovery before reopening access. |
| [0042](0042-ai-execution.md) | Run consented research through scoped providers and optional personal agents with explicit funding and human review. |
| [0043](0043-validation-and-hydration.md) | Use ArkType, restrict browser imports and responses, and preserve consistent initial rendering. |
| [0044](0044-state-management.md) | Give each workspace value one owner and protect drafts, navigation and access across tree changes. |
| [0045](0045-application-services.md) | Classify shared operations as queries, commands or workflows and protect approvals, commits and retries. |
| [0046](0046-first-release.md) | Progress from personal alpha through private family beta to an independently installable stable release. |
| [0047](0047-product-experience.md) | Apply 22 product experience principles to everyday research, collaboration and recovery. |
| [0048](0048-product-defaults.md) | Apply 42 product defaults, technical directions, safeguards and release rules. Preserve useful work during outages. |
