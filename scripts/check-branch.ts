import { readFileSync } from 'node:fs';

const branchName =
  /^(build|chore|ci|docs|feat|fix|perf|refactor|revert|style|test)\/(?:gen-[1-9]\d*-|(?!gen-))[a-z0-9]+(?:-[a-z0-9]+)*$/;

function check(branch: string) {
  if (branchName.test(branch)) return;

  console.error(
    `Invalid branch "${branch}". Use type/gen-123-short-name for tracked work or type/short-name otherwise.`,
  );
  process.exitCode = 1;
}

const head = process.argv[2];
if (head !== undefined) {
  check(head);
} else {
  for (const line of readFileSync(0, 'utf8').split('\n')) {
    const [source, , target] = line.split(' ');
    if (source === '(delete)' || !target?.startsWith('refs/heads/')) continue;
    const branch = target.slice('refs/heads/'.length);
    if (branch !== 'main') check(branch);
  }
}
