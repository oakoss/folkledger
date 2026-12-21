import { Button } from '#/components/ui/inputs/button';
import { messages } from '#/i18n/messages';
import {
  useSourceDesk,
  type SourceDeskOptions,
} from '../hooks/use-source-desk';
import { SourceAttachment } from './source-attachment';
import { SourceCard } from './source-card';

export function SourceDesk(props: SourceDeskOptions) {
  const { question } = props;
  const labels = messages();
  const { form, feedback, notice, disabled, retry, pending, actions, attach } =
    useSourceDesk(props);
  const copies = new Map(
    question.evidence.map((copy) => [copy.fragmentId, copy]),
  );
  const inspectedPages = question.evidence.filter(
    (copy) =>
      copy.source?.directory &&
      copy.source.history.some((entry) => entry.action === 'inspected'),
  );
  return (
    <section className="grid min-w-0 gap-5 font-sans text-sm">
      {question.manageSources && (
        <SourceAttachment form={form} disabled={disabled} attach={attach} />
      )}
      <p ref={feedback} tabIndex={-1} role="status" className="empty:hidden">
        {pending ? labels.sourcePending : notice}
      </p>
      {retry && (
        <Button type="button" isDisabled={pending} onPress={retry}>
          {labels.retry}
        </Button>
      )}
      {question.evidence.map((item) => (
        <SourceCard
          key={item.fragmentId}
          item={item}
          question={question}
          copies={copies}
          inspectedPages={inspectedPages}
          actions={actions}
        />
      ))}
    </section>
  );
}
