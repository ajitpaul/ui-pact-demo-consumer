import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const dir = join(root, '.provider');
const { repository, commit } = JSON.parse(readFileSync(join(root, 'provider.json'), 'utf8'));
if (repository !== 'https://github.com/ajitpaul/ui-pact' || !/^[a-f0-9]{40}$/.test(commit)) {
  throw new Error('Expected the trusted provider repository and an immutable commit SHA');
}
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
if (!existsSync(dir)) git('init', dir);
if (!existsSync(join(dir, '.git'))) throw new Error('Expected .provider to be a Git checkout');
if (git('-C', dir, 'status', '--porcelain')) throw new Error('Provider checkout contains local changes; review them before updating');
let current;
try { current = git('-C', dir, 'rev-parse', '--verify', 'HEAD'); } catch { /* First checkout. */ }
if (current !== commit) {
  git('-C', dir, 'fetch', '--depth=1', repository, commit);
  if (git('-C', dir, 'rev-parse', 'FETCH_HEAD') !== commit) throw new Error('Provider revision mismatch');
  git('-C', dir, 'checkout', '--detach', commit);
}
if (!existsSync(join(dir, 'examples/design-system/package.json'))) throw new Error('Provider package not found');
console.log('Provider ready: ' + commit);
