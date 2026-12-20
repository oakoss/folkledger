import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRoute,
} from '@tanstack/react-router';
import favicon from '../../../../docs/design/identity/oak-small.svg';
import stylesheet from '../style.css?url';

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
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <Outlet />
        <Scripts />
      </body>
    </html>
  );
}
