/* eslint-disable no-console */
import { spawnSync } from 'node:child_process';

const BUILD_STEPS = [
  'check:env',
  'build:db',
  'check:db',
  'build:tracker',
  'build:recorder',
  'build:geo',
  'build:openapi',
  'build:packages',
  'build:app',
];

const env = { ...process.env };

// Vercel builds do not always have database credentials available (for example
// preview deployments). Prisma still needs a URL to generate the client, and
// the DB checks require a reachable server, so fall back to a placeholder and
// skip those checks. Runtime still requires a real DATABASE_URL.
if (env.VERCEL && !env.DATABASE_URL) {
  console.warn(
    '[build] DATABASE_URL is not set. Using a placeholder for this Vercel build; ' +
      'database features will not work at runtime until DATABASE_URL is configured.',
  );
  env.DATABASE_URL = 'postgresql://placeholder:placeholder@localhost:5432/umami';
  env.SKIP_DB_CHECK = '1';
}

const result = spawnSync('npm-run-all', BUILD_STEPS, {
  env,
  stdio: 'inherit',
  shell: process.platform === 'win32',
});

process.exit(result.status ?? 1);
