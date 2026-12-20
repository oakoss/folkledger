import { validateRuntime } from '@folkledger/server/config';
import { verifyD1 } from '@folkledger/database/d1';
import { render } from './handle.server';

type Bindings = {
  DB?: Parameters<typeof verifyD1>[0];
  FOLKLEDGER_MODE?: string;
};

export default {
  async fetch(request: Request, bindings: Bindings) {
    try {
      validateRuntime(bindings);
      await verifyD1(bindings.DB);
    } catch {
      return new Response('Store unavailable', {
        status: 503,
        headers: { 'Cache-Control': 'no-store' },
      });
    }
    return render(request);
  },
};
