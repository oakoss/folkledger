# Protect genetic research and make data use transparent

- Status: Accepted
- Date: 2026-12-18
- Research: [Genetic genealogy](../research/0029-genetic-genealogy.md) and [DNA providers](../research/0030-dna-providers.md)
- Related: [Research review](0001-research-and-review.md), [privacy](0008-authorization-and-privacy.md), [preservation](0010-portability-and-preservation.md) and [diagnostics](0012-operational-diagnostics.md)

## Context

A relative can report a match without giving the researcher a kit or
access to a provider account. Even a brief explanation may identify other
relatives or reveal an unexpected relationship. People need to understand
what their choices expose before making them.

## Decision

Adopt the [15 principles](../research/0029-genetic-genealogy.md#accepted-principles)
and [five provider safeguards](../research/0030-dna-providers.md#accepted-provider-safeguards)
with the safeguards and clarifications below. Apply the transparency
requirements across the application, including earlier decisions when
reviewing them. These are design requirements. No integration is approved.

The [first stable release](0046-first-release.md#three-release-milestones)
supports documentary hypotheses only. Genetic intake means accepting any
structured genetic data, including files, match lists and hand-entered
figures. Even a typed shared-centimorgan value describes another person.
Disable intake across all entry points. Defer the genetic workspace until
its consent and isolation safeguards have been verified.

From beta, isolate recognizable raw DNA files and genetic GEDCOM tags
before OCR, indexing, AI or general reuse. Explain the limits to uploaders.
Unknown formats, renamed tags and genetic details in free text or images
can escape detection. Offer private reporting. Screening does not authorize
import. Apply the broader screening in operating boundary 2 before enabling
genetic workflows.

Require transparency rules 1–6 and 8–10 by beta. Rule 7 applies with
genetic workflows later. Require no test, kit ID, provider login or sample
collection. Exclude raw genotype processing, independent database matching,
medical interpretation and forensic identification.

### Additional safeguards

1. Allow several kits per tester and several uploads of one test. Preserve disputed identities and reversible links among testers, managers, accounts and tree people.
2. Authorize even the existence of an investigation separately. Isolate its keys, indexes, logs and relationship paths. Evaluate separate encryption keys and client-side encryption against hosted processing needs before handling real data.
3. Review combinations of surnames, dates, locations, paths and shared amounts for re-identification, including across repeated disclosures.
4. Track consent by operation, recipient, installation and duration. Recheck delegation, capacity, age, death, provider authority and revocation. Propagate restrictions to connected copies and flag unreachable recipients privately.
5. Version permitted reports, settings and thresholds. Reassess affected findings after changes. A disappearing match does not refute kinship.
6. Distinguish untested, unavailable, opted out, below threshold, missing, conflicting and genuinely contradictory observations. Preserve unknown reasons.
7. Trace copied trees and provider labels to avoid circular support. For sensitive findings require independent reassessment without showing the proposed answer first.
8. Offer separate grants for a question, documents, summary, selected match, restricted comparison or project collaboration. Require explicit cross-installation sharing. Exclude bulk match databases, raw files, credentials and centralized matching.
9. Disable genetic AI access by default, including local models. Require separate authorization and provider review for any minimized assistance. Keep genetic content out of general search, embeddings, MCP, agent memory and training. Prohibit autonomous contact, testing requests, parentage decisions and uploads.
10. Let people choose their family view. Preserve biological, legal, adoptive, caregiving, social and sealing relationships independently. Never automatically replace, publish or announce a relationship.

### Operating boundaries

1. Support installation and individual opt-out across screens, APIs, jobs, MCP, indexing, imports and exports. Preserve ordinary genealogy and authorized erasure.
2. Screen incoming GEDCOM, correspondence, screenshots and archives before general processing. Isolate suspected genetic content before OCR, indexing or AI. Explain detection limits and provide a private reporting path.
3. Track reported, cited, inspected and independently reviewed evidence separately from restricted, unavailable or withdrawn access. Apply this distinction to archives and testimony too.
4. Require privacy review before linking genetic identities. On reversal reassess access, conclusions, caches and narratives.
5. If a provider disappears, retain only permitted subject references, observations, reviewer, date, source, rationale and verification limits. Flag conclusions whose basis can no longer be checked.
6. Defer minors and uncertain delegation pending jurisdiction-specific review. Reassess at majority, incapacity or death. Never inherit access automatically.
7. Use existing incident procedures to suspend connectors, revoke access, invalidate sessions, pause exports, assess exposure of relatives and coordinate restricted audit and notification.
8. Test with fabricated records. Check viewer inference through counts and timing, blocked agents, withdrawal and restore, policy changes, GEDCOM and offline exclusions, mistaken identity splits, opt-out and provider loss.

### Application-wide transparency

Give authorized people plain-language explanations at the point of choice
and a dashboard for later review. Pair detailed public documentation of
security assumptions and limitations with machine-readable rules enforced
for users, agents and extensions. Avoid misleading defaults and implied
consent. Never reveal a restricted investigation through a disclosure.

1. **Collection.** Identify each input, purpose, necessity and consequence of declining.
2. **Storage.** Show actual storage and backup locations where known, operators, key holders and who can decrypt each copy. Mark unknowns.
3. **Sharing.** Preview the exact outgoing content and recipients. Explain administrator, collaborator and service access. Show authorized access history and limits on recalling copies.
4. **Consent.** Provide versioned receipts with scope, duration, history, withdrawal steps and downstream effects.
5. **AI.** Identify model, provider, account, timing, inputs, purpose and known retention before processing. Disclose local processing and unknowns too.
6. **Evidence.** Trace imports, transformations, model contributions and exports. Explain supporting and conflicting evidence, dependencies and uncertainties for human and automated conclusions.
7. **Genetic discoveries.** Explain unexpected relationships, risks to relatives and limits on controlling independent submissions before participation or disclosure.
8. **Deletion.** Distinguish recoverable removal, erasure, backup expiry, external copies, provider deletion, research withdrawal and sample destruction. Show what remains and why.
9. **Security.** Describe deployed protections, threat assumptions, known risks and limits including compromised devices. Distinguish verified controls from planned protections.
10. **Policy changes.** Explain changes, reasons, effective dates and renewed consent requirements. Pause affected operations when authority is unresolved.

## Consequences

Use synthetic fixtures until legal, provider, security and technical
reviews establish what may be processed in each deployment. Verify each
operation against current terms, jurisdiction, account role and permitted
method. Separate local erasure, sharing revocation and provider actions.
A successful local action cannot certify deletion elsewhere.

At architecture review, compare existing workflows against all ten
transparency requirements. Test both sides of each disclosure. An
authorized researcher can explain a decision and an unauthorized relative
cannot infer that the investigation exists.
