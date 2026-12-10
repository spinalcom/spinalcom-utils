const test = require('node:test');
const assert = require('node:assert');
const { lockedCommit, makeSpinalLock } = require('../dist/utils/spinalLock');

const repo = (moduleName, gitname, commit, sha, version) => ({ moduleName, gitname, gitowner: 'spinalcom', commit, from: 'x', sha, version });
const A = 'a'.repeat(40), B = 'b'.repeat(40);

test('locked commit only for the same repository and the same branch', () => {
  const lock = makeSpinalLock([repo('spinal-a', 'spinal-a', 'master', A, '1.0.0'), repo('spinal-b', 'spinal-b', undefined, B)]);
  assert.deepStrictEqual(lock.modules['spinal-a'], { repository: 'spinalcom/spinal-a', commit: A, ref: 'master', version: '1.0.0' });
  assert.strictEqual(lockedCommit(lock, repo('spinal-a', 'spinal-a', 'master')), A);
  assert.strictEqual(lockedCommit(lock, repo('spinal-a', 'spinal-a', 'dev')), undefined);
  assert.strictEqual(lockedCommit(lock, repo('spinal-a', 'Spinal-A', 'master')), A);
  assert.strictEqual(lockedCommit(lock, repo('spinal-a', 'spinal-a-fork', 'master')), undefined);
  assert.strictEqual(lockedCommit(lock, repo('spinal-b', 'spinal-b', undefined)), B);
  assert.strictEqual(lockedCommit(lock, repo('spinal-b', 'spinal-b', 'master')), undefined);
  assert.strictEqual(lockedCommit(lock, repo('spinal-c', 'spinal-c', undefined)), undefined);
  assert.strictEqual(lockedCommit(undefined, repo('spinal-a', 'spinal-a', 'master')), undefined);
});

test('full install replaces the lock, named install merges', () => {
  const prev = makeSpinalLock([repo('spinal-a', 'spinal-a', 'master', A), repo('spinal-b', 'spinal-b', undefined, B)]);
  const full = makeSpinalLock([repo('spinal-a', 'spinal-a', 'master', B)], prev, false);
  assert.deepStrictEqual(Object.keys(full.modules), ['spinal-a']);
  const merged = makeSpinalLock([repo('spinal-a', 'spinal-a', 'master', B)], prev, true);
  assert.deepStrictEqual(Object.keys(merged.modules), ['spinal-a', 'spinal-b']);
  assert.strictEqual(merged.modules['spinal-a'].commit, B);
});
