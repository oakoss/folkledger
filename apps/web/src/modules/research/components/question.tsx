import { research } from '#/modules/research/messages';
import { common } from '#/i18n/common';
import { useQuestion } from '../hooks/use-question';
import { SourceDesk } from './source-desk';
import { ResumeQuestion } from './resume-question';

function focusQuestion(heading: HTMLHeadingElement | null) {
  const active = document.activeElement;
  if (active === document.body || active?.matches('nav a')) heading?.focus();
}

export function Question({
  treeId,
  questionId,
}: {
  treeId: string;
  questionId: string;
}) {
  const { result, onChange, onDenied } = useQuestion(treeId, questionId);
  if (!result) return <p role="status">{research.question.loadQuestion()}</p>;
  if (result.status !== 'read')
    return (
      <div className="grid gap-4">
        <p role="alert">{research.question.unavailable()}</p>
        <a
          className="underline"
          href={
            '/dashboard?' +
            new URLSearchParams({ treeId, questionId }).toString()
          }
        >
          {common.retry()}
        </a>
      </div>
    );
  const { question } = result;
  return (
    <article className="grid gap-5">
      <p className="text-sm font-sans">
        {research.question.revision()} {question.revision} ·{' '}
        {research.source.count({ count: question.evidence.length })}
      </p>
      <h2
        ref={focusQuestion}
        tabIndex={-1}
        className="font-serif text-3xl leading-tight wrap-anywhere"
      >
        {question.text}
      </h2>
      <ResumeQuestion question={question} />
      <h3 className="mt-3 font-sans font-semibold">
        {question.nextAction === 'reviewEvidence'
          ? research.question.reviewEvidence()
          : question.nextAction === 'attachEvidence'
            ? research.question.attachEvidence()
            : research.question.evidence()}
      </h3>
      {question.manageSources ||
      question.evidence.some((item) => item.source) ? (
        <SourceDesk
          treeId={treeId}
          question={question}
          onChange={onChange}
          onDenied={onDenied}
        />
      ) : (
        question.evidence.length > 0 && (
          <ul className="divide-y divide-current/15 rounded-xl border border-current/20 bg-white/50">
            {question.evidence.map((item) => (
              <li key={item.fragmentId} className="p-4">
                <p className="text-lg">{item.locator}</p>
                <p className="mt-2 font-sans text-sm">
                  {research.source.reading()} · {item.reading}
                </p>
              </li>
            ))}
          </ul>
        )
      )}
    </article>
  );
}
