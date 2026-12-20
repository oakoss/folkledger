import { env } from 'node:process';
import { validateRuntime } from '@folkledger/server/config';
import {
  createStartHandler,
  defaultStreamHandler,
} from '@tanstack/react-start/server';

validateRuntime(env);

const handleRequest = createStartHandler(defaultStreamHandler);

export default {
  async fetch(request: Request) {
    const response = await handleRequest(request);
    response.headers.set('X-Content-Type-Options', 'nosniff');
    response.headers.set('Referrer-Policy', 'no-referrer');
    response.headers.set('Content-Security-Policy', "frame-ancestors 'none'");
    return response;
  },
};
