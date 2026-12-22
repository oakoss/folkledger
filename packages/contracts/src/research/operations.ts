import { operationId } from './ids.ts';
import { type } from 'arktype';

const id = type('0 < string <= 128').and(/^[a-zA-Z0-9_-]+$/);
export const researchTextLimit = 4096;
const text = type('string > 0').atMostLength(researchTextLimit).and(/\S/);
const revision = type('number.integer > 0').narrow((value) =>
  Number.isSafeInteger(value),
);
const target = { '+': 'reject', treeId: id } as const;

const create = type({
  ...target,
  kind: "'createQuestion'",
  operationId,
  text,
});
const reference = { ...target, questionId: id } as const;
const questionReference = type(reference);
const read = type({ ...reference, kind: "'readQuestion'" });
const propose = type({
  ...target,
  kind: "'proposeCorrection'",
  operationId,
  fragmentId: id,
  readingRevision: revision,
  sourceRevision: revision,
  locator: text,
  proposedText: text,
  reason: text,
});
const rights = type("'private' | 'tree'");
const activity = type(
  "'located' | 'inspected' | 'checked' | 'reviewed' | 'withdrawn'",
);
const sourceTarget = {
  ...reference,
  operationId,
  questionRevision: revision,
  sourceRevision: revision,
};
const attach = type({
  ...sourceTarget,
  kind: "'attachSource'",
  content: /^[A-Za-z0-9+/]+={0,2}$/,
  acquisition: text,
  rights,
});
const credit = type({
  ...sourceTarget,
  kind: "'recordActivity'",
  fragmentId: id,
  action: activity,
});
const citation = { ...sourceTarget, fragmentId: id };
const reviewIdentity = type({
  ...citation,
  kind: "'reviewIdentity'",
  originId: id,
  readingRevision: revision,
  decision: "'link' | 'neither'",
  basis: text,
});
const checkWithdrawal = type({
  ...reference,
  kind: "'checkWithdrawal'",
  fragmentId: id,
  snapshot: /^[a-f0-9]{64}$/,
});
const observe = type({ ...citation, kind: "'recordReading'", name: text });
const derive = type({ ...citation, kind: "'relateIndex'", originId: id });
const searchCase = type(
  "'indexQuery' | 'pageInspection' | 'license' | 'partnership' | 'partnershipEmpty'",
);
const search = type({
  ...citation,
  kind: "'recordSearch'",
  attempt: searchCase,
});
const review = type({
  ...citation,
  kind: "'reviewCorrection'",
  proposalId: id,
  readingRevision: revision,
  locator: text,
  original: text,
  proposedText: text,
  decision: "'accept' | 'decline'",
});
const replace = type({
  ...citation,
  kind: "'replaceScan'",
  readingRevision: revision,
  replacementId: id,
});
const argumentTarget = {
  ...citation,
  originId: id,
  readingRevision: revision,
  snapshot: /^[a-f0-9]{64}$/,
  version: type('number.integer >= 0'),
} as const;
const verdict = type("'accept' | 'reject' | 'defer'");
const sourceCommand = attach
  .or({
    ...citation,
    kind: "'issueEdition'",
    originId: id,
    readingRevision: revision,
    audience: "'self'",
    snapshot: /^[a-f0-9]{64}$/,
  })
  .or({
    ...argumentTarget,
    kind: "'draftArgument'",
    reasoning: text,
    conflict: text,
  })
  .or({
    ...argumentTarget,
    kind: "'decideArgument'",
    draftId: id,
    decision: verdict,
    rationale: text,
  })
  .or(reviewIdentity)
  .or({
    ...citation,
    kind: "'withdrawIdentity'",
    originId: id,
    readingRevision: revision,
    snapshot: /^[a-f0-9]{64}$/,
    basis: text,
  })
  .or(credit)
  .or(observe)
  .or(derive)
  .or(search)
  .or(review)
  .or({ ...citation, kind: "'refreshSupport'" })
  .or(replace);
export type SourceCommand = typeof sourceCommand.infer;
const operation = create
  .or(read)
  .or(propose)
  .or(sourceCommand)
  .or(checkWithdrawal);
export type ResearchInput = typeof operation.infer;
export type ResearchCommand = typeof create.infer | typeof propose.infer;

const searchDetails = {
  '+': 'reject',
  repository: text,
  collection: text,
  jurisdiction: text,
  terms: text,
  coverage: text,
  restriction: text,
  nextStep: text,
  outcome:
    "'discovered' | 'examined' | 'inaccessible' | 'unexamined' | 'noResults'",
} as const;
const editionCopy = type({
  '+': 'reject',
  id,
  revision,
  locator: text,
  wording: text,
  rights: "'private' | 'tree'",
  access: text,
  digest: /^[a-f0-9]{64}$/,
  credits: type({
    '+': 'reject',
    actor: id,
    at: text,
    action: "'imported' | 'located' | 'inspected' | 'checked' | 'reviewed'",
  }).array(),
});
const report = type({
  context: {
    '+': 'reject',
    name: text,
    occupation: text,
    language: text,
    script: text,
    place: text,
    date: text,
    precision: "'year'",
    calendar: text,
    identity: "'uncertain'",
    leads: text.array(),
  },
  '+': 'reject',
  template: "'reed-v1' | 'reed-v2'",
  format: "'en-US/Gregorian/UTC'",
  audience: "'self'",
  title: text,
  revision,
  reviewer: id,
  reviewed: text,
  decisionId: id,
  decision: "'accept'",
  reason: text,
  argument: text,
  conflict: text,
  draftId: id,
  reading: text,
  readingRevision: revision,
  page: editionCopy,
  indexCopy: editionCopy,
  contrary: type({
    '+': 'reject',
    id,
    revision,
    locator: text,
    wording: text,
  }).array(),
  searches: type({
    '+': 'reject',
    id,
    collection: text,
    at: text,
    coverage: text,
    restriction: text,
    outcome:
      "'discovered' | 'examined' | 'inaccessible' | 'unexamined' | 'noResults'",
    next: text,
  }).array(),
});
const evidence = type({
  '+': 'reject',
  fragmentId: id,
  sourceRevision: revision,
  readingRevision: revision,
  locator: 'string',
  reading: 'string',
  'source?': {
    '+': 'reject',
    content: /^[A-Za-z0-9+/]{1,4096}={0,2}$/,
    owned: 'boolean',
    acquisition: text,
    rights,
    'directory?': {
      '+': 'reject',
      name: text,
      occupation: text,
      language: text,
      script: text,
      place: text,
      date: text,
      precision: "'year'",
      calendar: text,
      identity: "'uncertain'",
      leads: text.array(),
      exerciseName: text,
      'observation?': text,
      'anchorReview?': 'true',
      'pendingRefresh?': operationId,
      'corrections?': type({
        '+': 'reject',
        proposalId: id,
        base: revision,
        original: text,
        proposedText: text,
        reason: text,
        locator: text,
        actorId: id,
        at: text,
        state: "'pending' | 'accepted' | 'declined' | 'stale'",
        'review?': { '+': 'reject', actorId: id, at: text, solo: 'boolean' },
      }).array(),
      'drafts?': type({
        '+': 'reject',
        label: "'occupation' | 'identity'",
        role: "'direct' | 'indirect'",
        stale: 'boolean',
        independent: 'boolean',
      }).array(),
    },
    'originId?': id,
    'editions?': {
      '+': 'reject',
      'preview?': { '+': 'reject', snapshot: /^[a-f0-9]{64}$/, report },
      issued: type({
        '+': 'reject',
        id,
        at: text,
        stale: 'boolean',
        report,
      }).array(),
    },
    'argument?': {
      '+': 'reject',
      snapshot: /^[a-f0-9]{64}$/,
      version: 'number.integer >= 0',
      'draft?': {
        '+': 'reject',
        draftId: id,
        reasoning: text,
        conflict: text,
        stale: 'boolean',
        readingRevision: revision,
        'review?': {
          '+': 'reject',
          decision: verdict,
          rationale: text,
          at: text,
          actorId: id,
        },
      },
    },
    'identity?': {
      '+': 'reject',
      household: text,
      householdLocator: text,
      register: text,
      registerLocator: text,
      residence: text,
      readingRevision: revision,
      'dismissed?': text,
      'link?': {
        linkKey: id,
        '+': 'reject',
        left: id,
        right: id,
        basis: text,
        snapshot: /^[a-f0-9]{64}$/,
        reviewedRevision: revision,
        'withdrawal?': {
          '+': 'reject',
          basis: text,
          effects: type({
            '+': 'reject',
            node: id,
            outcome: "'review' | 'private' | 'keep'",
            surviving: id.array(),
          }).array(),
        },
        connections: type({ '+': 'reject', left: id, right: id }).array(),
        records: type({
          wording: text,
          '+': 'reject',
          node: id,
          revision,
          inputs: id.array(),
          subject: id.or('null'),
        }).array(),
      },
    },
    'canLink?': 'true',
    'attempts?': type({
      ...searchDetails,
      at: type('string').narrow((value) => Number.isFinite(Date.parse(value))),
    }).array(),
    'choices?': type({ ...searchDetails, attempt: searchCase }).array(),
    history: type({
      '+': 'reject',
      action: activity.or("'imported'"),
      actorId: id,
      self: 'boolean',
      at: type('string').narrow((value) => Number.isFinite(Date.parse(value))),
    }).array(),
  },
});
const question = type({
  '+': 'reject',
  questionId: id,
  text,
  revision,
  state: "'open'",
  evidence: evidence.array(),
  nextAction: "'attachEvidence' | 'reviewEvidence' | 'none'",
  'manageSources?': 'true',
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
    status: "'applied' | 'alreadyApplied'",
    operationId,
    question,
  })
  .or({
    '+': 'reject',
    status: "'read'",
    question,
  })
  .or({
    '+': 'reject',
    status: "'applied' | 'alreadyApplied'",
    operationId,
    proposalId: id,
    state: "'pendingReview'",
  });
export type ResearchResult = typeof result.infer;

function boundedRequest(value: unknown, allowNullPrototype = false) {
  if (!value || typeof value !== 'object') return false;
  const prototype: unknown = Object.getPrototypeOf(value);
  if (
    prototype !== Object.prototype &&
    !(allowNullPrototype && prototype === null)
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

export function parseQuestionReference(value: unknown) {
  // TanStack Router decodes search into a null-prototype object.
  if (!boundedRequest(value, true) || !questionReference.allows(value)) return;
  return { treeId: value.treeId, questionId: value.questionId };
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
  const parsed = result(value);
  return parsed instanceof type.errors ? { status: 'unavailable' } : parsed;
}
