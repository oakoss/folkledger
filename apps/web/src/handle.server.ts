import type {} from '@tanstack/react-start';
import {
  createStartHandler,
  defaultStreamHandler,
} from '@tanstack/react-start/server';
import type { ResearchStore } from '@folkledger/server/research';

declare module '@tanstack/react-start' {
  interface Register {
    server: { requestContext: { research?: ResearchStore } };
  }
}

const handleRequest = createStartHandler(defaultStreamHandler);

export async function render(request: Request) {
  const response = await handleRequest(request, { context: {} });
  response.headers.set('Cache-Control', 'private, no-store');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'no-referrer');
  response.headers.set('Content-Security-Policy', "frame-ancestors 'none'");
  return response;
}
