import { type OperationId } from '@folkledger/core/ids';
import { type } from 'arktype';
import { operationId, researchTextLimit } from '@folkledger/contracts';

const draft = type({
  '+': 'reject',
  version: '1',
  revision: '0',
  text: type('string').atMostLength(researchTextLimit),
  operation: operationId.or('null'),
});

function encode(bytes: ArrayBuffer) {
  return btoa(String.fromCharCode(...new Uint8Array(bytes)));
}

function decode(value: string) {
  return Uint8Array.from(atob(value), (c) => c.charCodeAt(0));
}

export async function questionDraft(secret: string, storage: Storage) {
  const bytes = decode(secret);
  const name =
    'reed.question.' + encode(await crypto.subtle.digest('SHA-256', bytes));
  const key = await crypto.subtle.importKey('raw', bytes, 'AES-GCM', false, [
    'encrypt',
    'decrypt',
  ]);
  let generation = 0;
  function discard() {
    generation++;
    storage.removeItem(name);
  }
  return {
    discard,
    async read() {
      const raw = storage.getItem(name);
      if (raw === null) return null;
      const data = decode(raw);
      const clear = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: data.slice(0, 12) },
        key,
        data.slice(12),
      );
      const value: unknown = JSON.parse(new TextDecoder().decode(clear));
      const parsed = draft(value);
      if (parsed instanceof type.errors) throw Error('Draft unavailable');
      return parsed;
    },
    async save(text: string, operation: OperationId | null) {
      if (!text) return discard();
      const current = ++generation;
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const value: typeof draft.infer = {
        version: 1,
        revision: 0,
        text,
        operation,
      };
      const cipher = await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv },
        key,
        new TextEncoder().encode(JSON.stringify(value)),
      );
      if (generation === current)
        storage.setItem(
          name,
          encode(new Uint8Array([...iv, ...new Uint8Array(cipher)]).buffer),
        );
    },
  };
}
