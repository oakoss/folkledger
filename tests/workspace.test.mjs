import assert from 'node:assert/strict';
import { test } from 'node:test';
import { validateRuntime } from '../packages/server/src/config.server.ts';
import { checkVersions } from '../scripts/check-workspace.mjs';

test('development accepts only explicit fictional mode and never echoes the input', () => {
  validateRuntime({ FOLKLEDGER_MODE: 'fictional' });
  for (const settings of [
    {},
    { FOLKLEDGER_MODE: 'FOLKLEDGER_PRIVATE_PROBE' },
  ]) {
    assert.throws(() => validateRuntime(settings), {
      message: 'Set FOLKLEDGER_MODE to fictional. Other modes are unavailable.',
    });
  }
});

test('a second runtime version under another consumer fails with both owners', () => {
  const web = { name: 'web', dependencies: { react: { version: '1.0.0' } } };
  const fixture = {
    name: 'fixture',
    devDependencies: {
      tool: {
        dependencies: { alias: { from: 'react', version: '2.0.0' } },
      },
    },
  };
  checkVersions([web]);
  assert.throws(
    () => checkVersions([web, fixture]),
    /Duplicate react: 1.0.0 in web and 2.0.0 in fixture/,
  );
});
