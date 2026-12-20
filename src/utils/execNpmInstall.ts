/*
 * Copyright 2023 SpinalCom - www.spinalcom.com
 *
 * This file is part of SpinalCore.
 *
 * Please read all of the following terms and conditions
 * of the Free Software license Agreement ("Agreement")
 * carefully.
 *
 * This Agreement is a legally binding contract between
 * the Licensee (as defined below) and SpinalCom that
 * sets forth the terms and conditions that govern your
 * use of the Program. By installing and/or using the
 * Program, you agree to abide by all the terms and
 * conditions stated or referenced herein.
 *
 * If you do not agree to abide by these terms and
 * conditions, do not demonstrate your acceptance and do
 * not install or use the Program.
 * You should have received a copy of the license along
 * with this file. If not, see
 * <http://resources.spinalcom.com/licenses.pdf>.
 */

import { spawn } from 'child_process';
import { existsSync } from 'fs';
import { readFile, writeFile } from 'fs/promises';
import { dirname, resolve as path_resolve } from 'path';
import { isGitSpec, sanitizeLock, setLockRoot } from './npmLock';

export interface ITarball {
  /** module name, as in spinalDependencies */
  name: string;
  /** absolute path of the archive written by npm pack */
  path: string;
}

export interface INpmInstallOpt {
  ignoreScripts?: boolean;
}

function runNpm(cwd: string, params: string[]): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    const childProcess = spawn('npm', params, { cwd, stdio: ['ignore', 'pipe', 'pipe'] });
    childProcess.stdout.pipe(process.stdout);
    childProcess.stderr.pipe(process.stderr);
    childProcess.on('error', reject);
    childProcess.on('exit', (code) => {
      if (code === 0) return resolve();
      return reject(new Error('npm ' + params.join(' ') + ' failed with exit code ' + code));
    });
  });
}

/**
 * One `npm install` that takes the Spinalcom modules from their packed archives and never resolves a git URL:
 * - package-lock.json: git entries, old archive entries and the Spinalcom modules are removed first;
 * - package.json: for this run only, each Spinalcom module is a `file:` dependency on its archive, with an override
 *   so that every nested reference to it uses the same archive;
 * - afterwards package.json is put back as it was and the lockfile keeps only what a later run can use.
 * If npm fails, package.json and package-lock.json are both put back as they were.
 */
export async function execNpmInstall(
  packageJsonPath: string,
  tarballs: ITarball[],
  opt: INpmInstallOpt = {}
): Promise<void> {
  const pkgPath = path_resolve(packageJsonPath);
  const dir = dirname(pkgPath);
  const lockPath = path_resolve(dir, 'package-lock.json');
  const pkgText = await readFile(pkgPath, { encoding: 'utf-8' });
  const lockText = existsSync(lockPath) ? await readFile(lockPath, { encoding: 'utf-8' }) : undefined;
  const names = new Set(tarballs.map((t) => t.name));

  const pkg = JSON.parse(pkgText);
  for (const field of ['devDependencies', 'peerDependencies', 'optionalDependencies']) {
    for (const name of names) if (pkg[field]) delete pkg[field][name];
  }
  pkg.dependencies = pkg.dependencies || {};
  pkg.overrides = { ...(pkg.overrides || {}) };
  for (const t of tarballs) {
    pkg.dependencies[t.name] = 'file:' + t.path;
    pkg.overrides[t.name] = '$' + t.name;
  }
  const leftGit = Object.entries({ ...pkg.dependencies, ...(pkg.devDependencies || {}) })
    .filter(([name, spec]) => !names.has(name) && isGitSpec(spec))
    .map(([name]) => name);
  if (leftGit.length) {
    console.warn('Warning: npm will clone these git dependencies itself: %s', leftGit.join(', '));
  }

  if (lockText) {
    const lock = JSON.parse(lockText);
    const removed = sanitizeLock(lock, names);
    if (removed.length) {
      console.log('package-lock.json: %d git or archive entries left out of this install', removed.length);
    }
    await writeFile(lockPath, JSON.stringify(lock, null, 2) + '\n');
  }
  await writeFile(pkgPath, JSON.stringify(pkg, null, 2) + '\n');

  const params = ['install', '--no-audit', '--no-fund'];
  if (opt.ignoreScripts) params.push('--ignore-scripts');
  try {
    await runNpm(dir, params);
  } catch (error) {
    await writeFile(pkgPath, pkgText);
    if (lockText !== undefined) await writeFile(lockPath, lockText);
    throw error;
  }
  await writeFile(pkgPath, pkgText);
  if (existsSync(lockPath)) {
    const lock = JSON.parse(await readFile(lockPath, { encoding: 'utf-8' }));
    sanitizeLock(lock, names);
    setLockRoot(lock, JSON.parse(pkgText));
    await writeFile(lockPath, JSON.stringify(lock, null, 2) + '\n');
  }
}
