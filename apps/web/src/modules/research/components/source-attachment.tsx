import type { Ref } from 'react';
import { Button } from '#/components/ui/inputs/button';
import { research } from '#/modules/research/messages';

export function SourceAttachment({
  form,
  disabled,
  attach,
}: {
  form: Ref<HTMLFormElement>;
  disabled: boolean;
  attach: (values: FormData) => Promise<void>;
}) {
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
        {research.source.file()}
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
      <p id="source-help">{research.source.hint()}</p>
      <label className="grid gap-2 font-semibold">
        {research.source.acquisition()}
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
        {research.source.useRights()}
        <select
          className="rounded-lg border bg-white p-3 font-normal"
          name="rights"
          disabled={disabled}
        >
          <option value="private">{research.source.privateCopy()}</option>
          <option value="tree">{research.source.treeCopy()}</option>
        </select>
      </label>
      <Button
        type="submit"
        className="justify-self-start"
        isDisabled={disabled}
      >
        {research.source.addCopy()}
      </Button>
    </form>
  );
}
