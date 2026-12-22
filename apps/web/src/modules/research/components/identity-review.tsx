import { useState } from 'react';
import { researchTextLimit, type Question } from '@folkledger/contracts';
import { withdrawalImpact } from '@folkledger/core';
import { Button } from '#/components/ui/inputs/button';
import { research } from '#/modules/research/messages';

type Evidence = Question['evidence'][number];
type Comparison = NonNullable<NonNullable<Evidence['source']>['identity']>;
type Props = {
  comparison: Comparison;
  directory: Evidence;
  index: Evidence;
  disabled: boolean;
  decide: (decision: 'link' | 'neither', basis: string) => void;
  check: (snapshot: string) => void;
  withdraw: (snapshot: string, basis: string) => void;
};

export function IdentityReview({
  comparison,
  directory,
  index,
  disabled,
  decide,
  check,
  withdraw,
}: Props) {
  const [basis, setBasis] = useState('');
  const { link } = comparison;
  const ready = !disabled && !!basis.trim();
  return (
    <section className="grid min-w-0 gap-4 border-y border-current/20 py-5">
      <h5 className="font-serif text-xl">
        {link?.withdrawal
          ? research.identity.done()
          : link
            ? research.identity.linked()
            : research.identity.comparePeople()}
      </h5>
      <div className="grid grid-cols-2 gap-4">
        <div className="grid content-start gap-2">
          <strong>{directory.source?.directory?.observation}</strong>
          {link?.withdrawal && <code className="break-all">{link.left}</code>}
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
          {link?.withdrawal && <code className="break-all">{link.right}</code>}
          <p>{comparison.householdLocator}</p>
        </div>
      </div>
      <p>
        {comparison.residence} · {comparison.registerLocator} ·{' '}
        {comparison.register}
      </p>
      {comparison.dismissed && !link && (
        <p>
          {research.identity.declined()} {comparison.dismissed}
        </p>
      )}
      {link ? (
        <>
          <p>
            <strong>{research.identity.approved()}</strong> · {link.basis}
          </p>
          {comparison.dismissed && (
            <details>
              <summary className="cursor-pointer">
                {research.identity.earlier()}
              </summary>
              <p className="mt-2">{comparison.dismissed}</p>
            </details>
          )}
          {link.reviewedRevision !== comparison.readingRevision && (
            <p>{research.identity.changed()}</p>
          )}
          <WithdrawalPreview
            key={link.snapshot}
            comparison={comparison}
            link={link}
            disabled={disabled}
            check={check}
            withdraw={withdraw}
          />
        </>
      ) : (
        <>
          <p>{research.identity.help()}</p>
          <label className="grid gap-2">
            {research.identity.basis()}
            <textarea
              className="min-w-0 rounded-lg border bg-white p-3"
              required
              disabled={disabled}
              maxLength={researchTextLimit}
              value={basis}
              onChange={(event) => setBasis(event.target.value)}
            />
          </label>
          <p>{research.identity.warning()}</p>
          <div className="flex flex-wrap gap-3">
            {!comparison.dismissed && (
              <Button
                variant="outline"
                isDisabled={!ready}
                onPress={() => decide('neither', basis)}
              >
                {research.identity.neither()}
              </Button>
            )}
            <Button
              variant="outline"
              isDisabled={!ready}
              onPress={() => decide('link', basis)}
            >
              {research.identity.approve()}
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
  withdraw,
}: Pick<Props, 'comparison' | 'disabled' | 'check' | 'withdraw'> & {
  link: NonNullable<Comparison['link']>;
}) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const { withdrawal } = link;
  const names: Record<string, string> = {
    J: research.identity.j(),
    K: research.identity.k(),
    S: research.identity.s(),
    T: research.identity.t(),
    X: research.identity.x(),
    Y: research.identity.y(),
  };
  const support: Record<string, string> = {
    O: research.identity.o(),
    H: research.identity.h(),
    U: research.identity.u(),
  };
  const { effects, remainingPath } = withdrawal
    ? { ...withdrawal, remainingPath: undefined }
    : withdrawalImpact(link);
  return (
    <>
      {withdrawal ? (
        <>
          <p className="wrap-anywhere">
            <strong>{research.identity.reason()}</strong> · {withdrawal.basis}
          </p>
          <p>{research.identity.resolve()}</p>
        </>
      ) : (
        <Button
          className="justify-self-start"
          aria-expanded={open}
          isDisabled={disabled}
          onPress={() => {
            setReason('');
            setOpen(!open);
          }}
        >
          {open ? research.identity.cancel() : research.identity.preview()}
        </Button>
      )}
      {(withdrawal || open) && (
        <>
          {!withdrawal && (
            <>
              <p>{research.identity.noWrite()}</p>
              <p>
                {remainingPath
                  ? research.identity.path() + ' ' + remainingPath.join(' → ')
                  : research.identity.separate()}
              </p>
            </>
          )}
          <table className="w-full table-fixed text-start">
            <thead>
              <tr>
                <th className="text-start">
                  {withdrawal
                    ? research.identity.record()
                    : research.identity.before()}
                </th>
                <th className="text-start">
                  {withdrawal
                    ? research.identity.result()
                    : research.identity.after()}
                </th>
              </tr>
            </thead>
            <tbody>
              {effects.map(({ node, outcome, surviving }) => (
                <tr key={node} className="border-t border-current/20 align-top">
                  <th scope="row" className="py-3 pe-3 text-start font-medium">
                    {names[node] ?? node}
                    <span className="block font-normal">
                      {
                        link.records.find((record) => record.node === node)
                          ?.wording
                      }
                    </span>
                  </th>
                  <td className="py-3">
                    {outcome === 'private'
                      ? withdrawal
                        ? research.identity.held()
                        : research.identity.private()
                      : outcome === 'keep'
                        ? research.identity.kept()
                        : withdrawal
                          ? research.identity.flag()
                          : research.identity.review()}{' '}
                    {withdrawal && outcome === 'review' && (
                      <>
                        {link.records
                          .find((record) => record.node === node)
                          ?.inputs.includes(link.linkKey)
                          ? research.identity.lost()
                          : research.identity.indirect()}{' '}
                      </>
                    )}
                    {surviving.map((id) => support[id] ?? id).join(' ')}
                  </td>
                </tr>
              ))}
              <tr className="border-t border-current/20 align-top">
                <th scope="row" className="py-3 pe-3 text-start font-medium">
                  {comparison.residence}
                </th>
                <td className="py-3">
                  {research.identity.u()} {comparison.registerLocator}
                </td>
              </tr>
            </tbody>
          </table>
          {!withdrawal && (
            <>
              <Button
                className="justify-self-start"
                variant="outline"
                isDisabled={disabled}
                onPress={() => check(link.snapshot)}
              >
                {research.identity.check()}
              </Button>
              {!remainingPath && (
                <>
                  <label className="grid gap-2">
                    {research.identity.reason()}
                    <textarea
                      className="min-w-0 rounded-lg border bg-white p-3"
                      required
                      disabled={disabled}
                      maxLength={researchTextLimit}
                      value={reason}
                      onChange={(event) => setReason(event.target.value)}
                    />
                  </label>
                  <Button
                    className="justify-self-start"
                    isDisabled={disabled || !reason.trim()}
                    onPress={() => withdraw(link.snapshot, reason)}
                  >
                    {research.identity.withdraw()}
                  </Button>
                </>
              )}
            </>
          )}
        </>
      )}
    </>
  );
}
