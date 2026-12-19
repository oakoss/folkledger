# Deliver a private family research application in three milestones

- Status: Accepted
- Date: 2026-12-18
- Related: [Exposure phases](0011-phased-security.md), [hosting](0041-deployment-and-recovery.md) and [services](0045-application-services.md)

## Decision

Adopt all 25 recommendations. Items 1–12 are the [end-to-end research
and release requirements](../research/0075-first-release.md). Items 13–19
are the [seven release refinements](../research/0076-release-review.md)
in order. Items 20–25 are the safeguards below. The cost scenarios are
estimates and the performance thresholds are targets to verify.

A family must be able to investigate a disputed claim, correct a mistaken
identity and hand off a cited finding without an external provider or AI.
Use the [feature inventory](../research/0076-release-review.md#3-bound-the-first-release-by-capability)
to distinguish required, included optional, conditional and later capabilities.
[A48](0048-product-defaults.md) sets the product defaults, conditional checks and
fallbacks that apply across these milestones.

## Three release milestones

The [five demonstrations](../research/0075-first-release.md#12-sequence-delivery-by-demonstrated-outcomes)
describe what to test. These milestones determine who may use the result.

Demonstration A gates personal alpha, B and C gate private family beta,
and D and E gate the first stable release. Each milestone retains earlier
checks. Verify protections before the first relevant exposure, including
before sending invitations.

“Private release”, “initial release” and “launch” mean the first stable
release. Required capabilities gate that release unless an earlier
deadline applies. Test included options both on and off. A conditional
capability may stay disabled without blocking release.

| Milestone | Entry and exit evidence |
| --- | --- |
| Personal alpha | Run the manual investigation with fictional data first. Verify passkeys, MFA, personal access controls, recovery and encrypted backup restoration before using protected personal research. Demonstrate correction and resumption. |
| Private family beta | Repeat sign-in and recovery checks. Verify account and tree isolation, delegation, revocation, limits and recovery before inviting trusted relatives. Exercise independent contributions, accessible review, offline conflicts, mistakes and handoff. |
| First stable release | Complete applicable demonstrations A–E and the safeguards below. Verify independent Workers and Compose installation, upgrades, portability, restore and documentation. Record disabled conditional integrations and their prerequisites. |

Public registration and public research sharing require separate decisions
and verification. A stable self-hosted release does not enable either.
Resolve the [distribution license](../research/0012-licensing-and-costs.md#before-accepting-contributions-or-distributing-builds)
before distributing a build or accepting an outside contribution,
whichever comes first.

## Final safeguards

20. **Definition of done.** Require accessibility, authorization, error
    recovery, localization, tests and documentation for each feature.
    Record the denied path alongside the permitted one.
21. **Availability.** Distinguish enabled, disabled, unavailable and
    unsupported capabilities. Explain the next permitted action without
    exposing restricted records or integrations.
22. **First run.** Offer a blank workspace, reviewed import or isolated
    fictional tree. Prevent demo content from entering real research.
    Take invitees directly to the authorized item after access checks.
23. **Exit.** Verify that a researcher can leave with permitted evidence,
    provenance and readable research. Disclose exchange losses and test
    reopening the archive independently of the installation.
24. **Installation health.** Provide administrators with storage, spending,
    backup and restore readiness, integration health and job status.
    Keep family content out of operational diagnostics.
25. **Scope discipline.** Review scope changes explicitly. Keep experiments
    optional and isolated. A failed required capability needs remediation
    or a scope decision before release.

## Consequences

Use the [acceptance matrix](../research/0076-release-review.md#7-verify-all-45-decisions-at-the-relevant-milestone)
for the preceding 45 records and verify this decision at each milestone.
Acceptance establishes the scope. It does not establish readiness, grant
provider access or authorize implementation.
