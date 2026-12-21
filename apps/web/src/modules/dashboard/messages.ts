import type { Catalog } from '#/i18n/catalog';
import { m } from '../../paraglide/messages.js';

export const dashboard = {
  reedTree: () => m['dashboard.reedTree'](),
  controlTree: () => m['dashboard.controlTree'](),
  selectTree: () => m['dashboard.selectTree'](),
  title: () => m['dashboard.title'](),
} satisfies Catalog<'dashboard'>;
