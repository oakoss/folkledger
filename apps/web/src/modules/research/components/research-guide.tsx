import { useId, useRef, useState } from 'react';
import { useHydrated } from '@tanstack/react-router';
import { Button } from '#/components/ui/inputs/button';
import { research } from '../messages';

const m = research.guide;
const steps = [
  [m.ask, m.askText, m.askAction],
  [m.compare, m.compareText, m.compareAction],
  [m.plan, m.planText, m.planAction],
] as const;

export function ResearchGuide() {
  const ready = useHydrated();
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const advance = useRef<HTMLButtonElement>(null);
  const [step, setStep] = useState(0);
  function showStep(number: number) {
    setStep(number);
    dialog.current?.scrollTo({ top: 0 });
  }
  const [heading, explanation, action] = steps[step]!;
  return (
    <>
      <Button
        type="button"
        variant="outline"
        className="justify-self-start"
        isDisabled={!ready}
        aria-haspopup="dialog"
        onPress={() => {
          showStep(0);
          dialog.current?.showModal();
        }}
      >
        {m.tour()}
      </Button>
      <dialog
        ref={dialog}
        aria-labelledby={id}
        className="m-auto max-h-[90dvh] w-[min(28rem,92vw)] overflow-y-auto rounded-xl bg-white p-5 text-start font-sans text-sm text-inherit backdrop:bg-black/50"
      >
        <div className="grid min-w-0 gap-4 wrap-anywhere">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p id={id} className="font-semibold">
              {m.title()}
            </p>
            <Button
              type="button"
              variant="ghost"
              onPress={() => dialog.current?.close()}
            >
              {m.close()}
            </Button>
          </div>
          <div aria-live="polite" aria-atomic="true" className="grid gap-3">
            <p className="font-serif text-2xl leading-tight">
              {step + 1} / {steps.length} · {heading()}
            </p>
            <p>{explanation()}</p>
            <p className="border-s-2 ps-3">{action()}</p>
          </div>
          <div className="flex flex-wrap justify-end gap-3">
            {step > 0 && (
              <Button
                type="button"
                variant="outline"
                onPress={() => {
                  if (step === 1) advance.current?.focus();
                  showStep(step - 1);
                }}
              >
                {m.back()}
              </Button>
            )}
            <Button
              ref={advance}
              type="button"
              onPress={() =>
                step === steps.length - 1
                  ? dialog.current?.close()
                  : showStep(step + 1)
              }
            >
              {step === steps.length - 1 ? m.done() : m.next()}
            </Button>
          </div>
        </div>
      </dialog>
    </>
  );
}

export function TermHelp({
  term,
}: {
  term: 'transcription' | 'origin' | 'argument';
}) {
  return (
    <details className="text-sm">
      <summary className="cursor-pointer py-2 underline underline-offset-4">
        {m[term]()}
      </summary>
      <p className="mt-1 max-w-prose border-s-2 ps-3">{m[`${term}Text`]()}</p>
    </details>
  );
}
