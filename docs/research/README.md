# Research

These notes preserve the evidence available at the time of each study.
For current choices, follow the [decision records](../adrs/README.md).
For remaining checks, see the [verification register](../verification/README.md).

The [identifier and logging comparison](comparisons/ids-logging.md)
records local SQLite, D1 and application probes for GEN-47.

The [Freshbos comparison](comparisons/freshbos.md#adopted-contributor-practices)
explains the contributor practices selected for Folkledger. The
[development guides](../development/README.md) describe how to apply them.

| Note | Question |
| --- | --- |
| [0084 · Naming and identity](0084-name-screen.md) | How did the identity studies lead to Folkledger and the Heritage mark? |
| [0083 · Doop trial](0083-doop-trial.md) | What did the editor comparison establish, and what remains unverified about [Proxmox recovery](0083-doop-trial.md#recovery-rehearsal)? |
| [0082 · Penpot trial](0082-penpot-trial.md) | How do local Penpot and OpenPencil compare on shared designs, MCP reliability, responsive layouts and recovery? |
| [0081 · OpenPencil trial](0081-openpencil-trial.md) | Did shared component updates survive reopening, could MCP select the right person at scale, and did the offline Linux restore preserve Arabic text? |
| [0080 · Penpot and OpenPencil](0080-design-tools.md) | Which design workflow fits the twelve wireframes, Codex usage and local review? |
| [0079 · User journeys](0079-user-journeys.md) | How do twelve proposed [interactive wireframes](0079-wireframes.html) handle conflicting evidence, family contributions and interrupted work? |
| [0078 · Genealogy workflow comparison](0078-genealogy-workflows.md) | How do features, community requests, mobile workflows and AI inform the accepted experience principles? |
| [0077 · Genealogy product comparison](0077-genealogy-comparison.md) | What do 35 genealogy products offer, where do researchers struggle and which family workflows should we test? |
| [0076 · Private release review](0076-release-review.md) | Which records survive corrections, which features ship, what might hosting cost and how will each decision be checked? |
| [0075 · First release](0075-first-release.md) | Can a family investigate a disputed claim, correct an identity and hand off the evidence without exposing private work? |
| [0074 · Service trials](0074-service-trials.md) | How do typed results, middleware, Drizzle, outbox consumers, caching and import checks behave under failure? |
| [0073 · Application services](0073-application-services.md) | How can multiple callers safely propose one correction and schedule follow-up work only when the change commits? |
| [0072 · Router and workspace state](0072-router-and-workspace-state.md) | Which filters belong in URLs, and how do live views behave at scale and across workspace changes? |
| [0071 · State management](0071-state-management.md) | Which layer owns each value, and how do two trees stay isolated while drafts remain recoverable? |
| [0070 · Start imports and hydration](0070-start-imports-and-hydration.md) | Can shared packages expose server code or data, and how do we hydrate a personalized page consistently? |
| [0069 · Validator integrations](0069-validator-integrations.md) | How do precompiled ArkType, Zod 4 and Zod Mini behave in a Start form, a standalone Worker and server integrations? |
| [0068 · Personal agent trials](0068-personal-agent-trials.md) | Which parts of TanStack Harness can we reuse, how do we isolate and update agents, and which runtimes can enforce a spending limit? |
| [0067 · ArkType and Zod 4](0067-validator-comparison.md) | Which validator best fits Drizzle, authentication, TanStack, Workers and localized errors? |
| [0066 · AI execution](0066-ai-execution.md) | Which providers and hosts can run a job within the user's permissions and budget? [Accepted release scope](0066-ai-execution.md#accepted-release-scope), [personal agents](0066-ai-execution.md#personal-research-agent) and [ChatGPT eligibility](0066-ai-execution.md#chatgpt-plan-eligibility-and-background-work) |
| [0065 · Cloudflare tooling](0065-cloudflare-tooling.md) | How should cf, Wrangler and Alchemy v2 handle fresh installs, migrations and upgrades? |
| [0064 · Distribution and recovery](0064-distribution-and-recovery.md) | How can families provision, upgrade and recover a verified release independently? |
| [0063 · Deployment and recovery](0063-deployment-and-recovery.md) | How can one family deploy on Workers or Docker and recover on another host without restoring revoked access? |
| [0062 · Testing trials](0062-testing-trials.md) | Which tests catch a broken permission rule, shared state and invalid translation inputs? [Open follow-up on Oracles and Redact](0062-testing-trials.md#oracles-and-redact) |
| [0061 · Message libraries](0061-message-libraries.md) | How do Paraglide and Lingui support [regional preferences](0061-message-libraries.md#account-menu-and-regional-preferences), RTL, type safety and translated approvals? |
| [0060 · Testing architecture](0060-testing-architecture.md) | Which automated checks and human reviews protect evidence, privacy and recovery? |
| [0059 · Feature modules](0059-feature-modules.md) | How can the web app and core share evidence rules, and which Finance Tracker libraries fit? |
| [0058 · Finance Tracker](0058-finance-tracker.md) | Which existing layout, import, access and testing patterns fit the genealogy workspace? |
| [0057 · Workspace boundaries](0057-workspace-boundaries.md) | Which package boundaries protect portable genealogy rules, and which tools catch violations? |
| [0056 · Developer workflow](0056-developer-workflow.md) | How can pnpm and mise reproduce the same checks while keeping private server code out of browser bundles? |
| [0055 · API contracts](0055-api-contracts.md) | Which Drizzle and ArkType schemas can Start, OpenAPI and MCP safely share? |
| [0054 · API architecture](0054-api-architecture.md) | How can Start, offline clients, MCP and WebMCP share operations while respecting different grants? |
| [0053 · Offline trials](0053-offline-trials.md) | What survives closing two offline tabs, and which sync options fit private family hosting? |
| [0052 · Offline research](0052-offline-sync.md) | How can TanStack DB support disconnected research, safe retries and competing evidence? |
| [0051 · Performance and privacy](0051-database-performance-and-privacy.md) | Which Drizzle and Better Auth optimizations preserve immediate revocation and minimize private data? |
| [0050 · Database trials](0050-database-trials.md) | Which queries, migration paths and retry rules preserve family scope and reduce database work? |
| [0049 · Database architecture](0049-database-architecture.md) | Can D1, SQLite and PostgreSQL preserve the same evidence, permissions and recovery behavior across upgrades? |
| [0048 · Authentication integration](0048-authentication-integration.md) | How can relatives change devices, use household sign-in and delegate research without sharing credentials? |
| [0047 · Account access](0047-account-access.md) | Can an invited relative sign in and recover access without accidentally linking identities or bypassing review? |
| [0046 · Communication delivery](0046-communication-delivery.md) | How can account mail, family discussions and device alerts survive delays and permission changes? |
| [0045 · Family communications](0045-family-communications.md) | Which family updates need attention, who may receive them and how can a missed message be recovered? |
| [0044 · Time and localization](0044-time-and-localization.md) | Which clock governs a schedule, an offline edit or a historical record across languages and devices? |
| [0043 · Multilingual access](0043-multilingual-access.md) | Can people using different languages and assistive technology inspect the same evidence and uncertainty? |
| [0042 · Guided discovery](0042-guided-discovery.md) | Can a person find an action in everyday language, learn its location and repeat it safely? |
| [0041 · Onboarding and discovery](0041-onboarding.md) | Can people complete a useful first task and find it again without guidance? |
| [0040 · Contextual AI](0040-contextual-ai.md) | Can someone explain a selected passage, inspect its context and explore alternatives without unintended disclosure? |
| [0039 · AI interaction and review](0039-ai-interaction.md) | Can people direct an assistant, verify findings and authorize only the intended action? |
| [0038 · Design review](0038-design-review.md) | Can readers follow a family path, compare dense evidence and retain context as the interface changes? |
| [0037 · Browser assistance](0037-browser-assistance.md) | Can a browser assistant guide a user without inheriting access to private family research? |
| [0036 · Design system](0036-design-system.md) | How should names, photographs, evidence and actions read across devices and themes? |
| [0035 · Discoverability and accessibility](0035-ux-discoverability.md) | Can relatives find unfamiliar actions and experienced researchers repeat them efficiently? |
| [0034 · Genealogy UX](0034-genealogy-ux.md) | Can relatives explore family and researchers inspect evidence without losing context? |
| [0033 · Citation template licensing](0033-citation-template-licensing.md) | Which forms, styles, translations and rendering tools can we redistribute? |
| [0032 · Citation tools](0032-citation-tools.md) | How do five tools handle templates, shared edits, reports and exchange losses? |
| [0031 · Citations and reporting](0031-citations-and-reporting.md) | Can a reader retrace each claim and resume unfinished research? |
| [0030 · DNA providers](0030-dna-providers.md) | Which DNA services allow investigative matching, and what rights accompany an export? |
| [0029 · Genetic genealogy](0029-genetic-genealogy.md) | What can DNA matches and shared segments establish, and who may see the evidence? |
| [0028 · Media integrations](0028-media-integrations.md) | How can families reuse a gallery or choose local or hosted storage without losing evidence or control of costs? |
| [0027 · Family media](0027-family-media.md) | Can a family identify a photograph, preserve its original context and recover a permitted collection offline? |
| [0026 · Family storytelling](0026-family-storytelling.md) | What happened in the community, and what evidence connects it to this family? |
| [0025 · Historical geography](0025-historical-geography.md) | Did the family move, did the jurisdiction change, and where should we look for the next record? |
| [0024 · Family oral history](0024-family-oral-history.md) | How can relatives tell, review and pass on stories while controlling who can hear or reuse them? |
| [0023 · FAN and cluster research](0023-fan-cluster-research.md) | Which historical associations help distinguish namesakes, and what can indirect evidence establish? |
| [0022 · Document intelligence](0022-document-intelligence.md) | How can we read, translate and extract claims while preserving the original words and their position on the page? |
| [0021 · Community extensions](0021-community-extensions.md) | How can volunteers add sources without exposing private research or requiring a central service? |
| [0020 · Archival discovery](0020-archival-discovery.md) | Could a search have found the person, what was inspected and which repository should we try next? |
| [0019 · Agent verification](0019-agent-verification.md) | When does an additional researcher improve a conclusion, and how can we test that fairly? |
| [0018 · Research planning](0018-research-planning.md) | How can an investigation adapt, remember its evidence and resume safely with another researcher or assistant? |
| [0017 · Search and retrieval](0017-search-and-retrieval.md) | Initial release includes optional semantic retrieval and hybrid search. How do we protect privacy and distinguish relevance from proof? |
| [0016 · Background jobs](0016-durable-execution.md) | How can work resume safely after an interruption without duplicate changes, unauthorized access, or repeat charges? |
| [0015 · Logging and observability](0015-logging.md) | How can we diagnose failures, recover safely, and monitor health and costs without exposing family records? |
| [0014 · Portability and preservation](0014-portability-and-preservation.md) | What survives exchange with another program, and how can a family read its research decades later? |
| [0013 · Encryption and succession](0013-encryption-and-succession.md) | Who can decrypt a record after a device loss, revoked invitation, server move, or death? |
| [0012 · Licensing and costs](0012-licensing-and-costs.md) | How can the project stay open source and free to use without a maintainer-funded service? |
| [0011 · Authorization and privacy](0011-authorization-and-privacy.md) | Which parts of a family record can a person, helper, or agent use for a particular purpose? |
| [0010 · Family collaboration](0010-family-collaboration.md) | How can relatives exchange selected work across installations and keep independent conclusions? |
| [0009 · Relationships and kinship](0009-relationships-and-kinship.md) | Which paths explain a family connection, and what can a household record establish? |
| [0008 · Temple and family history](0008-temple-and-family-history.md) | How can a researcher verify a family connection before continuing in FamilySearch? |
| [0007 · Historical context](0007-historical-context.md) | How do we compare names, dates, calendars, and places without rewriting the source? |
| [0006 · Identity resolution](0006-identity-resolution.md) | How can we correct a mistaken match without losing later edits? |
| [0005 · Subscription-backed research](0005-subscription-backed-research.md) | What can run after the desktop app closes? |
| [0004 · Provenance and privacy](0004-provenance-and-privacy.md) | Which information can a person, assistant, or provider receive? |
| [0003 · FamilySearch](0003-familysearch.md) | What separate approvals apply to tree access, AI, and temple ordinances? |
| [0002 · Genealogy models](0002-genealogy-models.md) | How can we preserve what a record says when an identity match changes? |
| [0001 · Genealogical Proof Standard](0001-genealogical-proof-standard.md) | What makes a proposed conclusion ready for review? |
