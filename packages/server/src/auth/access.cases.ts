import { scenarios } from '../../../../fixtures/scenarios.ts';
import { newOperationId, type OperationId } from '@folkledger/core/ids';
import { deploy } from '@folkledger/database/deployment';
import { withdrawalImpact } from '@folkledger/core';
import {
  appendQuestion,
  recordSource,
  refreshDrafts,
} from '@folkledger/database/research';
import { insertReedOwner, type AuthDatabase } from '@folkledger/database/auth';
import { hashPassword } from 'better-auth/crypto';
import { expect, test, vi } from 'vitest';
import { research, type ResearchStore } from '../research/service.ts';
import { bootstrapReedOwner, reedAccess } from './access.ts';
import { captureReads, measure } from './performance.cases.ts';

const operations = new Map<string, OperationId>();

function op(label: string) {
  const existing = operations.get(label);
  if (existing) return existing;
  const id = newOperationId();
  operations.set(label, id);
  return id;
}

const settings = {
  FOLKLEDGER_MODE: 'fictional',
  FOLKLEDGER_AUTH_SECRET: crypto.randomUUID() + crypto.randomUUID(),
};
const origin = 'http://localhost:3000';
const read = { kind: 'readQuestion', treeId: 'reed', questionId: 'Q' } as const;
const write = {
  kind: 'createQuestion',
  treeId: 'reed',
  operationId: op('create-Q'),
  text: 'Who owned the shop?',
} as const;

function cookie(values: string[]) {
  return new Headers({
    cookie: values.map((value) => value.split(';')[0]).join('; '),
  });
}

export function verifyAccess(
  open: () => {
    store: Parameters<typeof deploy>[0];
    connect: (
      logger?: ReturnType<typeof captureReads>['logger'],
    ) => AuthDatabase;
    inspect: (
      query: string,
      args: (string | number)[],
    ) => Promise<{ rows: Record<string, unknown>[]; reads?: number }>;
  },
  directory: (index?: boolean) => string,
) {
  test('existing owner sessions and passwords survive the auth ID rebuild', async () => {
    const { store, connect } = open();
    await expect(
      deploy({
        ...store,
        commit(commands) {
          if (commands[0]?.args?.[1] === '017-auth-ids')
            throw Error('Paused before auth rebuild');
          return store.commit(commands);
        },
      }),
    ).rejects.toThrow('Paused before auth rebuild');
    const password = crypto.randomUUID();
    await expect(bootstrapReedOwner(store, settings, password)).rejects.toThrow(
      'not ready',
    );
    await insertReedOwner(
      store,
      'researcher@example.invalid',
      await hashPassword(password),
    );
    const first = reedAccess(connect(), settings, origin);
    const headers = cookie(await first.signIn(password));
    const trees = await first.previewTrees(headers);
    expect(trees).toHaveLength(1);
    await deploy(store);
    const next = reedAccess(connect(), settings, origin);
    expect(await next.previewTrees(headers)).toEqual(trees);
    await next.signOut(headers);
    expect(await next.previewTrees(headers)).toBeNull();
    expect(
      await next.previewTrees(cookie(await next.signIn(password))),
    ).toEqual(trees);
  });

  test('ordinary bootstrap opens an empty desk without any exercise grants', async () => {
    const { store, connect } = open();
    await deploy(store);
    const password = crypto.randomUUID();
    await bootstrapReedOwner(store, settings, password);
    const access = reedAccess(connect(), settings, origin);
    const headers = cookie(await access.signIn(password));
    expect(await access.previewTrees(headers)).toEqual([
      {
        treeId: 'workspace',
        label: 'Research',
        canWrite: true,
        comparison: false,
        questionId: null,
      },
    ]);
    expect(await access.bell(headers, { kind: 'read' })).toBeNull();
    expect(await store.read('SELECT * FROM study_reference')).toEqual([]);
    expect(await research(access.forRequest(headers), write)).toMatchObject({
      status: 'denied',
    });
    const result = await research(access.forRequest(headers), {
      ...write,
      treeId: 'workspace',
    });
    expect(result).toMatchObject({
      status: 'applied',
      question: { text: write.text, evidence: [] },
    });
    if (!('question' in result)) throw Error('No question');
    expect(result.question.manageSources).toBeUndefined();
    expect(await store.read('SELECT tree_id FROM question_revision')).toEqual([
      { tree_id: 'workspace' },
    ]);
  });
  test('unrelated trees can use the same comparison predecessor independently', async () => {
    const { store, connect } = open();
    await deploy(store);
    const password = crypto.randomUUID();
    const [original] = scenarios.bell;
    const second = {
      treeId: 'lake',
      label: 'Lake tree',
      comparison: {
        ...original.comparison,
        attributed: 'b',
        people: original.comparison.people.map((person) => ({
          ...person,
          name: 'Lee Lake',
          parent: 'Taylor Lake',
        })),
        household: {
          citation: 'Lake household',
          lines: ['Lee, boarder'],
          copy: 'Copied claim',
        },
      },
    } as const;
    await bootstrapReedOwner(store, settings, password, [
      original,
      second,
      { ...scenarios.reed[0], treeId: 'river', label: 'River tree' },
    ]);
    const access = reedAccess(connect(), settings, origin);
    const headers = cookie(await access.signIn(password));
    expect(await access.bell(headers, { kind: 'read' })).toBeNull();
    expect(
      await access.bell(headers, { kind: 'read', treeId: 'river' }),
    ).toBeNull();
    const first = await access.bell(headers, { kind: 'read', treeId: 'lake' });
    if (!first) throw Error('Missing comparison');
    expect(first.comparison?.attributed).toBe('b');
    expect(JSON.stringify(first)).not.toContain('Bell');
    const [lake, bell] = await Promise.all(
      ['lake', 'bell'].map((treeId) =>
        access.bell(headers, {
          treeId,
          kind: 'rename',
          subject: 'b',
          detail: treeId,
          operationId: newOperationId(),
          prior: first.prior,
          grant: first.grant,
        }),
      ),
    );
    expect(lake?.profiles[1]?.names).toEqual(['Lee Lake', 'lake']);
    expect(bell?.profiles[1]?.names).toEqual(['Alex Bell', 'bell']);
    const opened = await research(access.forRequest(headers), {
      ...write,
      treeId: 'river',
    });
    if (!('question' in opened)) throw Error('Missing question');
    expect(
      await research(access.forRequest(headers), {
        treeId: 'river',
        questionId: opened.question.questionId,
        questionRevision: 1,
        sourceRevision: 1,
        kind: 'attachSource',
        operationId: newOperationId(),
        content: directory(),
        acquisition: 'Study',
        rights: 'private',
      }),
    ).toMatchObject({ status: 'applied' });
  });
  async function blank() {
    const { store, connect, inspect } = open();
    await deploy(store);
    const password = crypto.randomUUID();
    await bootstrapReedOwner(store, settings, password, scenarios.all);
    const db = connect();
    const access = reedAccess(db, settings, origin);
    const headers = cookie(await access.signIn(password));
    const request = access.forRequest(headers);
    const counts = () =>
      store.read(`SELECT (SELECT count(*) FROM question_revision) AS revisions,
      (SELECT count(*) FROM question_audit) AS audits,
      (SELECT count(*) FROM question_receipt) AS receipts,
      (SELECT count(*) FROM question_work) AS pending`);
    return {
      store,
      db,
      access,
      headers,
      request,
      password,
      counts,
      connect,
      inspect,
    };
  }

  async function correctionCase(rights: 'tree' | 'private' = 'private') {
    const session = await blank();
    const send = (data: unknown) => research(session.request, data);
    const opened = await send(write);
    if (!('question' in opened)) throw Error('Missing question');
    const questionId = opened.question.questionId;
    const target = {
      treeId: 'reed',
      questionId,
      questionRevision: 1,
      sourceRevision: 1,
    };
    const load = () => send({ ...read, questionId });
    async function attach(operationId: string, index = false) {
      const result = await send({
        ...target,
        kind: 'attachSource',
        operationId: op(operationId),
        content: directory(index),
        acquisition: operationId,
        rights,
      });
      if (!('question' in result)) throw Error('Missing scan');
      const item = result.question.evidence.at(-1)!;
      expect(
        await send({
          ...target,
          kind: 'recordActivity',
          fragmentId: item.fragmentId,
          action: index ? 'located' : 'inspected',
          operationId: op('check-' + operationId),
        }),
      ).toMatchObject({ status: 'applied' });
      return item;
    }
    const d = await attach('D');
    const i = await attach('I', true);
    const fragmentId = d.fragmentId;
    const grant = await session.request.authorize(read);
    if (!grant?.sessionId) throw Error('Missing grant');
    const refresh = (
      workId: string,
      graph?: { label: string; from: string[] }[],
    ) =>
      refreshDrafts(
        session.db,
        { ...grant, sessionId: grant.sessionId! },
        { workId: op(workId), questionId, fragmentId },
        graph,
      );
    expect(
      await send({
        ...target,
        kind: 'recordReading',
        name: 'Mary Reed',
        operationId: op('O'),
        fragmentId,
      }),
    ).toMatchObject({ status: 'applied' });
    expect(
      await send({
        ...target,
        kind: 'relateIndex',
        operationId: op('link'),
        fragmentId: i.fragmentId,
        originId: fragmentId,
      }),
    ).toMatchObject({ status: 'applied' });
    const base = {
      fragmentId,
      readingRevision: 1,
      locator: d.locator,
      proposedText: 'M. Reed',
    };
    const proposal = {
      ...base,
      kind: 'proposeCorrection',
      treeId: 'reed',
      sourceRevision: 1,
      operationId: op('edit'),
      reason: 'Page 118 gives an initial.',
    };
    const accept = {
      ...target,
      ...base,
      kind: 'reviewCorrection',
      proposalId: op('edit'),
      original: 'Mary Reed',
      decision: 'accept',
      operationId: op('accept'),
    };
    return {
      ...session,
      refresh,
      load,
      send,
      target,
      attach,
      proposal,
      accept,
      fragmentId,
      indexId: i.fragmentId,
    };
  }

  test('review both identities, cancel without writing and recheck the dependency graph', async () => {
    const { store, send, load, target, indexId, fragmentId, proposal, accept } =
      await correctionCase();
    const review = {
      ...target,
      kind: 'reviewIdentity',
      fragmentId: indexId,
      originId: fragmentId,
      decision: 'link',
      operationId: op('L'),
      basis: 'Compare the index with the Nashville household.',
      readingRevision: 1,
    };
    const history = async () =>
      Promise.all(
        [
          'reed_identity',
          'reed_withdrawal',
          'reed_impact',
          'reed_dependency',
          'reed_connection',
          'reed_refresh',
          'question_revision',
          'question_work',
          'question_receipt',
          'reed_correction',
          'question_audit',
          'source_event',
          'reed_citation',
        ].map((table) =>
          store.read('SELECT * FROM ' + table + ' ORDER BY rowid'),
        ),
      );
    expect(
      await send({
        ...review,
        decision: 'neither',
        operationId: op('abstain'),
      }),
    ).toMatchObject({ status: 'applied' });
    const ids =
      await store.read(`SELECT id FROM user UNION ALL SELECT id FROM account
      UNION ALL SELECT id FROM session UNION ALL SELECT actor_id FROM tree_grant`);
    const identities = await store.read(
      'SELECT left_id, right_id FROM reed_identity',
    );
    expect(identities).toHaveLength(1);
    expect(ids).toHaveLength(5);
    const generated = [
      ...ids.map((row) => row.id),
      identities[0]?.left_id,
      identities[0]?.right_id,
      target.questionId,
      fragmentId,
      indexId,
    ];
    expect(new Set(generated).size).toBe(generated.length);
    for (const id of generated)
      expect(id).toMatch(
        /^[a-f0-9]{8}-[a-f0-9]{4}-7[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/,
      );
    expect(await store.read('SELECT * FROM reed_dependency')).toEqual([]);
    expect(await send({ ...review, treeId: 'control' })).toEqual({
      status: 'denied',
    });
    expect(await send(proposal)).toMatchObject({ status: 'applied' });
    expect(await send(accept)).toMatchObject({ status: 'applied' });
    expect(await send(review)).toEqual({ status: 'stale' });
    const approve = { ...review, readingRevision: 2 };
    await store.commit([
      {
        sql: `CREATE TRIGGER interrupt_link BEFORE INSERT ON reed_dependency WHEN NEW.node='X' BEGIN SELECT RAISE(ABORT,'interrupt'); END`,
      },
    ]);
    const interrupted = await history();
    expect(await send(approve)).toEqual({ status: 'unavailable' });
    expect(await history()).toEqual(interrupted);
    await store.commit([{ sql: 'DROP TRIGGER interrupt_link' }]);
    expect(await send(approve)).toMatchObject({ status: 'applied' });
    expect(await send(approve)).toMatchObject({ status: 'alreadyApplied' });
    expect(await send({ ...approve, basis: 'Different' })).toMatchObject({
      issue: 'operationConflict',
    });
    expect(
      await store.read('SELECT node FROM reed_dependency ORDER BY rowid'),
    ).toEqual(['J', 'K', 'S', 'T', 'X', 'Y'].map((node) => ({ node })));
    async function preview() {
      const outcome = await load();
      if (!('question' in outcome)) throw Error('Missing question');
      const comparison = outcome.question.evidence.find(
        (e) => e.fragmentId === indexId,
      )?.source?.identity;
      expect(comparison?.dismissed).toBe(review.basis);
      expect(comparison).toMatchObject({
        household: 'Martha Reid household, 7 Sample Lane',
        householdLocator: 'Household list, row 8',
        register: 'Martha Reid, 7 Sample Lane, Nashville',
        registerLocator: 'Residence register, entry 42',
        residence: 'Martha Reid lived at 7 Sample Lane.',
      });
      const link = comparison?.link;
      if (!link) throw Error('Missing link');
      expect(link).toMatchObject({
        basis: review.basis,
        reviewedRevision: 2,
      });
      return link;
    }
    const before = await history();
    const link = await preview();
    expect(link.left).not.toBe(link.right);
    expect(link.records.find((r) => r.node === 'Y')?.subject).toBe(link.right);
    expect(
      await store.read('SELECT DISTINCT left_id,right_id FROM reed_identity'),
    ).toEqual([{ left_id: link.left, right_id: link.right }]);
    const check = {
      kind: 'checkWithdrawal',
      treeId: 'reed',
      questionId: target.questionId,
      fragmentId: indexId,
      snapshot: link.snapshot,
    };
    expect(withdrawalImpact(link)).toEqual({
      remainingPath: undefined,
      effects: [
        { node: 'J', outcome: 'review', surviving: ['O'] },
        { node: 'K', outcome: 'review', surviving: ['H'] },
        { node: 'S', outcome: 'review', surviving: [] },
        { node: 'T', outcome: 'review', surviving: ['U'] },
        { node: 'X', outcome: 'private', surviving: [] },
        { node: 'Y', outcome: 'keep', surviving: ['H'] },
      ],
    });
    expect(await send(check)).toMatchObject({ status: 'read' });
    expect(await history()).toEqual(before);
    await store.commit([
      {
        sql: `INSERT INTO reed_dependency SELECT link_id,node,2,inputs,subject,'Edited passage' FROM reed_dependency WHERE node='T'`,
      },
    ]);
    const edited = await history();
    const withdraw = {
      ...target,
      kind: 'withdrawIdentity',
      fragmentId: indexId,
      originId: fragmentId,
      readingRevision: 2,
      operationId: op('split'),
      snapshot: link.snapshot,
      basis: 'The directory does not establish membership in this household.',
    };
    expect(await send(withdraw)).toEqual({ status: 'stale' });
    expect(await send(check)).toEqual({ status: 'stale' });
    expect(await history()).toEqual(edited);
    const updated = await preview();
    expect(updated.records.find((record) => record.node === 'T')?.wording).toBe(
      'Edited passage',
    );
    await store.commit([
      {
        sql: "INSERT INTO reed_connection VALUES (?,?,'third'),(?,?,'third')",
        args: [op('L'), link.left, op('L'), link.right],
      },
    ]);
    expect(await send({ ...check, snapshot: updated.snapshot })).toEqual({
      status: 'stale',
    });
    expect(withdrawalImpact(await preview()).remainingPath).toEqual([
      link.left,
      'third',
      link.right,
    ]);
    const connected = await preview();
    expect(await send({ ...withdraw, snapshot: connected.snapshot })).toEqual({
      status: 'stale',
    });
    expect(await store.read('SELECT * FROM reed_withdrawal')).toEqual([]);
    await store.commit([
      { sql: 'DELETE FROM reed_connection WHERE link_id=?', args: [op('L')] },
    ]);
    await store.commit([
      { sql: "UPDATE tree_grant SET revision=revision+1 WHERE tree_id='reed'" },
    ]);
    expect(await send({ ...withdraw, snapshot: updated.snapshot })).toEqual({
      status: 'stale',
    });
    const confirm = { ...withdraw, snapshot: (await preview()).snapshot };
    await store.commit([
      {
        sql: `CREATE TRIGGER interrupt_split BEFORE INSERT ON reed_impact WHEN NEW.node='X' BEGIN SELECT RAISE(ABORT,'interrupt'); END`,
      },
    ]);
    expect(await send(confirm)).toEqual({ status: 'unavailable' });
    expect(await history()).toEqual(edited);
    await store.commit([{ sql: 'DROP TRIGGER interrupt_split' }]);
    expect(await send(confirm)).toMatchObject({ status: 'applied' });
    const committed = await history();
    expect(await send(confirm)).toMatchObject({ status: 'alreadyApplied' });
    expect(await send({ ...confirm, basis: 'Different' })).toMatchObject({
      issue: 'operationConflict',
    });
    expect(await send({ ...confirm, operationId: op('again') })).toEqual({
      status: 'stale',
    });
    expect(await send({ ...approve, operationId: op('undo') })).toEqual({
      status: 'stale',
    });
    expect(await send({ ...check, snapshot: updated.snapshot })).toEqual({
      status: 'stale',
    });
    expect(await history()).toEqual(committed);
    expect(
      await store.read(
        'SELECT operation_id,link_id,snapshot FROM reed_withdrawal',
      ),
    ).toEqual([
      {
        operation_id: op('split'),
        link_id: op('L'),
        snapshot: confirm.snapshot,
      },
    ]);
    expect(
      await store.read(
        'SELECT node,revision,outcome FROM reed_impact ORDER BY node',
      ),
    ).toEqual([
      ...['J', 'K', 'S', 'T'].map((node) => ({
        node,
        revision: node === 'T' ? 2 : 1,
        outcome: 'review',
      })),
      { node: 'X', revision: 1, outcome: 'private' },
      { node: 'Y', revision: 1, outcome: 'keep' },
    ]);
    await store.commit([
      {
        sql: "INSERT INTO reed_dependency SELECT link_id,node,3,inputs,subject,'Later passage' FROM reed_dependency WHERE node='T' AND revision=2",
      },
    ]);
    const resolved = await preview();
    expect(resolved).toMatchObject({
      left: link.left,
      right: link.right,
      withdrawal: {
        basis: confirm.basis,
        effects: withdrawalImpact(updated).effects,
      },
    });
    expect(resolved.records).toEqual(
      updated.records.filter((r) => r.node !== 'X'),
    );
    expect(
      await store.read(
        "SELECT subject,wording FROM reed_dependency WHERE node='X'",
      ),
    ).toEqual([{ subject: null, wording: 'Which name belongs on this note?' }]);
    const result = await load();
    if (!('question' in result)) throw Error('Missing history');
    expect(JSON.stringify(result)).not.toContain('Which name belongs');
    expect(
      result.question.evidence.find((e) => e.fragmentId === fragmentId),
    ).toMatchObject({
      reading: 'M. Reed, clerk',
      readingRevision: 2,
      source: { directory: { observation: 'M. Reed' } },
    });
    expect(
      result.question.evidence.find((e) => e.fragmentId === indexId)?.source
        ?.originId,
    ).toBe(fragmentId);
    expect(
      await send({
        ...target,
        kind: 'recordActivity',
        operationId: op('hide'),
        fragmentId,
        action: 'withdrawn',
      }),
    ).toMatchObject({ status: 'applied' });
    expect(await send(check)).toEqual({ status: 'denied' });
    expect(await send(confirm)).toEqual({ status: 'denied' });
    expect(await send(approve)).toEqual({ status: 'denied' });
  });

  async function argumentCase() {
    const session = await correctionCase('tree');
    const { send, target, indexId, fragmentId, load } = session;
    const pair = {
      ...target,
      fragmentId: indexId,
      originId: fragmentId,
      readingRevision: 1,
    };
    const linked = await send({
      ...pair,
      kind: 'reviewIdentity',
      operationId: op('L'),
      decision: 'link',
      basis: 'Compare these readings.',
    });
    if (!('question' in linked)) throw Error('Missing comparison');
    const snapshot = linked.question.evidence.find(
      (e) => e.fragmentId === indexId,
    )?.source?.identity?.link?.snapshot;
    expect(
      await send({
        ...pair,
        kind: 'withdrawIdentity',
        operationId: op('split'),
        snapshot,
        basis: 'Different household.',
      }),
    ).toMatchObject({ status: 'applied' });
    const search = {
      ...target,
      fragmentId,
      kind: 'recordSearch',
      attempt: 'license',
      operationId: op('gap'),
    };
    expect(await send(search)).toMatchObject({ status: 'applied' });
    async function view() {
      const result = await load();
      if (result.status !== 'read') throw Error('Missing question');
      const argument = result.question.evidence.find(
        (e) => e.fragmentId === indexId,
      )?.source?.argument;
      if (!argument) throw Error('Missing argument');
      return argument;
    }
    const { snapshot: basis, version } = await view();
    const draft = {
      ...pair,
      snapshot: basis,
      version,
      kind: 'draftArgument',
      operationId: op('draft'),
      reasoning: 'Employment only.',
      conflict: 'The index expands an initial.',
    };
    const decide = {
      ...pair,
      snapshot: basis,
      version: 1,
      kind: 'decideArgument',
      draftId: op('draft'),
      operationId: op('decision'),
      decision: 'accept',
      rationale: 'Page records a clerk.',
    };
    return { ...session, search, draft, decide, view };
  }

  async function editionCase() {
    const session = await argumentCase();
    const { load, send, draft, decide, indexId, fragmentId, target } = session;
    async function reports() {
      const result = await load();
      if (result.status !== 'read') throw Error('Cannot read question');
      return result.question.evidence.find((e) => e.fragmentId === indexId)
        ?.source?.editions;
    }
    await send(draft);
    expect((await reports())?.preview).toBeUndefined();
    expect(await send(decide)).toMatchObject({ status: 'applied' });
    const preview = (await reports())?.preview;
    if (!preview) throw Error('Missing edition preview');
    const issue = {
      ...target,
      kind: 'issueEdition',
      operationId: op('edition'),
      originId: fragmentId,
      fragmentId: indexId,
      readingRevision: 1,
      snapshot: preview.snapshot,
      audience: 'self',
    };
    return { ...session, preview, issue, reports };
  }

  test('measure scoped Reed reads after withdrawal, issuance and correction', async () => {
    const {
      send,
      issue,
      proposal,
      accept,
      connect,
      inspect,
      store,
      headers,
      target,
      load,
    } = await editionCase();
    const { log, logger } = captureReads();
    const access = reedAccess(connect(logger), settings, origin);
    const run = async () => {
      log.length = 0;
      return research(access.forRequest(headers), {
        ...read,
        questionId: target.questionId,
      });
    };
    async function check(stage: 'withdrawn' | 'issued' | 'corrected') {
      const expected = await load();
      if (expected.status !== 'read') throw Error('Missing Reed question');
      const editions = expected.question.evidence.find(
        (item) => item.fragmentId === issue.fragmentId,
      )?.source?.editions;
      expect(editions?.issued.map((item) => item.stale)).toEqual(
        stage === 'withdrawn' ? [] : [stage === 'corrected'],
      );
      await measure(store.kind, { [stage]: run }, (_, value) =>
        expect(value).toEqual(expected),
      );
      let reads = 0;
      let bytes = 0;
      let copies = 0;
      for (const { query, args } of log) {
        const result = await inspect(query, args);
        reads += result.reads ?? 0;
        if (result.rows.some((row) => 'content' in row)) {
          bytes += new TextEncoder().encode(JSON.stringify(result.rows)).length;
          copies += result.rows.filter((r) => r.content).length;
        }
      }
      expect(log).toHaveLength(13);
      expect(copies).toBe(2);
      console.info(
        store.kind,
        stage,
        'queries/reads/source bytes/copies',
        log.length,
        store.kind === 'd1' ? reads : 'n/a',
        bytes,
        copies,
      );
    }
    await check('withdrawn');
    expect(await send(issue)).toMatchObject({ status: 'applied' });
    await check('issued');
    await send(proposal);
    expect(await send(accept)).toMatchObject({ status: 'applied' });
    await check('corrected');
  }, 60000);

  test('issue only the reviewed private edition and preserve it after correction', async () => {
    const { send, store, issue, preview, reports, proposal, accept } =
      await editionCase();
    expect(await store.read('SELECT * FROM reed_edition')).toEqual([]);
    expect(preview.report).toMatchObject({
      page: { locator: 'Directory, page 118' },
      indexCopy: { locator: 'Index, entry 17' },
      reading: 'Mary Reed',
      audience: 'self',
      decision: 'accept',
      searches: [{ outcome: 'inaccessible' }],
    });
    for (const forged of [
      { audience: 'tree' },
      { actorId: 'owner' },
      { decision: 'accept' },
      { report: preview.report },
    ])
      expect(await send({ ...issue, ...forged })).toMatchObject({
        status: 'invalid',
      });
    expect(await send({ ...issue, snapshot: '0'.repeat(64) })).toEqual({
      status: 'stale',
    });
    expect(await send(issue)).toMatchObject({ status: 'applied' });
    expect(await send(issue)).toMatchObject({ status: 'alreadyApplied' });
    expect(await send({ ...issue, operationId: op('duplicate') })).toEqual({
      status: 'stale',
    });
    expect((await reports())?.issued).toMatchObject([
      { stale: false, report: preview.report },
    ]);
    await send(proposal);
    expect(await send(accept)).toMatchObject({ status: 'applied' });
    const updated = await reports();
    expect(updated?.preview).toBeUndefined();
    expect(updated?.issued).toEqual([
      {
        id: op('edition'),
        at: expect.any(String),
        stale: true,
        report: preview.report,
      },
    ]);
    expect(
      await store.read(
        'SELECT decision FROM reed_argument WHERE decision IS NOT NULL',
      ),
    ).toEqual([{ decision: 'accept' }]);
    await store.commit([
      {
        sql: "UPDATE tree_grant SET actor_id='other',revision=revision+1 WHERE tree_id='reed'",
      },
    ]);
    expect(await reports()).toBeUndefined();
    expect(await send(issue)).toEqual({ status: 'denied' });
  });

  test('restored write access requires fresh review and permits reissue', async () => {
    const { send, issue, store, view, reports, draft, decide } =
      await editionCase();
    expect(await send(issue)).toMatchObject({ status: 'applied' });
    for (const permission of ['read', 'write']) {
      await store.commit([
        {
          sql: "UPDATE tree_grant SET permission=?,revision=revision+1 WHERE tree_id='reed'",
          args: [permission],
        },
      ]);
      if (permission === 'read') expect(await reports()).toBeUndefined();
    }
    expect((await reports())?.preview).toBeUndefined();
    const reissue = { ...issue, operationId: op('reissue') };
    expect(await send(reissue)).toEqual({ status: 'stale' });
    const { snapshot, version } = await view();
    expect(
      await send({ ...draft, operationId: op('revised'), snapshot, version }),
    ).toMatchObject({ status: 'applied' });
    expect(
      await send({
        ...decide,
        operationId: op('review-again'),
        draftId: op('revised'),
        snapshot,
        version: version + 1,
      }),
    ).toMatchObject({ status: 'applied' });
    const current = await reports();
    expect(current?.issued).toEqual([]);
    const fresh = current?.preview?.snapshot;
    expect(fresh).not.toBe(issue.snapshot);
    expect(await send({ ...reissue, snapshot: fresh })).toMatchObject({
      status: 'applied',
    });
    expect((await reports())?.issued).toMatchObject([
      { id: op('reissue'), stale: false },
    ]);
  });

  test('withdrawal during issuance prevents printing and removes the private preview', async () => {
    const {
      db,
      request,
      issue,
      send,
      store,
      load,
      target,
      fragmentId,
      preview,
    } = await editionCase();
    let withdrew = false;
    const racing = new Proxy(db, {
      get(targetDb, key) {
        if (key !== 'all') return Reflect.get(targetDb, key);
        return async (query: Parameters<typeof db.all>[0]) => {
          const result =
            'batch' in targetDb
              ? await targetDb.all<{ edition?: string }>(query)
              : targetDb.all<{ edition?: string }>(query);
          if (result[0]?.edition && !withdrew) {
            withdrew = true;
            expect(
              await send({
                ...target,
                fragmentId,
                kind: 'recordActivity',
                action: 'withdrawn',
                operationId: op('withdraw'),
              }),
            ).toMatchObject({ status: 'applied' });
          }
          return result;
        };
      },
    });
    const outcome = await research(
      {
        ...request,
        source(grant, input, at) {
          if (!grant.sessionId) throw Error('Missing session');
          return recordSource(
            racing,
            { ...grant, sessionId: grant.sessionId },
            input,
            at,
          );
        },
      },
      issue,
    );
    expect(withdrew).toBe(true);
    expect(outcome).toEqual({ status: 'stale' });
    expect(await send(issue)).toEqual({ status: 'denied' });
    expect(await store.read('SELECT * FROM reed_edition')).toEqual([]);
    const result = await load();
    expect(result.status).toBe('read');
    for (const hidden of [
      'editions',
      preview.report.page.locator,
      preview.report.argument,
      preview.snapshot,
    ])
      expect(JSON.stringify(result)).not.toContain(hidden);
  });

  test('edition approval needs current owner access even when both copies are tree-visible', async () => {
    const { send, issue, store, load, preview } = await editionCase();
    await store.commit([
      {
        sql: "UPDATE tree_grant SET permission='read',revision=revision+1 WHERE tree_id='reed'",
      },
    ]);
    expect(await send(issue)).toEqual({ status: 'denied' });
    const result = await load();
    expect(result.status).toBe('read');
    expect(JSON.stringify(result)).not.toContain(preview.report.argument);
    expect(JSON.stringify(result)).not.toContain('editions');
    expect(await store.read('SELECT * FROM reed_edition')).toEqual([]);
  });

  test('edition preview expires when rights change even if the owner can still read the copy', async () => {
    const { send, issue, store, fragmentId, reports } = await editionCase();
    await store.commit([
      {
        sql: "UPDATE source_event SET rights='private' WHERE fragment_id=? AND action='imported'",
        args: [fragmentId],
      },
    ]);
    expect((await reports())?.preview?.report.page.rights).toBe('private');
    expect(await send(issue)).toEqual({ status: 'stale' });
    expect(await store.read('SELECT * FROM reed_edition')).toEqual([]);
  });

  test('review only the exact private draft and preserve both people and the original evidence', async () => {
    const { send, store, draft, decide, view, load } = await argumentCase();
    const history = () =>
      Promise.all(
        [
          'reed_identity',
          'reed_withdrawal',
          'reed_dependency',
          'reed_citation',
          'source_event',
          'question_work',
        ].map((table) => store.read('SELECT * FROM ' + table)),
      );
    const before = await history();
    for (const invalid of [
      { ...draft, generated: true },
      { ...draft, indexRole: 'independent' },
      { ...decide, ownership: 'accept' },
      { ...decide, rationale: ' ' },
    ])
      expect(await send(invalid)).toMatchObject({ status: 'invalid' });
    expect(await send(decide)).toEqual({ status: 'stale' });
    expect(await send(draft)).toMatchObject({ status: 'applied' });
    expect(await send(draft)).toMatchObject({ status: 'alreadyApplied' });
    expect(await send({ ...decide, draftId: op('other') })).toEqual({
      status: 'stale',
    });
    expect(await send(decide)).toMatchObject({ status: 'applied' });
    expect(await send(decide)).toMatchObject({ status: 'alreadyApplied' });
    expect(await send({ ...decide, rationale: 'Changed' })).toMatchObject({
      issue: 'operationConflict',
    });
    expect(await view()).toMatchObject({
      version: 2,
      draft: {
        stale: false,
        review: { decision: 'accept', rationale: decide.rationale },
      },
    });
    expect(await history()).toEqual(before);
    await store.commit([
      {
        sql: "UPDATE tree_grant SET permission='read',revision=revision+1 WHERE tree_id='reed'",
      },
    ]);
    const result = await load();
    expect(result.status).toBe('read');
    expect(JSON.stringify(result)).not.toContain(draft.reasoning);
    expect(await send(decide)).toEqual({ status: 'denied' });
  });

  test('private argument stays hidden when another writer can see both copies', async () => {
    const { store, load, draft, decide, send } = await argumentCase();
    expect(await send(draft)).toMatchObject({ status: 'applied' });
    expect(await send(decide)).toMatchObject({ status: 'applied' });
    await store.commit([
      {
        sql: "UPDATE tree_grant SET actor_id='another-writer',revision=revision+1 WHERE tree_id='reed'",
      },
    ]);
    const result = await load();
    if (result.status !== 'read') throw Error('Missing shared question');
    expect(result.question.manageSources).toBe(true);
    expect(result.question.evidence.filter((e) => e.source)).toHaveLength(2);
    expect(JSON.stringify(result)).not.toContain(draft.reasoning);
    expect(JSON.stringify(result)).not.toContain(decide.rationale);
    expect(await send(decide)).toEqual({ status: 'denied' });
  });

  test('changed coverage and corrected readings require a fresh private argument', async () => {
    const { send, draft, decide, view, search, proposal, accept } =
      await argumentCase();
    expect(await send(draft)).toMatchObject({ status: 'applied' });
    expect(await send({ ...search, operationId: op('later') })).toMatchObject({
      status: 'applied',
    });
    expect(await send(decide)).toEqual({ status: 'stale' });
    const current = await view();
    expect(current.draft?.stale).toBe(true);
    expect(await send({ ...decide, snapshot: current.snapshot })).toEqual({
      status: 'stale',
    });
    expect(
      await send({
        ...draft,
        snapshot: current.snapshot,
        version: 1,
        operationId: op('second'),
      }),
    ).toMatchObject({ status: 'applied' });
    expect(
      await send({
        ...decide,
        snapshot: current.snapshot,
        version: 2,
        draftId: op('second'),
        decision: 'defer',
      }),
    ).toMatchObject({ status: 'applied' });
    expect(await send(proposal)).toMatchObject({ status: 'applied' });
    expect(await send(accept)).toMatchObject({ status: 'applied' });
    expect((await view()).draft).toMatchObject({
      stale: true,
      readingRevision: 1,
      review: { decision: 'defer' },
    });
  });

  test('a superseded private draft cannot override a rejection or reveal a withdrawn citation', async () => {
    const { send, draft, decide, view, load, target, fragmentId } =
      await argumentCase();
    expect(await send(draft)).toMatchObject({ status: 'applied' });
    expect(
      await send({ ...draft, operationId: op('revised'), version: 1 }),
    ).toMatchObject({ status: 'applied' });
    expect(await send(decide)).toEqual({ status: 'stale' });
    const reject = {
      ...decide,
      version: 2,
      draftId: op('revised'),
      decision: 'reject',
    };
    expect(await send(reject)).toMatchObject({ status: 'applied' });
    expect((await view()).draft?.review?.decision).toBe('reject');
    expect(
      await send({
        ...target,
        fragmentId,
        kind: 'recordActivity',
        action: 'withdrawn',
        operationId: op('hide'),
      }),
    ).toMatchObject({ status: 'applied' });
    expect(await send(reject)).toEqual({ status: 'denied' });
    const result = await load();
    expect(result.status).toBe('read');
    expect(JSON.stringify(result)).not.toContain(draft.reasoning);
  });

  test('argument review rechecks coverage after the snapshot read', async () => {
    const { send, draft, decide, db, request, search, store } =
      await argumentCase();
    expect(await send(draft)).toMatchObject({ status: 'applied' });
    const racing = new Proxy(db, {
      get(target, key) {
        if (key !== 'all') return Reflect.get(target, key);
        return async (query: Parameters<typeof db.all>[0]) => {
          const rows =
            'batch' in target
              ? await target.all<{ manifest?: string }>(query)
              : target.all<{ manifest?: string }>(query);
          if (rows[0]?.manifest)
            expect(
              await send({ ...search, operationId: op('race') }),
            ).toMatchObject({ status: 'applied' });
          return rows;
        };
      },
    });
    const result = await research(
      {
        ...request,
        source(grant, input, at) {
          if (!grant.sessionId) throw Error('Missing session');
          return recordSource(
            racing,
            { ...grant, sessionId: grant.sessionId },
            input,
            at,
          );
        },
      },
      decide,
    );
    expect(result).toEqual({ status: 'stale' });
    expect(await store.read('SELECT decision FROM reed_argument')).toEqual([
      { decision: null },
    ]);
  });

  async function linkedCase() {
    const { store, db, request, target, send, indexId, fragmentId } =
      await correctionCase();
    const source = {
      ...target,
      fragmentId: indexId,
      originId: fragmentId,
      readingRevision: 1,
      basis: 'Compare the household.',
    };
    const linked = await send({
      ...source,
      kind: 'reviewIdentity',
      operationId: op('L'),
      decision: 'link',
    });
    if (!('question' in linked)) throw Error('Missing comparison');
    const snapshot = linked.question.evidence.find(
      (item) => item.fragmentId === indexId,
    )?.source?.identity?.link?.snapshot;
    if (!snapshot) throw Error('Missing link');
    const withdraw = {
      ...source,
      kind: 'withdrawIdentity',
      operationId: op('split'),
      snapshot,
    };
    return { store, db, request, send, withdraw };
  }

  test('an interrupted withdrawal rolls back every impact before a single retry', async () => {
    const { store, send, withdraw } = await linkedCase();
    await store.commit([
      {
        sql: "CREATE TRIGGER stop_split BEFORE INSERT ON reed_impact WHEN NEW.node='Y' BEGIN SELECT RAISE(ABORT,'interrupt'); END",
      },
    ]);
    expect(await send(withdraw)).toEqual({ status: 'unavailable' });
    expect(await store.read('SELECT * FROM reed_withdrawal')).toEqual([]);
    expect(await store.read('SELECT * FROM reed_impact')).toEqual([]);
    await store.commit([{ sql: 'DROP TRIGGER stop_split' }]);
    expect(await send(withdraw)).toMatchObject({ status: 'applied' });
    expect(await send(withdraw)).toMatchObject({ status: 'alreadyApplied' });
    expect(await store.read('SELECT * FROM reed_withdrawal')).toHaveLength(1);
    expect(await store.read('SELECT * FROM reed_impact')).toHaveLength(6);
  });

  test('an edit between withdrawal planning and the write requires another review', async () => {
    const { store, db, request, withdraw } = await linkedCase();
    const racing = new Proxy(db, {
      get(target, key) {
        if (key !== 'all') return Reflect.get(target, key);
        return async (query: Parameters<typeof db.all>[0]) => {
          const rows =
            'batch' in target
              ? await target.all<{ operation?: string }>(query)
              : target.all<{ operation?: string }>(query);
          if (rows[0]?.operation === op('L'))
            await store.commit([
              {
                sql: "INSERT INTO reed_dependency SELECT link_id,node,2,inputs,subject,'Changed story' FROM reed_dependency WHERE node='S' AND revision=1",
              },
            ]);
          return rows;
        };
      },
    });
    const result = await research(
      {
        ...request,
        source(grant, input, at) {
          if (!grant.sessionId) throw Error('Missing session');
          return recordSource(
            racing,
            { ...grant, sessionId: grant.sessionId },
            input,
            at,
            withdrawalImpact,
          );
        },
      },
      withdraw,
    );
    expect(result).toEqual({ status: 'stale' });
    expect(
      await store.read(
        "SELECT revision FROM reed_dependency WHERE node='S' ORDER BY revision",
      ),
    ).toEqual([{ revision: 1 }, { revision: 2 }]);
    expect(await store.read('SELECT * FROM reed_withdrawal')).toEqual([]);
    expect(await store.read('SELECT * FROM reed_impact')).toEqual([]);
  });

  test('competing decisions on one base append exactly one revision and preserve its history', async () => {
    const { send, proposal, accept, access, password, store, load } =
      await correctionCase();
    const other = access.forRequest(cookie(await access.signIn(password)));
    expect(await send(proposal)).toMatchObject({ status: 'applied' });
    const rival = {
      ...proposal,
      proposedText: 'M Reed',
      operationId: op('second'),
    };
    expect(await research(other, rival)).toMatchObject({ status: 'applied' });
    const decisions = await Promise.all([
      send(accept),
      research(other, {
        ...accept,
        proposalId: rival.operationId,
        proposedText: rival.proposedText,
        operationId: op('decide-second'),
      }),
    ]);
    expect(decisions.map((d) => d.status).sort()).toEqual(['applied', 'stale']);
    const chosen =
      decisions[0]?.status === 'applied'
        ? proposal.proposedText
        : rival.proposedText;
    expect(
      await store.read(
        "SELECT base,proposed FROM reed_correction WHERE action='accept'",
      ),
    ).toEqual([{ base: 1, proposed: chosen }]);
    const next = {
      ...proposal,
      operationId: op('third'),
      readingRevision: 2,
      proposedText: 'M. Reed (initial)',
    };
    expect(await send(next)).toMatchObject({ status: 'applied' });
    expect(
      await send({
        ...accept,
        operationId: op('decide-third'),
        proposalId: next.operationId,
        readingRevision: 2,
        original: chosen,
        proposedText: next.proposedText,
      }),
    ).toMatchObject({ status: 'applied' });
    expect(await load()).toMatchObject({
      question: {
        evidence: [
          {
            readingRevision: 3,
            source: { directory: { observation: next.proposedText } },
          },
          { reading: 'Mary' },
        ],
      },
    });
    expect(
      await store.read(
        "SELECT base,original FROM reed_correction WHERE action='accept' ORDER BY base",
      ),
    ).toEqual([
      { base: 1, original: 'Mary Reed' },
      { base: 2, original: chosen },
    ]);
  });

  test('removing the derivation leaves the index without a verified origin', async () => {
    const { store, load, fragmentId, indexId } = await correctionCase();
    const index = async () => {
      const result = await load();
      if (!('question' in result)) throw Error('Missing question');
      return result.question.evidence.find(
        (item) => item.fragmentId === indexId,
      )?.source;
    };
    expect(await index()).toMatchObject({ originId: fragmentId });
    await store.commit([
      {
        sql: 'DELETE FROM reed_citation WHERE operation_id=?',
        args: [op('link')],
      },
    ]);
    expect(await index()).toMatchObject({ canLink: true });
    expect(await index()).not.toHaveProperty('originId');
  });

  test('an interrupted proposal leaves no decision, receipt or pending refresh', async () => {
    const { store, send, proposal, counts } = await correctionCase();
    const before = await counts();
    await store.commit([
      {
        sql: "CREATE TRIGGER stop_proposal AFTER INSERT ON reed_correction BEGIN SELECT RAISE(ABORT,'interrupted'); END",
      },
    ]);
    expect(await send(proposal)).toEqual({ status: 'unavailable' });
    expect(await counts()).toEqual(before);
    expect(await store.read('SELECT * FROM reed_correction')).toEqual([]);
    expect(await store.read('SELECT * FROM reed_refresh')).toEqual([]);
  });

  test('review appends one reading across sessions and invalidates both uses before refresh', async () => {
    const {
      send,
      load,
      proposal,
      accept,
      store,
      access,
      password,
      refresh,
      request,
    } = await correctionCase();
    expect(await send({ ...proposal, locator: 'different' })).toEqual({
      status: 'stale',
    });
    expect(await send({ ...proposal, reason: '' })).toMatchObject({
      status: 'invalid',
    });
    expect(await store.read('SELECT * FROM reed_correction')).toEqual([]);
    expect(await send(proposal)).toMatchObject({
      status: 'applied',
      state: 'pendingReview',
    });
    expect(
      await send({ ...proposal, operationId: op('another') }),
    ).toMatchObject({
      status: 'applied',
    });
    expect(await load()).toMatchObject({
      question: {
        evidence: [
          {
            readingRevision: 1,
            source: {
              directory: {
                observation: 'Mary Reed',
                drafts: [{ stale: false }, { stale: false }],
              },
            },
          },
          { reading: 'Mary' },
        ],
      },
    });
    expect(await send({ ...accept, proposedText: 'Different' })).toEqual({
      status: 'stale',
    });
    expect(await send({ ...accept, sourceRevision: 2 })).toEqual({
      status: 'stale',
    });
    const other = access.forRequest(cookie(await access.signIn(password)));
    expect(await research(other, proposal)).toMatchObject({
      status: 'alreadyApplied',
    });
    expect(
      await research(other, { ...proposal, reason: 'changed' }),
    ).toMatchObject({ status: 'invalid', issue: 'operationConflict' });
    expect(
      await research(
        {
          ...request,
          source: async (...args) => {
            await request.source!(...args);
            throw Error('Lost acknowledgment');
          },
        },
        accept,
      ),
    ).toEqual({ status: 'unavailable' });
    const recovered = await research(other, accept);
    expect(recovered).toMatchObject({
      status: 'alreadyApplied',
      question: {
        evidence: [
          {
            readingRevision: 2,
            reading: 'M. Reed, clerk',
            source: {
              content: directory(),
              directory: {
                observation: 'M. Reed',
                corrections: [
                  {
                    state: 'accepted',
                    base: 1,
                    original: 'Mary Reed',
                    reason: proposal.reason,
                    locator: proposal.locator,
                    review: { solo: true },
                  },
                  { state: 'stale' },
                ],
                drafts: [
                  {
                    label: 'occupation',
                    role: 'direct',
                    stale: true,
                    independent: false,
                  },
                  {
                    label: 'identity',
                    role: 'indirect',
                    stale: true,
                    independent: true,
                  },
                ],
              },
            },
          },
          {
            reading: 'Mary',
            source: { content: directory(true), originId: proposal.fragmentId },
          },
        ],
      },
    });
    expect(
      await send({
        ...accept,
        proposalId: op('another'),
        operationId: op('old'),
      }),
    ).toEqual({ status: 'stale' });
    expect(await send({ ...proposal, operationId: op('old-base') })).toEqual({
      status: 'stale',
    });
    expect(
      await store.read(
        'SELECT reading FROM reed_citation WHERE reading IS NOT NULL',
      ),
    ).toEqual([{ reading: 'Mary Reed' }]);
    expect(
      await store.read(
        "SELECT operation_id FROM reed_correction WHERE action='accept'",
      ),
    ).toEqual([{ operation_id: op('accept') }]);
    expect(await store.read('SELECT * FROM reed_refresh')).toEqual([]);
    expect(await refresh('edit')).toEqual([]);
    expect(await refresh('accept')).toEqual([{ dependent: 'identity' }]);
    expect(await refresh('accept')).toEqual([{ dependent: 'occupation' }]);
    expect(await refresh('accept')).toEqual([]);
    const retry = {
      kind: 'refreshSupport',
      treeId: 'reed',
      questionId: accept.questionId,
      fragmentId: proposal.fragmentId,
      sourceRevision: 1,
      questionRevision: 1,
      operationId: op('accept'),
    };
    expect(await send(retry)).toMatchObject({ status: 'alreadyApplied' });
    expect(await send({ ...retry, readingRevision: 2 })).toMatchObject({
      status: 'invalid',
    });
    expect(await send({ ...retry, operationId: op('edit') })).toEqual({
      status: 'denied',
    });
    expect(await load()).toMatchObject({
      question: {
        evidence: [
          {
            source: {
              directory: { drafts: [{ stale: true }, { stale: true }] },
            },
          },
          {},
        ],
      },
    });
  });

  test('declining a proposal prevents later acceptance and schedules no refresh', async () => {
    const { send, proposal, accept, refresh } = await correctionCase();
    expect(await send(proposal)).toMatchObject({ status: 'applied' });
    expect(
      await send({
        ...accept,
        decision: 'decline',
        operationId: op('declined'),
      }),
    ).toMatchObject({ status: 'applied' });
    expect(await send(accept)).toEqual({ status: 'stale' });
    expect(await refresh('declined')).toEqual([]);
  });

  test('replacement and withdrawal keep prior references without granting access', async () => {
    const {
      send,
      load,
      proposal,
      accept,
      attach,
      target,
      fragmentId,
      refresh,
    } = await correctionCase();
    expect(await send(proposal)).toMatchObject({ status: 'applied' });
    const next = await attach('replacement');
    const replacement = {
      ...target,
      kind: 'replaceScan',
      fragmentId,
      replacementId: next.fragmentId,
      operationId: op('replace'),
      readingRevision: 1,
    };
    expect(await send(replacement)).toMatchObject({ status: 'applied' });
    expect(await send(accept)).toEqual({
      status: 'stale',
    });
    expect(await load()).toMatchObject({
      question: {
        evidence: [
          {
            source: {
              content: directory(),
              directory: {
                anchorReview: true,
                observation: 'Mary Reed',
                corrections: [{ state: 'stale' }],
              },
            },
          },
          { source: { originId: fragmentId } },
          { fragmentId: next.fragmentId },
        ],
      },
    });
    const cycle = [
      { label: 'a', from: ['O', 'b'] },
      { label: 'b', from: ['a'] },
    ];
    expect(await refresh('replace', cycle)).toEqual([{ dependent: 'a' }]);
    expect(await refresh('replace', cycle)).toEqual([{ dependent: 'b' }]);
    expect(await refresh('replace', cycle)).toEqual([]);
    await send({
      ...target,
      fragmentId,
      kind: 'recordActivity',
      operationId: op('withdraw'),
      action: 'withdrawn',
    });
    expect(await send(proposal)).toEqual({ status: 'denied' });
    expect(await refresh('replace')).toEqual([]);
    expect(
      await send({
        ...accept,
        decision: 'decline',
        operationId: op('declined'),
      }),
    ).toEqual({ status: 'denied' });
    expect(JSON.stringify(await load())).not.toContain(proposal.reason);
  });

  test('manual searches resume with both leads and preserve every unavailable attempt', async () => {
    const { request, access, password, headers, store } = await blank();
    const send = (data: unknown) => research(request, data);
    const opened = await send(write);
    if (!('question' in opened)) throw Error('Missing question');
    const target = {
      treeId: 'reed',
      questionId: opened.question.questionId,
      questionRevision: 1,
      sourceRevision: 1,
    };
    const upload = {
      ...target,
      kind: 'attachSource',
      acquisition: 'Study',
      rights: 'private',
    };
    await send({ ...upload, content: directory(true), operationId: op('I') });
    const saved = await send({
      ...upload,
      content: directory(),
      operationId: op('D'),
    });
    if (!('question' in saved)) throw Error('Missing copies');
    const [index, page] = saved.question.evidence;
    if (!index || !page) throw Error('Missing copies');
    const search = {
      ...target,
      kind: 'recordSearch',
      fragmentId: page.fragmentId,
      attempt: 'license',
      operationId: op('first'),
    };
    expect(await send(search)).toEqual({ status: 'stale' });
    for (const [copy, action] of [
      [index, 'located'],
      [page, 'inspected'],
    ] as const) {
      await send({
        ...target,
        kind: 'recordActivity',
        fragmentId: copy.fragmentId,
        operationId: op(action),
        action,
      });
    }
    for (const forged of [
      { outcome: 'noResults' },
      { exhaustive: 'true' },
      { attempt: 'absence' },
      { attempt: 'indexQuery' },
    ]) {
      expect(await send({ ...search, ...forged })).toMatchObject({
        status: 'invalid',
      });
    }
    expect(await send({ ...search, questionRevision: 2 })).toEqual({
      status: 'stale',
    });
    expect(await send({ ...search, fragmentId: 'missing' })).toEqual({
      status: 'denied',
    });
    expect(
      await send({
        ...search,
        fragmentId: index.fragmentId,
        attempt: 'indexQuery',
        operationId: op('query'),
      }),
    ).toMatchObject({ status: 'applied' });
    expect(
      await send({
        ...search,
        attempt: 'pageInspection',
        operationId: op('page'),
      }),
    ).toMatchObject({ status: 'applied' });
    expect(await send(search)).toMatchObject({ status: 'applied' });
    expect(await send(search)).toMatchObject({ status: 'alreadyApplied' });
    expect(await send({ ...search, attempt: 'partnership' })).toEqual({
      status: 'invalid',
      issue: 'operationConflict',
    });
    for (const attempt of ['partnership', 'partnershipEmpty', 'license']) {
      expect(
        await send({ ...search, attempt, operationId: op(attempt) }),
      ).toMatchObject({ status: 'applied' });
    }
    await access.signOut(headers);
    const readBack = { ...read, questionId: target.questionId };
    expect(await send(readBack)).toEqual({ status: 'denied' });
    const fresh = access.forRequest(cookie(await access.signIn(password)));
    const leads = {
      terms: 'Cedar Quay Goods / 18 Example Row',
      jurisdiction: 'Nashville, Tennessee',
    };
    const gap = {
      ...leads,
      outcome: 'inaccessible',
      restriction: expect.stringContaining('unavailable'),
      nextStep: expect.stringContaining('again'),
      at: expect.stringMatching(/^\d{4}-.*Z$/),
    };
    expect(await research(fresh, readBack)).toMatchObject({
      question: {
        evidence: [
          { source: { attempts: [{ terms: 'Reed', outcome: 'discovered' }] } },
          {
            source: {
              attempts: [
                { coverage: '1904 · page 118 only', outcome: 'examined' },
                gap,
                { ...leads, outcome: 'unexamined' },
                {
                  ...leads,
                  outcome: 'noResults',
                  coverage: '1904 · catalog index only',
                },
                gap,
              ],
            },
          },
        ],
      },
    });
    expect(
      await research(fresh, {
        ...target,
        kind: 'recordActivity',
        fragmentId: page.fragmentId,
        operationId: op('withdraw'),
        action: 'withdrawn',
      }),
    ).toMatchObject({ status: 'applied' });
    expect(await research(fresh, search)).toEqual({ status: 'denied' });
    expect(JSON.stringify(await research(fresh, readBack))).not.toContain(
      'Cedar Quay',
    );
    expect(await store.read('SELECT COUNT(*) total FROM reed_search')).toEqual([
      { total: 6 },
    ]);
  });

  test('the inspected directory anchors a reading and a separate, revocable index citation', async () => {
    const { request, store, db } = await blank();
    const send = (data: unknown) => research(request, data);
    const opened = await send(write);
    if (!('question' in opened)) throw Error('Missing question');
    const target = {
      treeId: 'reed',
      questionId: opened.question.questionId,
      questionRevision: 1,
      sourceRevision: 1,
    };
    const upload = {
      ...target,
      kind: 'attachSource',
      acquisition: 'Study',
      rights: 'tree',
    };
    await send({ ...upload, content: directory(), operationId: op('D') });
    const saved = await send({
      ...upload,
      content: directory(true),
      operationId: op('I'),
    });
    if (!('question' in saved)) throw Error('Missing sources');
    const [d, i] = saved.question.evidence;
    if (!d || !i) throw Error('Missing copies');
    expect(i.source).not.toHaveProperty('originId');
    expect(i.source?.canLink).toBe(true);
    const observation = {
      ...target,
      kind: 'recordReading',
      fragmentId: d.fragmentId,
      name: 'Mary Reed',
      operationId: op('O'),
    };
    const link = {
      ...target,
      kind: 'relateIndex',
      fragmentId: i.fragmentId,
      originId: d.fragmentId,
      operationId: op('link'),
    };
    const activity = {
      ...target,
      kind: 'recordActivity',
      fragmentId: d.fragmentId,
    };
    expect(await send(observation)).toEqual({ status: 'stale' });
    expect(
      await send({
        ...activity,
        fragmentId: i.fragmentId,
        operationId: op('find'),
        action: 'located',
      }),
    ).toMatchObject({ status: 'applied' });
    expect(await send(link)).toEqual({ status: 'stale' });
    expect(
      await send({
        ...activity,
        operationId: op('inspect'),
        action: 'inspected',
      }),
    ).toMatchObject({ status: 'applied' });
    for (const invalid of [
      { ...observation, name: 'Owner' },
      { ...observation, date: '1904-01-01' },
      { ...link, independent: true },
      { ...link, originId: i.fragmentId },
      { ...link, originId: i.fragmentId, fragmentId: d.fragmentId },
    ]) {
      expect(await send(invalid)).toMatchObject({ status: 'invalid' });
    }
    expect(await send({ ...link, originId: 'missing' })).toEqual({
      status: 'denied',
    });
    let lost = false;
    const interrupted = new Proxy(db, {
      get(target, key) {
        if (key !== 'all') return Reflect.get(target, key);
        return async (query: Parameters<typeof db.all>[0]) => {
          const result =
            'batch' in target
              ? await target.all<{ operation_id?: string }>(query)
              : target.all<{ operation_id?: string }>(query);
          if (result[0]?.operation_id === observation.operationId) {
            lost = true;
            throw Error('Lost citation acknowledgment');
          }
          return result;
        };
      },
    });
    const recovered = await research(
      {
        ...request,
        source(grant, input, at) {
          if (!grant.sessionId) throw Error('Expected an active session');
          return recordSource(
            interrupted,
            { ...grant, sessionId: grant.sessionId },
            input,
            at,
          );
        },
      },
      observation,
    );
    expect(lost).toBe(true);
    expect(recovered).toMatchObject({ status: 'alreadyApplied' });
    expect(await send(observation)).toMatchObject({ status: 'alreadyApplied' });
    expect(await send(link)).toMatchObject({ status: 'applied' });
    expect(await send(link)).toMatchObject({ status: 'alreadyApplied' });
    expect(await send({ ...link, operationId: op('O') })).toMatchObject({
      issue: 'operationConflict',
    });
    expect(
      await store.read(
        'SELECT reading,origin_id FROM reed_citation ORDER BY rowid',
      ),
    ).toEqual([
      { reading: 'Mary Reed', origin_id: null },
      { reading: null, origin_id: d.fragmentId },
    ]);
    const reload = () => send({ ...read, questionId: target.questionId });
    expect(await reload()).toMatchObject({
      question: {
        evidence: [
          {
            reading: 'M. Reed, clerk',
            source: {
              directory: {
                observation: 'Mary Reed',
                date: '1904',
                precision: 'year',
                identity: 'uncertain',
                leads: ['Cedar Quay Goods', '18 Example Row'],
              },
            },
          },
          { reading: 'Mary', source: { originId: d.fragmentId } },
        ],
      },
    });
    await send({
      ...activity,
      operationId: op('withdraw'),
      action: 'withdrawn',
    });
    const restricted = await reload();
    expect(restricted).toMatchObject({
      question: { evidence: [{ reading: 'Mary' }] },
    });
    expect(JSON.stringify(restricted)).not.toContain(d.fragmentId);
    expect(JSON.stringify(restricted)).not.toContain('canLink');
    expect(JSON.stringify(restricted)).not.toContain('Cedar Quay');
    expect(await send(link)).toEqual({ status: 'denied' });
  });

  test('verified acquisitions keep distinct credits, scope, retries and withdrawal', async () => {
    const { request, store, access } = await blank();
    const created = await research(request, write);
    if (!('question' in created)) throw Error('Expected question');
    const questionId = created.question.questionId;
    const input = {
      kind: 'attachSource',
      treeId: 'reed',
      questionId,
      questionRevision: 1,
      sourceRevision: 1,
      operationId: op('import1'),
      content: directory(),
      acquisition: 'Reed study copy',
      rights: 'private',
    } as const;
    const send = (data: unknown) => research(request, data);
    expect(await research(access.forRequest(new Headers()), input)).toEqual({
      status: 'denied',
    });
    expect(
      await send({ ...input, content: 'AAAA' + input.content.slice(4) }),
    ).toMatchObject({ status: 'invalid' });
    expect(await send({ ...input, actorId: 'other' })).toMatchObject({
      status: 'invalid',
    });
    expect(await send({ ...input, questionRevision: 2 })).toEqual({
      status: 'stale',
    });
    expect(await send({ ...input, treeId: 'control' })).toEqual({
      status: 'denied',
    });
    expect(await store.read('SELECT * FROM source_event')).toEqual([]);
    const changed = await research(
      {
        ...request,
        async source(grant, command, at) {
          await store.commit([
            {
              sql: "UPDATE tree_grant SET revision=revision+1 WHERE tree_id='reed'",
            },
          ]);
          return request.source!(grant, command, at);
        },
      },
      input,
    );
    expect(changed).toEqual({ status: 'stale' });
    expect(await store.read('SELECT * FROM source_event')).toEqual([]);
    const first = await send(input);
    expect(first).toMatchObject({
      status: 'applied',
      question: {
        evidence: [
          {
            reading: 'M. Reed, clerk',
            source: { history: [{ action: 'imported' }] },
          },
        ],
      },
    });
    if (!('question' in first)) throw Error('Missing source');
    const fragmentId = first.question.evidence[0]!.fragmentId;
    expect(await send(input)).toMatchObject({ status: 'alreadyApplied' });
    expect(await send({ ...input, acquisition: 'Other' })).toMatchObject({
      issue: 'operationConflict',
    });
    const credit = (action: string) =>
      send({
        kind: 'recordActivity',
        action,
        treeId: 'reed',
        operationId: op(action),
        questionId,
        questionRevision: 1,
        sourceRevision: 1,
        fragmentId,
      });
    expect(await credit('checked')).toEqual({ status: 'stale' });
    for (const action of ['located', 'inspected', 'checked'])
      expect(await credit(action)).toMatchObject({ status: 'applied' });
    expect(await credit('reviewed')).toEqual({ status: 'stale' });
    const history = await store.read(
      'SELECT action,actor_id,recorded_at FROM source_event ORDER BY rowid',
    );
    expect(history.map((entry) => entry.action)).toEqual([
      'imported',
      'located',
      'inspected',
      'checked',
    ]);
    for (const event of history) {
      expect(event.actor_id).toBe((await request.authorize(read))?.actorId);
      expect(Date.parse(String(event.recorded_at))).toBeGreaterThan(0);
    }
    await store.commit([
      {
        sql: 'UPDATE source_event SET expires_at=0 WHERE operation_id=?',
        args: [op('import1')],
      },
    ]);
    expect(await send(input)).toEqual({ status: 'stale' });
    expect(await credit('withdrawn')).toMatchObject({
      status: 'applied',
      question: { evidence: [], nextAction: 'attachEvidence' },
    });
    expect(await send(input)).toEqual({ status: 'denied' });
    expect(await credit('checked')).toEqual({ status: 'denied' });
    const duplicate = {
      ...input,
      operationId: op('import2'),
      acquisition: 'Second copy',
    };
    expect(await send(duplicate)).toMatchObject({
      status: 'applied',
      question: {
        evidence: [
          {
            source: {
              acquisition: 'Second copy',
              history: [{ action: 'imported' }],
            },
          },
        ],
      },
    });
    expect(
      await store.read(
        "SELECT COUNT(DISTINCT fragment_id) fragments,COUNT(DISTINCT digest) hashes FROM source_event WHERE action='imported'",
      ),
    ).toEqual([{ fragments: 2, hashes: 1 }]);
    await store.commit([
      {
        sql: "UPDATE source_event SET content='AAAA' WHERE operation_id=?",
        args: [op('import2')],
      },
    ]);
    expect(await send({ ...read, questionId })).toMatchObject({
      question: { evidence: [] },
    });
  });

  test('private copies disappear on actor change and revoked rights win over an in-flight read', async () => {
    const { request, store } = await blank();
    const created = await research(request, write);
    if (!('question' in created)) throw Error('Missing question');
    const questionId = created.question.questionId;
    const target = { ...read, questionId };
    const input = {
      kind: 'attachSource',
      questionId,
      treeId: 'reed',
      operationId: op('one'),
      sourceRevision: 1,
      questionRevision: 1,
      rights: 'private',
      content: directory(),
      acquisition: 'Private note',
    } as const;
    expect(await research(request, input)).toMatchObject({ status: 'applied' });
    const shared = {
      ...input,
      rights: 'tree',
      operationId: op('two'),
      acquisition: 'Permitted note',
    } as const;
    expect(await research(request, shared)).toMatchObject({
      status: 'applied',
    });
    await store.commit([
      {
        sql: "UPDATE tree_grant SET actor_id='reader',revision=revision+1,permission='read' WHERE tree_id='reed'",
      },
    ]);
    const allowed = await research(request, target);
    expect(allowed).toMatchObject({
      status: 'read',
      question: {
        evidence: [{ source: { owned: false, acquisition: 'Permitted note' } }],
      },
    });
    expect(JSON.stringify(allowed)).not.toContain('Private note');
    expect(await research(request, shared)).toEqual({ status: 'denied' });
    const revoked = await research(
      {
        ...request,
        async question(grant, id) {
          const result = await request.question(grant, id);
          await store.commit([
            {
              sql: "UPDATE source_event SET rights='private' WHERE operation_id=?",
              args: [op('two')],
            },
          ]);
          return result;
        },
      },
      target,
    );
    expect(revoked).toEqual({ status: 'denied' });
    expect(await research(request, target)).toMatchObject({
      question: { evidence: [], nextAction: 'none' },
    });
  });

  test('a lost acknowledgment reconciles once across sessions and expiry requires review', async () => {
    const { store, access, request, headers, password, counts } = await blank();
    const command = {
      ...write,
      text: 'Did M. Reed own a Nashville store in 1904?',
    };
    expect(await research(access.forRequest(new Headers()), command)).toEqual({
      status: 'denied',
    });
    expect(await research(request, { ...command, treeId: 'foreign' })).toEqual({
      status: 'denied',
    });
    const lost = await research(
      {
        ...request,
        async commit(...args) {
          await request.commit(...args);
          throw new Error('lost acknowledgment');
        },
      },
      command,
    );
    expect(lost).toEqual({ status: 'unavailable' });
    await access.signOut(headers);
    const next = access.forRequest(cookie(await access.signIn(password)));
    const replay = await research(next, command);
    expect(replay).toMatchObject({
      status: 'alreadyApplied',
      question: {
        revision: 1,
        text: command.text,
        state: 'open',
        evidence: [],
        nextAction: 'attachEvidence',
      },
    });
    if (!('question' in replay)) throw Error('Missing question');
    expect(
      await research(next, { ...read, questionId: replay.question.questionId }),
    ).toEqual({ status: 'read', question: replay.question });
    expect(await research(next, write)).toEqual({
      status: 'invalid',
      issue: 'operationConflict',
    });
    expect(await counts()).toEqual([
      { revisions: 1, audits: 1, receipts: 1, pending: 1 },
    ]);
    await store.commit([{ sql: 'UPDATE question_receipt SET expires_at=0' }]);
    expect(await research(next, command)).toEqual({ status: 'stale' });
    await store.commit([{ sql: 'DELETE FROM question_receipt' }]);
    expect(await research(next, command)).toEqual({ status: 'stale' });
    expect(await counts()).toEqual([
      { revisions: 1, audits: 1, receipts: 0, pending: 1 },
    ]);
  });

  test('a failed pending insert rolls back provenance, revision, audit and receipt before concurrent retries', async () => {
    const { store, request, counts } = await blank();
    await store.commit([
      {
        sql: "CREATE TRIGGER interrupt BEFORE INSERT ON question_work BEGIN SELECT RAISE(ABORT,'interrupt'); END",
      },
    ]);
    expect(await research(request, write)).toEqual({ status: 'unavailable' });
    expect(await counts()).toEqual([
      { revisions: 0, audits: 0, receipts: 0, pending: 0 },
    ]);
    await store.commit([{ sql: 'DROP TRIGGER interrupt' }]);
    const results = await Promise.all([
      research(request, write),
      research(request, write),
    ]);
    expect(results.map((r) => r.status).sort()).toEqual([
      'alreadyApplied',
      'applied',
    ]);
    const ids = results.map((r) =>
      'question' in r ? r.question.questionId : null,
    );
    expect(ids[0]).toEqual(expect.any(String));
    expect(ids[1]).toBe(ids[0]);
    expect(await counts()).toEqual([
      { revisions: 1, audits: 1, receipts: 1, pending: 1 },
    ]);
  });

  test('a different actor or writable tree cannot reuse a receipt', async () => {
    const { store, request, counts } = await blank();
    const result = await research(request, write);
    if (!('question' in result)) throw Error('Missing initial result');
    await store.commit([
      {
        sql: "INSERT INTO tree_grant SELECT user_id,'other',actor_id,revision,permission FROM tree_grant WHERE tree_id='reed'",
      },
    ]);
    expect(await research(request, { ...write, treeId: 'other' })).toEqual({
      status: 'denied',
    });
    await store.commit([
      {
        sql: "UPDATE tree_grant SET actor_id='replacement', revision=revision+1 WHERE tree_id='reed'",
      },
    ]);
    expect(await research(request, write)).toEqual({ status: 'denied' });
    await store.commit([
      { sql: "UPDATE tree_grant SET permission='read' WHERE tree_id='reed'" },
    ]);
    expect(
      await research(request, {
        ...read,
        questionId: result.question.questionId,
      }),
    ).toMatchObject({ status: 'read', question: { nextAction: 'none' } });
    expect(await counts()).toEqual([
      { revisions: 1, audits: 1, receipts: 1, pending: 1 },
    ]);
  });

  test('Bell decisions use current access, preserve the household and reject competing withdrawals', async () => {
    const { access, headers, store } = await blank();
    const read = () => access.bell(headers, { kind: 'read' });
    const initial = await read();
    if (!initial) throw Error('Missing Bell case');
    expect(
      await research(access.forRequest(headers), { ...write, treeId: 'bell' }),
    ).toEqual({ status: 'denied' });
    expect(await store.read('SELECT * FROM question_revision')).toEqual([]);
    expect(await access.bell(new Headers(), { kind: 'read' })).toBeNull();
    const decision = {
      kind: 'neither',
      grant: initial.grant,
      prior: initial.prior,
      operationId: newOperationId(),
      detail: 'Neither is established.',
    } as const;
    const result = await access.bell(headers, decision);
    expect(result).toMatchObject({
      stale: false,
      reviewed: 'neither',
      household: initial.household,
      profiles: initial.profiles,
    });
    expect(await access.bell(headers, decision)).toEqual(result);
    expect(
      await access.bell(headers, { ...decision, detail: 'Changed reason.' }),
    ).toMatchObject({
      stale: true,
      comparison: { reason: decision.detail },
    });
    expect(
      await access.bell(headers, {
        ...decision,
        kind: 'withdraw',
        operationId: newOperationId(),
      }),
    ).toMatchObject({ stale: true, reviewed: 'neither' });
    expect(await store.read('SELECT kind FROM comparison_event')).toEqual([
      { kind: 'neither' },
    ]);
    await store.commit([
      {
        sql: "UPDATE tree_grant SET permission='revoked' WHERE tree_id='bell'",
      },
    ]);
    expect(await read()).toBeNull();
    expect(await access.bell(headers, decision)).toBeNull();
    expect(await access.previewTrees(headers)).toHaveLength(1);
  });

  test('a stale Bell review cannot expose a restricted history or write under a new grant', async () => {
    const { access, headers, store } = await blank();
    const state = await access.bell(headers, { kind: 'read' });
    if (!state) throw Error('Missing Bell case');
    const base = {
      prior: state.prior,
      grant: state.grant,
      operationId: newOperationId(),
    };
    await store.commit([
      { sql: "UPDATE tree_grant SET revision=revision+1 WHERE tree_id='bell'" },
    ]);
    const hidden = { ...base, kind: 'restrict', subject: 'b' } as const;
    expect(await access.bell(headers, hidden)).toMatchObject({
      stale: true,
      profiles: state.profiles,
    });
    await access.bell(headers, { ...hidden, grant: base.grant + 1 });
    const current = await access.bell(headers, {
      ...base,
      grant: base.grant + 1,
      operationId: newOperationId(),
      kind: 'withdraw',
      detail: 'Wrong link',
    });
    expect(current).toMatchObject({
      stale: true,
      reviewed: null,
      comparison: null,
      profiles: [state.profiles[0]],
    });
    expect(JSON.stringify(current)).not.toMatch(/Henry|1893/);
    expect(await store.read('SELECT kind FROM comparison_event')).toEqual([
      { kind: 'restrict' },
    ]);
  });

  test('only the winner based on revision six leaves dependent rows', async () => {
    const { store, request, db } = await blank();
    const grant = await request.authorize(write);
    if (!grant?.sessionId) throw Error('Missing authority');
    const authority = { ...grant, sessionId: grant.sessionId };
    await store.commit([
      {
        sql: "INSERT INTO question_revision VALUES('reed','Q',6,'Prior','author','2026-01-01')",
      },
    ]);
    const attempt = (id: string, base = 6) =>
      appendQuestion(db, authority, {
        operationId: op(id),
        text: id,
        questionId: 'Q',
        base,
        at: new Date().toISOString(),
      });
    await expect(attempt('skipped', 8)).rejects.toThrow();
    const race = await Promise.allSettled([attempt('one'), attempt('two')]);
    expect(race.filter((r) => r.status === 'fulfilled')).toHaveLength(1);
    const winner = race[0]?.status === 'fulfilled' ? 'one' : 'two';
    expect(
      await store.read(`SELECT q.title, q.revision,q.actor_id,w.operation_id FROM question_revision q
      JOIN question_audit a USING(tree_id,question_id,revision)
      JOIN question_receipt r USING(operation_id) JOIN question_work w USING(operation_id)`),
    ).toEqual([
      {
        title: winner,
        revision: 7,
        actor_id: grant.actorId,
        operation_id: op(winner),
      },
    ]);
  });

  test('revocation at commit and after commit prevents writing or returning a saved result', async () => {
    const { store, request, counts, access, headers } = await blank();
    const grant = await request.authorize(write);
    if (!grant) throw Error('Missing grant');
    await store.commit([{ sql: 'UPDATE tree_grant SET revision=revision+1' }]);
    await request.commit(grant, write, new Date().toISOString());
    expect(await counts()).toEqual([
      { revisions: 0, audits: 0, receipts: 0, pending: 0 },
    ]);
    const changed = await request.authorize(write);
    if (!changed) throw Error('Missing changed grant');
    const result = await research(
      {
        ...request,
        async commit(...args) {
          const saved = await request.commit(...args);
          await store.commit([
            { sql: "UPDATE tree_grant SET permission='read'" },
          ]);
          return saved;
        },
      },
      write,
    );
    expect(result).toEqual({ status: 'denied' });
    expect(await research(request, write)).toEqual({ status: 'denied' });
    await store.commit([{ sql: "UPDATE tree_grant SET permission='write'" }]);
    await access.signOut(headers);
    await request.commit(
      changed,
      { ...write, operationId: op('late') },
      new Date().toISOString(),
    );
    expect(await counts()).toEqual([
      { revisions: 1, audits: 1, receipts: 1, pending: 1 },
    ]);
  });

  test('preview requires an empty store and isolates overlapping question IDs', async () => {
    const { store, connect } = open();
    await deploy(store);
    const password = crypto.randomUUID();
    const seed = () =>
      bootstrapReedOwner(store, settings, password, scenarios.preview);
    await store.commit([
      {
        sql: "INSERT INTO preview_question VALUES ('other','existing','Existing',7)",
      },
    ]);
    await expect(seed()).rejects.toThrow('setup refused');
    expect(await store.read('SELECT revision FROM preview_question')).toEqual([
      { revision: 7 },
    ]);
    expect(await store.read('SELECT id FROM user')).toEqual([]);
    await store.commit([
      { sql: "DELETE FROM preview_question WHERE tree_id='other'" },
    ]);
    await seed();
    const snapshot = () =>
      store.read(
        'SELECT tree_id,id,revision FROM preview_question ORDER BY tree_id',
      );
    const before = await snapshot();
    await expect(seed()).rejects.toThrow('setup refused');
    expect(await snapshot()).toEqual(before);
    const access = reedAccess(connect(), settings, origin);
    const headers = cookie(await access.signIn(password));
    const scoped = access.forRequest(headers);
    expect(await access.previewTrees(new Headers())).toBeNull();
    expect(await access.questionDraftKey(new Headers())).toBeNull();
    const key = await access.questionDraftKey(headers);
    expect(key).toEqual({
      owner: expect.any(String),
      secret: expect.any(String),
    });
    expect(await access.questionDraftKey(headers)).toEqual(key);
    expect(await access.previewTrees(headers)).toEqual([
      {
        label: 'Reed tree',
        comparison: false,
        treeId: 'reed',
        canWrite: true,
        questionId: 'ownership',
      },
      {
        label: 'Mill tree',
        comparison: false,
        treeId: 'control',
        canWrite: false,
        questionId: 'ownership',
      },
      {
        label: 'Bell tree',
        comparison: true,
        treeId: 'bell',
        canWrite: false,
        questionId: null,
      },
    ]);
    const question = (treeId: string) =>
      research(scoped, { ...read, treeId, questionId: 'ownership' });
    const result = await question('reed');
    expect(result).toMatchObject({
      status: 'read',
      question: {
        revision: 1,
        nextAction: 'reviewEvidence',
        evidence: [{ reading: 'Mary Reed' }, { reading: 'Mary' }],
      },
    });
    expect(JSON.stringify(result)).not.toContain('FOLKLEDGER_PRIVATE_PROBE');
    expect(await question('control')).toMatchObject({
      question: { evidence: [{ reading: 'Mill operator' }] },
    });
    await store.commit([
      { sql: "UPDATE tree_grant SET revision=revision+1 WHERE tree_id='reed'" },
    ]);
    const rotated = await access.questionDraftKey(headers);
    expect(rotated?.owner).toBe(key?.owner);
    expect(rotated?.secret).not.toBe(key?.secret);
    expect(await question('other')).toEqual({ status: 'denied' });
    await store.commit([
      {
        sql: "UPDATE tree_grant SET permission='revoked' WHERE tree_id='reed'",
      },
    ]);
    expect(await question('reed')).toEqual({ status: 'denied' });
    expect(await access.questionDraftKey(headers)).toBeNull();
    expect(await access.previewTrees(headers)).toEqual([
      {
        label: 'Mill tree',
        comparison: false,
        treeId: 'control',
        canWrite: false,
        questionId: 'ownership',
      },
      {
        label: 'Bell tree',
        comparison: true,
        treeId: 'bell',
        canWrite: false,
        questionId: null,
      },
    ]);
  });

  test('owner setup distinguishes an unmigrated store from a refused commit', async () => {
    const { store } = open();
    const password = crypto.randomUUID();
    await expect(
      bootstrapReedOwner(store, settings, password, scenarios.all),
    ).rejects.toThrow(
      'Reed store not ready. Check the selected store and run migrations before owner setup.',
    );
    await deploy(store);
    await bootstrapReedOwner(store, settings, password, scenarios.all);
    await expect(
      bootstrapReedOwner(store, settings, password, scenarios.all),
    ).rejects.toThrow('setup refused');
  });

  test('a single fictional owner survives competing setup attempts and cannot be replaced', async () => {
    const { store, connect } = open();
    await deploy(store);
    const password = crypto.randomUUID();
    await expect(
      bootstrapReedOwner(store, { FOLKLEDGER_MODE: 'personal' }, password),
    ).rejects.toThrow();
    await expect(
      bootstrapReedOwner(store, settings, 'short'),
    ).rejects.toThrow();
    for (const secret of [undefined, 'short']) {
      expect(() =>
        reedAccess(
          connect(),
          { ...settings, FOLKLEDGER_AUTH_SECRET: secret },
          origin,
        ),
      ).toThrow('FOLKLEDGER_AUTH_SECRET');
    }
    const setup = () =>
      bootstrapReedOwner(store, settings, password, scenarios.all);
    const attempts = await Promise.allSettled([setup(), setup()]);
    expect(attempts.map((r) => r.status).sort()).toEqual([
      'fulfilled',
      'rejected',
    ]);
    await expect(
      bootstrapReedOwner(store, settings, crypto.randomUUID()),
    ).rejects.toThrow('setup refused');
    expect(
      await store.read(
        'SELECT tree_id,permission FROM tree_grant ORDER BY tree_id',
      ),
    ).toEqual([
      { tree_id: 'bell', permission: 'write' },
      { tree_id: 'reed', permission: 'write' },
    ]);
    for (const table of ['user', 'account', 'reed_owner']) {
      expect(await store.read('SELECT count(*) AS n FROM ' + table)).toEqual([
        { n: 1 },
      ]);
    }
    const access = reedAccess(connect(), settings, origin);
    await expect(access.signIn(crypto.randomUUID())).rejects.toThrow();
    expect((await access.signIn(password)).length).toBeGreaterThan(0);
    // A unique email alone would let setup reopen after an address change.
    await store.commit([
      { sql: "UPDATE user SET email='changed@example.invalid'" },
    ]);
    await expect(setup()).rejects.toThrow('setup refused');
    expect(await store.read('SELECT count(*) AS n FROM user')).toEqual([
      { n: 1 },
    ]);
  });

  test('a failed initial grant leaves no credentials and setup can retry', async () => {
    const { store } = open();
    await deploy(store);
    const password = crypto.randomUUID();
    await store.commit([
      {
        sql: "CREATE TRIGGER interrupt BEFORE INSERT ON tree_grant BEGIN SELECT RAISE(ABORT, 'interrupted'); END",
      },
    ]);
    await expect(
      bootstrapReedOwner(store, settings, password, scenarios.all),
    ).rejects.toThrow('setup refused');
    expect(await store.read('SELECT id FROM user')).toEqual([]);
    await store.commit([{ sql: 'DROP TRIGGER interrupt' }]);
    await bootstrapReedOwner(store, settings, password, scenarios.all);
  });

  test('resume the reviewed checkpoint with zero outbound requests available', async () => {
    const { send, issue, load, access, headers, password, target, counts } =
      await editionCase();
    expect(await send(issue)).toMatchObject({ status: 'applied' });
    const checkpoint = await load();
    expect(checkpoint.status).toBe('read');
    await access.signOut(headers);
    const before = await counts();
    const outbound = vi
      .spyOn(globalThis, 'fetch')
      .mockRejectedValue(Error('No outbound allowance'));
    try {
      const fresh = cookie(await access.signIn(password));
      expect(
        await research(access.forRequest(fresh), {
          ...read,
          questionId: target.questionId,
        }),
      ).toEqual(checkpoint);
      expect(await counts()).toEqual(before);
      expect(outbound).not.toHaveBeenCalled();
    } finally {
      outbound.mockRestore();
    }
  });

  test('expired authority cannot resume, renew or submit a pending change', async () => {
    const { store, access, headers, request, counts } = await blank();
    const result = await research(request, write);
    if (!('question' in result)) throw Error('Missing question');
    const resume = { ...read, questionId: result.question.questionId };
    expect((await research(request, resume)).status).toBe('read');
    const before = await counts();
    await store.commit([{ sql: 'UPDATE session SET expires_at=1' }]);
    for (const input of [
      resume,
      { ...write, operationId: op('after-expiry') },
    ]) {
      expect(await research(access.forRequest(headers), input)).toEqual({
        status: 'denied',
      });
    }
    expect(
      await store.read('SELECT id FROM session WHERE expires_at>1'),
    ).toEqual([]);
    expect(await counts()).toEqual(before);
  });

  test('revocation denies the next read and write independently for a session and a tree', async () => {
    const { store, connect } = open();
    await deploy(store);
    const password = crypto.randomUUID();
    await bootstrapReedOwner(store, settings, password, scenarios.all);
    const first = reedAccess(connect(), settings, origin);
    const second = reedAccess(connect(), settings, origin);
    const headers = cookie(await first.signIn(password));
    await store.commit([
      {
        sql: "INSERT INTO user (id,name,email) VALUES ('someone','Other','other@example.invalid')",
      },
      {
        sql: "INSERT INTO tree_grant VALUES ('someone','foreign','another',1,'write')",
      },
      {
        sql: "INSERT INTO tree_grant SELECT user_id,'other',actor_id,1,'read' FROM tree_grant WHERE tree_id='reed'",
      },
      {
        sql: 'CREATE TABLE example(tree_id TEXT PRIMARY KEY, revision INTEGER NOT NULL)',
      },
      { sql: "INSERT INTO example VALUES ('reed',1),('other',1)" },
    ]);
    const resources: Omit<ResearchStore, 'authorize'> = {
      async question(grant, questionId) {
        return {
          treeId: grant.treeId,
          questionId,
          text: write.text,
          state: 'open',
          revision: 1,
          canAttach: false,
          evidence: [],
        };
      },
      async reading() {
        return undefined;
      },
      async receipt() {
        return undefined;
      },
      async commit(grant, intent) {
        await store.commit([
          {
            sql: 'UPDATE example SET revision=revision+1 WHERE tree_id=?',
            args: [grant.treeId],
          },
        ]);
        return {
          status: 'applied',
          receipt: {
            accountId: grant.accountId,
            actorId: grant.actorId,
            intent,
            resultId: 'Q',
          },
        };
      },
    };
    const request = (h: Headers) => second.forRequest(h, resources);
    const denied = async (h: Headers, treeId = 'reed') => {
      for (const input of [read, write])
        expect(await research(request(h), { ...input, treeId })).toEqual({
          status: 'denied',
        });
    };
    await denied(new Headers());
    await denied(headers, 'unknown');
    await denied(headers, 'foreign');
    expect((await research(request(headers), read)).status).toBe('read');
    expect((await research(request(headers), write)).status).toBe('applied');
    expect(
      (await research(request(headers), { ...write, treeId: 'other' })).status,
    ).toBe('denied');
    await first.signOut(headers);
    await denied(headers);
    const active = cookie(await second.signIn(password));
    const bound = first.forRequest(active, resources);
    expect((await research(bound, read)).status).toBe('read');
    await store.commit([
      {
        sql: "UPDATE tree_grant SET permission='revoked',revision=revision+1 WHERE tree_id='reed'",
      },
    ]);
    await denied(active);
    expect((await research(bound, read)).status).toBe('denied');
    expect((await research(bound, { ...read, treeId: 'other' })).status).toBe(
      'read',
    );
    expect(await store.read('SELECT * FROM example ORDER BY tree_id')).toEqual([
      { tree_id: 'other', revision: 1 },
      { tree_id: 'reed', revision: 2 },
    ]);
  });
}
