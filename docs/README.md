# Folkledger research and architecture

This project is in research and architecture. The aim is a free, self-hosted application where a researcher can ask an assistant to investigate a family history question, inspect the evidence, and decide what belongs in their tree. The [distribution license](research/0012-licensing-and-costs.md) remains open, including how to reconcile the open-source goal with the proposed restriction on monetization.

The [verification audit](verification.md) distinguishes experiments, documented
behavior, incomplete checks, failed assumptions and external dependencies
across all research notes and accepted decisions. See the
[source and version review](evidence-review.md), [repeatable checks](replays.md)
and [acceptance tests by requirement](acceptance.md). No release milestone
has been demonstrated.

For changes to Folkledger, start with the [development guides](development/README.md).
They walk through the Reed case from route to database to review.
The [contributor guide](../CONTRIBUTING.md) covers getting started.
See the [adopted contributor practices](freshbos.md#adopted-contributor-practices)
for scaffold checks and publication deadlines.

## Product direction

**Folkledger** uses the [Heritage visual identity](adrs/0028-design-system.md#folkledger-identity).
The oak grows from an open book, pairing family history with the records
behind it.

- Make the research workflow available through scoped MCP tools in every stable build. Operators can disable MCP. Researchers can work without AI or use their own keys for optional embedded AI.
- Support independent Docker and Cloudflare installations. Prefer no runtime dependency on Oakoss infrastructure and aim for no additional monthly cost.
- Keep the research database independent of external trees. FamilySearch is the first synchronization target. Access remains unconfirmed.
- Use synthetic records for development. Keep credentials, private genealogy, and real provider responses out of project documentation.

## Architecture decisions

| Record | Decision |
| --- | --- |
| [0001](adrs/0001-research-and-review.md) | Organize research by question and require separate decisions for accepting and publishing conclusions. |
| [0002](adrs/0002-provider-data.md) | Track permitted uses by origin and compare local and remote changes against a common baseline. |
| [0003](adrs/0003-reversible-identity.md) | Treat identity as a reversible conclusion and preserve later work when correcting a match. |
| [0004](adrs/0004-historical-context.md) | Preserve historical names, dates, calendars, places, and event roles through research and exchange. |
| [0005](adrs/0005-temple-workflows.md) | Support optional temple preparation through independent research and a human handoff to FamilySearch. |
| [0006](adrs/0006-relationships-and-kinship.md) | Preserve relationship evidence and independent paths. Share contributions without requiring a tree merge. |
| [0007](adrs/0007-family-collaboration.md) | Share selected research across independent trees and distinguish assistance from direct contributions. |
| [0008](adrs/0008-authorization-and-privacy.md) | Enforce purpose-specific access and privacy throughout research and phase ASVS verification through Level 3. |
| [0009](adrs/0009-recovery-and-succession.md) | Separate decryption, recovery, and succession. Make ordinary mistakes reversible and respect erasure. |
| [0010](adrs/0010-portability-and-preservation.md) | Make imports reversible, disclose exchange losses, and preserve readable research independently of the application. |
| [0011](adrs/0011-phased-security.md) | Verify security in phases as exposure grows, from personal use to optional public access. |
| [0012](adrs/0012-operational-diagnostics.md) | Diagnose failures and monitor health and spending without exposing family research. |
| [0013](adrs/0013-durable-execution.md) | Resume authorized work safely across interruptions and introduce execution infrastructure in phases. |
| [0014](adrs/0014-search-and-retrieval.md) | Protect evidence search, include optional semantic and hybrid search at launch and adopt the Four Families reference scenario. |
| [0015](adrs/0015-research-planning.md) | Keep research plans, evidence and handoffs usable by people and authorized assistants across sessions. |
| [0016](adrs/0016-agent-verification.md) | Coordinate bounded assignments and distinguish fresh review from independent evidence. |
| [0017](adrs/0017-archival-discovery.md) | Discover archival material, acquire permitted sources and report exactly what was inspected. |
| [0018](adrs/0018-community-extensions.md) | Support community integrations while preserving private research, independent hosting and safe removal. |
| [0019](adrs/0019-document-intelligence.md) | Preserve original readings, layout and evidence anchors through transcription, translation, extraction and review. |
| [0020](adrs/0020-fan-cluster-research.md) | Investigate historical associations, test uncertain identities and explain indirect proof without inventing kinship. |
| [0021](adrs/0021-family-oral-history.md) | Preserve family testimony under narrator control and verify recovery by the next generation. |
| [0022](adrs/0022-historical-geography.md) | Use dated geography to test movement, trace land interests and locate records. |
| [0023](adrs/0023-family-storytelling.md) | Connect stories to evidence while preserving perspectives, editorial control and audience permissions. |
| [0024](adrs/0024-family-media.md) | Preserve family media, work offline and manage transfers across devices and providers. |
| [0025](adrs/0025-genetic-genealogy.md) | Protect optional genetic research and explain data use across the application. |
| [0026](adrs/0026-citations-and-reporting.md) | Trace claims to inspected evidence, reuse citations safely and preserve correctable research reports. |
| [0027](adrs/0027-genealogy-ux.md) | Make family exploration direct and research resumable with oakoss/ui, a shadcn React Aria fallback and TanStack Hotkeys. |
| [0028](adrs/0028-design-system.md) | Design in Doop, verify behavior in Storybook and preserve meaning across views and in print. |
| [0029](adrs/0029-ai-interaction.md) | Keep AI assistance in context and human decisions specific across people, agents and devices. |
| [0030](adrs/0030-onboarding.md) | Help people find, learn and repeat tasks through navigation, command search and optional guidance. |
| [0031](adrs/0031-multilingual-access.md) | Preserve evidence across languages, time zones and accessible views. |
| [0032](adrs/0032-family-communications.md) | Keep family communication private and account recovery available across delivery failures. |
| [0033](adrs/0033-better-auth.md) | Use Better Auth for authentication while retaining application control over family access. |
| [0034](adrs/0034-account-access.md) | Keep account access, revocation and shared limits database-backed with Redis optional. |
| [0035](adrs/0035-drizzle.md) | Use Drizzle ORM and Kit 1.0.0-rc.6 with Better Auth Relations v2. |
| [0036](adrs/0036-database-architecture.md) | Preserve evidence, tree isolation and access across database upgrades, retries and restores. |
| [0037](adrs/0037-offline-sync.md) | Preserve offline edits and conflicting evidence, isolate device access and keep diagnostics private. |
| [0038](adrs/0038-api-architecture.md) | Share research operations across Start, HTTP, MCP and optional WebMCP with caller-specific access and strict contracts. |
| [0039](adrs/0039-developer-workflow.md) | Combine the landing page and workspace in apps/web and share portable rules across four workspace units. |
| [0040](adrs/0040-testing-and-preferences.md) | Verify protected workflows, use typed Paraglide messages and expose independent regional settings. |
| [0041](adrs/0041-deployment-and-recovery.md) | Use cf for Cloudflare, support independent Docker Compose installs and verify recovery before reopening access. |
| [0042](adrs/0042-ai-execution.md) | Run consented research through scoped providers and optional personal agents with explicit funding and human review. |
| [0043](adrs/0043-validation-and-hydration.md) | Use ArkType, restrict browser imports and responses, and preserve consistent initial rendering. |
| [0044](adrs/0044-state-management.md) | Give each workspace value one owner and protect drafts, navigation and access across tree changes. |
| [0045](adrs/0045-application-services.md) | Classify shared operations as queries, commands or workflows and protect approvals, commits and retries. |
| [0046](adrs/0046-first-release.md) | Progress from personal alpha through private family beta to an independently installable stable release. |
| [0047](adrs/0047-product-experience.md) | Apply 22 product experience principles to everyday research, collaboration and recovery. |
| [0048](adrs/0048-product-defaults.md) | Apply 42 product defaults, technical directions, safeguards and release rules. Preserve useful work during outages. |

## Research

| Note | Question |
| --- | --- |
| [0084 · Naming and identity](research/0084-name-screen.md) | How did the identity studies lead to Folkledger and the Heritage mark? |
| [0083 · Doop trial](research/0083-doop-trial.md) | What did the editor comparison establish, and what remains unverified about [Proxmox recovery](research/0083-doop-trial.md#recovery-rehearsal)? |
| [0082 · Penpot trial](research/0082-penpot-trial.md) | How do local Penpot and OpenPencil compare on shared designs, MCP reliability, responsive layouts and recovery? |
| [0081 · OpenPencil trial](research/0081-openpencil-trial.md) | Did shared component updates survive reopening, could MCP select the right person at scale, and did the offline Linux restore preserve Arabic text? |
| [0080 · Penpot and OpenPencil](research/0080-design-tools.md) | Which design workflow fits the twelve wireframes, Codex usage and local review? |
| [0079 · User journeys](research/0079-user-journeys.md) | How do twelve proposed [interactive wireframes](research/0079-wireframes.html) handle conflicting evidence, family contributions and interrupted work? |
| [0078 · Genealogy workflow comparison](research/0078-genealogy-workflows.md) | How do features, community requests, mobile workflows and AI inform the accepted experience principles? |
| [0077 · Genealogy product comparison](research/0077-genealogy-comparison.md) | What do 35 genealogy products offer, where do researchers struggle and which family workflows should we test? |
| [0076 · Private release review](research/0076-release-review.md) | Which records survive corrections, which features ship, what might hosting cost and how will each decision be checked? |
| [0075 · First release](research/0075-first-release.md) | Can a family investigate a disputed claim, correct an identity and hand off the evidence without exposing private work? |
| [0074 · Service trials](research/0074-service-trials.md) | How do typed results, middleware, Drizzle, outbox consumers, caching and import checks behave under failure? |
| [0073 · Application services](research/0073-application-services.md) | How can multiple callers safely propose one correction and schedule follow-up work only when the change commits? |
| [0072 · Router and workspace state](research/0072-router-and-workspace-state.md) | Which filters belong in URLs, and how do live views behave at scale and across workspace changes? |
| [0071 · State management](research/0071-state-management.md) | Which layer owns each value, and how do two trees stay isolated while drafts remain recoverable? |
| [0070 · Start imports and hydration](research/0070-start-imports-and-hydration.md) | Can shared packages expose server code or data, and how do we hydrate a personalized page consistently? |
| [0069 · Validator integrations](research/0069-validator-integrations.md) | How do precompiled ArkType, Zod 4 and Zod Mini behave in a Start form, a standalone Worker and server integrations? |
| [0068 · Personal agent trials](research/0068-personal-agent-trials.md) | Which parts of TanStack Harness can we reuse, how do we isolate and update agents, and which runtimes can enforce a spending limit? |
| [0067 · ArkType and Zod 4](research/0067-validator-comparison.md) | Which validator best fits Drizzle, authentication, TanStack, Workers and localized errors? |
| [0066 · AI execution](research/0066-ai-execution.md) | Which providers and hosts can run a job within the user's permissions and budget? [Accepted release scope](research/0066-ai-execution.md#accepted-release-scope), [personal agents](research/0066-ai-execution.md#personal-research-agent) and [ChatGPT eligibility](research/0066-ai-execution.md#chatgpt-plan-eligibility-and-background-work) |
| [0065 · Cloudflare tooling](research/0065-cloudflare-tooling.md) | How should cf, Wrangler and Alchemy v2 handle fresh installs, migrations and upgrades? |
| [0064 · Distribution and recovery](research/0064-distribution-and-recovery.md) | How can families provision, upgrade and recover a verified release independently? |
| [0063 · Deployment and recovery](research/0063-deployment-and-recovery.md) | How can one family deploy on Workers or Docker and recover on another host without restoring revoked access? |
| [0062 · Testing trials](research/0062-testing-trials.md) | Which tests catch a broken permission rule, shared state and invalid translation inputs? [Open follow-up on Oracles and Redact](research/0062-testing-trials.md#oracles-and-redact) |
| [0061 · Message libraries](research/0061-message-libraries.md) | How do Paraglide and Lingui support [regional preferences](research/0061-message-libraries.md#account-menu-and-regional-preferences), RTL, type safety and translated approvals? |
| [0060 · Testing architecture](research/0060-testing-architecture.md) | Which automated checks and human reviews protect evidence, privacy and recovery? |
| [0059 · Feature modules](research/0059-feature-modules.md) | How can the web app and core share evidence rules, and which Finance Tracker libraries fit? |
| [0058 · Finance Tracker](research/0058-finance-tracker.md) | Which existing layout, import, access and testing patterns fit the genealogy workspace? |
| [0057 · Workspace boundaries](research/0057-workspace-boundaries.md) | Which package boundaries protect portable genealogy rules, and which tools catch violations? |
| [0056 · Developer workflow](research/0056-developer-workflow.md) | How can pnpm and mise reproduce the same checks while keeping private server code out of browser bundles? |
| [0055 · API contracts](research/0055-api-contracts.md) | Which Drizzle and ArkType schemas can Start, OpenAPI and MCP safely share? |
| [0054 · API architecture](research/0054-api-architecture.md) | How can Start, offline clients, MCP and WebMCP share operations while respecting different grants? |
| [0053 · Offline trials](research/0053-offline-trials.md) | What survives closing two offline tabs, and which sync options fit private family hosting? |
| [0052 · Offline research](research/0052-offline-sync.md) | How can TanStack DB support disconnected research, safe retries and competing evidence? |
| [0051 · Performance and privacy](research/0051-database-performance-and-privacy.md) | Which Drizzle and Better Auth optimizations preserve immediate revocation and minimize private data? |
| [0050 · Database trials](research/0050-database-trials.md) | Which queries, migration paths and retry rules preserve family scope and reduce database work? |
| [0049 · Database architecture](research/0049-database-architecture.md) | Can D1, SQLite and PostgreSQL preserve the same evidence, permissions and recovery behavior across upgrades? |
| [0048 · Authentication integration](research/0048-authentication-integration.md) | How can relatives change devices, use household sign-in and delegate research without sharing credentials? |
| [0047 · Account access](research/0047-account-access.md) | Can an invited relative sign in and recover access without accidentally linking identities or bypassing review? |
| [0046 · Communication delivery](research/0046-communication-delivery.md) | How can account mail, family discussions and device alerts survive delays and permission changes? |
| [0045 · Family communications](research/0045-family-communications.md) | Which family updates need attention, who may receive them and how can a missed message be recovered? |
| [0044 · Time and localization](research/0044-time-and-localization.md) | Which clock governs a schedule, an offline edit or a historical record across languages and devices? |
| [0043 · Multilingual access](research/0043-multilingual-access.md) | Can people using different languages and assistive technology inspect the same evidence and uncertainty? |
| [0042 · Guided discovery](research/0042-guided-discovery.md) | Can a person find an action in everyday language, learn its location and repeat it safely? |
| [0041 · Onboarding and discovery](research/0041-onboarding.md) | Can people complete a useful first task and find it again without guidance? |
| [0040 · Contextual AI](research/0040-contextual-ai.md) | Can someone explain a selected passage, inspect its context and explore alternatives without unintended disclosure? |
| [0039 · AI interaction and review](research/0039-ai-interaction.md) | Can people direct an assistant, verify findings and authorize only the intended action? |
| [0038 · Design review](research/0038-design-review.md) | Can readers follow a family path, compare dense evidence and retain context as the interface changes? |
| [0037 · Browser assistance](research/0037-browser-assistance.md) | Can a browser assistant guide a user without inheriting access to private family research? |
| [0036 · Design system](research/0036-design-system.md) | How should names, photographs, evidence and actions read across devices and themes? |
| [0035 · Discoverability and accessibility](research/0035-ux-discoverability.md) | Can relatives find unfamiliar actions and experienced researchers repeat them efficiently? |
| [0034 · Genealogy UX](research/0034-genealogy-ux.md) | Can relatives explore family and researchers inspect evidence without losing context? |
| [0033 · Citation template licensing](research/0033-citation-template-licensing.md) | Which forms, styles, translations and rendering tools can we redistribute? |
| [0032 · Citation tools](research/0032-citation-tools.md) | How do five tools handle templates, shared edits, reports and exchange losses? |
| [0031 · Citations and reporting](research/0031-citations-and-reporting.md) | Can a reader retrace each claim and resume unfinished research? |
| [0030 · DNA providers](research/0030-dna-providers.md) | Which DNA services allow investigative matching, and what rights accompany an export? |
| [0029 · Genetic genealogy](research/0029-genetic-genealogy.md) | What can DNA matches and shared segments establish, and who may see the evidence? |
| [0028 · Media integrations](research/0028-media-integrations.md) | How can families reuse a gallery or choose local or hosted storage without losing evidence or control of costs? |
| [0027 · Family media](research/0027-family-media.md) | Can a family identify a photograph, preserve its original context and recover a permitted collection offline? |
| [0026 · Family storytelling](research/0026-family-storytelling.md) | What happened in the community, and what evidence connects it to this family? |
| [0025 · Historical geography](research/0025-historical-geography.md) | Did the family move, did the jurisdiction change, and where should we look for the next record? |
| [0024 · Family oral history](research/0024-family-oral-history.md) | How can relatives tell, review and pass on stories while controlling who can hear or reuse them? |
| [0023 · FAN and cluster research](research/0023-fan-cluster-research.md) | Which historical associations help distinguish namesakes, and what can indirect evidence establish? |
| [0022 · Document intelligence](research/0022-document-intelligence.md) | How can we read, translate and extract claims while preserving the original words and their position on the page? |
| [0021 · Community extensions](research/0021-community-extensions.md) | How can volunteers add sources without exposing private research or requiring a central service? |
| [0020 · Archival discovery](research/0020-archival-discovery.md) | Could a search have found the person, what was inspected and which repository should we try next? |
| [0019 · Agent verification](research/0019-agent-verification.md) | When does an additional researcher improve a conclusion, and how can we test that fairly? |
| [0018 · Research planning](research/0018-research-planning.md) | How can an investigation adapt, remember its evidence and resume safely with another researcher or assistant? |
| [0017 · Search and retrieval](research/0017-search-and-retrieval.md) | Initial release includes optional semantic retrieval and hybrid search. How do we protect privacy and distinguish relevance from proof? |
| [0016 · Background jobs](research/0016-durable-execution.md) | How can work resume safely after an interruption without duplicate changes, unauthorized access, or repeat charges? |
| [0015 · Logging and observability](research/0015-logging.md) | How can we diagnose failures, recover safely, and monitor health and costs without exposing family records? |
| [0014 · Portability and preservation](research/0014-portability-and-preservation.md) | What survives exchange with another program, and how can a family read its research decades later? |
| [0013 · Encryption and succession](research/0013-encryption-and-succession.md) | Who can decrypt a record after a device loss, revoked invitation, server move, or death? |
| [0012 · Licensing and costs](research/0012-licensing-and-costs.md) | How can the project stay open source and free to use without a maintainer-funded service? |
| [0011 · Authorization and privacy](research/0011-authorization-and-privacy.md) | Which parts of a family record can a person, helper, or agent use for a particular purpose? |
| [0010 · Family collaboration](research/0010-family-collaboration.md) | How can relatives exchange selected work across installations and keep independent conclusions? |
| [0009 · Relationships and kinship](research/0009-relationships-and-kinship.md) | Which paths explain a family connection, and what can a household record establish? |
| [0008 · Temple and family history](research/0008-temple-and-family-history.md) | How can a researcher verify a family connection before continuing in FamilySearch? |
| [0007 · Historical context](research/0007-historical-context.md) | How do we compare names, dates, calendars, and places without rewriting the source? |
| [0006 · Identity resolution](research/0006-identity-resolution.md) | How can we correct a mistaken match without losing later edits? |
| [0005 · Subscription-backed research](research/0005-subscription-backed-research.md) | What can run after the desktop app closes? |
| [0004 · Provenance and privacy](research/0004-provenance-and-privacy.md) | Which information can a person, assistant, or provider receive? |
| [0003 · FamilySearch](research/0003-familysearch.md) | What separate approvals apply to tree access, AI, and temple ordinances? |
| [0002 · Genealogy models](research/0002-genealogy-models.md) | How can we preserve what a record says when an identity match changes? |
| [0001 · Genealogical Proof Standard](research/0001-genealogical-proof-standard.md) | What makes a proposed conclusion ready for review? |

## Research roadmap

The local project directory is `folkledger`. Use the existing `GEN`
tracker key for issues and commit references.
The [first release](adrs/0046-first-release.md) defines scope and milestones.
The following questions guide research and implementation sequencing.

### First development milestone

**One researcher can correct and resume a fictional investigation.**
This is the first implementation of
[demonstration A](research/0075-first-release.md#12-sequence-delivery-by-demonstrated-outcomes).
The owner approved the [Reed case and review responsibilities](specs/reed.md).
The Reed backlog in tm starts at GEN-6. Use the [specification baseline](specs/README.md)
and the issue's prerequisites when picking up work. GEN-7 covers the
workspace and GEN-8 covers independent fictional inputs.
No application build has passed these checks. Keep Doop fictional-only.

1. Ask whether M. Reed owned a Nashville store in 1904. Attach a synthetic
   directory scan (page 118) and its index (entry 17). Record rights,
   original wording, date, language and uncertainty. Cite both locators
   and count one underlying entry. Follow each citation back to the
   fragment. Replacing the scan must flag the reading for review.
2. Correct “Mary Reed” to “M. Reed” on the transcription. Keep the prior
   revision, the reason and the index's expansion. Separately link the
   clerk to the wrong Reid household, add a later edit, preview the
   consequences and undo the link. Preserve both people and independent
   work. Hold ambiguous edits for review. Use the
   [Reed and Reid rows](research/0076-release-review.md#2-rehearse-a-correction-and-a-revocation)
   for expected results. Check the Bell census wording separately.
3. Print the cited clerk reading and search log. Record that the license
   register was unavailable. Leave identity and ownership unresolved.
   Close the session,
   reopen the question without chat history and resume the license
   register search by business name and address.

**Review responsibilities.** Codex runs the
[first build checks](verification.md#scaffold) and records revisions,
host results, failed controls and a sample report. The project owner
repeats the correction and resumption, checks the printout against the
scan and signs off on A. Record the reviewer and any outstanding limits.
Later demonstration owners remain open.

Start with one local operator, generated files and disposable test
identities. Use a second synthetic tree to test isolation. Keep external
providers, family invitations and paid services off. Passing this exercise
does not authorize protected personal use. First verify passkeys, MFA,
access controls, independent recovery and encrypted restore under the
[personal deployment criteria](adrs/0011-phased-security.md).

### Current research checklist

Plan Reed from the [24 accepted decisions](dependencies.md#accepted-decisions)
and [46 pinned packages](dependencies.md#reed-versions-and-ownership).
Start with the [build and authorization checks](verification.md#scaffold).
The [package register](dependencies.csv) and [Freshbos comparison](freshbos.md)
preserve the research behind these choices.

Start with the [verification priorities](verification.md#priority-and-release-boundaries).
Use the [accepted workspace direction](adrs/0028-design-system.md#everyday-workspace)
and [six-screen Bell prototype](research/0083-doop-trial.md#interactive-bell-prototype)
as the design reference. Use [Tabler alone](adrs/0028-design-system.md#interface-icons)
for application and Oakoss UI icons. Both [six-screen reviews](research/0083-doop-trial.md#six-screen-review-comparison)
informed the [revised prototype](research/0083-doop-trial.md#applying-both-reviews).
The [first visit session](research/0083-doop-trial.md#first-visit-session-pending)
is ready for an unfamiliar participant.
Use the [Oakoss component inventory](oakoss-ui.md#component-inventory)
and [consumer trial](oakoss-ui.md#consumer-trial) to implement the
[form readiness decisions](adrs/0043-validation-and-hydration.md#form-readiness)
and plan the [five checks deferred to implementation](oakoss-ui.md#implementation-checks).
Follow
the [Doop decision](adrs/0028-design-system.md#design-editor) and
[Bell component workflow](verification.md#design).
Use the [approved Folkledger artwork](adrs/0028-design-system.md#folkledger-identity).
Check [recognition, print and installed icons](research/0084-name-screen.md#folkledger-study-06)
and follow up on [market clearance](research/0084-name-screen.md#folkledger-follow-up).
Use the [first milestone](#first-development-milestone) to sequence work.
Scaffolding still needs separate authorization.
Keep the [public access review](verification.md#public-access) separate from
the first stable self-hosted release.

Proposed order. [AI execution](adrs/0042-ai-execution.md) and
[validation and hydration](adrs/0043-validation-and-hydration.md) are
accepted with deployment verification outstanding.
The [34 state management decisions](adrs/0044-state-management.md) are accepted.
Test tree switching, late results, accessible filtering and draft recovery
in the first investigation.
The [30 application service decisions and classification](adrs/0045-application-services.md)
are accepted. Trace one correction through the web app, an agent and offline
replay. Check what each caller can see and do after access changes.

1. **Verify the [accepted release scope](adrs/0046-first-release.md).**
   Evaluate the [22 experience principles](adrs/0047-product-experience.md)
   with the [proposed journeys and wireframes](research/0079-user-journeys.md)
   before testing assisted research.
   Start with the Bell wireframes and the manual Reed store investigation.
   Use the [product brief](../PRODUCT.md) and [comparison brief](research/0079-user-journeys.md#direction-for-the-next-trial).
   Trace a mistaken identity and revoked access through records, citations
   and reports. Compare MCP at demonstration D. Exercise an unattended
   job only after its host and provider checks. Before family invitations,
   repeat the identity and privacy cases from GEN-2 and GEN-3 against
   demonstration B. The design reviews alone cannot establish readiness.
2. **Set provider and distribution boundaries.** Resolve the
   [license](research/0012-licensing-and-costs.md#before-accepting-contributions-or-distributing-builds)
   before distributing a build or accepting an outside contribution,
   whichever comes first. Review professional use,
   [FamilySearch permissions](research/0003-familysearch.md) and
   [ChatGPT eligibility](research/0066-ai-execution.md#chatgpt-plan-eligibility-and-background-work)
   independently. Compare TanStack AI adapters for local models, BYOK
   and official subscription clients. Verify consent, data retention,
   minor and living-person protections, tool limits and who pays.
3. **Test one personal agent.** Follow the [handoff proposal](research/0066-ai-execution.md#personal-research-agent)
   from pairing to a cited draft on a dedicated VM. Compare an existing
   runtime with a small companion service. Check isolation, updates,
   hardware use, denial of job access to the NAS, cancellation and recovery with
   the desktop off. Start locally. GEN-1 separately requires a verified
   Codex CLI subscription limit with no paid fallback.
4. **Check connectivity options.** Measure idle cost and wake-up latency
   for polling and WebSockets. Compare T3 Code pairing and reconnects,
   private access through Tailscale, Headscale, NetBird or WireGuard,
   Cloudflare Zero Trust and the [Tunnel option](research/0066-ai-execution.md#personal-research-agent). Keep independent installations
   possible. Defer multiple hosts until one agent is reliable.
5. **Verify [validation and hydration](adrs/0043-validation-and-hydration.md) on Workers and Docker.**
   Some local builds passed. The [register](verification.md#verification-register)
   also records type-check failures and exposure risks. Before release, check deployed behavior,
   spoken feedback, regional editing and recovery of real draft revisions.
   Check [Start import boundaries and hydration](research/0070-start-imports-and-hydration.md)
   alongside the validator build, especially shared exports and loader data.
6. **Verify release readiness.** Exercise offline revocation, interrupted
   uploads, archive round trips, install costs, restore across hosts and
   [deploy-time migration recovery](research/0050-database-trials.md).
   Interrupt an upgrade, retry safely and reject
   [same-name SQL drift](research/0049-database-architecture.md#gen-4-migration-findings).
   Evaluate Oracles against the permission and retry tests. Revisit
   Redact after measuring React accessibility and tree responsiveness.

### Questions by research area

| Track | Question |
| --- | --- |
| Identity and revisions | If a census entry belongs to a different namesake, which conclusions survive reversing the match? |
| Historical records | How do names, dates, jurisdictions, households, and relationships retain their historical context? |
| Exchange and preservation | Which versions and applications preserve each feature in round-trip tests? Can a successor verify and read an archive offline? |
| Privacy and collaboration | Which defaults protect living relatives across shared trees, derived views, and AI clients? |
| Agent execution | Can an isolated worker resume with the desktop closed and stop at the plan limit without spending credits or disclosing restricted data? |
| Research planning | Can a bounded planner find contrary evidence across branches and hand off an interrupted investigation as reliably as a human checklist? |
| Agent verification | Does independent review catch more false links than an equally funded deeper search by one assistant? |
| AI interaction and agent experience | Can a person or agent resume a question, recognize uncertainty and stop safely when approval changes? |
| Learning and personalization | Can someone learn one unfamiliar task without disrupting familiar work or exposing private material? |
| Multilingual access | Can family members change language, script or navigation method without changing the underlying evidence? |
| Family communications | Can relatives follow changes, discuss evidence and manage delivery without exposing private work? |
| Account access | Can all sign-in routes, server functions and recovery paths enforce the same protections across hosts? |
| Archival discovery | Can a researcher follow a catalog lead through restricted or offline access without overstating search coverage? |
| Extensibility | Can an independent contributor add a source, preserve exact search constraints and remove it without losing permitted research? |
| Document intelligence | Which local processors reduce review time without assigning a name, date or relationship to the wrong person? |
| Cluster research | Can we find useful leads through associates while exposing circular reasoning, copied sources and uncertain identities? |
| Oral history | Can the next generation recover an authorized family edition offline without exposing a restricted passage? |
| Historical geography | Can a fixed address change parishes without creating an ancestral journey? |
| Family storytelling | Can a reader distinguish a relative's memory, a documented event and an author's interpretation? |
| Family media | Can two relatives disagree about a photograph without losing either account or exposing a private copy? |
| Genetic genealogy | Can a researcher distinguish shared matches from triangulation without revealing private relationships? |
| Transparency | Can each person understand and verify data use without discovering other people's private research? |
| Citations and reporting | Can reviewers verify the exact reading, challenge the argument and share an accurate account of the work? |
| Background execution | How much work fits in one step on Docker and Cloudflare, and where does a separate worker become necessary? |
| Search and retrieval | Can we isolate ranking, restore indexes and improve evidence discovery beyond keyword search within a family's budget? |
| Navigation and tree views | Can relatives find contributions, follow different family paths and return to unfinished research across devices? |
| Design system | Can a reader recognize the same person, follow a relationship and evaluate uncertainty at every screen size? |
| Review experience | How can a researcher inspect evidence and approve a specific change through an accessible interface? |
| Offline research | Can two devices preserve independent evidence through lost connectivity, revoked access and interrupted uploads? |
| Application services | Can Start, HTTP and MCP preserve scoped results and safe retries across upgrades? How should provider changes reconcile? |
| Developer workflow | Can a clean checkout run the same synthetic family workflow on Workers and Node without private dependencies or credentials? |
| Quality assurance | Can the same two-relative scenario detect an omitted permission check, lost evidence and an incorrect translated approval across hosts? |
| Storage and deployment | Can a new owner complete private setup and later resume an interrupted upgrade without replacing existing storage? |
| Recovery | Can a researcher restore a Cloudflare installation on Docker without losing permitted research or access controls? |

## Adding documentation

Use the next four-digit number and a short kebab-case name within each directory. Link new records here. Research notes capture findings, sources, and open questions. Architecture decision records (ADRs) explain choices and consequences. A research recommendation stays open until explicitly accepted.
