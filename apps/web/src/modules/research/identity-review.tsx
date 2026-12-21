import { useState } from 'react';
import type { Question } from '@folkledger/contracts';
import { withdrawalImpact } from '@folkledger/core';
import { Button } from '#/components/ui/inputs/button';
import { messages } from '#/i18n/messages';

type Evidence = Question['evidence'][number];
type Comparison = NonNullable<NonNullable<Evidence['source']>['identity']>;
type Props = {
  comparison: Comparison;
  directory: Evidence;
  index: Evidence;
  disabled: boolean;
  decide: (decision: 'link' | 'neither', basis: string) => void;
  check: (snapshot: string) => void;
};

export function IdentityReview({
  comparison,
  directory,
  index,
  disabled,
  decide,
  check,
}: Props) {
  const labels = messages();
  const [basis, setBasis] = useState('');
  const { link } = comparison;
  const ready = !disabled && !!basis.trim();
  return (
    <section className="grid min-w-0 gap-4 border-y border-current/20 py-5">
      <h5 className="font-serif text-xl">
        {link ? labels.identityLinked : labels.comparePeople}
      </h5>
      <div className="grid grid-cols-2 gap-4">
        <div className="grid content-start gap-2">
          <strong>{directory.source?.directory?.observation}</strong>
          {[directory, index].map((item) => (
            <button
              key={item.fragmentId}
              type="button"
              disabled={disabled}
              className="min-h-10 cursor-pointer text-start underline"
              onClick={() =>
                document.getElementById('copy-' + item.fragmentId)?.focus()
              }
            >
              {item.locator} · {item.reading}
            </button>
          ))}
        </div>
        <div className="grid content-start gap-2">
          <strong>{comparison.household}</strong>
          <p>{comparison.householdLocator}</p>
        </div>
      </div>
      <p>
        {comparison.residence} · {comparison.registerLocator} ·{' '}
        {comparison.register}
      </p>
      {comparison.dismissed && !link && (
        <p>
          {labels.identityDeclined} {comparison.dismissed}
        </p>
      )}
      {link ? (
        <>
          <p>
            <strong>{labels.identityApproved}</strong> · {link.basis}
          </p>
          {comparison.dismissed && (
            <details>
              <summary className="cursor-pointer">
                {labels.identityEarlier}
              </summary>
              <p className="mt-2">{comparison.dismissed}</p>
            </details>
          )}
          {link.reviewedRevision !== comparison.readingRevision && (
            <p>{labels.identityChanged}</p>
          )}
          <WithdrawalPreview
            key={link.snapshot}
            comparison={comparison}
            link={link}
            disabled={disabled}
            check={check}
          />
        </>
      ) : (
        <>
          <p>{labels.identityHelp}</p>
          <label className="grid gap-2">
            {labels.identityBasis}
            <textarea
              className="min-w-0 rounded-lg border bg-white p-3"
              required
              disabled={disabled}
              maxLength={4096}
              value={basis}
              onChange={(event) => setBasis(event.target.value)}
            />
          </label>
          <p>{labels.identityWarning}</p>
          <div className="flex flex-wrap gap-3">
            {!comparison.dismissed && (
              <Button
                variant="outline"
                isDisabled={!ready}
                onPress={() => decide('neither', basis)}
              >
                {labels.identityNeither}
              </Button>
            )}
            <Button
              variant="outline"
              isDisabled={!ready}
              onPress={() => decide('link', basis)}
            >
              {labels.identityApprove}
            </Button>
          </div>
        </>
      )}
    </section>
  );
}

function WithdrawalPreview({
  comparison,
  link,
  disabled,
  check,
}: Pick<Props, 'comparison' | 'disabled' | 'check'> & {
  link: NonNullable<Comparison['link']>;
}) {
  const labels = messages();
  const [open, setOpen] = useState(false);
  const names: Record<string, string> = {
    J: labels.identityJ,
    K: labels.identityK,
    S: labels.identityS,
    T: labels.identityT,
    X: labels.identityX,
    Y: labels.identityY,
  };
  const support: Record<string, string> = {
    O: labels.identityO,
    H: labels.identityH,
    U: labels.identityU,
  };
  const { effects, remainingPath } = withdrawalImpact(link);
  return (
    <>
      <Button
        className="justify-self-start"
        aria-expanded={open}
        isDisabled={disabled}
        onPress={() => setOpen(!open)}
      >
        {open ? labels.identityCancel : labels.identityPreview}
      </Button>
      {open && (
        <>
          <p>{labels.identityNoWrite}</p>
          <p>
            {remainingPath
              ? labels.identityPath + ' ' + remainingPath.join(' → ')
              : labels.identitySeparate}
          </p>
          <table className="w-full table-fixed text-start">
            <thead>
              <tr>
                <th className="text-start">{labels.identityBefore}</th>
                <th className="text-start">{labels.identityAfter}</th>
              </tr>
            </thead>
            <tbody>
              {effects.map(({ node, outcome, surviving }, position) => (
                <tr key={node} className="border-t border-current/20 align-top">
                  <th scope="row" className="py-3 pe-3 text-start font-medium">
                    {names[node]}
                    <span className="block font-normal">
                      {link.records[position]?.wording}
                    </span>
                  </th>
                  <td className="py-3">
                    {outcome === 'private'
                      ? labels.identityPrivate
                      : outcome === 'keep'
                        ? labels.identityKept
                        : labels.identityReview}{' '}
                    {surviving.map((id) => support[id]).join(' ')}
                  </td>
                </tr>
              ))}
              <tr className="border-t border-current/20 align-top">
                <th scope="row" className="py-3 pe-3 text-start font-medium">
                  {comparison.residence}
                </th>
                <td className="py-3">
                  {labels.identityU} {comparison.registerLocator}
                </td>
              </tr>
            </tbody>
          </table>
          <Button
            className="justify-self-start"
            variant="outline"
            isDisabled={disabled}
            onPress={() => check(link.snapshot)}
          >
            {labels.identityCheck}
          </Button>
        </>
      )}
    </>
  );
}
