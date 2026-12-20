# Retrieval and assisted research

A researcher can find permitted evidence, request an explanation and inspect every proposed change without delegating final judgment.
The manual path runs without models, plugins or paid services. Verify each optional capability separately and expose its disabled state.

Apply the [shared contract](README.md#shared-contract) to each operation.

## S14

**Search only authorized evidence** · [A14](../adrs/0014-search-and-retrieval.md) · Demonstration D

Scope eligible records before scoring. Keep original strings, normalized terms and source references. Use safe full-text support where available. Offer semantic and hybrid retrieval behind rights, provider and cost checks.

Show matching text, active filters and reasons. Offer exact lookup and manual browsing on index failure. Invalidate derived entries after restriction changes.

- **S14.1** — Compare exact, fuzzy and enabled hybrid results with and without a hidden high-ranking hit. Visible order, counts and suggestions remain identical.
- **S14.2** — Drop the index and revoke a source during search. No cached hit or embedding can disclose it. Keep manual lookup usable.
- **S14.3** — Search short names and spelling variants with structured filters and full text. Compare complete, stale and partially built indexes in the UI and MCP. Disclose permitted coverage and gaps. No partial result establishes absence. Test included semantic and hybrid options on and off.

Related requirements — [S08](collaboration.md#s08), [S36](platform.md#s36).

## S29

**Explain a selection and review a proposal** · [A29](../adrs/0029-ai-interaction.md) · Demonstration D

Bind a selected fragment to allowed context, question, proposed destination, dependencies and base revisions. Show included material and external processing before dispatch.

Support contextual and keyboard entry. Show citations, contrary evidence, uncertainty or abstention. Expand grouped diffs and allow selective acceptance. Separate publication approval.

- **S29.1** — Ask about the clerk reading. Accept a supported local correction and omit a related identity suggestion. Show unresolved dependencies and no external write.
- **S29.2** — Change the source, person or audience after approval. Require fresh review. Without an allowed model show the underlying source and manual actions.

Related requirements — [S01](research.md#s01), [S42](intelligence.md#s42).

## S16

**Verify an assisted finding** · [A16](../adrs/0016-agent-verification.md) · Demonstration D

Record assignment, delegated permissions, source origins, evidence inspected, reviewer identity, disagreements, cost and stop conditions. Distinguish transcription checks from independent review.

Require a different reviewer to inspect the locator and content. Surface copied origins and unresolved objections. Stop at budget or authority limits.

- **S16.1** — Two reviewers cite the same index and scan. Count one origin. Record who actually opened the cited fragment and preserve disagreement.
- **S16.2** — Reject self-verification by human or agent. A second model repeating the first conclusion without inspection cannot promote a draft.

Related requirements — [S15](research.md#s15), [S42](intelligence.md#s42).

## S42

**Authorize execution and spending** · [A42](../adrs/0042-ai-execution.md) · Demonstration D

Select a permitted provider, funding mode, credential owner, payload and execution host. Reserve against installation, account, project and job limits before dispatch. Default paid allowance to zero.

Show destination, consent, remaining cost, cancellation and checkpoint. Keep BYOK disabled until independent key custody passes. Keep the personal agent disabled pending host trials. Never switch to paid usage automatically.

- **S42.1** — Run with AI off, then with a simulated bounded provider. Race two reservations against the same allowance. Only permitted work proceeds and cancellation prevents new dispatch.
- **S42.2** — Inject instructions into a document, exhaust subscription capacity and disconnect a worker. No additional authority, NAS access, secret exposure or paid fallback is permitted.
- **S42.3** — Before enabling BYOK, verify per-owner encrypted credentials with independently managed keys on both hosts. Test authorized retrieval, cross-owner denial, rotation, revocation, recovery and deletion. Keep the feature off on failure.
- **S42.4** — Demonstration D requires BYOK enabled and disabled. A simulated provider covers budget logic only. If custody is unresolved or either path remains unverified, D cannot pass without an explicit scope change.

Related requirements — [S08](collaboration.md#s08), [S13](operations.md#s13).

## S18

**Review an extension before activation** · [A18](../adrs/0018-community-extensions.md) · Demonstration E

Inspect manifest, version, publisher, requested capabilities, data destinations and update provenance. Gate data-only catalog and playbook support separately. Defer executable connectors.

Explain requested access and changes on update. Preserve manual catalogs when disabled. Support revocation and isolation of affected results without deleting provenance.

- **S18.1** — Start with an empty extension set. Preview a minimal data-only catalog in isolation and disable it. Verify manual searches remain available.
- **S18.2** — Submit a playbook requesting unapproved network or secret access. Refuse activation and prevent a background run. An update cannot silently grow scope.

Related requirements — [S08](collaboration.md#s08), [S17](research.md#s17).
