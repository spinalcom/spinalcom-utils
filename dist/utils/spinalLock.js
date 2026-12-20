"use strict";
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.SPINAL_LOCK_FILE_NAME = void 0;
exports.readSpinalLock = readSpinalLock;
exports.repositoryOf = repositoryOf;
exports.lockedCommit = lockedCommit;
exports.makeSpinalLock = makeSpinalLock;
exports.writeSpinalLock = writeSpinalLock;
exports.commitOfRef = commitOfRef;
exports.outdatedModules = outdatedModules;
const promises_1 = require("fs/promises");
exports.SPINAL_LOCK_FILE_NAME = 'spinal-lock.json';
async function readSpinalLock(path) {
    let text;
    try {
        text = await (0, promises_1.readFile)(path, { encoding: 'utf-8' });
    }
    catch {
        return undefined;
    }
    const lock = JSON.parse(text);
    if (!lock || lock.lockfileVersion !== 1 || typeof lock.modules !== 'object') {
        throw new Error(path + ': unknown format');
    }
    return lock;
}
function repositoryOf(repo) {
    return `${repo.gitowner}/${repo.gitname}`;
}
/**
 * The commit to install for a module: the locked one when the lock was made for the same repository and the same
 * branch or tag, else undefined (resolve the branch or tag again).
 */
function lockedCommit(lock, repo) {
    const entry = lock?.modules[repo.moduleName];
    if (!entry)
        return undefined;
    if (entry.repository.toLowerCase() !== repositoryOf(repo).toLowerCase())
        return undefined;
    if ((entry.ref || '') !== (repo.commit || ''))
        return undefined;
    return entry.commit;
}
/**
 * Lock of the modules just installed. With `merge`, entries of other modules already in the lock are kept (install of
 * named modules); otherwise the lock holds exactly the modules of this install.
 */
function makeSpinalLock(repos, previous, merge = false) {
    const modules = merge && previous ? { ...previous.modules } : {};
    for (const repo of repos) {
        if (!repo.sha)
            continue;
        const entry = { repository: repositoryOf(repo), commit: repo.sha };
        if (repo.commit)
            entry.ref = repo.commit;
        if (repo.version)
            entry.version = repo.version;
        modules[repo.moduleName] = entry;
    }
    const sorted = {};
    for (const name of Object.keys(modules).sort())
        sorted[name] = modules[name];
    return { lockfileVersion: 1, modules: sorted };
}
async function writeSpinalLock(path, lock) {
    await (0, promises_1.writeFile)(path, JSON.stringify(lock, null, 2) + '\n');
}
/**
 * Commit of a branch or tag in `git ls-remote` output: the branch, else the commit a tag points to (peeled), else the
 * tag itself; no ref = the default branch (HEAD). Undefined when the ref is not there.
 */
function commitOfRef(lsRemote, ref) {
    const refs = new Map();
    for (const line of lsRemote.split('\n')) {
        const [sha, name] = line.trim().split(/\s+/);
        if (sha && name)
            refs.set(name, sha);
    }
    if (!ref)
        return refs.get('HEAD');
    return refs.get(`refs/heads/${ref}`) ?? refs.get(`refs/tags/${ref}^{}`) ?? refs.get(`refs/tags/${ref}`);
}
/** Modules installed from spinal-lock.json whose branch or tag has moved on since: `--update` would take them. */
function outdatedModules(repos) {
    const out = [];
    for (const repo of repos) {
        if (repo.pin && repo.latest && repo.sha && repo.latest !== repo.sha)
            out.push(repo);
    }
    return out.sort((a, b) => a.moduleName.localeCompare(b.moduleName));
}
//# sourceMappingURL=spinalLock.js.map