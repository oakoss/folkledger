import { cloudflareTest } from '@cloudflare/vitest-plugin';
export default {
  plugins: [
    cloudflareTest({
      miniflare: {
        cf: false,
        compatibilityDate: '2026-12-16',
        compatibilityFlags: ['nodejs_compat'],
        d1Databases: ['DB'],
      },
    }),
  ],
};
