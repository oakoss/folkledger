import { createFileRoute, useHydrated } from '@tanstack/react-router';
import { useState } from 'react';
import { common } from '#/i18n/common';
import { auth } from '#/modules/auth/messages';
import { Button } from '#/components/ui/inputs/button';
import { changeSession } from '#/modules/auth/api/change-session';
import {
  comparisonSearch,
  questionSearch,
} from '#/modules/research/validators';

export const Route = createFileRoute('/_auth/sign-in')({
  validateSearch: (
    search,
  ): ReturnType<typeof questionSearch> & { returnTo?: 'bell' } =>
    search.returnTo === 'bell'
      ? { returnTo: 'bell', ...comparisonSearch(search) }
      : questionSearch(search),
  component: SignIn,
});
function SignIn() {
  const search = Route.useSearch();
  const ready = useHydrated();
  const [state, setState] = useState<'idle' | 'pending' | 'failed'>('idle');
  return (
    <main className="research-controls w-[min(26rem,92vw)] p-5">
      <p className="font-sans text-sm">{common.preview()}</p>
      <h1 className="mt-2 font-serif text-4xl">{auth.signIn()}</h1>
      {!ready && <p role="status">{common.loading()}</p>}
      <form
        method="post"
        className="mt-8 grid gap-4 font-sans"
        onSubmit={async (event) => {
          event.preventDefault();
          if (!ready || state === 'pending') return;
          const password = new FormData(event.currentTarget).get('password');
          if (typeof password !== 'string') return;
          setState('pending');
          if (await changeSession(password)) {
            const query = new URLSearchParams(search).toString();
            window.location.replace(
              search.returnTo === 'bell'
                ? search.treeId
                  ? '/bell?treeId=' + encodeURIComponent(search.treeId)
                  : '/bell'
                : query
                  ? '/dashboard?' + query
                  : '/dashboard',
            );
          } else setState('failed');
        }}
      >
        <label className="grid gap-2">
          {auth.password()}
          <input
            className="rounded-lg border bg-white p-3"
            type="password"
            name="password"
            autoComplete="current-password"
            required
            maxLength={128}
            readOnly={!ready || state === 'pending'}
          />
        </label>
        {state === 'failed' && <p role="alert">{auth.signInFailed()}</p>}
        <Button type="submit" isDisabled={!ready || state === 'pending'}>
          {state === 'pending' ? auth.signingIn() : auth.signIn()}
        </Button>
      </form>
    </main>
  );
}
