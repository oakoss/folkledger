import { withDiagnostics, type Report } from './diagnostics.server';
import { reedAccess, validSessionSecret } from '@folkledger/server/auth';
import type {} from '@tanstack/react-start';
import {
  createStartHandler,
  defaultStreamHandler,
} from '@tanstack/react-start/server';
import type { ResearchStore } from '@folkledger/server/research';

declare module '@tanstack/react-start' {
  interface Register {
    server: {
      requestContext: {
        report?: Report;
        bell?: (
          input: Parameters<ReturnType<typeof reedAccess>['bell']>[1],
        ) => ReturnType<ReturnType<typeof reedAccess>['bell']>;
        research?: ResearchStore;
        questionDraftKey?: () => ReturnType<
          ReturnType<typeof reedAccess>['questionDraftKey']
        >;
        previewTrees?: () => ReturnType<
          ReturnType<typeof reedAccess>['previewTrees']
        >;
      };
    };
  }
}

const handleRequest = createStartHandler(defaultStreamHandler);

async function dispatch(
  request: Request,
  db: Parameters<typeof reedAccess>[0],
  settings: Parameters<typeof reedAccess>[1],
  report: Report,
) {
  const { origin, hostname, pathname } = new URL(request.url);
  const local = ['127.0.0.1', 'localhost', '[::1]'].includes(hostname);
  const access =
    local && validSessionSecret(settings.FOLKLEDGER_AUTH_SECRET)
      ? reedAccess(db, settings, origin)
      : undefined;
  if (pathname === '/session/start' || pathname === '/session/end') {
    if (
      request.method !== 'POST' ||
      request.headers.get('origin') !== origin ||
      request.headers.get('x-folkledger') !== 'session'
    )
      return new Response(null, { status: 403 });
    if (!access) return new Response(null, { status: 503 });
    const length = Number(request.headers.get('content-length'));
    if (
      pathname === '/session/start' &&
      (!Number.isSafeInteger(length) || length < 1 || length > 512)
    )
      return new Response(null, { status: 400 });
    const headers = new Headers();
    try {
      const password =
        pathname === '/session/start' ? await request.text() : undefined;
      if (
        password !== undefined &&
        (password.length < 16 || password.length > 128)
      )
        return new Response(null, { status: 401 });
      const cookies =
        password === undefined
          ? await access.signOut(request.headers)
          : await access.signIn(password);
      for (const cookie of cookies) headers.append('Set-Cookie', cookie);
      return new Response(null, { status: 204, headers });
    } catch {
      return new Response(null, { status: 401 });
    }
  }
  return handleRequest(request, {
    context: access
      ? {
          report,
          ...(request.method === 'POST' &&
          request.headers.get('origin') === origin
            ? {
                bell: (input) => access.bell(request.headers, input),
                research: access.forRequest(request.headers),
                questionDraftKey: () =>
                  access.questionDraftKey(request.headers),
              }
            : {}),
          previewTrees: () => access.previewTrees(request.headers),
        }
      : { report },
  });
}

export function render(
  host: 'node' | 'worker',
  request: Request,
  settings: Parameters<typeof reedAccess>[1],
  connect: () =>
    | Parameters<typeof reedAccess>[0]
    | Promise<Parameters<typeof reedAccess>[0]>,
) {
  return withDiagnostics(host, async (report) => {
    let db;
    try {
      db = await connect();
    } catch {
      report('storeUnavailable');
      return new Response('Store unavailable', {
        status: 503,
        headers: { 'Cache-Control': 'no-store' },
      });
    }
    const response = await dispatch(request, db, settings, report).catch(
      () => new Response('Unavailable', { status: 503 }),
    );
    response.headers.set('Cache-Control', 'private, no-store');
    response.headers.set('X-Content-Type-Options', 'nosniff');
    response.headers.set('Referrer-Policy', 'no-referrer');
    response.headers.set('Content-Security-Policy', "frame-ancestors 'none'");
    return response;
  });
}
