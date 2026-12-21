import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRoute,
} from '@tanstack/react-router';
import favicon from '../../../../docs/design/identity/oak-small.svg';
import stylesheet from '#/styles/global.css?url';
import { initialDisplay } from '#/i18n/display';
import { UpdateNotice } from '#/offline/update-notice';

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'Folkledger' },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
    links: [
      { rel: 'icon', href: favicon, type: 'image/svg+xml' },
      { rel: 'stylesheet', href: stylesheet },
    ],
  }),
  component: Root,
  notFoundComponent: () => (
    <main>
      <h1>Page unavailable</h1>
      <a href="/">Return to Folkledger</a>
    </main>
  ),
});

function Root() {
  return (
    <html lang={initialDisplay.language}>
      <head>
        <HeadContent />
      </head>
      <body>
        {import.meta.env.PROD && <UpdateNotice />}
        <Outlet />
        <Scripts />
      </body>
    </html>
  );
}
