import { useEffect, useRef, useState } from 'react';
import { useHydrated } from '@tanstack/react-router';
import type {
  Question,
  ResearchInput,
  SourceCommand,
} from '@folkledger/contracts';
import { messages } from '#/i18n/messages';
import { readOutcome } from '../lib/outcome';
import { submitResearch } from '../api/submit-research.functions';

type Action =
  | SourceCommand
  | Extract<ResearchInput, { kind: 'proposeCorrection' }>
  | Extract<ResearchInput, { kind: 'checkWithdrawal' }>;
export type SourceDeskOptions = {
  treeId: string;
  question: Question;
  onChange: (value: Question) => void;
  onDenied: () => void;
};

export function useSourceDesk({
  treeId,
  question,
  onChange,
  onDenied,
}: SourceDeskOptions) {
  const labels = messages();
  const hydrated = useHydrated();
  const form = useRef<HTMLFormElement>(null);
  const feedback = useRef<HTMLParagraphElement>(null);
  const reviewTarget = useRef<string | null>(null);
  const active = useRef<AbortController | null>(null);
  const [retry, setRetry] = useState<Action | null>(null);
  const [notice, setNotice] = useState('');
  const [confirm, setConfirm] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const disabled = !hydrated || pending || !!retry;
  const target = {
    treeId,
    questionId: question.questionId,
    questionRevision: question.revision,
    sourceRevision: 1,
  };
  useEffect(() => () => active.current?.abort(), []);
  useEffect(() => {
    if (!notice) return;
    const review = reviewTarget.current;
    reviewTarget.current = null;
    (review
      ? (document.getElementById(review) ?? feedback.current)
      : feedback.current
    )?.focus();
  }, [notice]);

  async function send(command: Action) {
    if (active.current) return;
    const controller = new AbortController();
    active.current = controller;
    setPending(true);
    setNotice('');
    const submit = (data: ResearchInput) =>
      submitResearch({
        data,
        signal: controller.signal,
      })
        .then(readOutcome)
        .catch(() => ({ status: 'unavailable' }) as const);
    const outcome = await submit(command);
    if (controller.signal.aborted) return;
    setConfirm(null);
    const proposed =
      command.kind === 'proposeCorrection' &&
      'proposalId' in outcome &&
      outcome.operationId === command.operationId;
    if (outcome.status === 'stale' || proposed) {
      if (!proposed)
        onChange({ ...question, evidence: [], nextAction: 'attachEvidence' });
      const current = await submit({
        kind: 'readQuestion',
        treeId,
        questionId: question.questionId,
      });
      if (controller.signal.aborted) return;
      if (
        current.status !== 'read' ||
        current.question.questionId !== question.questionId
      ) {
        onDenied();
        return;
      }
      active.current = null;
      setPending(false);
      setRetry(null);
      onChange(current.question);
      if (proposed) reviewTarget.current = 'correction-' + outcome.proposalId;
      setNotice(
        proposed && outcome.status === 'applied'
          ? labels.proposalSaved
          : command.kind === 'checkWithdrawal' ||
              command.kind === 'withdrawIdentity'
            ? labels.identityStale
            : command.kind === 'draftArgument' ||
                command.kind === 'decideArgument'
              ? labels.argumentStale
              : labels.sourceRefreshed,
      );
      return;
    }
    active.current = null;
    setPending(false);
    if (outcome.status === 'denied') {
      onDenied();
      return;
    }
    if (outcome.status === 'invalid') {
      setRetry(null);
      const invalid: Partial<Record<Action['kind'], string>> = {
        proposeCorrection: labels.invalidCorrection,
        recordReading: labels.wrongName,
        attachSource: labels.badCopy,
      };
      setNotice(
        outcome.issue === 'invalidInput'
          ? (invalid[command.kind] ?? labels.sourceChanged)
          : labels.sourceChanged,
      );
      return;
    }
    if (command.kind === 'checkWithdrawal') {
      if (
        outcome.status === 'read' &&
        outcome.question.questionId === question.questionId
      ) {
        setRetry(null);
        onChange(outcome.question);
        setNotice(labels.identityCurrent);
      } else {
        setRetry(command);
        setNotice(labels.sourceRetry);
      }
      return;
    }
    if (
      (outcome.status === 'applied' || outcome.status === 'alreadyApplied') &&
      'question' in outcome &&
      outcome.operationId === command.operationId &&
      outcome.question.questionId === question.questionId
    ) {
      setRetry(null);
      if (command.kind === 'attachSource') form.current?.reset();
      onChange(outcome.question);
      setNotice(
        command.kind === 'recordSearch'
          ? labels.searchSaved
          : command.kind === 'withdrawIdentity'
            ? labels.identitySaved
            : command.kind === 'draftArgument'
              ? labels.argumentSaved
              : command.kind === 'decideArgument'
                ? labels.argumentDecided
                : labels.sourceSaved,
      );
      return;
    }
    setRetry(command);
    setNotice(labels.sourceRetry);
  }

  async function attach(values: FormData) {
    if (disabled || active.current) return;

    const file = values.get('copy');
    const acquisition = values.get('acquisition');
    const rights = values.get('rights');
    if (
      !(file instanceof File) ||
      !file.size ||
      file.size > 3072 ||
      typeof acquisition !== 'string' ||
      !acquisition.trim() ||
      (rights !== 'private' && rights !== 'tree')
    ) {
      setNotice(labels.badCopy);
      return;
    }
    const controller = new AbortController();
    active.current = controller;
    setPending(true);
    const bytes = await file.arrayBuffer().catch(() => null);
    if (controller.signal.aborted) return;
    active.current = null;
    if (!bytes) {
      setPending(false);
      setNotice(labels.badCopy);
      return;
    }
    await send({
      ...target,
      kind: 'attachSource',
      operationId: crypto.randomUUID(),
      content: btoa(String.fromCharCode(...new Uint8Array(bytes))),
      acquisition,
      rights,
    });
  }
  function record(
    item: Question['evidence'][number],
    action: 'located' | 'inspected' | 'checked' | 'withdrawn',
  ) {
    if (action === 'withdrawn') {
      // The withdrawal may commit even when its acknowledgement is lost.
      const evidence = question.evidence.filter(
        (copy) => copy.fragmentId !== item.fragmentId,
      );
      onChange({
        ...question,
        evidence,
        nextAction: evidence.length ? 'reviewEvidence' : 'attachEvidence',
      });
    }
    void send({
      ...target,
      kind: 'recordActivity',
      fragmentId: item.fragmentId,
      sourceRevision: item.sourceRevision,
      operationId: crypto.randomUUID(),
      action,
    });
  }

  return {
    form,
    feedback,
    notice,
    disabled,
    retry: retry ? () => void send(retry) : undefined,
    pending,
    attach,
    actions: {
      confirm,
      setConfirm,
      send,
      record,
      target,
      disabled,
      withdrawalPending: retry?.kind === 'withdrawIdentity',
    },
  };
}
