const directoryContext = {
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
};

const originals = Object.fromEntries([
  [
    '76e347ab016fdca9dcb970b5eb53080c939ccd41f34e77c35202edfc78f77458',
    {
      locator: 'Directory, page 118',
      wording: 'M. Reed, clerk',
      kind: 'directory' as const,
      context: directoryContext,
    },
  ],
  [
    '19f9dc4d29897fc1ddc42cdcc5fa16be957544e5158441cc58bc9d1c0b71eef3',
    { locator: 'Index, entry 17', wording: 'Mary', kind: 'index' as const },
  ],
]);

const catalog = {
  repository: 'Reed study archive',
  jurisdiction: 'Nashville, Tennessee',
};
const filings = {
  ...catalog,
  collection: 'Partnership filings',
  coverage: '1904 · catalog index only',
  restriction: 'Originals available in the reading room only',
};
const searches = {
  indexQuery: {
    ...catalog,
    collection: 'Directory index',
    coverage: '1904 · Reed entries',
    restriction: 'Index only',
    outcome: 'discovered',
    nextStep: 'Inspect directory page 118.',
  },
  pageInspection: {
    ...catalog,
    collection: 'City directory',
    coverage: '1904 · page 118 only',
    restriction: 'Study copy',
    outcome: 'examined',
    nextStep: 'Check the license register and partnership filings.',
  },
  license: {
    ...catalog,
    collection: 'Business license register',
    coverage: '1904 · volume requested, no pages examined',
    restriction: 'Volume unavailable for consultation',
    outcome: 'inaccessible',
    nextStep:
      'Request the volume again. Check partnership filings in parallel.',
  },
  partnership: {
    ...filings,
    outcome: 'unexamined',
    nextStep: 'Request the original filing for inspection.',
  },
  partnershipEmpty: {
    ...filings,
    outcome: 'noResults',
    nextStep: 'Check alternate spellings and the unindexed volumes.',
  },
} as const;

const household = {
  citation: 'Nashville census, 1910, household 12 · 14 Pine Street',
  lines: ['Thomas Bell, head.', 'Alex Bell, 19, boarder.'],
  copy: 'Copied tree, household 12 · Alex Bell, son of Thomas Bell',
};

const people = [
  { name: 'Alex Bell', id: 'a', parent: 'Ruth Bell', birth: 1891 },
  { name: 'Alex Bell', id: 'b', parent: 'Henry Bell', birth: 1893 },
] as const;

export const study = {
  directoryContext,
  originals,
  searches,
  linkKey: 'L',
  reading: 'Mary Reed',
  indexTerms: 'Reed',
  dependencies: [
    ['J', ['O', 'L'], true, 'Martha Reid worked as a clerk.'],
    ['K', ['L', 'H'], true, 'Proposed member of the Reid household'],
    ['S', ['J'], true, 'Martha worked as a clerk in Nashville.'],
    [
      'T',
      ['J', 'U'],
      true,
      'Martha lived at 7 Sample Lane and worked as a clerk.',
    ],
    ['X', ['L'], false, 'Which name belongs on this note?'],
    ['Y', ['H'], true, 'Clarify the household locator as row 8.'],
  ],
  references: [
    [
      'H',
      1,
      'Household list, row 8',
      'Martha Reid household, 7 Sample Lane',
      null,
    ],
    [
      'P',
      1,
      'Residence register, entry 42',
      'Martha Reid, 7 Sample Lane, Nashville',
      null,
    ],
    ['U', 1, null, 'Martha Reid lived at 7 Sample Lane.', 'P'],
  ],
} as const;
export const comparison = { household, people, attributed: 'a' } as const;
const reed = { treeId: 'reed', label: 'Reed tree', study };
const bell = { treeId: 'bell', label: 'Bell tree', comparison };
const control = { treeId: 'control', label: 'Mill tree', readOnly: true };
const probe = 'FOLKLEDGER_PRIVATE_PROBE';
const isolation = [
  {
    ...reed,
    preview: {
      title: 'Did M. Reed own a Nashville store in 1904?',
      id: 'ownership',
      fragments: [
        ['directory', 'Directory, page 118', 'Mary Reed', 1, probe],
        [
          'index',
          'Index, entry 17 · Derived from directory page 118',
          'Mary',
          1,
          probe,
        ],
        ['restricted', 'Restricted', probe, 0, probe],
      ],
    },
  },
  {
    ...control,
    preview: {
      title: 'Who owned the mill?',
      id: 'ownership',
      fragments: [
        ['directory', 'Mill register, page 3', 'Mill operator', 1, probe],
      ],
    },
  },
] as const;
export const scenarios = {
  reed: [reed],
  bell: [bell],
  all: [reed, bell],
  isolation,
  preview: [...isolation, bell],
} as const;
