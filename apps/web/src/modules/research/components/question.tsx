import { messages } from '#/i18n/messages';
import { useQuestion } from '../hooks/use-question';
import { SourceDesk } from './source-desk';

export function Question({
  treeId,
  questionId,
}: {
  treeId: string;
  questionId: string;
}) {
  const labels = messages();
  const { result, onChange, onDenied } = useQuestion(treeId, questionId);
  if (!result) return <p role="status">{labels.loadQuestion}</p>;
  if (result.status !== 'read')
    return (
      <div className="grid gap-4">
        <p role="alert">{labels.unavailable}</p>
        <a
          className="underline"
          href={
            '/dashboard?' +
            new URLSearchParams({ treeId, questionId }).toString()
          }
        >
          {labels.retry}
        </a>
      </div>
    );
  const { question } = result;
  return (
    <article className="grid gap-5">
      <p className="text-sm font-sans">
        {labels.revision} {question.revision} ·{' '}
        {labels.sourceCount({ count: question.evidence.length })}
      </p>
      <h2 className="font-serif text-3xl leading-tight wrap-anywhere">
        {question.text}
      </h2>
      <h3 className="mt-3 font-sans font-semibold">
        {question.nextAction === 'reviewEvidence'
          ? labels.reviewEvidence
          : question.nextAction === 'attachEvidence'
            ? labels.attachEvidence
            : labels.evidence}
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
                  {labels.sourceReading} · {item.reading}
                </p>
              </li>
            ))}
          </ul>
        )
      )}
    </article>
  );
}
