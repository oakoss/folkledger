export interface Citation {
  fragmentId: string;
  source?: { directory?: unknown; originId?: string };
}

export function traceOrigin<T extends Citation>(
  item: T,
  copies: ReadonlyMap<string, T>,
) {
  const seen = new Set<string>();
  let current: T | undefined = item;
  while (current?.source) {
    if (seen.has(current.fragmentId)) return { status: 'circular' } as const;
    seen.add(current.fragmentId);
    if (current.source.directory)
      return { status: 'directory', origin: current } as const;
    current = current.source.originId
      ? copies.get(current.source.originId)
      : undefined;
  }
  return { status: 'unknown' } as const;
}

export interface HistoricalForm {
  name: string;
  script: string;
  language: string;
  date: string;
  precision: 'year' | 'dual' | 'unknown';
  calendar: string;
  place: string;
  identity: 'uncertain' | 'disputed' | 'unknown';
}

export function historicalView(
  source: HistoricalForm,
  region: string,
  alternatives: {
    aliases?: readonly string[];
    places?: readonly string[];
    dates?: readonly string[];
  } = {},
) {
  const year =
    source.precision === 'year' && /^[1-9]\d{3}$/.test(source.date)
      ? Number(source.date)
      : undefined;
  const displayYear =
    year === undefined
      ? undefined
      : new Intl.NumberFormat(region, { useGrouping: false }).format(year);
  return {
    source,
    displayYear,
    searchNames: [source.name, ...(alternatives.aliases ?? [])],
    searchPlaces: [source.place, ...(alternatives.places ?? [])],
    conversions: alternatives.dates ?? [],
    needsReview:
      source.precision === 'dual' || (alternatives.dates?.length ?? 0) > 1,
  };
}
