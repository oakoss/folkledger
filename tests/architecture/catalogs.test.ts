import { readFileSync, readdirSync } from 'node:fs';
import { basename, join } from 'node:path';
import { expect, test } from 'vitest';
import { parse } from 'yaml';

const web = 'apps/web';
const settings = JSON.parse(
  readFileSync(join(web, 'project.inlang/settings.json'), 'utf8'),
) as {
  baseLocale: string;
  locales: string[];
  'plugin.inlang.messageFormat': { pathPattern: string[] };
};

function placeholders(text: string) {
  const names = new Set<string>();
  const remainder = text.replace(/\{\s*(\w+)\s*\}/g, (_, name: string) => {
    names.add(name);
    return '';
  });
  expect(remainder).not.toMatch(/[{}]/);
  return [...names].sort();
}

function catalog(files: [string, string][]) {
  const entries = new Map<string, string[]>();
  function visit(id: string, value: unknown) {
    if (typeof value === 'string' || Array.isArray(value)) {
      if (entries.has(id)) throw new Error(`Duplicate message ${id}`);
      if (typeof value === 'string') {
        entries.set(id, placeholders(value));
        return;
      }
      expect(value).toHaveLength(1);
      const { declarations, match } = value[0] as {
        declarations: string[];
        match: Record<string, string>;
      };
      const inputs = declarations
        .filter((d) => d.startsWith('input '))
        .map((d) => d.slice(6))
        .sort();
      for (const variant of Object.values(match)) {
        for (const name of placeholders(variant))
          expect(inputs, id).toContain(name);
      }
      entries.set(id, inputs);
      return;
    }
    expect(value, id).toBeTypeOf('object');
    const children = Object.entries(value as Record<string, unknown>);
    expect(children.length, id).toBeGreaterThan(0);
    for (const [key, child] of children) {
      expect(key, id).toMatch(/^[a-z][a-zA-Z0-9]*$/);
      visit(`${id}.${key}`, child);
    }
  }

  for (const [scope, raw] of files) {
    // JSON.parse silently discards repeated keys. Check uniqueness before walking the JSON.
    parse(raw);
    const file = JSON.parse(raw);
    expect(Object.keys(file)).toEqual([scope]);
    visit(scope, file[scope]);
  }
  return entries;
}

test('all locales expose the same scoped messages and inputs', () => {
  const patterns = settings['plugin.inlang.messageFormat'].pathPattern;
  const paths = (locale: string) =>
    patterns.map((pattern) => join(web, pattern.replace('{locale}', locale)));
  const actual = readdirSync(join(web, 'messages'), {
    recursive: true,
    encoding: 'utf8',
  })
    .filter((path) => path.endsWith('.json'))
    .map((path) => join(web, 'messages', path));
  expect(settings.locales.flatMap(paths).sort()).toEqual(actual.sort());
  function load(locale: string) {
    return catalog(
      paths(locale).map((path) => [
        basename(path, '.json'),
        readFileSync(path, 'utf8'),
      ]),
    );
  }
  const base = load(settings.baseLocale);
  expect(base.size).toBeGreaterThan(0);
  for (const locale of settings.locales)
    expect(load(locale), locale).toEqual(base);
});

test('catalog comparison detects silent overwrites, missing keys and changed inputs', () => {
  const file: [string, string] = [
    'common',
    '{"common":{"title":"{name}","back":"Back"}}',
  ];
  expect(() =>
    catalog([['common', '{"common":{"back":"A","back":"B"}}']]),
  ).toThrow(/unique/);
  expect(() => catalog([file, file])).toThrow(/Duplicate message/);
  const base = catalog([file]);
  expect(catalog([['common', '{"common":{"title":"{name}"}}']])).not.toEqual(
    base,
  );
  expect(
    catalog([['common', file[1].replace('{name}', '{person}')]]),
  ).not.toEqual(base);
});
