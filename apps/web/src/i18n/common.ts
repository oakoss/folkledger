import type { Catalog } from '#/i18n/catalog';
import { m } from '../paraglide/messages.js';

export const common = {
  update: () => m['common.update'](),
  retry: () => m['common.retry'](),
  back: () => m['common.back'](),
  loading: () => m['common.loading'](),
  tree: () => m['common.tree'](),
  preview: () => m['common.preview'](),
} satisfies Catalog<'common'>;
