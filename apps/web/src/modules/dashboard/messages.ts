import type { Catalog } from '#/i18n/catalog';
import { m } from '../../paraglide/messages.js';

export const dashboard = {
  selectTree: () => m['dashboard.selectTree'](),
  title: () => m['dashboard.title'](),
} satisfies Catalog<'dashboard'>;
