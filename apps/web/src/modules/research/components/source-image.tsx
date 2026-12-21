import { useState } from 'react';
import { Button } from '#/components/ui/inputs/button';
import { research } from '../messages';

export function SourceImage({
  content,
  alt,
}: {
  content: string;
  alt: string;
}) {
  const [failed, setFailed] = useState(false);
  if (!failed)
    return (
      <img
        className="w-full"
        src={'data:image/svg+xml;base64,' + content}
        alt={alt}
        onError={() => setFailed(true)}
      />
    );
  return (
    <div className="grid gap-3">
      <p role="status">{research.source.missingImage()}</p>
      <Button
        type="button"
        variant="outline"
        className="justify-self-start"
        onPress={() => setFailed(false)}
      >
        {research.source.retryImage()}
      </Button>
    </div>
  );
}
