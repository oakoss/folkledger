import { type } from 'arktype';

const id = type('0 < string <= 128').and(/^[a-zA-Z0-9_-]+$/);
const text = type('0 < string <= 4096').and(/\S/);
const revision = type('number.integer > 0').narrow(Number.isSafeInteger);
const target = { '+': 'reject', treeId: id } as const;

const create = type({
  ...target,
  kind: "'createQuestion'",
  operationId: id,
  text,
});
const read = type({
  ...target,
  kind: "'readQuestion'",
  questionId: id,
});
const propose = type({
  ...target,
  kind: "'proposeCorrection'",
  operationId: id,
  fragmentId: id,
  readingRevision: revision,
  sourceRevision: revision,
  locator: text,
  proposedText: text,
  reason: text,
});
const operation = create.or(read).or(propose);
export type ResearchInput = typeof operation.infer;
export type ResearchCommand = Exclude<ResearchInput, { kind: 'readQuestion' }>;

const evidence = type({
  '+': 'reject',
  fragmentId: id,
  sourceRevision: revision,
  readingRevision: revision,
  locator: 'string',
  reading: 'string',
});
const question = type({
  '+': 'reject',
  questionId: id,
  text,
  revision,
  state: "'open'",
  evidence: evidence.array(),
  nextAction: "'attachEvidence' | 'reviewEvidence' | 'none'",
});
export type Question = typeof question.infer;

const field = type("'text' | 'reason' | 'locator' | 'proposedText'");
const failure = type({
  '+': 'reject',
  status: "'denied' | 'stale' | 'unavailable'",
}).or({
  '+': 'reject',
  status: "'invalid'",
  issue: "'invalidInput' | 'operationConflict'",
  'field?': field,
});
const result = failure
  .or({
    '+': 'reject',
    status: "'read'",
    question,
  })
  .or({
    '+': 'reject',
    status: "'applied' | 'alreadyApplied'",
    operationId: id,
    question,
  })
  .or({
    '+': 'reject',
    status: "'applied' | 'alreadyApplied'",
    operationId: id,
    proposalId: id,
    state: "'pendingReview'",
  });
export type ResearchResult = typeof result.infer;

function boundedRequest(value: unknown) {
  if (
    !value ||
    typeof value !== 'object' ||
    Object.getPrototypeOf(value) !== Object.prototype
  )
    return false;
  // Bound flat requests before validation, including unrecognized fields.
  const keys = Reflect.ownKeys(value);
  if (keys.length > 16) return false;
  for (const key of keys) {
    const property = Object.getOwnPropertyDescriptor(value, key);
    if (
      typeof key !== 'string' ||
      key.length > 32 ||
      !property?.enumerable ||
      !('value' in property)
    )
      return false;
    const field: unknown = property.value;
    if (
      typeof field !== 'number' &&
      (typeof field !== 'string' || field.length > 4096)
    )
      return false;
  }
  return true;
}

export function parseResearchInput(value: unknown) {
  const invalid = { status: 'invalid', issue: 'invalidInput' } as const;
  if (!boundedRequest(value)) return invalid;
  const parsed = operation(value);
  if (!(parsed instanceof type.errors)) return { input: parsed };
  const key = parsed.issues[0]?.path[0];
  return field.allows(key) ? { ...invalid, field: key } : invalid;
}

export function safeResearchResult(value: unknown): ResearchResult {
  return result.allows(value) ? value : { status: 'unavailable' };
}
