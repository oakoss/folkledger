import { useEffect, useRef, useState } from 'react';
import { useHydrated } from '@tanstack/react-router';
import { research } from '#/modules/research/messages';
import { questionDraftKey } from '../api/question-draft-key.functions';
import { submitResearch } from '../api/submit-research.functions';
import { questionDraft } from '../lib/question-draft';
import { readOutcome } from '../lib/outcome';

function warn(event: BeforeUnloadEvent) {
  event.preventDefault();
}

export function useOpenQuestion() {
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
          setNotice(research.question.restoredDraft());
          field.current?.focus();
        }
        setState(saved?.operation ? 'retry' : 'idle');
      } catch {
        if (controller.signal.aborted) return;
        if (store.current) setState('locked');
        else {
          setNotice(research.question.memoryOnly());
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
  }, [
    ready,
    research.question.restoredDraft(),
    research.question.memoryOnly(),
  ]);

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
        setNotice(value ? research.question.draftReady() : '');
      return true;
    } catch {
      if (sequence.current !== current) return;
      if (id) {
        // A saved, editable copy must never outlive a submission without its retry ID.
        const previous = await store.current.read().catch(() => undefined);
        if (previous !== null && previous?.operation !== id) {
          setNotice(research.question.draftFull());
          return false;
        }
      }
      setNotice(research.question.memoryOnly());
      return true;
    }
  }

  const canSubmit =
    ready &&
    !outdated &&
    !!text.trim() &&
    (state === 'idle' || state === 'retry');
  async function submit() {
    if (!canSubmit || pending.current) return;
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
      setNotice(research.question.retryQuestion());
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
        setNotice(research.question.accessChanged());
        previous?.discard();
      } catch {
        if (controller.signal.aborted) return;
        if (scope.current.secret !== key.secret) {
          scope.current = key;
          store.current = null;
          setNotice(research.question.memoryOnly());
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
        setNotice(research.question.memoryOnly());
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
      setNotice(research.question.reviewQuestion());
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
  }
  function discard() {
    try {
      store.current?.discard();
      operation.current = null;
      setText('');
      setNotice('');
      setProtectedText(false);
      setState('idle');
      field.current?.focus();
    } catch {
      setNotice(research.question.memoryOnly());
    }
  }
  function edit(value: string) {
    setText(value);
    void persist(value, null);
  }
  return {
    field,
    text,
    state,
    notice,
    outdated,
    protectedText,
    ready,
    canSubmit,
    edit,
    discard,
    submit,
  };
}
