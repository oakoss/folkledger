import type { m } from '../paraglide/messages.js';
type Message = keyof typeof m;
type Keys<K extends Message> = keyof NonNullable<Parameters<(typeof m)[K]>[0]>;
type Checked<K extends Message, Inputs> = K extends keyof Inputs
  ? [Keys<K>, keyof Inputs[K]] extends [keyof Inputs[K], Keys<K>]
    ? (input: Inputs[K]) => string
    : never
  : Keys<K> extends never
    ? () => string
    : never;

type Child<K, Prefix extends string> = K extends `${Prefix}.${infer Rest}`
  ? Rest extends `${infer Head}.${string}`
    ? Head
    : Rest
  : never;

export type Catalog<Prefix extends string, Inputs = Record<never, never>> = {
  [Key in Child<Message, Prefix>]: `${Prefix}.${Key}` extends infer Id extends
    string
    ? Id extends Message
      ? Checked<Id, Inputs>
      : Catalog<Id, Inputs>
    : never;
};
