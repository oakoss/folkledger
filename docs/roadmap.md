# Research roadmap

The local project directory is `folkledger`. Use the existing `GEN`
tracker key for issues and commit references.
The [first release](adrs/0046-first-release.md) defines scope and milestones.
The following questions guide research and implementation sequencing.

## First development milestone

**One researcher can correct and resume a fictional investigation.**
This is the first implementation of
[demonstration A](research/0075-first-release.md#12-sequence-delivery-by-demonstrated-outcomes).
The owner approved the [Reed case and review responsibilities](specs/reed.md).
The owner authorized scaffolding under GEN-7. Release remains a separate decision.

[GEN-47](research/comparisons/ids-logging.md) evaluated identifiers and
operational logging separately. GEN-48 adopts [UUIDv7 text](adrs/0039-developer-workflow.md#application-identifiers)
for generated application IDs. [GEN-49 and GEN-50](adrs/0035-drizzle.md#owner-decision-on-21-december-2026)
cover the Drizzle and seed decisions. GEN-51 implements the
[fictional workspaces](development/dev-environment.md#manage-local-databases).
[Native JSON diagnostics](development/logging.md#request-diagnostics) cover the web request boundary and selected research failures. Hosted collection and retention remain unverified.

The Reed backlog in tm starts at GEN-6. Use the [specification baseline](specs/README.md)
and the issue's prerequisites when picking up work. GEN-7 covers the
workspace and GEN-8 covers independent fictional inputs.
The [scaffold checks](verification/README.md#scaffold) cover the public entry only. Keep Doop fictional-only.
GEN-9 verifies [Nitro on Node and native Workers](adrs/0041-deployment-and-recovery.md#gen-9-host-decision)
on the integrated builds. GEN-10 checks [the workspace and CI](verification/README.md#gen-10-verification).
Extract the [database package](development/architecture.md#package-boundaries)
before GEN-11 generates the authentication schema.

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
[first build checks](verification/README.md#scaffold) and records revisions,
host results, failed controls and a sample report. The project owner
judges the clarity of correction, reversal and resumption, compares the
printout with both sources and gives a verdict on A. Reuse the
[automated evidence](verification/reed.md#owner-walkthrough).
Record the reviewer and any outstanding limits.
Later demonstration owners remain open.

Start with one local operator, generated files and disposable test
identities. Use a second synthetic tree to test isolation. Keep external
providers, family invitations and paid services off. Passing this exercise
does not authorize protected personal use. First verify passkeys, MFA,
access controls, independent recovery and encrypted restore under the
[personal deployment criteria](adrs/0011-phased-security.md).

## Current research checklist

Plan Reed from the [24 accepted decisions](dependencies/README.md#accepted-decisions)
and [46 pinned packages](dependencies/README.md#reed-versions-and-ownership).
Start with the [build and authorization checks](verification/README.md#scaffold).
The [package register](dependencies/register.csv) and [Freshbos comparison](research/comparisons/freshbos.md)
preserve the research behind these choices.

Start with the [verification priorities](verification/README.md#priority-and-release-boundaries).
Use the [accepted workspace direction](adrs/0028-design-system.md#everyday-workspace)
and [six-screen Bell prototype](research/0083-doop-trial.md#interactive-bell-prototype)
as the design reference. Use [Tabler alone](adrs/0028-design-system.md#interface-icons)
for application and Oakoss UI icons. Both [six-screen reviews](research/0083-doop-trial.md#six-screen-review-comparison)
informed the [revised prototype](research/0083-doop-trial.md#applying-both-reviews).
The [first visit session](research/0083-doop-trial.md#first-visit-session-pending)
is ready for an unfamiliar participant.
Use the [Oakoss component inventory](design/oakoss-ui.md#component-inventory)
and [consumer trial](design/oakoss-ui.md#consumer-trial) to implement the
[form readiness decisions](adrs/0043-validation-and-hydration.md#form-readiness)
and plan the [five checks deferred to implementation](design/oakoss-ui.md#implementation-checks).
Follow
the [Doop decision](adrs/0028-design-system.md#design-editor) and
[Bell component workflow](verification/README.md#design).
Use the [approved Folkledger artwork](adrs/0028-design-system.md#folkledger-identity).
Check [recognition, print and installed icons](research/0084-name-screen.md#folkledger-study-06)
and follow up on [market clearance](research/0084-name-screen.md#folkledger-follow-up).
Use the [first milestone](#first-development-milestone) to sequence work.
Keep the [public access review](verification/README.md#public-access) separate from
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
   Some local builds passed. The [register](verification/README.md#verification-register)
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

## Questions by research area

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
