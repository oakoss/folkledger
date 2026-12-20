import { execFileSync } from 'node:child_process';
import { lstatSync } from 'node:fs';

export const tracked = new Set(
  execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' })
    .split('\0')
    .filter(
      (path) => path && lstatSync(path, { throwIfNoEntry: false })?.isFile(),
    ),
);
