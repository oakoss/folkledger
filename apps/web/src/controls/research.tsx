import { IconArrowLeft, IconQuote, IconSitemap } from '@tabler/icons-react';
import { useHydrated } from '@tanstack/react-router';
import { Button } from '#/oakoss/components/ui/inputs/button';
import { TextField } from '#/oakoss/components/ui/inputs/text-field';
import type { messages } from '#/i18n/messages';

type Labels = ReturnType<typeof messages>;

export function ResearchActions({
  labels,
  onTree,
  onCite,
  onBack,
}: {
  labels: Pick<Labels, 'tree' | 'cite' | 'back'>;
  onTree: () => void;
  onCite: () => void;
  onBack: () => void;
}) {
  const ready = useHydrated();
  return (
    <div className="research-controls flex flex-wrap items-center gap-3">
      <Button
        size="sm"
        variant="ghost"
        className="gap-2"
        isDisabled={!ready}
        onPress={onBack}
      >
        <IconArrowLeft aria-hidden="true" className="rtl:rotate-180" />
        {labels.back}
      </Button>
      <Button
        size="sm"
        variant="outline"
        className="h-auto min-h-10 max-w-full gap-2 whitespace-normal py-2 wrap-anywhere"
        isDisabled={!ready}
        onPress={onTree}
      >
        <IconSitemap aria-hidden="true" />
        {labels.tree}
      </Button>
      <Button
        size="sm"
        className="h-auto min-h-10 max-w-full gap-2 whitespace-normal py-2 wrap-anywhere"
        isDisabled={!ready}
        onPress={onCite}
      >
        <IconQuote aria-hidden="true" />
        {labels.cite}
      </Button>
    </div>
  );
}

export function ReadingField({
  labels,
  initialValue,
}: {
  labels: Pick<Labels, 'reading' | 'loading' | 'requiredReading'>;
  initialValue: string;
}) {
  const ready = useHydrated();
  return (
    <div className="research-controls">
      <TextField
        name="reading"
        label={labels.reading}
        defaultValue={initialValue}
        isReadOnly={!ready}
        isRequired
        validationBehavior="aria"
        validate={(value) => (value.trim() ? null : labels.requiredReading)}
        requiredLabel={labels.requiredReading}
        description={ready ? undefined : labels.loading}
      />
    </div>
  );
}
