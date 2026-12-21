import { dashboard } from '#/modules/dashboard/messages';
import { createFileRoute } from '@tanstack/react-router';
import wordmark from '../../../../../docs/design/identity/folkledger.svg';
import oak from '../../../../../docs/design/identity/open-oak.svg';

export const Route = createFileRoute('/_public/')({ component: Home });

function Home() {
  return (
    <main className="welcome">
      <img className="oak" src={oak} alt="" />
      <h1>
        <img src={wordmark} alt="Folkledger" />
      </h1>
      <p>Family history research</p>
      <aside>Development preview · Fictional records only</aside>
      <a
        className="mt-6 inline-block underline underline-offset-4"
        href="/dashboard"
      >
        {dashboard.title()}
      </a>
    </main>
  );
}
