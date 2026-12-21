import { useState } from 'react';
import { Question } from '../../src/modules/research/components/question';
import { OpenQuestion } from '../../src/modules/research/components/open-question';
import { useHydrated } from '@tanstack/react-router';
import { I18nProvider } from 'react-aria-components';
import {
  ResearchActions,
  ReadingField,
} from '../../src/components/folkledger/research';
import { common } from '../../src/i18n/common';
import { research } from '../../src/modules/research/messages';
import { Alert, AlertTitle } from '../../src/components/ui/feedback/alert';

export function Fixture({ query }: { query: string }) {
  const params = new URLSearchParams(query);
  const ready = useHydrated();
  const region = params.has('gb') ? 'en-GB' : 'en-US';
  const [action, setAction] = useState('');
  const rtl = params.has('rtl');
  if (params.has('draft')) return <OpenQuestion />;
  if (params.has('question')) return <Question treeId="reed" questionId="Q" />;
  if (params.has('immediate'))
    return (
      <form method="post" action="/submit">
        <label>
          Immediate
          <input name="reading" defaultValue="Initial" />
        </label>
        <label>
          Unguarded
          <input name="control" value="Initial" onChange={() => undefined} />
        </label>
        <button type="submit">{ready ? 'Ready' : 'Submit'}</button>
      </form>
    );
  const name = params.has('long')
    ? 'Consultar el árbol genealógico de esta familia'
    : common.tree();
  return (
    <I18nProvider locale={rtl ? 'ar' : region}>
      <main
        className="research-controls"
        dir={rtl ? 'rtl' : 'ltr'}
        style={{
          maxWidth: '32rem',
          width: '100vw',
          textAlign: 'start',
          padding: '1.5rem',
        }}
      >
        <h1
          style={{
            fontFamily: 'Georgia,serif',
            fontSize: '1.7rem',
            lineHeight: 1.2,
          }}
        >
          Directory entry
        </h1>
        <p style={{ marginBlock: '1rem' }}>
          <bdi lang="es">Empleado de tienda</bdi> · <bdi lang="ar">مريم</bdi>
        </p>
        <p>
          <bdi>{research.source.date({ date: '1904-01-01' }, region)}</bdi>
        </p>
        <p>
          <bdi>{research.source.count({ count: 2 })}</bdi>
        </p>
        <form
          style={{ marginBlock: '1rem' }}
          onSubmit={(event) => event.preventDefault()}
        >
          <ReadingField
            labels={{
              reading: research.correction.reading(),
              requiredReading: research.correction.requiredReading(),
              loading: common.loading(),
            }}
            initialValue="Mary Reed"
          />
        </form>
        <div style={{ display: 'grid', rowGap: '1rem' }}>
          <ResearchActions
            labels={{
              tree: name,
              back: common.back(),
              cite: research.source.cite(),
            }}
            onTree={() => setAction('tree')}
            onCite={() => setAction('cite')}
            onBack={() => setAction('back')}
          />
          <Alert intent="info">
            <AlertTitle>{research.correction.pendingReview()}</AlertTitle>
          </Alert>
        </div>
        <output style={{ display: 'block', marginTop: '1rem' }}>
          {action}
        </output>
      </main>
    </I18nProvider>
  );
}
