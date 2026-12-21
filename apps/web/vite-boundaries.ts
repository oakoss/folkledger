import type { Plugin } from 'vite';

// Vite replaces its default deny list when additional patterns are supplied.
export const developmentFiles = {
  deny: [
    '.env',
    '.env.*',
    '*.{crt,pem,key,p12,pfx,cer,der}',
    '.npmrc',
    '.yarnrc.yml',
    '**/.git/**',
    '**/.local/**',
    '**/.cloudflare/state/**',
  ],
};

export function verifyGraph(): Plugin {
  const isPrivate = (path: string) =>
    /\/packages\/(?:database|server)\/|\.server\.[cm]?[jt]sx?/.test(path) ||
    /^@folkledger\/(?:database|server)(?:\/|$)/.test(path);
  return {
    name: 'folkledger:verify-graph',
    enforce: 'pre',
    load(id) {
      if (
        this.environment.name === 'client' &&
        isPrivate(id.replaceAll('\\', '/'))
      ) {
        this.error('Server module in browser graph: ' + id);
      }
    },
    generateBundle() {
      for (const id of this.getModuleIds()) {
        const path = id.replaceAll('\\', '/');
        if (path.includes('/docs/verification/replays/')) {
          this.error('Research fixture in application graph: ' + id);
        }
        if (this.environment.name === 'client' && isPrivate(path)) {
          this.error('Server module in browser graph: ' + id);
        }
      }
    },
  };
}
