import { expect, test } from 'vitest';
import { validateRuntime } from '../packages/server/src/config.server.ts';

test('development requires explicit fictional mode without echoing invalid input', () => {
  expect(() => validateRuntime({ FOLKLEDGER_MODE: 'fictional' })).not.toThrow();
  for (const settings of [
    {},
    { FOLKLEDGER_MODE: 'FOLKLEDGER_PRIVATE_PROBE' },
  ]) {
    expect(() => validateRuntime(settings)).toThrow(
      new Error(
        'Set FOLKLEDGER_MODE to fictional. Other modes are unavailable.',
      ),
    );
  }
});
