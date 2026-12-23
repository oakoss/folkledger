import { newOperationId } from '@folkledger/core/ids';
import { useEffect, useRef, useState } from 'react';
import { useHydrated } from '@tanstack/react-router';
import type {
  Question,
  ResearchInput,
  SourceCommand,
} from '@folkledger/contracts';
import type { Editions } from '../lib/edition';
import { research } from '#/modules/research/messages';
import { readOutcome } from '../lib/outcome';
import { submitResearch } from '../api/submit-research.functions';

type Action =
  | SourceCommand
  | Extract<ResearchInput, { kind: 'proposeCorrection' }>
  | Extract<ResearchInput, { kind: 'checkWithdrawal' }>;
export type FeedbackKind = Action['kind'] | 'checkedWithdrawal';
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
  const hydrated = useHydrated();
  const form = useRef<HTMLFormElement>(null);
  const feedback = useRef<HTMLParagraphElement>(null);
  const reviewTarget = useRef<string | null>(null);
  const active = useRef<AbortController | null>(null);
  const [destination, setDestination] = useState<{
    fragmentId: string;
    kind: FeedbackKind;
  } | null>(null);
  const [retry, setRetry] = useState<Action | null>(null);
  const [notice, setNotice] = useState('');
  const [confirm, setConfirm] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const disabled = !hydrated || pending || refreshing || !!retry;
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
    const target = review
      ? (document.getElementById(review) ?? feedback.current)
      : feedback.current;
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: 'nearest' });
  }, [notice]);

  async function send(command: Action) {
    if (active.current) return;
    const controller = new AbortController();
    active.current = controller;
    setDestination(
      'fragmentId' in command
        ? { fragmentId: command.fragmentId, kind: command.kind }
        : null,
    );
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
          ? research.correction.proposalSaved()
          : command.kind === 'checkWithdrawal' ||
              command.kind === 'withdrawIdentity'
            ? research.identity.stale()
            : command.kind === 'draftArgument' ||
                command.kind === 'decideArgument'
              ? research.argument.stale()
              : research.source.refreshed(),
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
        proposeCorrection: research.correction.invalidCorrection(),
        recordReading: research.source.wrongName(),
        attachSource: research.source.badCopy(),
      };
      setNotice(
        outcome.issue === 'invalidInput'
          ? (invalid[command.kind] ?? research.source.changed())
          : research.source.changed(),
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
        setDestination({
          fragmentId: command.fragmentId,
          kind: 'checkedWithdrawal',
        });
        setNotice(research.identity.current());
      } else {
        setRetry(command);
        setNotice(research.source.retry());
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
        command.kind === 'issueEdition'
          ? research.edition.issued()
          : command.kind === 'recordSearch'
            ? research.search.saved()
            : command.kind === 'withdrawIdentity'
              ? research.identity.saved()
              : command.kind === 'draftArgument'
                ? research.argument.saved()
                : command.kind === 'decideArgument'
                  ? research.argument.decided()
                  : research.source.saved(),
      );
      return;
    }
    setRetry(command);
    setNotice(research.source.retry());
  }

  async function refreshQuestion(purpose: 'image' | 'print' = 'image') {
    if (disabled || active.current) return;
    const controller = new AbortController();
    active.current = controller;
    setRefreshing(true);
    const result = await submitResearch({
      data: { kind: 'readQuestion', treeId, questionId: question.questionId },
      signal: controller.signal,
    })
      .then(readOutcome)
      .catch(() => null);
    if (controller.signal.aborted) return;
    active.current = null;
    setRefreshing(false);
    if (purpose === 'image' && (!result || result.status === 'unavailable'))
      return;
    if (
      result?.status !== 'read' ||
      result.question.questionId !== question.questionId
    ) {
      onDenied();
      return;
    }
    onChange(result.question);
    return result.question;
  }

  async function printEdition(
    fragmentId: string,
    id: string,
    print: (edition: Editions['issued'][number]) => void,
  ) {
    setNotice('');
    const latest = await refreshQuestion('print');
    if (!latest) return;
    const current = latest.evidence.find(
      (item) => item.fragmentId === fragmentId,
    )?.source?.editions;
    const allowed = current?.issued.find(
      (edition) => edition.id === id && !edition.stale,
    );
    if (allowed) print(allowed);
    else {
      setDestination({ fragmentId, kind: 'issueEdition' });
      setNotice(research.edition.unavailable());
    }
  }

  async function attach(values: FormData) {
    if (disabled || active.current) return;

    setDestination(null);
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
      setNotice(research.source.badCopy());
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
      setNotice(research.source.badCopy());
      return;
    }
    await send({
      ...target,
      kind: 'attachSource',
      operationId: newOperationId(),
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
      operationId: newOperationId(),
      action,
    });
  }

  return {
    form,
    feedback,
    destination,
    notice: refreshing ? research.source.reloading() : notice,
    disabled,
    retry: retry ? () => void send(retry) : undefined,
    pending,
    attach,
    actions: {
      refreshQuestion,
      printEdition,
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
