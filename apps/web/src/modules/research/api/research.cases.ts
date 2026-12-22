import { newOperationId } from '@folkledger/core/ids';
import { expect, expectTypeOf, test, vi } from 'vitest';
import { defaultParseSearch } from '@tanstack/react-router';
import {
  parseQuestionReference,
  parseResearchInput,
  type ResearchInput,
  type ResearchResult,
} from '@folkledger/contracts';
import {
  research,
  type ResearchStore,
  type Receipt,
} from '@folkledger/server/research';
import type { submitResearch } from './submit-research.functions';
import { readOutcome } from '../lib/outcome';
import { researchResponse } from './research.server';

const secret = 'FOLKLEDGER_PRIVATE_PROBE';
const grant = {
  accountId: 'researcher',
  actorId: 'owner',
  treeId: 'tree',
  grantRevision: 1,
};
const read = {
  kind: 'readQuestion',
  treeId: 'tree',
  questionId: 'Q',
} satisfies ResearchInput;
const create = {
  kind: 'createQuestion',
  treeId: 'tree',
  operationId: newOperationId(),
  text: 'Did M. Reed own a Nashville store in 1904?',
} satisfies ResearchInput;
const reading = {
  fragmentId: 'O',
  readingRevision: 1,
  sourceRevision: 1,
  locator: 'D, page 118',
};
const propose = {
  kind: 'proposeCorrection',
  treeId: 'tree',
  operationId: newOperationId(),
  ...reading,
  proposedText: 'M. Reed',
  reason: 'Transcribe the scan without expanding the initial.',
} satisfies ResearchInput;

function fixture() {
  const receipts = new Map<string, Receipt>();
  const permitted = { ...reading, reading: 'Mary Reed' };
  const row = {
    treeId: 'tree',
    questionId: 'Q',
    text: create.text,
    revision: 1,
    state: 'open' as const,
    canAttach: true,
    privateNote: secret,
    evidence: [
      {
        ...permitted,
        treeId: 'tree',
        permitted: true,
        attachment: { key: secret },
      },
      { ...permitted, treeId: 'other', permitted: true, reading: secret },
      { ...permitted, treeId: 'tree', permitted: false, reading: secret },
    ],
  };
  const commit = vi.fn<ResearchStore['commit']>(async (scope, intent) => {
    const receipt = {
      accountId: scope.accountId,
      actorId: scope.actorId,
      intent,
      resultId: intent.kind === 'createQuestion' ? 'Q' : 'P',
    };
    receipts.set(intent.operationId, receipt);
    return { status: 'applied', receipt };
  });
  const store: ResearchStore = {
    authorize: async () => grant,
    question: async () => row,
    reading: async () => ({ ...reading, treeId: 'tree' }),
    receipt: async (_, id) => receipts.get(id),
    commit,
  };
  return { store, commit, receipts, row, permitted };
}

async function call(store: ResearchStore | undefined, data: unknown) {
  const response = await researchResponse(store, parseResearchInput(data));
  expect(response.status).toBe(200);
  expect(response.headers.get('Cache-Control')).toBe('private, no-store');
  expect(await response.clone().text()).not.toContain(secret);
  return readOutcome(response);
}

export function verifyResearch() {
  test('resumes only a complete question reference from sign-in search', () => {
    const search = '?treeId=reed&questionId=Q';
    expect(parseQuestionReference(defaultParseSearch(search))).toEqual({
      treeId: 'reed',
      questionId: 'Q',
    });
    for (const query of [
      '',
      '?questionId=Q',
      '?treeId=reed',
      '?treeId=reed&questionId=%2F%2Fexample.org',
      '?treeId=..&questionId=Q',
      `?treeId=reed&questionId=${'Q'.repeat(129)}`,
      `${search}&treeId=other`,
      `${search}&redirect=https://example.org`,
      `${search}&kind=createQuestion`,
    ]) {
      expect(parseQuestionReference(defaultParseSearch(query))).toBeUndefined();
    }
  });

  test('consumes the contract through the web function signature', () => {
    expectTypeOf<
      Parameters<typeof submitResearch>[0]['data']
    >().toEqualTypeOf<ResearchInput>();
    expectTypeOf<
      Awaited<ReturnType<typeof submitResearch>>
    >().toEqualTypeOf<Response>();
    expectTypeOf<
      Awaited<ReturnType<typeof readOutcome>>
    >().toEqualTypeOf<ResearchResult>();
  });

  test('creates once and projects only visible evidence on read and replay', async () => {
    const { store, receipts, commit, permitted, row } = fixture();
    const question = {
      questionId: 'Q',
      text: create.text,
      state: 'open',
      revision: 1,
      evidence: [permitted],
      nextAction: 'reviewEvidence',
    };
    expect(await call(store, create)).toEqual({
      status: 'applied',
      operationId: create.operationId,
      question,
    });
    expect(commit).toHaveBeenCalledWith(
      grant,
      create,
      expect.stringMatching(/^\d{4}-.*Z$/),
    );
    expect(await call(store, read)).toEqual({ status: 'read', question });
    row.evidence = [];
    expect(await call(store, create)).toEqual({
      status: 'alreadyApplied',
      operationId: create.operationId,
      question: { ...question, evidence: [], nextAction: 'attachEvidence' },
    });
    expect(await call(store, { ...create, text: 'Changed' })).toEqual({
      status: 'invalid',
      issue: 'operationConflict',
    });
    expect(receipts.size).toBe(1);
    expect(commit).toHaveBeenCalledOnce();
  });

  test('preserves stored transcription and locator text on reads and retries', async () => {
    const { store, row, permitted } = fixture();
    await call(store, create);
    const page = 'M. Reed, clerk. '.repeat(300);
    const evidence = [
      { ...permitted, reading: page, locator: 'D, page 118' },
      { ...permitted, fragmentId: 'L', reading: '', locator: 'D, ' + page },
    ];
    row.evidence = evidence.map((item) => ({
      ...item,
      treeId: grant.treeId,
      permitted: true,
    }));
    expect(await call(store, read)).toMatchObject({
      status: 'read',
      question: { evidence },
    });
    expect(await call(store, create)).toMatchObject({
      status: 'alreadyApplied',
      question: { evidence },
    });
  });

  test('rejects forged authority, unrecognized fields and malformed intents before lookup', async () => {
    const { store, commit } = fixture();
    const auth = vi.spyOn(store, 'authorize');
    for (const input of [
      { ...create, actorId: secret },
      { ...read, private: secret },
      { ...propose, approved: true },
      { ...propose, grant: secret },
      { ...propose, tree: secret },
      { ...create, auditTime: secret },
      { ...propose, readingRevision: 0 },
      { ...propose, sourceRevision: 1.5 },
      { ...create, text: 'x'.repeat(4097) },
      { ...create, text: { nested: secret } },
      null,
    ])
      expect(await call(store, input)).toEqual({
        status: 'invalid',
        issue: 'invalidInput',
      });
    expect(auth).not.toHaveBeenCalled();
    expect(await call(store, { ...propose, reason: ' ' })).toEqual({
      status: 'invalid',
      issue: 'invalidInput',
      field: 'reason',
    });
    expect(commit).not.toHaveBeenCalled();
  });

  test('rejects forged commands at the service even without the web validator', async () => {
    const { store, commit } = fixture();
    expect(await research(store, { ...propose, actorId: secret })).toEqual({
      status: 'invalid',
      issue: 'invalidInput',
    });
    expect(commit).not.toHaveBeenCalled();
  });

  test('projects an authorized proposal as pending even when the receipt contains private data', async () => {
    const { store, commit } = fixture();
    const receipt = {
      ...grant,
      intent: propose,
      resultId: 'P',
      private: secret,
    };
    commit.mockResolvedValueOnce({ status: 'applied', receipt });
    expect(await call(store, propose)).toEqual({
      status: 'applied',
      operationId: propose.operationId,
      proposalId: 'P',
      state: 'pendingReview',
    });
    commit.mockResolvedValueOnce({ status: 'denied' });
    expect(await call(store, propose)).toEqual({ status: 'denied' });
  });

  test('denies changed trees, unbound sessions and same local IDs in another tree', async () => {
    const { store, commit, row } = fixture();
    for (const input of [create, read, propose]) {
      expect(await call(store, { ...input, treeId: 'other' })).toEqual({
        status: 'denied',
      });
      expect(await call(undefined, input)).toEqual({ status: 'denied' });
    }
    row.treeId = 'other';
    store.reading = async () => ({ ...reading, treeId: 'other' });
    expect(await call(store, read)).toEqual({ status: 'denied' });
    expect(await call(store, propose)).toEqual({ status: 'denied' });
    expect(commit).not.toHaveBeenCalled();
  });

  test('a rejected correction cannot echo storage diagnostics', async () => {
    const { store } = fixture();
    store.commit = async () => ({
      status: 'invalid' as const,
      issue: 'invalidInput' as const,
      detail: secret,
    });
    expect(await call(store, propose)).toEqual({
      status: 'invalid',
      issue: 'invalidInput',
    });
  });

  test('reports stale evidence even when the response is HTTP 200', async () => {
    const { store } = fixture();
    const report = vi.fn();
    const response = await researchResponse(
      store,
      parseResearchInput({ ...propose, readingRevision: 2 }),
      report,
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: 'stale' });
    expect(report.mock.calls).toEqual([['researchStale']]);
  });

  test('requires fresh review for changed readings, scans and locators', async () => {
    const { store, commit } = fixture();
    for (const change of [
      { readingRevision: 2 },
      { sourceRevision: 2 },
      { locator: 'D, page 119' },
    ]) {
      expect(await call(store, { ...propose, ...change })).toEqual({
        status: 'stale',
      });
    }
    expect(commit).not.toHaveBeenCalled();
    commit.mockResolvedValueOnce({ status: 'stale' });
    expect(await call(store, propose)).toEqual({ status: 'stale' });
  });

  test('reconciles a lost response without superseding the original or disclosing a revoked receipt', async () => {
    const { store, commit, receipts } = fixture();
    const save = store.commit;
    store.commit = async (...args) => {
      await save(...args);
      throw new Error(secret);
    };
    expect(await call(store, propose)).toEqual({ status: 'unavailable' });
    expect(await call(store, propose)).toEqual({
      status: 'alreadyApplied',
      operationId: propose.operationId,
      proposalId: 'P',
      state: 'pendingReview',
    });
    expect(await call(store, read)).toMatchObject({
      question: { evidence: [{ reading: 'Mary Reed' }] },
    });
    for (const change of [
      { reason: 'Changed' },
      { fragmentId: 'I' },
      { sourceRevision: 2 },
      { proposedText: 'Changed' },
    ]) {
      expect(await call(store, { ...propose, ...change })).toEqual({
        status: 'invalid',
        issue: 'operationConflict',
      });
    }
    store.authorize = async () => ({ ...grant, actorId: 'other' });
    expect(await call(store, propose)).toEqual({ status: 'denied' });
    store.authorize = async () => undefined;
    expect(await call(store, propose)).toEqual({ status: 'denied' });
    expect(receipts.size).toBe(1);
    expect(commit).toHaveBeenCalledOnce();
  });

  test('withholds results on grant changes and never replays expired receipts', async () => {
    const { store, commit } = fixture();
    store.receipt = async () => 'expired';
    expect(await call(store, propose)).toEqual({ status: 'stale' });
    expect(commit).not.toHaveBeenCalled();
    vi.spyOn(store, 'authorize')
      .mockResolvedValueOnce(grant)
      .mockResolvedValueOnce(undefined);
    expect(await call(store, read)).toEqual({ status: 'denied' });
  });

  test('isolates concurrent callers and suppresses internal exceptions', async () => {
    const { store } = fixture();
    const denied: ResearchStore = {
      ...store,
      authorize: async () => undefined,
    };
    const broken: ResearchStore = {
      ...store,
      question: async () => {
        throw new Error(secret);
      },
    };
    const outcomes = await Promise.all(
      [store, denied, broken].map((s) => call(s, read)),
    );
    expect(outcomes.map((r) => r.status)).toEqual([
      'read',
      'denied',
      'unavailable',
    ]);
  });

  test('rejects unsafe nested results and transport failures', async () => {
    const { store } = fixture();
    const result = await call(store, read);
    if (result.status !== 'read') throw new Error('Expected a question');
    const extra = {
      ...result,
      question: {
        ...result.question,
        evidence: [{ ...result.question.evidence[0], private: secret }],
      },
    };
    for (const response of [
      Response.json(extra),
      Response.json(result, { status: 503 }),
      new Response(secret),
    ]) {
      expect(await readOutcome(response)).toEqual({ status: 'unavailable' });
    }
  });
}
