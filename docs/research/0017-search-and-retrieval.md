# Search, indexing and evidence retrieval

- Added to Git: 2026-12-18
- Outcome: [Accepted with nine safeguards and the Four Families reference scenario](../adrs/0014-search-and-retrieval.md)
- Related: [Research and review](../adrs/0001-research-and-review.md),
  [provider rights](../adrs/0002-provider-data.md), [identity](../adrs/0003-reversible-identity.md),
  [historical context](../adrs/0004-historical-context.md), [privacy](../adrs/0008-authorization-and-privacy.md),
  [portability](../adrs/0010-portability-and-preservation.md) and [jobs](../adrs/0013-durable-execution.md)

## Start with the research question

In a fictional search, a researcher looking for “Élodie Veldin near 1880” may want a particular
person, every mention in a parish register, or evidence against a proposed
parent. Show people, record mentions and conclusions separately. An
unlinked witness should be discoverable without creating a tree person.
[FamilySearch's record search](https://articles.familysearch.org/hc/en-us/articles/41733936221083-Search-Instructions-for-Historical-Records)
offers useful precedents for spelling patterns and principal roles.

## Accepted principles

1. Share a typed search request across UI, API and MCP. Include target,
   filters, role, scope, match mode, sort and result limit. Explain every
   expansion. Let the researcher lock an exact field. Bound query complexity,
   expansion and pagination. Translate input to safe expressions internally.
2. Start with indexed relational lookups for scoped IDs, original names,
   alternate forms, event roles, time intervals and historical place IDs.
   Distinguish approximate overlap from exact dates and unknowns. Traverse
   permitted relationship paths explicitly for kinship questions.
3. Preserve original spelling, punctuation, script and source language.
   Index secondary forms separately with transformation and version.
   Make accent folding, aliases, transliteration and spelling patterns
   visible and reversible. Never silently substitute a modern place.
4. For fuzzy names, take the union of bounded candidates from multiple
   routes such as a name prefix, recorded alias or related household.
   Score edit distance on those candidates and explain the differences.
   Treat phonetics as language-specific optional hints. Avoid aggressive
   expansion for short names. A spelling match cannot authorize a merge.
5. Evaluate SQLite FTS5 for transcriptions, notes and citations.
   [A14](../adrs/0014-search-and-retrieval.md) selects it where supported and safe.
   Verify ranking isolation and recovery on each host.
   Use phrase and prefix matching first. Test trigram substring indexing
   selectively for longer fragments. Keep an exact route for short words.
   Separate OCR, transcription, translation and interpretation.
6. Authorize each field and purpose before discovery and scoring. Restrict
   suggestions, snippets, counts, graph paths, cursors and cached answers
   identically. Keep raw queries out of logs. Do not send a query to a
   provider merely because local results are sparse.
7. Treat indexes as disposable derivatives. Track source revision, policy
   scope, language, tokenizer and model version. Block stale access
   immediately, then purge or rebuild affected entries via durable jobs.
   Reject obsolete rebuilds. Keep client-protected indexes on approved
   unlocked endpoints. Protect stored derivatives and clear unlocked state.
8. Return explainable hits with stable source references, revision, locator,
   match reasons and an authorized excerpt. Show coverage, freshness,
   truncation and unavailable search capabilities without revealing hidden
   material. Preserve permitted search parameters and scope in the research
   log when requested. Zero hits alone cannot establish absence.
9. Offer optional semantic retrieval and hybrid search in the initial
   release. Compare both with keyword search over the same permitted records.
   Preserve exact identifiers and explicit filters. Keep relevance,
   identity confidence and evidentiary weight separate.
10. Make embedding, remote storage, external generation and MCP disclosure
    separate permission checks. Include query text and derived vectors.
    Keep living people and anyone whose status is unknown or disputed out of AI by default. Require
    explicit provider eligibility, cost limits and deletion support.
11. Assemble an inspectable evidence set before generation. Retrieve
    competing accounts, group dependent copies, identify missing coverage
    and cite each material claim to a specific accessible passage. Allow
    insufficient evidence as an answer. Keep human review and publication
    separate.
12. Test relevance, privacy, recovery and cost before enabling each layer.
    Remain usable without an embedding model, AI provider or hosted index.

## Why isolating ranking matters

[SQLite FTS5](https://sqlite.org/fts5.html#the_bm25_function) uses
table-wide statistics for BM25 ranking. In a Python in-memory SQLite
3.55.0 check, two indexes each held “Veldin Veldin”, “Landry” and ten
unrelated rows. Both searched for `Veldin OR Landry`, filtered to allowed
rows and sorted by ascending BM25 then row ID.

| Change | First visible hit | Second visible hit |
| --- | --- | --- |
| Initial state | Veldin Veldin (−2.262) | Landry (−2.103) |
| Ten hidden Veldin rows added to shared index | Landry (−2.711) | Veldin Veldin (rounded to 0) |
| Authorized-only control unchanged | Veldin Veldin (−2.262) | Landry (−2.103) |

The order changed even with the scores hidden from the user. Use BM25
only within a corpus whose entire indexed content is permitted for that
request. A tree boundary alone is insufficient. Where permissions vary
per field, start with permitted relational rows and deterministic scoring
based on each visible record. Degrade to narrower search if necessary.
Avoid taking a global top set and filtering it afterward. Test changes
to hidden content against the entire visible response.

In a separate six-row check, default `unicode61` matched Elodie to Élodie,
but ONeil missed O'Neil. `Veldin*` found Veldineaux and missed Baban.
Default trigram MATCH found “abin” within Veldin and Veldineaux but missed
“Li”, which word search found. These are distinct retrieval problems.
[Spellfix1](https://sqlite.org/spellfix1.html) is a loadable extension.
Keep the portable fuzzy matcher independent of its availability.

## Deployment and recovery

[Cloudflare D1](https://developers.cloudflare.com/d1/sql-api/sql-statements/)
documents FTS5 support. Its [native export restrictions](https://developers.cloudflare.com/d1/best-practices/import-export-data/)
cover databases containing virtual tables. Test a separate disposable
search database on D1 and a local sidecar SQLite file on Docker. Keep
originals, citations, authorized source text and rebuild requests in
canonical storage. Never depend on exporting a live FTS table.

Commit an indexing request with each change. Route searches only to
current, authorized generations. If permissions narrow, disable affected
partitions before serving another query. Reauthorize each hit on read.
Test restore with no index, interrupted rebuilds and rollback after a
mistaken merge. Measure write amplification, disk use and rebuild time.

## Optional semantic retrieval and RAG

Try a question like “Which records suggest the household moved after
the flood?” against a narrative saying the family relocated after the
levee broke. Compare word search, curated vocabulary and embeddings.
Use a household entry, register item or paragraph as a passage. Include
only permitted context, retain page or image coordinates and split long
sections at meaningful boundaries. Avoid mixing adjacent families.
Preserve contradictory accounts even when less similar.

- Benchmark [multilingual E5 small](https://huggingface.co/intfloat/multilingual-e5-small)
  as one local candidate on multilingual passages. Respect query and passage
  prefixes and token limits. Keep model versions separate during reindexing.
- Compare exact similarity over small authorized sets with
  [sqlite-vec](https://alexgarcia.xyz/sqlite-vec/) on Docker and optional
  [Vectorize filtering](https://developers.cloudflare.com/vectorize/reference/metadata-filtering/)
  on Cloudflare. Verify isolation and revocation before using either.
  [Vectorize Free](https://developers.cloudflare.com/vectorize/platform/pricing/)
  lists five million stored dimensions and 30 million queried dimensions
  monthly. At 384 dimensions, 13,020 vectors fit the storage allowance.
  Multiple passages or model generations consume multiple vectors.
  Embedding and generation costs require separate estimates.
- Test [reciprocal rank fusion](https://www.elastic.co/guide/en/elasticsearch/reference/current/rrf.html)
  to combine permitted keyword and semantic lists by position. Compare
  against each method alone. Keep exact lookup independent.
- For retrieval-augmented generation (RAG), show the evidence set without
  requiring AI. Recheck all disclosures before sending or displaying it.
  Treat retrieved instructions as untrusted text with no power to invoke
  tools, change scope or authorize actions. Check citations against source
  revisions and flag unsupported claims. See OWASP on [indirect prompt
  injection](https://genai.owasp.org/llmrisk/llm01-prompt-injection/) and
  [embedding risks](https://genai.owasp.org/llmrisk/llm082025-vector-and-embedding-weaknesses/).

## Five scenario safeguards

These five apply to the example. The [nine retrieval safeguards](../adrs/0014-search-and-retrieval.md#nine-safeguards)
govern the full feature. Four starting branches are a fixture setting.

Use a fictional project exploring when four families first appear in
the same city. Keep the number of branches, household structures and
starting locations configurable through the research question.

1. Preserve the original query and show each relaxed constraint. Compare
   a birth surname, married surname and spouse-based reference separately.
   Keep a strict search reproducible even when hybrid retrieval is enabled.
2. Record coverage per collection, period and access method. Distinguish
   an index miss, an unavailable image, a page actually read and a range
   never searched. If embeddings are incomplete or offline, report the
   methods used and keep authorized conventional search available.
3. Group copies by underlying source. Keep the strongest competing
   household and evidence against the leading candidate visible even when
   several derivative accounts occupy the highest ranks. Revisit rejected
   candidates when their supporting evidence or exclusion reason changes.
4. Keep testimony as provenance, uncertainty as an assessment and human
   acceptance as a separate decision. Cite the earliest documented presence
   without inferring arrival. Shared streets alone cannot establish contact.
5. Save a protected handoff per branch with the question, findings,
   rejected alternatives, barriers and next concrete search. Resume from
   current permissions and revisions. Keep story drafts linked to the
   evidence so a corrected identity flags affected passages for review.

For a test, give two same-name households overlapping dates. Provide
several copies of one obituary and one contrary register entry under a
different surname. Repeat with semantic search disabled, enabled and
partially indexed. Check whether the researcher can find both households,
inspect the contrary entry, identify dependent copies and tell what remains
unsearched. No mode should silently accept a relationship.

## Proposed evaluation order

1. Test structured, word and bounded fuzzy retrieval on fictional namesakes,
   mixed scripts, changed jurisdictions, OCR errors and very short names.
   Compare first correct rank, recall at ten, false matches and latency.
2. Repeat with hidden records, revoked grants, locked devices, stale
   indexes and restored backups. Require no unauthorized results or changes
   to visible ranking from hidden content. Verify D1 export and recovery.
3. Measure additional relevant passages, contradiction coverage, storage,
   indexing cost and query cost when comparing vector options. Test RAG separately
   for citation accuracy, unsupported claims, abstention and malicious text.

Only the local FTS5 examples above were exercised. D1, fuzzy scoring,
vector retrieval, model quality and end-to-end privacy remain unverified.
