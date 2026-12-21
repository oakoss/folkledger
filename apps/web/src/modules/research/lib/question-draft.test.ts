import { newOperationId } from '@folkledger/core/ids';
import { expect, test } from 'vitest';
import { questionDraft } from './question-draft';

function tab(): Storage {
  const data = new Map<string, string>();
  return {
    get length() {
      return data.size;
    },
    clear: () => data.clear(),
    key: (i) => Array.from(data.keys())[i] ?? null,
    getItem: (name) => data.get(name) ?? null,
    setItem: (name, value) => data.set(name, value),
    removeItem: (name) => data.delete(name),
  };
}

test('an older save cannot replace newer text or resurrect a discarded draft', async () => {
  const storage = tab();
  const key = btoa('a'.repeat(32));
  const editor = await questionDraft(key, storage);
  const id = newOperationId();
  await Promise.all([editor.save('first', null), editor.save('  last\n', id)]);
  const other = await questionDraft(btoa('b'.repeat(32)), storage);
  expect(await other.read()).toBeNull();
  const restored = await questionDraft(key, storage);
  expect(await restored.read()).toEqual({
    text: '  last\n',
    operation: id,
    version: 1,
    revision: 0,
  });
  const write = editor.save('late', null);
  editor.discard();
  await write;
  expect(await restored.read()).toBeNull();
});

test.each([
  { version: 1, revision: 0, operation: crypto.randomUUID() },
  { version: 2, revision: 0 },
  { version: 1, revision: 1 },
])('quarantines incompatible versions and stale bases %o', async (metadata) => {
  const storage = tab();
  const raw = crypto.getRandomValues(new Uint8Array(32));
  const editor = await questionDraft(
    btoa(String.fromCharCode(...raw)),
    storage,
  );
  await editor.save('test', null);
  const name = storage.key(0)!;
  const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, [
    'encrypt',
  ]);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = new TextEncoder().encode(
    JSON.stringify({ operation: null, ...metadata, text: 'old' }),
  );
  const cipher = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    data,
  );
  const value = btoa(String.fromCharCode(...iv, ...new Uint8Array(cipher)));
  storage.setItem(name, value);
  await expect(editor.read()).rejects.toThrow('Draft unavailable');
  expect(storage.getItem(name)).toBe(value);
});
