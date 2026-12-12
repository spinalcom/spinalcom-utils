const test = require('node:test');
const assert = require('node:assert');
const { lockedCommit, makeSpinalLock, commitOfRef, outdatedModules } = require('../dist/utils/spinalLock');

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

test('commitOfRef: branch, peeled tag, plain tag, default branch, missing ref', () => {
  const out = [
    'aaaa111\tHEAD',
    'bbbb222\trefs/heads/dev',
    'cccc333\trefs/tags/v1.2.0',
    'dddd444\trefs/tags/v1.2.0^{}',
    'eeee555\trefs/tags/light',
  ].join('\n');
  assert.equal(commitOfRef(out), 'aaaa111');
  assert.equal(commitOfRef(out, 'dev'), 'bbbb222');
  assert.equal(commitOfRef(out, 'v1.2.0'), 'dddd444');
  assert.equal(commitOfRef(out, 'light'), 'eeee555');
  assert.equal(commitOfRef(out, 'gone'), undefined);
  assert.equal(commitOfRef(''), undefined);
});

test('outdatedModules: only locked modules whose branch moved on', () => {
  const repos = [
    { moduleName: 'spinal-b', pin: 'p1', sha: 'p1', latest: 'n1' },     // locked, branch moved: listed
    { moduleName: 'spinal-a', pin: 'p2', sha: 'p2', latest: 'n2' },     // listed, sorted first
    { moduleName: 'spinal-c', pin: 'p3', sha: 'p3', latest: 'p3' },     // up to date
    { moduleName: 'spinal-d', sha: 'x', latest: 'y' },                  // not from the lock (--update or new)
    { moduleName: 'spinal-e', pin: 'p5', sha: 'p5' },                   // latest unknown (ls-remote failed)
  ];
  assert.deepEqual(outdatedModules(repos).map((r) => r.moduleName), ['spinal-a', 'spinal-b']);
});
