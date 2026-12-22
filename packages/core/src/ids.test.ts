import { expect, expectTypeOf, test } from 'vitest';
import { version } from 'uuid';
import { newCorrelationId, newOperationId, type OperationId } from './ids.ts';

test('correlation references are independent of the retry key', () => {
  const operation = newOperationId();
  const first = newCorrelationId();
  const retry = newCorrelationId();
  expectTypeOf(first).not.toExtend<OperationId>();
  expectTypeOf<string>().not.toExtend<OperationId>();
  expect(new Set([operation, first, retry]).size).toBe(3);
  expect([operation, first, retry].map(version)).toEqual([7, 7, 7]);
});
