import type { OperationId } from '@folkledger/core/ids';
import {
  parseResearchInput,
  safeResearchResult,
  type Question,
  type ResearchCommand,
  type ResearchInput,
  type ResearchResult,
  type SourceCommand,
} from '@folkledger/contracts';
import { matchesReading, type ReadingRevision } from '@folkledger/core';

type Grant = {
  sessionId?: string;
  canWrite?: boolean;
  accountId: string;
  actorId: string;
  treeId: string;
  grantRevision: number;
};

type StoredQuestion = Omit<Question, 'evidence' | 'nextAction'> & {
  treeId: string;
  canAttach: boolean;
  evidence: (Question['evidence'][number] & {
    treeId: string;
    permitted: boolean;
  })[];
};

export type Receipt = {
  accountId: string;
  actorId: string;
  intent: ResearchCommand;
  resultId: string;
};

type Decision =
  | { status: 'invalid'; issue: 'invalidInput' | 'operationConflict' }
  | { status: 'applied' | 'alreadyApplied'; receipt: Receipt }
  | { status: 'stale' | 'denied' | 'unavailable' };

// Bind these methods to one authenticated request. A commit must guard the grant,
// revisions and operation ID together with the receipt, audit and pending work.
export interface ResearchStore {
  sourcesVisible?(grant: Grant, id: string, ids: string[]): Promise<boolean>;
  source?(
    grant: Grant,
    input: SourceCommand,
    at: string,
  ): Promise<
    | 'applied'
    | 'alreadyApplied'
    | 'stale'
    | 'denied'
    | 'unavailable'
    | 'operationConflict'
    | 'invalidInput'
  >;
  authorize(input: ResearchInput): Promise<Grant | undefined>;
  question(
    grant: Grant,
    questionId: string,
  ): Promise<StoredQuestion | undefined>;
  reading(
    grant: Grant,
    fragmentId: string,
  ): Promise<
    (ReadingRevision & { treeId: string; fragmentId: string }) | undefined
  >;
  receipt(
    grant: Grant,
    operationId: OperationId,
  ): Promise<Receipt | 'expired' | 'denied' | undefined>;
  commit(
    grant: Grant,
    intent: ResearchCommand,
    auditTime: string,
  ): Promise<Decision>;
}

function sameIntent(a: ResearchCommand, b: ResearchCommand) {
  if (a.operationId !== b.operationId || a.treeId !== b.treeId) return false;
  if (a.kind === 'createQuestion')
    return b.kind === a.kind && a.text === b.text;
  return (
    b.kind === a.kind &&
    a.fragmentId === b.fragmentId &&
    matchesReading(a, b) &&
    a.proposedText === b.proposedText &&
    a.reason === b.reason
  );
}

async function permittedQuestion(
  store: ResearchStore,
  grant: Grant,
  id: string,
): Promise<Question | undefined> {
  const row = await store.question(grant, id);
  if (!row || row.treeId !== grant.treeId || row.questionId !== id) return;
  const evidence = row.evidence
    .filter((item) => item.permitted && item.treeId === grant.treeId)
    .map(
      ({
        fragmentId,
        readingRevision,
        sourceRevision,
        locator,
        reading,
        source,
      }) => ({
        ...(source ? { source } : {}),
        fragmentId,
        readingRevision,
        sourceRevision,
        locator,
        reading,
      }),
    );
  return {
    questionId: id,
    ...(row.manageSources ? { manageSources: true as const } : {}),
    text: row.text,
    state: row.state,
    revision: row.revision,
    evidence,
    nextAction: evidence.length
      ? 'reviewEvidence'
      : row.canAttach
        ? 'attachEvidence'
        : 'none',
  };
}

async function apply(
  store: ResearchStore,
  grant: Grant,
  intent: ResearchCommand,
): Promise<Decision> {
  const receipt = await store.receipt(grant, intent.operationId);
  if (receipt === 'denied') return { status: 'denied' };
  if (receipt === 'expired') return { status: 'stale' };
  if (receipt) return { status: 'alreadyApplied', receipt };
  if (intent.kind === 'proposeCorrection') {
    const current = await store.reading(grant, intent.fragmentId);
    if (
      !current ||
      current.treeId !== grant.treeId ||
      current.fragmentId !== intent.fragmentId
    )
      return { status: 'denied' };
    if (!matchesReading(intent, current)) return { status: 'stale' };
  }
  return store.commit(grant, intent, new Date().toISOString());
}

async function execute(
  store: ResearchStore,
  input: ResearchInput,
): Promise<ResearchResult> {
  const grant = await store.authorize(input);
  if (!grant || grant.treeId !== input.treeId) return { status: 'denied' };
  let result: ResearchResult;
  if (input.kind === 'readQuestion' || input.kind === 'checkWithdrawal') {
    const question = await permittedQuestion(store, grant, input.questionId);
    if (!question) return { status: 'denied' };
    if (input.kind === 'checkWithdrawal') {
      const link = question.evidence.find(
        (item) => item.fragmentId === input.fragmentId,
      )?.source?.identity?.link;
      if (!grant.canWrite || !link) return { status: 'denied' };
      if (link.withdrawal || link.snapshot !== input.snapshot)
        return { status: 'stale' };
    }
    result = { status: 'read', question };
  } else if (
    input.kind !== 'createQuestion' &&
    input.kind !== 'proposeCorrection'
  ) {
    if (!grant.canWrite || !store.source) return { status: 'denied' };
    const status = await store.source(grant, input, new Date().toISOString());
    if (status === 'invalidInput' || status === 'operationConflict')
      return { status: 'invalid', issue: status };
    if (status !== 'applied' && status !== 'alreadyApplied') return { status };
    const question = await permittedQuestion(store, grant, input.questionId);
    if (!question) return { status: 'denied' };
    result = { status, operationId: input.operationId, question };
  } else {
    const decision = await apply(store, grant, input);
    if (!('receipt' in decision))
      return decision.status === 'invalid'
        ? safeResearchResult({ status: decision.status, issue: decision.issue })
        : { status: decision.status };
    const { receipt, status } = decision;
    if (
      receipt.actorId !== grant.actorId ||
      receipt.accountId !== grant.accountId ||
      receipt.intent.treeId !== grant.treeId
    )
      return { status: 'denied' };
    if (!sameIntent(receipt.intent, input))
      return { status: 'invalid', issue: 'operationConflict' };
    const operationId = input.operationId;
    if (input.kind === 'createQuestion') {
      const question = await permittedQuestion(store, grant, receipt.resultId);
      if (!question) return { status: 'denied' };
      result = { status, operationId, question };
    } else {
      result = {
        status,
        operationId,
        proposalId: receipt.resultId,
        state: 'pendingReview',
      };
    }
  }
  const current = await store.authorize(input);
  if (
    !current ||
    current.sessionId !== grant.sessionId ||
    current.canWrite !== grant.canWrite ||
    current.accountId !== grant.accountId ||
    current.actorId !== grant.actorId ||
    current.treeId !== grant.treeId ||
    current.grantRevision !== grant.grantRevision
  )
    return { status: 'denied' };
  if ('question' in result) {
    const ids = result.question.evidence
      .filter((item) => item.source)
      .map((item) => item.fragmentId);
    if (
      ids.length &&
      !(await store.sourcesVisible?.(current, result.question.questionId, ids))
    )
      return { status: 'denied' };
  }
  return safeResearchResult(result);
}

export async function research(
  store: ResearchStore | undefined,
  raw: unknown,
): Promise<ResearchResult> {
  try {
    const parsed = parseResearchInput(raw);
    if (!('input' in parsed)) return parsed;
    if (!store) return { status: 'denied' };
    return await execute(store, parsed.input);
  } catch {
    return { status: 'unavailable' };
  }
}
