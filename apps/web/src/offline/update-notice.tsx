import { useEffect, useState } from 'react';
import { common } from '#/i18n/common';

export function UpdateNotice() {
  const [waiting, setWaiting] = useState(false);
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    const controller = new AbortController();
    const { signal } = controller;
    void navigator.serviceWorker
      .register('/offline-worker.js', { updateViaCache: 'none' })
      .then((registration) => {
        function check() {
          if (!signal.aborted)
            setWaiting(Boolean(registration.active && registration.waiting));
        }
        function observe() {
          registration.installing?.addEventListener('statechange', check, {
            signal,
          });
          check();
        }
        registration.addEventListener('updatefound', observe, { signal });
        observe();
      })
      .catch(() => setWaiting(false));
    return () => controller.abort();
  }, []);
  return waiting ? (
    <p role="status" className="p-4 print:hidden">
      {common.update()}
    </p>
  ) : null;
}
