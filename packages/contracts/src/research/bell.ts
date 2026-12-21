import { type } from 'arktype';

const token = type(
  /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/,
);
const write = {
  '+': 'reject',
  operationId: token,
  prior: token.or("'00000000-0000-0000-0000-000000000000'"),
  grant: 'number.integer > 0',
} as const;
const detail = type('0 < string <= 200').and(/\S/);
const subject = "'a' | 'b'";
const schema = type({ '+': 'reject', kind: "'read'" })
  .or({ ...write, kind: "'rename'", subject, detail })
  .or({ ...write, kind: "'restrict'", subject })
  .or({ ...write, kind: "'withdraw' | 'neither'", detail });

export type BellInput = typeof schema.infer;
export function parseBell(value: unknown) {
  const input = schema(value);
  return input instanceof type.errors ? null : input;
}
