import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const outputs = [
  ['dist/node/client', 'dist/node/server/server.js'],
  [
    '.cloudflare/output/v1/workers/default/assets',
    '.cloudflare/output/v1/workers/default/bundle/index.js',
  ],
];
for (const [client, server] of outputs) {
  const entry = join('apps/web', server);
  assert.match(
    readFileSync(entry, 'utf8'),
    /FOLKLEDGER_MODE/,
    'Missing server validation in ' + entry,
  );
  for (const dir of [client, server.slice(0, server.lastIndexOf('/'))]) {
    const paths = readdirSync(join('apps/web', dir), { recursive: true });
    assert.ok(
      !paths.some((path) =>
        /(^|[/\\])(\.git|\.svn|\.env|\.dev\.vars)([./\\]|$)/.test(path),
      ),
      'Unexpected repository metadata or configuration in ' + dir,
    );
  }
  const root = join('apps/web', client);
  const files = readdirSync(root, {
    recursive: true,
    withFileTypes: true,
  }).filter((file) => file.isFile());
  assert.ok(
    files.some((file) => file.name.endsWith('.js')),
    'Missing client build in ' + root,
  );
  for (const file of files) {
    const path = join(file.parentPath, file.name);
    const content = readFileSync(path, 'utf8');
    if (
      /FOLKLEDGER_MODE|@folkledger\/server|docs\/verification\/replays|FOLKLEDGER_PRIVATE_PROBE/.test(
        content,
      )
    ) {
      throw new Error('Private or research content in ' + path);
    }
  }
  console.log('Checked', files.length, 'client assets in', root);
}

process.env.FOLKLEDGER_MODE = 'fictional';
const { default: server } =
  await import('../apps/web/dist/node/server/server.js');
const response = await server.fetch(
  new Request('http://localhost/', {
    headers: { origin: 'https://untrusted.invalid' },
  }),
);
assert.equal(response.status, 200);
assert.match(response.headers.get('content-type'), /^text\/html/);
assert.equal(response.headers.get('access-control-allow-origin'), null);
assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
assert.equal(response.headers.get('referrer-policy'), 'no-referrer');
assert.equal(
  response.headers.get('content-security-policy'),
  "frame-ancestors 'none'",
);
const html = await response.text();
assert.match(html, /Fictional records only/);
assert.doesNotMatch(html, /FOLKLEDGER_MODE|FOLKLEDGER_PRIVATE_PROBE/);
console.log(
  'Node entry rendered the public page with restricted response headers.',
);
