import { createServerFn, getGlobalStartContext } from '@tanstack/react-start';
import { parseBell, type BellInput } from '@folkledger/contracts';

export const reviewBell = createServerFn({ method: 'POST' })
  .validator((value: BellInput) => parseBell(value))
  .handler(async ({ data }) =>
    data ? ((await getGlobalStartContext()?.bell?.(data)) ?? null) : null,
  );

export type BellCase = NonNullable<Awaited<ReturnType<typeof reviewBell>>>;
