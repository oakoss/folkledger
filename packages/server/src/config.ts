export function validateRuntime(
  settings: Readonly<Record<string, unknown>>,
): void {
  if (settings.FOLKLEDGER_MODE !== 'fictional') {
    throw new Error(
      'Set FOLKLEDGER_MODE to fictional. Other modes are unavailable.',
    );
  }
}
