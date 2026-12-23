# Folkledger implementation specifications

**Baseline 1.2, editorial corrections.** The owner requires specifications before tasks.
This revision incorporates the [24 accepted dependency and performance
decisions](../dependencies/README.md#accepted-decisions) and
the [duplicate-version check](foundation.md#s39). The
[Reed milestone](reed.md) and its sign-off split are approved. The
accepted ADRs define scope. The specifications below describe how to
observe that scope. Examples and test values do not settle open choices.
The owner separately authorized GEN-7 scaffolding. Release remains unapproved.

## Approval and revision history

The owner approved using automated evidence for repeatable checks in
[GEN-32](reed.md#evidence-for-review). Usability, print judgment and
the acceptance decision remain with the owner.

On 21 December 2026 the owner adopted [UUIDv7](../adrs/0039-developer-workflow.md#application-identifiers) for application IDs under the shared contract.

On 20 December 2026 the owner accepted the [GEN-9 host and package
decisions](../dependencies/README.md#gen-9-host-and-package-decisions).
They update [S39](foundation.md#s39) and [S41](operations.md#s41).
The original 46-pin trial predates the Nitro selection.

The owner separately approved creating tasks in tm. GEN-6 through GEN-32
cover the [Reed milestone](../roadmap.md#first-development-milestone).
GEN-33 and GEN-34 cover publication and release preparation.

The owner chose [Folkledger and Heritage](../adrs/0028-design-system.md#folkledger-identity),
[Tabler only](../adrs/0028-design-system.md#interface-icons), the fictional
[Reed case and reviewer split](reed.md#evidence-for-review), then approved
the [24 dependency decisions](../dependencies/README.md#accepted-decisions)
including the native fallback and 46 pins. Design-frame status is
independent of these conversation decisions.

On 2026-12-19 (local date), the owner chose pnpm for project dependencies
and left the choice of Node installer to contributors. The
[toolchain decision](../adrs/0039-developer-workflow.md#decision) supersedes
the mise requirement. Commit `b87b93e` updated [S39](foundation.md#s39)
to use `.nvmrc` for Node and the root `packageManager` field for pnpm.

Baseline 1.1 (`33b7398`) records specification review fixes. Baseline
1.2 (`c347a7b`) incorporates the accepted decisions into the specifications
and ADRs 34–37, 39–41 and 48 item 26. The version labels identify editorial
revisions. Neither label records a separate owner vote on the full text.
The eight follow-up cases in the linked specifications clarify existing ADR requirements within
their assigned stages. They do not expand Reed to later features.

The [Freshbos adaptations](../research/comparisons/freshbos.md#adopted-contributor-practices)
clarify the scaffold checks in [S39.1](foundation.md#s39) and
[S40.1](foundation.md#s40). These editorial corrections put the observable
outcomes here. The guides describe how to exercise them.

## Inventory

| Area | Requirements |
| --- | --- |
| [Workspace, validation and services](foundation.md) | [S39](foundation.md#s39) · [S43](foundation.md#s43) · [S45](foundation.md#s45) · [S38](foundation.md#s38) · [S40](foundation.md#s40) |
| [Accounts, storage and synchronization](platform.md) | [S33](platform.md#s33) · [S34](platform.md#s34) · [S35](platform.md#s35) · [S36](platform.md#s36) · [S37](platform.md#s37) · [S44](platform.md#s44) |
| [Identity, relationships and historical context](genealogy.md) | [S04](genealogy.md#s04) · [S03](genealogy.md#s03) · [S06](genealogy.md#s06) · [S05](genealogy.md#s05) · [S20](genealogy.md#s20) · [S22](genealogy.md#s22) · [S25](genealogy.md#s25) |
| [Questions, sources and publication](research.md) | [S01](research.md#s01) · [S17](research.md#s17) · [S19](research.md#s19) · [S26](research.md#s26) · [S23](research.md#s23) · [S15](research.md#s15) |
| [Rights, contributions and preservation](collaboration.md) | [S08](collaboration.md#s08) · [S02](collaboration.md#s02) · [S07](collaboration.md#s07) · [S21](collaboration.md#s21) · [S24](collaboration.md#s24) · [S10](collaboration.md#s10) · [S09](collaboration.md#s09) |
| [Retrieval and assisted research](intelligence.md) | [S14](intelligence.md#s14) · [S29](intelligence.md#s29) · [S16](intelligence.md#s16) · [S42](intelligence.md#s42) · [S18](intelligence.md#s18) |
| [Navigation, language and family updates](experience.md) | [S27](experience.md#s27) · [S28](experience.md#s28) · [S30](experience.md#s30) · [S31](experience.md#s31) · [S32](experience.md#s32) · [S47](experience.md#s47) |
| [Execution, recovery and release](operations.md) | [S11](operations.md#s11) · [S12](operations.md#s12) · [S13](operations.md#s13) · [S41](operations.md#s41) · [S46](operations.md#s46) · [S48](operations.md#s48) |

Each S number implements the matching A number in the
[acceptance map](acceptance.md). Include its binding prose and
incorporated requirements even when a scenario exercises only one part.
All named scenarios in each specification are minimum checks. Expand
their inputs using the clause identifiers in that map. Related requirements
indicate dependencies in behavior, not a requirement to finish an entire
later milestone first.

The demonstration labels follow the
[release matrix](../research/0076-release-review.md#7-verify-decisions-by-milestone).
They identify when to repeat the check in context. Apply access, integrity
and privacy rules on first use. A tests one researcher's correction, B
adds relatives, C adds interruptions, D adds assistance and E rehearses
independent operation. The [release inventory](../research/0076-release-review.md)
and [product defaults](../adrs/0048-product-defaults.md) determine what
ships, what can be disabled and what stays out.

## Shared contract

- **Actor and authority.** The server resolves the authenticated account,
  delegated actor, tree, current grant, resource, requested action and
  destination. A route, tool argument, cache entry or device clock cannot
  confer authority. Check again at write, dispatch, replay and release.
- **Read.** Accept a scoped reference and validated filters. Return the
  permitted projection with its review revision and available actions.
  Apply the same filter to nested references, ordering, counts, errors,
  attachments and generated views. Protect source bytes as strictly as
  their metadata. Withhold existence when discovery is forbidden.
- **Identifiers.** Generate canonical lowercase UUIDv7 text for application
  records, operations and independent correlation references. Keep the
  operation ID across retries. Reject malformed, nil and older operation
  IDs. Bell permits nil only as the initial predecessor. Use revisions or
  explicit sequences for order and concurrency. Preserve fixed fixture
  labels and external IDs. Generate secrets and tokens independently.
- **Change.** Accept only operation-specific fields. Bind a retryable
  mutation to its operation identity, target, reviewed versions and intent.
  Derive actor and audit time on the server. Validate the entire affected
  set before committing. Preserve the prior evidence, actor, rationale
  and dependencies within retention limits. A stale review has no effect.
- **Result.** Distinguish applied, already applied, invalid, stale, denied
  and temporarily unavailable outcomes where disclosure is permitted.
  Return actionable field issues or a safe recovery reference. Never
  treat an HTTP success alone as acceptance. Reconcile uncertain writes
  before another attempt. Only return a retained result if still permitted.
- **Experience.** Provide loading, empty, ready, pending, conflict,
  unavailable and recovery states as applicable. Preserve eligible input
  through errors. Move focus to actionable feedback. Test keyboard, touch,
  narrow screens, assistive technology, translation and print where relevant.
  Do not infer success from a prototype or accessibility tree alone.
- **Evidence.** Record the source revision, case ID, build, fixture, role,
  host, expected and observed state, reviewer and limitations. Exercise
  an allowed case and a denied or interrupted case. Change the guard or
  input to prove the assertion discriminates. Keep real records, keys
  and private infrastructure details outside shared fixtures.

## Specification template

Use the area heading for the user's goal and exclusions. Give each
behavior a stable S identifier, a verb-led name, its ADR and the relevant
demonstration. Keep identifiers stable if the inventory is reordered.

| Section | Content required before task planning |
| --- | --- |
| Contract | Actor, permitted inputs, relationships, validation, state change and observable output. Identify any exceptions to the shared contract. |
| Interaction | Entry point, normal path, visibility, accessible feedback and what survives cancellation, failure or lost access. |
| Acceptance | Numbered scenarios with fixture, action, observable result and a counterexample. Include prohibited side effects. Add rows for independent assertions. |
| Dependencies | Related S numbers, adopted clauses, earliest exposure, exclusions and unresolved decisions with their deadlines. |

Use the [Reed walkthrough](reed.md) for changes spanning multiple
operations. Describe the smallest usable subset in that walkthrough.
New endpoint shapes, schemas, limits or permissions that affect behavior
need a contract update before their implementation task.

## Decision audit

All 48 accepted decisions have a specification, a requirement group and
a demonstration assignment. No additional architectural decision is
needed to describe the fictional Reed case. The following boundaries
keep accepted commitments separate from unfinished evaluations.

| Boundary | Rule for planning | Evidence or decision still needed |
| --- | --- | --- |
| Scaffold | Use the four packages, [Reed pins](../dependencies/README.md#reed-versions-and-ownership) and server validation without Varlock. | Reproduce the lockfile, check for duplicate core libraries and prove secret isolation on both builds. |
| First build | Use the accepted pins, typed contracts and form rules. | Reproduce the [scaffold failures](../verification/README.md#scaffold) as controls on both targets. Check the [component integration](../design/oakoss-ui.md#implementation-checks). |
| Personal research | Stay fictional until personal controls pass. | Verify passkeys, MFA, recovery, encryption, restore and applicable security controls. Record operator visibility. |
| Family invitations | Require the private-family checks on top of personal controls. | Resolve identity and privacy reviews, verify disabled genetic intake and repeat recovery, isolation and grant tests. |
| Optional processing | Keep unverified provider, recognition, recording and extension paths disabled. | Record authorization, provider-specific rights, consent, costs and host evidence for each path. No inference from the editor choice. |
| Assisted research | Preserve manual work. Test Harness, safe FTS5 use and extension distribution at their applicable boundaries. | Trial MCP SDK v2 before D. Resolve custody before enabling BYOK. D requires [both BYOK paths](intelligence.md#s42). Verify personal-agent host isolation and subscription eligibility separately. |
| Stable distribution | Required options must work even when operators can turn them off. | Verify both installations, independent monitoring and restore. Disabled mandatory capabilities require remediation or explicit scope review. |
| Outside contribution or build distribution | Resolve the [license](../research/0012-licensing-and-costs.md#before-accepting-contributions-or-distributing-builds) before either event, whichever is first. | The owner must choose terms. Public repository visibility does not settle them. |
| Later demonstrations | Sign-off for A belongs to the project owner. | Assign B–E reviewers before their respective sign-offs. Verify public exposure separately. |

Detailed choices such as match thresholds, session duration, provider
selection and production offline limits stay with their source ADRs.
Do not convert a trial value into a default. Resolve a choice before
planning work whose acceptance depends on that choice.

## Change control

Use the committed version of this baseline as the reference. Correct
documentation errors in place. For a change in scope, authority, release
timing or behavior, review the affected ADR, specification and acceptance
cases together and obtain owner approval before changing the baseline.
Keep prior decisions traceable. An unresolved requirement blocks its
dependent work, without blocking an unrelated approved case.

Before creating an implementation task, identify the approved behavior,
specification and case IDs, applicable ADR clauses, dependencies, release
boundary and observable completion check. Include the failure case.
If a needed rule is missing or two sources disagree, settle it here first.
A task must not be the first place a product decision appears.
