type Command = { sql: string; args?: (string | number)[] };
export type Store = {
  readonly kind: 'sqlite' | 'd1';
  read: (sql: string) => Promise<Record<string, unknown>[]>;
  commit: (commands: Command[]) => Promise<void>;
};
