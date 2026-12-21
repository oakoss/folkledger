import { defineConfig } from 'drizzle-kit';
export default defineConfig({
  dialect: 'sqlite',
  schema: ['./src/auth/auth.generated.ts', './src/schema.ts'],
  out: './drizzle',
});
