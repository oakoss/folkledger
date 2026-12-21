import { useEffect, useRef, useState } from 'react';
import { useHydrated } from '@tanstack/react-router';
import { Button } from '#/oakoss/components/ui/inputs/button';
import { messages } from '#/i18n/messages';
import { questionDraftKey, submitResearch } from './research.functions';
import { questionDraft } from './question-draft';
import { readOutcome } from './outcome';

function warn(event: BeforeUnloadEvent) {
  event.preventDefault();
}

export function OpenQuestion() {
  const labels = messages();
  const [outdated, setOutdated] = useState(false);
  const [protectedText, setProtectedText] = useState(false);
  const sequence = useRef(0);
  const ready = useHydrated();
  const [text, setText] = useState('');
  const [state, setState] = useState<
    'checking' | 'locked' | 'idle' | 'pending' | 'retry' | 'review' | 'denied'
  >('checking');
  const [notice, setNotice] = useState('');
  const field = useRef<HTMLTextAreaElement>(null);
  const store = useRef<Awaited<ReturnType<typeof questionDraft>> | null>(null);
  const scope = useRef<Awaited<ReturnType<typeof questionDraftKey>>>(null);
  const operation = useRef<string | null>(null);
  const pending = useRef<AbortController | null>(null);
  useEffect(() => {
    if (!ready) return;
    const controller = new AbortController();
    async function restore() {
      const key = await questionDraftKey({ signal: controller.signal }).catch(
        () => null,
      );
      if (controller.signal.aborted) return;
      if (!key) return setState('denied');
      scope.current = key;
      try {
        const draft = await questionDraft(key.secret, window.sessionStorage);
        if (controller.signal.aborted) return;
        store.current = draft;
        const saved = await draft.read();
        if (controller.signal.aborted) return;
        if (saved) {
          setProtectedText(true);
          operation.current = saved.operation;
          setText(saved.text);
          setNotice(labels.restoredDraft);
          field.current?.focus();
        }
        setState(saved?.operation ? 'retry' : 'idle');
      } catch {
        if (controller.signal.aborted) return;
        if (store.current) setState('locked');
        else {
          setNotice(labels.memoryOnly);
          setState('idle');
        }
      }
    }
    void restore();
    function stale(event: Event) {
      event.preventDefault();
      setOutdated(true);
    }
    window.addEventListener('vite:preloadError', stale);
    return () => {
      window.removeEventListener('vite:preloadError', stale);
      controller.abort();
      pending.current?.abort();
    };
  }, [ready, labels.restoredDraft, labels.memoryOnly]);

  useEffect(() => {
    if (!text || protectedText) return;
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [text, protectedText]);

  async function persist(value: string, id: string | null) {
    const current = ++sequence.current;
    setProtectedText(false);
    if (!store.current) return true;
    setNotice('');
    try {
      await store.current.save(value, id);
      if (sequence.current !== current) return;
      setProtectedText(true);
      if (!id && field.current?.value === value)
        setNotice(value ? labels.draftReady : '');
      return true;
    } catch {
      if (sequence.current !== current) return;
      if (id) {
        // A saved, editable copy must never outlive a submission without its retry ID.
        const previous = await store.current.read().catch(() => undefined);
        if (previous !== null && previous?.operation !== id) {
          setNotice(labels.draftFull);
          return false;
        }
      }
      setNotice(labels.memoryOnly);
      return true;
    }
  }
  return (
    <form
      method="post"
      className="grid gap-4 font-sans"
      onSubmit={async (event) => {
        event.preventDefault();
        if (
          !ready ||
          outdated ||
          pending.current ||
          !text.trim() ||
          (state !== 'idle' && state !== 'retry')
        )
          return;
        const controller = new AbortController();
        pending.current = controller;
        setState('pending');
        const key = await questionDraftKey({ signal: controller.signal }).catch(
          () => undefined,
        );
        if (controller.signal.aborted) return;
        if (key === undefined) {
          pending.current = null;
          setState(operation.current ? 'retry' : 'idle');
          setNotice(labels.retryQuestion);
          field.current?.focus();
          return;
        }
        if (!key || key.owner !== scope.current?.owner) {
          pending.current = null;
          setText('');
          setNotice('');
          setState('denied');
          return;
        }
        if (key.secret !== scope.current.secret) {
          setProtectedText(false);
          try {
            const next = await questionDraft(key.secret, window.sessionStorage);
            if (await next.read()) throw Error('Existing draft');
            if (controller.signal.aborted) return;
            await next.save(text, operation.current);
            if (controller.signal.aborted) return;
            const previous = store.current;
            store.current = next;
            scope.current = key;
            setProtectedText(true);
            setNotice(labels.accessChanged);
            previous?.discard();
          } catch {
            if (controller.signal.aborted) return;
            if (scope.current.secret !== key.secret) {
              scope.current = key;
              store.current = null;
              setNotice(labels.memoryOnly);
            }
          }
          pending.current = null;
          setState(operation.current ? 'retry' : 'idle');
          field.current?.focus();
          return;
        }
        const id = operation.current ?? crypto.randomUUID();
        const safeToSend = await persist(text, id);
        if (controller.signal.aborted) return;
        if (!safeToSend) {
          pending.current = null;
          setState(operation.current ? 'retry' : 'idle');
          field.current?.focus();
          return;
        }
        operation.current = id;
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
          'question' in result &&
          result.operationId === operation.current
        ) {
          try {
            store.current?.discard();
          } catch {
            setNotice(labels.memoryOnly);
          }
          const query = new URLSearchParams({
            treeId: 'reed',
            questionId: result.question.questionId,
          });
          window.removeEventListener('beforeunload', warn);
          window.location.replace('/dashboard?' + query);
          return;
        }
        if (result.status === 'denied') {
          setText('');
          setNotice('');
        }
        if (result.status === 'invalid' && result.issue === 'invalidInput') {
          operation.current = null;
          await persist(text, null);
          if (controller.signal.aborted) return;
          setState('idle');
          setNotice(labels.reviewQuestion);
          field.current?.focus();
          return;
        }
        field.current?.focus();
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
          ref={field}
          autoComplete="off"
          aria-describedby="question-status"
          rows={3}
          className="rounded-lg border bg-white p-3"
          value={text}
          required
          maxLength={4096}
          readOnly={!ready || outdated || state !== 'idle'}
          onChange={(event) => {
            const value = event.target.value;
            setText(value);
            void persist(value, null);
          }}
        />
      </label>
      <div id="question-status" role="status" className="empty:hidden">
        {state === 'checking'
          ? labels.checkingDraft
          : state === 'locked'
            ? labels.lockedDraft
            : notice}
      </div>
      {outdated && (
        <p role="alert">
          {protectedText || !text ? labels.updatedPage : labels.memoryOnly}
        </p>
      )}
      {(state === 'checking' ||
        state === 'locked' ||
        state === 'denied' ||
        (outdated && (protectedText || !text))) && (
        <a className="underline" href="/dashboard">
          {labels.reloadForm}
        </a>
      )}
      {(state === 'locked' || state === 'review') && (
        <Button
          type="button"
          onPress={() => {
            try {
              store.current?.discard();
              operation.current = null;
              setText('');
              setNotice('');
              setProtectedText(false);
              setState('idle');
              field.current?.focus();
            } catch {
              setNotice(labels.memoryOnly);
            }
          }}
        >
          {labels.discardDraft}
        </Button>
      )}
      {state === 'retry' && <p role="alert">{labels.retryQuestion}</p>}
      {state === 'review' && <p role="alert">{labels.reviewQuestion}</p>}
      {state === 'denied' && <p role="alert">{labels.unavailable}</p>}
      <Button
        type="submit"
        className="justify-self-start"
        isDisabled={
          !ready ||
          outdated ||
          !text.trim() ||
          (state !== 'idle' && state !== 'retry')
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
