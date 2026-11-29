#!/usr/bin/env node
// Fails when the committed dist/ differs from a fresh build.
//
// dist/ is committed because apps receive it as a mirrored copy (scripts/sync-brand.py in the
// NAIG workspace copies it into each app's src/brand/). A token change without a rebuilt dist/
// would never reach the apps, so CI rebuilds and compares.
//
// Locally this fails until you commit the rebuilt dist/ together with your token change.
import { spawnSync } from 'node:child_process';

const run = (cmd, args) => spawnSync(cmd, args, { encoding: 'utf8', shell: process.platform === 'win32' });

const build = run('npx', ['tz', 'build']);
if (build.status !== 0) {
  process.stderr.write(build.stdout + build.stderr);
  process.exit(build.status ?? 1);
}

const status = run('git', ['status', '--porcelain', '--', 'dist']);
if (status.status !== 0) {
  process.stderr.write(status.stderr);
  process.exit(1);
}
const changed = status.stdout.trim();
if (changed) {
  console.error('dist/ is stale or uncommitted. Run `npm run build` and commit dist/ with your change:\n' + changed.split('\n').map((l) => '  ' + l).join('\n'));
  process.exit(1);
}
console.log('dist/ matches a fresh build');
