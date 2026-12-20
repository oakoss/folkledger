import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { tracked } from './tracked.ts';

const rules = {
  email:
    /[\w.+-]+@(?!(?:example\.(?:org|net|com)|[\w.-]+\.invalid)(?![\w.-]))[\w.-]+\.[a-z]{2,}\b/i,
  'home directory':
    /(?:^|[\s"'(=`]|file:\/\/)(?:\/Users\/|\/home\/(?!node\/)|[A-Z]:\\Users\\)[^/\\\s]+[/\\]/i,
  'US identifier': /\b\d{3}-\d{2}-\d{4}\b/,
  'phone number':
    /(?:^|[^\d])(?:\+?1[ .-]?)?\(?[2-9]\d{2}\)?[ .-]\d{3}[ .-]\d{4}\b/,
};

function findings(path: string, text: string) {
  const results: string[] = [];
  const lines = text.split('\n');
  for (const [name, pattern] of Object.entries(rules)) {
    const index = lines.findIndex((line) => pattern.test(line));
    if (index !== -1) results.push(path + ':' + (index + 1) + ' ' + name);
  }
  return results;
}

test('tracked text excludes personal identifiers', () => {
  expect(tracked.has('docs/specs/reed.md')).toBe(true);
  const issues: string[] = [];
  for (const path of tracked) {
    const data = readFileSync(path);
    if (!data.includes(0)) issues.push(...findings(path, data.toString()));
  }
  expect(issues).toEqual([]);
});

test('Markdown and file URLs expose home directories except the container account', () => {
  const user = 'fictional';
  for (const path of [
    '`/Users/' + user + '/notes`',
    '`/home/' + user + '/notes`',
    'file:///home/' + user + '/notes',
  ]) {
    expect(findings('sample.md', path)).toEqual(['sample.md:1 home directory']);
  }
  expect(findings('sample.md', '`/home/node/app`')).toEqual([]);
});

test('disclosure reports contain a rule and location only', () => {
  const marker = ['000', '12', '3456'].join('-');
  expect(findings('sample.txt', 'Reed\n' + marker)).toEqual([
    'sample.txt:2 US identifier',
  ]);
  expect(findings('sample.txt', 'researcher@example.invalid')).toEqual([]);
  expect(findings('sample.txt', 'a@' + 'fiction.test')).toEqual([
    'sample.txt:1 email',
  ]);
});
