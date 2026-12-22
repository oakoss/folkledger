import { createServerFn, getGlobalStartContext } from '@tanstack/react-start';
import { parseBell, type BellInput } from '@folkledger/contracts';

export const reviewComparison = createServerFn({ method: 'POST' })
  .validator((value: BellInput) => parseBell(value))
  .handler(async ({ data }) =>
    data ? ((await getGlobalStartContext()?.bell?.(data)) ?? null) : null,
  );

export type ComparisonCase = NonNullable<
  Awaited<ReturnType<typeof reviewComparison>>
>;
