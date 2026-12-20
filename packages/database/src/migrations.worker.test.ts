import { reset } from 'cloudflare:test';
import { env } from 'cloudflare:workers';
import { beforeEach } from 'vitest';
import { verifyMigrations } from './migrations.cases.ts';
import { d1Deployment } from './migrations.server.ts';

beforeEach(() => reset());
verifyMigrations(() => d1Deployment(env.DB));
