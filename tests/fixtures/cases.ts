import {
  type Stats,
  lstatSync,
  mkdtempSync,
  readdirSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const clock = '2026-01-12T12:00:00Z';

function reed() {
  const leads = ['Cedar Quay Goods', '18 Example Row'];
  return {
    initial: [
      {
        label: 'P',
        revision: 1,
        locator: 'Residence register, entry 42',
        text: 'Martha Reid, 7 Sample Lane, Nashville',
      },
      {
        label: 'U',
        revision: 1,
        from: ['P'],
        text: 'Martha Reid lived at 7 Sample Lane.',
      },
    ],
    prompt: 'Did M. Reed own a Nashville store in 1904?',
    attach: [
      {
        label: 'D',
        revision: 1,
        locator: 'Nashville directory, page 118, line 1',
        image: 'page-118.svg',
        text: 'M. Reed, clerk',
        leads,
        date: { text: '1904', precision: 'year', calendar: 'Gregorian' },
        language: 'en',
        identity: 'uncertain',
      },
      {
        label: 'I',
        revision: 1,
        locator: 'Directory index, entry 17',
        text: 'Reed, Mary — p. 118',
        from: ['D'],
      },
      { label: 'O', revision: 1, from: ['D'], text: 'Mary Reed, clerk' },
      {
        label: 'H',
        text: 'Martha Reid household, 7 Sample Lane',
        locator: 'Household list, row 8',
      },
    ],
    searches: [
      { action: 'Search directory index', query: 'Reed', result: 'entry 17' },
      { action: 'Inspect directory page 118', result: 'line 1' },
      {
        action: 'Check Nashville license register',
        date: clock.slice(0, 10),
        scope: '1904 store licenses',
        leads,
        result: 'unavailable',
        reason: 'Volume closed for repair',
        next: ['Retry the license register', 'Consult partnership filings'],
      },
    ],
    correction: {
      reading: 'O',
      baseRevision: 1,
      text: 'M. Reed, clerk',
      reason: 'Page 118 gives an initial. The index expands it.',
    },
    approve: [
      {
        label: 'L',
        from: ['I', 'H'],
        text: 'Treat the directory subject and Martha Reid as one person.',
      },
    ],
    afterApproval: [
      { label: 'J', from: ['O', 'L'], text: 'Martha Reid worked as a clerk.' },
      {
        label: 'K',
        from: ['L', 'H'],
        text: 'Proposed member of the Reid household',
      },
      {
        label: 'S',
        from: ['J'],
        text: 'Martha worked as a clerk in Nashville.',
      },
      {
        label: 'T',
        from: ['J', 'U'],
        text: 'Martha lived at 7 Sample Lane and worked as a clerk.',
      },
      { label: 'X', from: ['L'], text: 'Which name belongs on this note?' },
      {
        label: 'Y',
        from: ['H'],
        text: 'Clarify the household locator as row 8.',
      },
    ],
    expected: {
      'A.1': { origins: { D: 'D', I: 'D' }, searches: 2 },
      'A.2': {
        O: ['Mary Reed, clerk', 'M. Reed, clerk'],
        unchanged: ['D', 'I'],
        revision: 2,
      },
      'A.3': { cancelChanges: 0 },
      'A.4': {
        withdrawn: ['L'],
        withdrawalsAfterRetry: 1,
        review: ['J', 'K', 'S', 'T'],
        private: ['X'],
        keep: ['D', 'I', 'O', 'H', 'P', 'U', 'Y'],
      },
      'A.5': {
        accepted: ['occupation'],
        deferred: ['identity', 'ownership'],
        exclude: ['S', 'T', 'X'],
        searches: 3,
      },
      'A.6': {
        resume: ['license register', 'partnership filings'],
        leads: [...leads],
      },
    },
  };
}

function bell() {
  return {
    initial: [
      {
        label: 'census',
        locator: 'Nashville census, 1910, household 12',
        address: '14 Pine Street',
        text: 'Thomas Bell, head. Alex Bell, 19, boarder.',
      },
      {
        label: 'copy',
        locator: 'Copied tree, household 12',
        text: 'Alex Bell, son of Thomas Bell',
      },
      { label: 'older', name: 'Alex Bell', parent: 'Ruth', year: 1891 },
      { label: 'younger', name: 'Alex Bell', parent: 'Henry', year: 1893 },
      {
        label: 'attribution',
        from: ['census', 'older'],
        text: 'Boarder attributed to the older cousin',
      },
    ],
    expected: {
      'A.7': {
        withdrawn: ['attribution'],
        keep: ['census', 'copy', 'older', 'younger'],
        boarderIdentity: null,
        address: '14 Pine Street',
      },
    },
  };
}

function drafts() {
  const { initial, attach, correction } = reed();
  return {
    correction,
    initial: [
      ...initial,
      ...attach,
      {
        label: 'occupation',
        question: 'What occupation does the directory record?',
        from: ['O'],
        role: 'direct',
        revision: 1,
      },
      {
        label: 'identity',
        question: 'Could the clerk be the registered resident?',
        from: ['O', 'U'],
        role: 'indirect',
        revision: 1,
      },
    ],
    expected: {
      afterCorrection: { stale: ['occupation', 'identity'], keep: ['P', 'U'] },
    },
  };
}

const recipes = {
  empty: () => ({ initial: [] }),
  reed,
  bell,
  drafts,
  isolation: () => ({
    trees: [
      {
        scope: 'allowed',
        initial: [
          {
            label: 'entry',
            localId: 1,
            revision: 1,
            text: 'Visible sample household',
          },
        ],
      },
      {
        scope: 'unrelated',
        initial: [
          {
            label: 'entry',
            localId: 1,
            revision: 1,
            text: 'FOLKLEDGER_PRIVATE_PROBE',
          },
        ],
      },
    ],
  }),
};

type Row = { label: string; from?: string[] };
type Stages = {
  initial: Row[];
  attach?: Row[];
  approve?: Row[];
  afterApproval?: Row[];
  correction?: { reading: string };
};
export function validateOrder(recipe: Stages) {
  const seen = new Set<string>();
  for (const stage of [
    'initial',
    'attach',
    'approve',
    'afterApproval',
  ] as const) {
    for (const { label, from = [] } of recipe[stage] ?? []) {
      if (seen.has(label)) throw new Error('Duplicate label: ' + label);
      if (
        ['J', 'K', 'S', 'T', 'X', 'Y'].includes(label) &&
        (stage !== 'afterApproval' || !seen.has('L'))
      )
        throw new Error('Requires prior approval of L: ' + label);
      if (label === 'L' && stage !== 'approve')
        throw new Error('L requires explicit approval');
      for (const dependency of from) {
        if (!seen.has(dependency))
          throw new Error('Unknown or premature reference: ' + dependency);
      }
      seen.add(label);
    }
  }
  if (recipe.correction && !seen.has(recipe.correction.reading))
    throw new Error('Unknown correction target');
}

type Name = keyof typeof recipes;

export function generate<K extends Name>(
  name: K,
): { name: K; clock: string } & ReturnType<(typeof recipes)[K]>;
export function generate(name: Name) {
  if (!isFixtureName(name)) throw new Error('Unknown fixture');
  const recipe = recipes[name]();
  for (const tree of 'trees' in recipe ? recipe.trees : [recipe])
    validateOrder(tree);
  return { name, clock, ...recipe };
}

const targets = new Map<string, Stats>();

export function newTarget() {
  const path = mkdtempSync(join(tmpdir(), 'folkledger-case-'));
  targets.set(path, lstatSync(path));
  return path;
}

export function populate(path: string | undefined, name: Name) {
  if (!path) throw new Error('Unknown fixture target');
  const original = targets.get(path);
  if (!original) throw new Error('Unknown fixture target');
  const current = lstatSync(path);
  if (
    !current.isDirectory() ||
    current.ino !== original.ino ||
    current.dev !== original.dev
  )
    throw new Error('Replaced fixture target');
  if (readdirSync(path).length) throw new Error('Fixture target must be empty');
  const recipe = generate(name);
  const { expected, ...inputs } = { expected: undefined, ...recipe };
  const write = (file: string, data: string) =>
    writeFileSync(join(path, file), data, { flag: 'wx' });
  write('inputs.json', JSON.stringify(inputs, null, 2) + '\n');
  if (expected)
    write('expected.json', JSON.stringify(expected, null, 2) + '\n');
  if (name === 'reed' || name === 'drafts') {
    write(
      'page-118.svg',
      `<svg xmlns="http://www.w3.org/2000/svg" width="860" height="240" viewBox="0 0 860 240">
<title>Fictional Nashville directory, 1904, page 118</title>
<rect width="860" height="240" fill="#fffaf0"/>
<g fill="#232920" font-family="serif">
<text x="40" y="54" font-size="24">NASHVILLE DIRECTORY · 1904</text>
<text x="780" y="54" font-size="24">118</text>
<path d="M40 75H820" stroke="#232920"/>
<text x="40" y="129" font-size="26">M. Reed, clerk · Cedar Quay Goods · 18 Example Row</text>
<text x="40" y="211" font-size="17">Fictional research exercise</text>
</g></svg>\n`,
    );
  }
}

function isFixtureName(value: string | undefined): value is Name {
  return value !== undefined && Object.hasOwn(recipes, value);
}

if (import.meta.main) {
  const [name, ...extra] = process.argv.slice(2);
  if (extra.length || !isFixtureName(name))
    throw new Error('Choose one fixture: empty, reed, bell, drafts, isolation');
  const target = newTarget();
  populate(target, name);
  console.log(target);
}
