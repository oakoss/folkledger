import { afterEach, expect, test, vi } from 'vitest';
import { withDiagnostics, droppedDiagnostics } from './diagnostics.server';

export function verifyDiagnostics(host: 'node' | 'worker') {
  afterEach(() => {
    vi.restoreAllMocks();
  });
  test('concurrent denials have distinct support references and exact operational fields', async () => {
    const sink = vi.spyOn(console, 'info').mockImplementation(() => {});
    const responses = await Promise.all(
      Array.from({ length: 20 }, () =>
        withDiagnostics(
          host,
          async () =>
            new Response(null, {
              status: 403,
              headers: { 'X-Request-ID': 'PRIVATE' },
            }),
        ),
      ),
    );
    const ids = responses.map((r) => r.headers.get('X-Request-ID'));
    expect(new Set(ids).size).toBe(20);
    expect(sink).toHaveBeenCalledTimes(ids.length);
    for (const [line] of sink.mock.calls) {
      const event = JSON.parse(line);
      expect(ids).toContain(event.correlation);
      expect(event).toEqual({
        component: 'web',
        operation: 'handleRequest',
        category: 'access_denied',
        outcome: 'denied',
        correlation: expect.stringMatching(
          /^[a-f0-9]{8}-[a-f0-9]{4}-7[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/,
        ),
        host,
      });
      ids.splice(ids.indexOf(event.correlation), 1);
    }
  });
  test('a lost diagnostic cannot replace a research result or start a recursive write', async () => {
    const sink = vi.spyOn(console, 'info').mockImplementation(() => {
      throw Error('PRIVATE');
    });
    const before = droppedDiagnostics();
    const response = await withDiagnostics(host, async (report) => {
      report('correctionStale');
      return Response.json({ status: 'stale' });
    });
    expect(await response.json()).toEqual({ status: 'stale' });
    expect(sink).toHaveBeenCalledTimes(1);
    expect(droppedDiagnostics()).toBe(before + 1);
  });
  test('a successful response has a reference without routine output', async () => {
    const sink = vi.spyOn(console, 'info').mockImplementation(() => {});
    const res = await withDiagnostics(host, async () => new Response());
    expect(res.headers.get('x-request-id')).toBeTruthy();
    expect(sink).not.toHaveBeenCalled();
  });
}
