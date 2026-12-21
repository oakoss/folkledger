import { newOperationId } from '@folkledger/core/ids';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { BellInput } from '@folkledger/contracts';
import { reviewBell, type BellCase } from '../api/bell.functions';

type Intent =
  | { kind: 'withdraw' | 'neither'; detail: string }
  | { kind: 'rename'; subject: 'a' | 'b'; detail: string }
  | { kind: 'restrict'; subject: 'a' | 'b' };

export function useBell() {
  const [record, setRecord] = useState<BellCase | null>();
  const [saving, setSaving] = useState(false);
  const busy = useRef(false);
  const latest = useRef(0);
  const run = useCallback(async (data: BellInput) => {
    if (busy.current) return;
    const generation = ++latest.current;
    const editing = data.kind !== 'read';
    if (editing) {
      busy.current = true;
      setSaving(true);
    }
    try {
      const next = await reviewBell({ data });
      if (generation !== latest.current) return;
      setRecord((previous) => {
        if (!next || !previous || editing) return next;
        if (previous.prior === next.prior && previous.grant === next.grant)
          return previous;
        return { ...next, stale: true };
      });
    } catch {
      if (generation === latest.current) setRecord(null);
    } finally {
      if (editing) {
        busy.current = false;
        setSaving(false);
      }
    }
  }, []);
  useEffect(() => {
    function refresh() {
      void run({ kind: 'read' });
    }
    function restore(event: PageTransitionEvent) {
      if (event.persisted) window.location.reload();
    }
    refresh();
    window.addEventListener('focus', refresh);
    window.addEventListener('pageshow', restore);
    return () => {
      latest.current++;
      window.removeEventListener('focus', refresh);
      window.removeEventListener('pageshow', restore);
    };
  }, [run]);
  function save(intent: Intent) {
    if (record)
      void run({
        ...intent,
        operationId: newOperationId(),
        prior: record.prior,
        grant: record.grant,
      });
  }
  return { record, saving, save };
}

export type BellActions = Pick<ReturnType<typeof useBell>, 'save' | 'saving'>;
