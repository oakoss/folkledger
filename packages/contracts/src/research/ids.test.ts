import { expect, test } from 'vitest';
import { parseBell, parseResearchInput } from '../index.ts';

const nil = '00000000-0000-0000-0000-000000000000';
const valid = '0194230a-9c70-7000-8000-000000000001';
const bell = {
  kind: 'restrict',
  subject: 'a',
  prior: nil,
  grant: 1,
  operationId: valid,
};
const reed = {
  kind: 'createQuestion',
  treeId: 'reed',
  operationId: valid,
  text: 'Who?',
};

test('the first Bell edit alone can use a nil predecessor', () => {
  expect(parseBell(bell)).toEqual(bell);
  expect(parseBell({ ...bell, prior: valid })).toBeTruthy();
  expect(parseResearchInput(reed)).toEqual({ input: reed });
});

test.each([
  nil,
  valid.replace('-7', '-4'),
  valid.replace('-8', '-c'),
  valid.toUpperCase(),
  'bad',
])('rejects invalid operation %s', (operationId) => {
  expect(parseBell({ ...bell, operationId })).toBeNull();
  if (operationId !== nil)
    expect(parseBell({ ...bell, prior: operationId })).toBeNull();
  expect(parseResearchInput({ ...reed, operationId })).toMatchObject({
    status: 'invalid',
  });
});
