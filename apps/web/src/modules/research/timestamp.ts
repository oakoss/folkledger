import { initialDisplay } from '#/i18n/display';
export const timestamp = new Intl.DateTimeFormat(initialDisplay.region, {
  dateStyle: 'medium',
  timeStyle: 'long',
  timeZone: initialDisplay.timeZone,
});
