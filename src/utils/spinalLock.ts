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

import { readFile, writeFile } from 'fs/promises';
import type { IGitRepo } from '../interfaces/IGitRepo';

export const SPINAL_LOCK_FILE_NAME = 'spinal-lock.json';

export interface ISpinalLockEntry {
  /** owner/name on GitHub */
  repository: string;
  /** branch or tag asked for (after spinalconflit.json); absent = default branch */
  ref?: string;
  /** commit installed */
  commit: string;
  version?: string;
}

export interface ISpinalLock {
  lockfileVersion: 1;
  modules: { [moduleName: string]: ISpinalLockEntry };
}

export async function readSpinalLock(path: string): Promise<ISpinalLock | undefined> {
  let text: string;
  try {
    text = await readFile(path, { encoding: 'utf-8' });
  } catch {
    return undefined;
  }
  const lock = JSON.parse(text);
  if (!lock || lock.lockfileVersion !== 1 || typeof lock.modules !== 'object') {
    throw new Error(path + ': unknown format');
  }
  return lock;
}

export function repositoryOf(repo: IGitRepo): string {
  return `${repo.gitowner}/${repo.gitname}`;
}

/**
 * The commit to install for a module: the locked one when the lock was made for the same repository and the same
 * branch or tag, else undefined (resolve the branch or tag again).
 */
export function lockedCommit(lock: ISpinalLock | undefined, repo: IGitRepo): string | undefined {
  const entry = lock?.modules[repo.moduleName];
  if (!entry) return undefined;
  if (entry.repository.toLowerCase() !== repositoryOf(repo).toLowerCase()) return undefined;
  if ((entry.ref || '') !== (repo.commit || '')) return undefined;
  return entry.commit;
}

/**
 * Lock of the modules just installed. With `merge`, entries of other modules already in the lock are kept (install of
 * named modules); otherwise the lock holds exactly the modules of this install.
 */
export function makeSpinalLock(repos: Iterable<IGitRepo>, previous?: ISpinalLock, merge = false): ISpinalLock {
  const modules: { [name: string]: ISpinalLockEntry } = merge && previous ? { ...previous.modules } : {};
  for (const repo of repos) {
    if (!repo.sha) continue;
    const entry: ISpinalLockEntry = { repository: repositoryOf(repo), commit: repo.sha };
    if (repo.commit) entry.ref = repo.commit;
    if (repo.version) entry.version = repo.version;
    modules[repo.moduleName] = entry;
  }
  const sorted: { [name: string]: ISpinalLockEntry } = {};
  for (const name of Object.keys(modules).sort()) sorted[name] = modules[name];
  return { lockfileVersion: 1, modules: sorted };
}

export async function writeSpinalLock(path: string, lock: ISpinalLock): Promise<void> {
  await writeFile(path, JSON.stringify(lock, null, 2) + '\n');
}

/**
 * Commit of a branch or tag in `git ls-remote` output: the branch, else the commit a tag points to (peeled), else the
 * tag itself; no ref = the default branch (HEAD). Undefined when the ref is not there.
 */
export function commitOfRef(lsRemote: string, ref?: string): string | undefined {
  const refs = new Map<string, string>();
  for (const line of lsRemote.split('\n')) {
    const [sha, name] = line.trim().split(/\s+/);
    if (sha && name) refs.set(name, sha);
  }
  if (!ref) return refs.get('HEAD');
  return refs.get(`refs/heads/${ref}`) ?? refs.get(`refs/tags/${ref}^{}`) ?? refs.get(`refs/tags/${ref}`);
}

/** Modules installed from spinal-lock.json whose branch or tag has moved on since: `--update` would take them. */
export function outdatedModules(repos: Iterable<IGitRepo>): IGitRepo[] {
  const out: IGitRepo[] = [];
  for (const repo of repos) {
    if (repo.pin && repo.latest && repo.sha && repo.latest !== repo.sha) out.push(repo);
  }
  return out.sort((a, b) => a.moduleName.localeCompare(b.moduleName));
}
