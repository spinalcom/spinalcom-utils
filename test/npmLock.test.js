const test = require('node:test');
const assert = require('node:assert');
const { sanitizeLock, setLockRoot, isGitSpec } = require('../dist/utils/npmLock');
const { isSpinalDependency } = require('../dist/utils/extractSpinalDependencies');

test('v3 lockfile: git, archive and spinal entries go, registry entries stay', () => {
  const lock = {
    lockfileVersion: 3,
    packages: {
      '': { dependencies: { axios: '^1', 'spinal-core-connectorjs': 'file:/tmp/x.tgz' } },
      'node_modules/axios': { version: '1.22.0', resolved: 'https://registry.npmjs.org/axios/-/axios-1.22.0.tgz' },
      'node_modules/spinal-core-connectorjs': { version: '2.5.29', resolved: 'file:../../tmp/spinal-utils/a/repositories/spinal-core-connectorjs-2.5.29.tgz' },
      'node_modules/spinal-model-graph': { version: '2.0.0', resolved: 'git+ssh://git@github.com/spinalcom/spinal-model-graph.git#0123456789012345678901234567890123456789' },
      'node_modules/spinal-model-graph/node_modules/lodash': { version: '4.17.21', resolved: 'https://registry.npmjs.org/lodash/-/lodash-4.17.21.tgz' },
      'node_modules/other-lib': { version: '1.0.0', resolved: 'git+https://github.com/someone/other-lib.git#abc' },
      'node_modules/q': { version: '1.5.1', resolved: 'https://registry.npmjs.org/q/-/q-1.5.1.tgz' },
      'node_modules/local': { resolved: 'libs/local', link: true },
    },
  };
  const removed = sanitizeLock(lock, new Set(['spinal-core-connectorjs']));
  assert.deepStrictEqual(Object.keys(lock.packages).sort(), ['', 'node_modules/axios', 'node_modules/local', 'node_modules/q']);
  assert.strictEqual(removed.length, 4);
});

test('v1 lockfile: nested git entries go', () => {
  const lock = {
    lockfileVersion: 1,
    dependencies: {
      moment: { version: '2.30.1', resolved: 'https://registry.npmjs.org/moment/-/moment-2.30.1.tgz' },
      'spinal-env-viewer-graph-service': {
        version: 'git+https://github.com/spinalcom/Spinal-Graph-Service.git#aaaa',
        dependencies: { 'spinal-model-graph': { version: 'github:spinalcom/spinal-model-graph#bbbb' } },
      },
      foo: { version: '1.0.0', dependencies: { bar: { version: 'git+ssh://git@github.com/x/bar.git#cc' }, baz: { version: '2.0.0' } } },
    },
  };
  sanitizeLock(lock, new Set());
  assert.deepStrictEqual(Object.keys(lock.dependencies).sort(), ['foo', 'moment']);
  assert.deepStrictEqual(Object.keys(lock.dependencies.foo.dependencies), ['baz']);
});

test('lock root follows the real package.json', () => {
  const lock = { packages: { '': { name: 'x', dependencies: { a: '1', 'spinal-x': 'file:/tmp/a.tgz' }, devDependencies: { t: '1' } } } };
  setLockRoot(lock, { dependencies: { a: '1' } });
  assert.deepStrictEqual(lock.packages[''], { name: 'x', dependencies: { a: '1' } });
});

test('git specs and spinal dependencies', () => {
  for (const s of ['git+https://github.com/a/b.git', 'git+ssh://git@github.com/a/b.git#x', 'github:a/b', 'git@github.com:a/b.git', 'https://github.com/spinalcom/b.git#master'])
    assert.ok(isGitSpec(s), s);
  for (const s of ['^1.2.3', 'https://registry.npmjs.org/a/-/a-1.0.0.tgz', 'https://raw.githubusercontent.com/spinalcom/r/abc/vendor/xlsx-0.20.3.tgz', 'file:../lib'])
    assert.ok(!isGitSpec(s), s);
  assert.ok(isSpinalDependency('spinal-model-graph', 'whatever'));
  assert.ok(isSpinalDependency('connector-lib', 'git+https://github.com/spinalcom/connector-lib.git'));
  assert.ok(!isSpinalDependency('xlsx', 'https://raw.githubusercontent.com/spinalcom/r/abc/vendor/xlsx-0.20.3.tgz'));
  assert.ok(!isSpinalDependency('other', 'git+https://github.com/someone/other.git'));
});

test('auth errors that lead to the SSH retry', () => {
  const { isAuthError } = require('../dist/cmds/handleInstall/CloneEditAndStore');
  for (const m of [
    "fatal: could not read Username for 'https://github.com': terminal prompts disabled",
    'remote: Repository not found.\nfatal: repository \'https://github.com/spinalcom/x.git/\' not found',
    "fatal: Authentication failed for 'https://github.com/spinalcom/x.git/'",
    'remote: Invalid username or password.',
  ]) assert.ok(isAuthError(new Error(m)), m);
  for (const m of ['fatal: Remote branch dev not found in upstream origin', 'Could not resolve host: github.com'])
    assert.ok(!isAuthError(new Error(m)), m);
});
