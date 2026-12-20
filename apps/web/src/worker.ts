import { validateRuntime } from '@folkledger/server/config';
import { verifyD1 } from '@folkledger/database/d1';
import { render } from './handle.server';

type Bindings = {
  DB?: Parameters<typeof verifyD1>[0];
  FOLKLEDGER_MODE?: string;
  FOLKLEDGER_AUTH_SECRET?: string;
};

export default {
  async fetch(request: Request, bindings: Bindings) {
    try {
      validateRuntime(bindings);
      const db = await verifyD1(bindings.DB);
      return render(request, db, bindings);
    } catch {
      return new Response('Store unavailable', {
        status: 503,
        headers: { 'Cache-Control': 'no-store' },
      });
    }
  },
};
