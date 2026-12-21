import type { Ref } from 'react';
import { Button } from '#/components/ui/inputs/button';
import { messages } from '#/i18n/messages';

export function SourceAttachment({
  form,
  disabled,
  attach,
}: {
  form: Ref<HTMLFormElement>;
  disabled: boolean;
  attach: (values: FormData) => Promise<void>;
}) {
  const labels = messages();
  return (
    <form
      ref={form}
      method="post"
      className="grid min-w-0 gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        void attach(new FormData(event.currentTarget));
      }}
    >
      <label className="grid min-w-0 gap-2 font-semibold">
        {labels.sourceFile}
        <input
          aria-describedby="source-help"
          className="w-full min-w-0 rounded-lg border p-3 font-normal file:me-3 file:underline"
          type="file"
          accept=".svg"
          name="copy"
          required
          disabled={disabled}
        />
      </label>
      <p id="source-help">{labels.sourceHint}</p>
      <label className="grid gap-2 font-semibold">
        {labels.acquisition}
        <input
          className="min-w-0 rounded-lg border bg-white p-3 font-normal"
          name="acquisition"
          required
          maxLength={512}
          autoComplete="off"
          readOnly={disabled}
        />
      </label>
      <label className="grid gap-2 font-semibold">
        {labels.useRights}
        <select
          className="rounded-lg border bg-white p-3 font-normal"
          name="rights"
          disabled={disabled}
        >
          <option value="private">{labels.privateCopy}</option>
          <option value="tree">{labels.treeCopy}</option>
        </select>
      </label>
      <Button
        type="submit"
        className="justify-self-start"
        isDisabled={disabled}
      >
        {labels.addCopy}
      </Button>
    </form>
  );
}
