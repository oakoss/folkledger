import { researchTextLimit } from '@folkledger/contracts';
import { Button } from '#/components/ui/inputs/button';
import { messages } from '#/i18n/messages';
import { useOpenQuestion } from '../hooks/use-open-question';

export function OpenQuestion() {
  const labels = messages();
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
  } = useOpenQuestion();
  return (
    <form
      method="post"
      className="grid gap-4 font-sans"
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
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
          maxLength={researchTextLimit}
          readOnly={!ready || outdated || state !== 'idle'}
          onChange={(event) => edit(event.target.value)}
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
        <Button type="button" onPress={discard}>
          {labels.discardDraft}
        </Button>
      )}
      {state === 'retry' && <p role="alert">{labels.retryQuestion}</p>}
      {state === 'review' && <p role="alert">{labels.reviewQuestion}</p>}
      {state === 'denied' && <p role="alert">{labels.unavailable}</p>}
      <Button
        type="submit"
        className="justify-self-start"
        isDisabled={!canSubmit}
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
