import { readFileSync } from 'node:fs';
import { posix } from 'node:path';
import GithubSlugger from 'github-slugger';
import MarkdownIt from 'markdown-it';
import { expect, test } from 'vitest';
import { tracked } from './tracked.ts';

const md = new MarkdownIt();
function parsePage(path: string) {
  const slugger = new GithubSlugger();
  const headings = new Set<string>();
  const links: string[] = [];
  const tokens = md.parse(readFileSync(path, 'utf8'), {});
  for (const [i, token] of tokens.entries()) {
    if (token.type !== 'inline') continue;
    const parts = token.children ?? [];
    if (tokens[i - 1]?.type === 'heading_open') {
      headings.add(slugger.slug(parts.map((part) => part.content).join('')));
    }
    for (const part of parts) {
      const url = part.attrGet('href') ?? part.attrGet('src');
      if (typeof url === 'string' && url && !/^(?:[a-z]+:|\/\/)/i.test(url))
        links.push(url);
    }
  }
  return { headings, links };
}

const pages = new Map(
  [...tracked].filter((f) => f.endsWith('.md')).map((f) => [f, parsePage(f)]),
);

test('Reed rehearsal needs a result from each host for every case', () => {
  const cases = (path: string) =>
    readFileSync(path, 'utf8')
      .split('\n')
      .filter((line) => /^\| A\.\d+ \|/.test(line))
      .map((line) =>
        line
          .split('|')
          .slice(1, -1)
          .map((cell) => cell.trim()),
      );
  const required = cases('docs/specs/reed.md')
    .filter((row) => row.length === 4)
    .map(([id]) => id);
  const results = cases('docs/verification/reed.md');
  const complete = (rows: string[][]) =>
    rows.length === required.length &&
    required.every((id) => {
      const matches = rows.filter(([name]) => name === id);
      return (
        matches.length === 1 &&
        matches[0]![1] === 'Passed' &&
        matches[0]![2] === 'Passed'
      );
    });
  expect(required.length).toBeGreaterThan(0);
  expect(complete(results)).toBe(true);
  expect(complete(results.slice(1))).toBe(false);
  for (const host of [1, 2]) {
    const partial = structuredClone(results);
    partial[0]![host] = 'Unverified';
    expect(complete(partial)).toBe(false);
  }
});

test('local Markdown paths and heading fragments resolve', () => {
  const broken: string[] = [];
  for (const [path, page] of pages) {
    for (const url of page.links) {
      const [target, anchor] = url.split('#');
      const file = target
        ? posix.join(
            posix.dirname(path),
            decodeURIComponent(target.split('?')[0]!),
          )
        : path;
      if (file.endsWith('/') && [...tracked].some((f) => f.startsWith(file)))
        continue;
      if (
        !tracked.has(file) ||
        (anchor &&
          file.endsWith('.md') &&
          !pages.get(file)?.headings.has(decodeURIComponent(anchor)))
      ) {
        broken.push(path + ' → ' + url);
      }
    }
  }
  expect(broken).toEqual([]);
});

test('documentation stays indexed in its subject directory', () => {
  const issues: string[] = [];
  for (const file of tracked) {
    if (!file.startsWith('docs/') || file === 'docs/README.md') continue;
    let dir = posix.dirname(file);
    const name = posix.basename(file);
    if (dir === 'docs' && name !== 'roadmap.md')
      issues.push('misplaced: ' + file);
    if (!file.endsWith('.md')) continue;
    if (name === 'README.md') dir = posix.dirname(dir);
    else if (!/^[a-z0-9]+(?:-[a-z0-9]+)*\.md$/.test(name))
      issues.push('filename: ' + file);
    while (dir !== 'docs' && !pages.has(dir + '/README.md'))
      dir = posix.dirname(dir);
    const index = pages.get(dir + '/README.md');
    if (
      !index?.links.some((url) => posix.join(dir, url.split('#')[0]!) === file)
    )
      issues.push('unindexed: ' + file);
  }
  for (const topic of ['adrs', 'research']) {
    const prefix = 'docs/' + topic + '/';
    const records = [...pages.keys()]
      .filter(
        (f) => posix.dirname(f) + '/' === prefix && !f.endsWith('/README.md'),
      )
      .sort();
    for (const [i, file] of records.entries()) {
      if (!file.startsWith(prefix + String(i + 1).padStart(4, '0') + '-'))
        issues.push('sequence: ' + file);
    }
  }
  expect(issues).toEqual([]);
});
