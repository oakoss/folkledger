import { useState } from 'react';
import { Button } from '#/components/ui/inputs/button';
import type { ComparisonCase } from '../api/comparison.functions';
import type { ComparisonActions } from '../hooks/use-comparison';
import { bell } from '../messages';

function focusPreview(node: HTMLHeadingElement | null) {
  node?.focus();
}

export function Decision({
  record,
  saving,
  save,
}: ComparisonActions & { record: ComparisonCase }) {
  const [choice, setChoice] = useState<'withdraw' | 'neither' | null>(null);
  const [reason, setReason] = useState('');
  const [left, setLeft] = useState(false);
  const { comparison, reviewed } = record;
  if (!comparison) return null;
  const person = record.profiles.find((p) => p.id === comparison.attributed);
  if (!person) return null;
  if (reviewed)
    return (
      <section className="grid gap-2 border-s-2 ps-4">
        <h2 className="font-serif text-2xl">
          {reviewed === 'neither' ? bell.excluded() : bell.withdrawn()}
        </h2>
        <p>{bell.separate()}</p>
        <p className="print:hidden">
          {bell.reason()} · <bdi>{comparison.reason}</bdi>
        </p>
      </section>
    );
  return (
    <section className="grid min-w-0 gap-4 border-s-2 ps-4">
      <h2 className="font-serif text-2xl">
        {bell.attributed()} · <bdi>{person.names.at(-1)}</bdi> ({person.birth})
      </h2>
      <p>{bell.intro()}</p>
      <div className="grid gap-4 print:hidden">
        {choice ? (
          <>
            <h3 tabIndex={-1} ref={focusPreview} className="font-semibold">
              {choice === 'withdraw' ? bell.withdraw() : bell.neither()}
            </h3>
            <p>
              {choice === 'withdraw' ? bell.effect() : bell.neitherEffect()}
            </p>
            <label className="grid gap-2">
              {bell.reason()}
              <textarea
                className="min-w-0 rounded-lg border bg-white p-3"
                dir="auto"
                rows={2}
                maxLength={200}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </label>
            <div className="flex flex-wrap gap-3">
              <Button
                isDisabled={saving || !reason.trim()}
                onPress={() => save({ kind: choice, detail: reason })}
              >
                {bell.confirm()}
              </Button>
              <Button
                variant="outline"
                isDisabled={saving}
                onPress={() => setChoice(null)}
              >
                {bell.cancel()}
              </Button>
            </div>
          </>
        ) : (
          <>
            <div className="flex flex-wrap gap-3">
              <Button variant="outline" onPress={() => setChoice('withdraw')}>
                {bell.withdraw()}
              </Button>
              <Button variant="outline" onPress={() => setChoice('neither')}>
                {bell.neither()}
              </Button>
              <Button variant="outline" onPress={() => setLeft(true)}>
                {bell.leave()}
              </Button>
            </div>
            {left && <p role="status">{bell.unchanged()}</p>}
          </>
        )}
      </div>
    </section>
  );
}
