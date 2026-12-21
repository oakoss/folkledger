const originals = new Map([
  [
    '76e347ab016fdca9dcb970b5eb53080c939ccd41f34e77c35202edfc78f77458',
    {
      locator: 'Directory, page 118',
      wording: 'M. Reed, clerk',
      kind: 'directory' as const,
      context: {
        name: 'M. Reed',
        occupation: 'clerk',
        language: 'en',
        script: 'Latn',
        place: 'Nashville',
        date: '1904',
        precision: 'year' as const,
        calendar: 'Gregorian',
        identity: 'uncertain' as const,
        leads: ['Cedar Quay Goods', '18 Example Row'],
      },
    },
  ],
  [
    '19f9dc4d29897fc1ddc42cdcc5fa16be957544e5158441cc58bc9d1c0b71eef3',
    { locator: 'Index, entry 17', wording: 'Mary', kind: 'index' as const },
  ],
]);

export async function digest(bytes: Uint8Array<ArrayBuffer>) {
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hash), (b) =>
    b.toString(16).padStart(2, '0'),
  ).join('');
}

export async function verify(content: string) {
  if (content.length > 4096) return;
  try {
    const raw = atob(content);
    if (btoa(raw) !== content) return;
    const hash = await digest(Uint8Array.from(raw, (c) => c.charCodeAt(0)));
    const original = originals.get(hash);
    if (original) return { ...original, hash };
  } catch {
    return;
  }
}
