import { ResearchGuide } from './research-guide';
import { researchTextLimit } from '@folkledger/contracts';
import { Button } from '#/components/ui/inputs/button';
import { research } from '#/modules/research/messages';
import { common } from '#/i18n/common';
import { useOpenQuestion } from '../hooks/use-open-question';

export function OpenQuestion({
  treeId,
  label,
}: {
  treeId: string;
  label: string;
}) {
  const {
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
  } = useOpenQuestion(treeId);
  return (
    <form
      method="post"
      className="grid gap-4 font-sans"
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      <ResearchGuide />
      <label className="grid gap-2">
        {research.question.questionLabel({ tree: label })}
        <textarea
          ref={field}
          autoComplete="off"
          aria-describedby="question-status"
          rows={3}
          className="rounded-lg border bg-white p-3"
          value={text}
          required
          maxLength={researchTextLimit}
          readOnly={!ready || outdated || state !== 'idle'}
          onChange={(event) => edit(event.target.value)}
        />
      </label>
      <div id="question-status" role="status" className="empty:hidden">
        {state === 'checking'
          ? research.question.checkingDraft()
          : state === 'locked'
            ? research.question.lockedDraft()
            : notice}
      </div>
      {outdated && (
        <p role="alert">
          {protectedText || !text
            ? research.question.updatedPage()
            : research.question.memoryOnly()}
        </p>
      )}
      {(state === 'checking' ||
        state === 'locked' ||
        state === 'denied' ||
        (outdated && (protectedText || !text))) && (
        <a className="underline" href="/dashboard">
          {research.question.reloadForm()}
        </a>
      )}
      {(state === 'locked' || state === 'review') && (
        <Button type="button" onPress={discard}>
          {research.question.discardDraft()}
        </Button>
      )}
      {state === 'retry' && (
        <p role="alert">{research.question.retryQuestion()}</p>
      )}
      {state === 'review' && (
        <p role="alert">{research.question.reviewQuestion()}</p>
      )}
      {state === 'denied' && (
        <p role="alert">{research.question.unavailable()}</p>
      )}
      <Button
        type="submit"
        className="justify-self-start"
        isDisabled={!canSubmit}
      >
        {state === 'pending'
          ? research.question.savingQuestion()
          : state === 'retry'
            ? common.retry()
            : research.question.openQuestion()}
      </Button>
    </form>
  );
}
