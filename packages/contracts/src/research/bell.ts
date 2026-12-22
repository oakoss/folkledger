import { type } from 'arktype';
import { operationId, uuid7 } from './ids.ts';

const tree = { 'treeId?': /^[A-Za-z0-9_-]{1,128}$/ } as const;
const write = {
  '+': 'reject',
  ...tree,
  operationId,
  prior: uuid7.or("'00000000-0000-0000-0000-000000000000'"),
  grant: 'number.integer > 0',
} as const;
const detail = type('0 < string <= 200').and(/\S/);
const subject = "'a' | 'b'";
const schema = type({ ...tree, '+': 'reject', kind: "'read'" })
  .or({ ...write, kind: "'rename'", subject, detail })
  .or({ ...write, kind: "'restrict'", subject })
  .or({ ...write, kind: "'withdraw' | 'neither'", detail });

export type BellInput = typeof schema.infer;
export function parseBell(value: unknown) {
  const input = schema(value);
  return input instanceof type.errors ? null : input;
}
