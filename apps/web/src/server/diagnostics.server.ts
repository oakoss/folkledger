import { newCorrelationId } from '@folkledger/core/ids';

const events = {
  storeUnavailable: {
    component: 'database',
    operation: 'checkReadiness',
    category: 'store_unavailable',
    outcome: 'unavailable',
  },
  requestUnavailable: {
    component: 'web',
    operation: 'handleRequest',
    category: 'request_failure',
    outcome: 'unavailable',
  },
  requestDenied: {
    component: 'web',
    operation: 'handleRequest',
    category: 'access_denied',
    outcome: 'denied',
  },
  researchDenied: {
    component: 'research',
    operation: 'submitResearch',
    category: 'access_denied',
    outcome: 'denied',
  },
  researchUnavailable: {
    component: 'research',
    operation: 'submitResearch',
    category: 'request_failure',
    outcome: 'unavailable',
  },
  researchStale: {
    component: 'research',
    operation: 'submitResearch',
    category: 'revision_conflict',
    outcome: 'stale',
  },
  correctionStale: {
    component: 'research',
    operation: 'reviewCorrection',
    category: 'revision_conflict',
    outcome: 'stale',
  },
} as const;

type EventName = keyof typeof events;
export type Report = (name: EventName) => void;

let failedWrites = 0;
export function droppedDiagnostics() {
  return failedWrites;
}

export async function withDiagnostics(
  host: 'node' | 'worker',
  handle: (report: Report) => Promise<Response>,
) {
  const correlation = newCorrelationId();
  let event: EventName | undefined;
  const report: Report = (name) => {
    if (Object.hasOwn(events, name)) event = name;
  };
  const response = await handle(report);
  response.headers.set('X-Request-ID', correlation);
  if (response.status >= 500) event ??= 'requestUnavailable';
  if (response.status === 401 || response.status === 403)
    event ??= 'requestDenied';
  if (event) {
    try {
      console.info(JSON.stringify({ ...events[event], host, correlation }));
    } catch {
      failedWrites++;
    }
  }
  return response;
}
