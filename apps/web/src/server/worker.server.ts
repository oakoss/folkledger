import { validateRuntime } from '@folkledger/server/config';
import { verifyD1 } from '@folkledger/database/d1';
import { render } from './handle.server';

type Bindings = {
  DB?: Parameters<typeof verifyD1>[0];
  FOLKLEDGER_MODE?: string;
  FOLKLEDGER_AUTH_SECRET?: string;
};

export default {
  fetch(request: Request, bindings: Bindings) {
    return render('worker', request, bindings, () => {
      validateRuntime(bindings);
      return verifyD1(bindings.DB);
    });
  },
};
