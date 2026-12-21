import { useEffect, useRef, useState } from 'react';
import { useHydrated } from '@tanstack/react-router';
import { Button } from '#/oakoss/components/ui/inputs/button';
import { messages } from '#/i18n/messages';
import { submitResearch } from './research.functions';
import { readOutcome } from './outcome';

export function OpenQuestion() {
  const labels = messages('en');
  const ready = useHydrated();
  const [text, setText] = useState('');
  const [state, setState] = useState<
    'idle' | 'pending' | 'retry' | 'review' | 'denied'
  >('idle');
  const operation = useRef<string | null>(null);
  const pending = useRef<AbortController | null>(null);
  useEffect(() => () => pending.current?.abort(), []);
  return (
    <form
      method="post"
      className="grid gap-4 font-sans"
      onSubmit={async (event) => {
        event.preventDefault();
        if (
          pending.current ||
          !text.trim() ||
          (state !== 'idle' && state !== 'retry')
        )
          return;
        const controller = new AbortController();
        pending.current = controller;
        operation.current ??= crypto.randomUUID();
        setState('pending');
        const result = await submitResearch({
          data: {
            kind: 'createQuestion',
            treeId: 'reed',
            operationId: operation.current,
            text,
          },
          signal: controller.signal,
        })
          .then(readOutcome)
          .catch(() => ({ status: 'unavailable' }) as const);
        if (controller.signal.aborted) return;
        pending.current = null;
        if (
          (result.status === 'applied' || result.status === 'alreadyApplied') &&
          'question' in result
        ) {
          const query = new URLSearchParams({
            treeId: 'reed',
            questionId: result.question.questionId,
          });
          window.location.replace('/dashboard?' + query);
          return;
        }
        setState(
          result.status === 'unavailable'
            ? 'retry'
            : result.status === 'denied'
              ? 'denied'
              : 'review',
        );
      }}
    >
      <label className="grid gap-2">
        {labels.questionLabel}
        <textarea
          rows={3}
          className="rounded-lg border bg-white p-3"
          value={text}
          disabled={!ready}
          required
          maxLength={4096}
          readOnly={state !== 'idle'}
          onChange={(event) => setText(event.target.value)}
        />
      </label>
      {state === 'retry' && <p role="alert">{labels.retryQuestion}</p>}
      {state === 'review' && <p role="alert">{labels.reviewQuestion}</p>}
      {state === 'denied' && <p role="alert">{labels.unavailable}</p>}
      <Button
        type="submit"
        className="justify-self-start"
        isDisabled={
          !ready || !text.trim() || (state !== 'idle' && state !== 'retry')
        }
      >
        {state === 'pending'
          ? labels.savingQuestion
          : state === 'retry'
            ? labels.retry
            : labels.openQuestion}
      </Button>
    </form>
  );
}
