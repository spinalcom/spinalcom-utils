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
exports.isGitSpec = isGitSpec;
exports.isArchiveFile = isArchiveFile;
exports.sanitizeLock = sanitizeLock;
exports.setLockRoot = setLockRoot;
/**
 * npm lockfile cleaning before and after an install.
 *
 * A lockfile entry resolved from git makes npm clone that repository and run a nested `npm install` inside it, and
 * so on for its own git dependencies. An entry resolved from a packed archive points to a temporary folder that is
 * gone after the install. Both kinds are removed, together with every entry of the Spinalcom modules installed from
 * archives (they are added again from the new archives) and anything nested under a removed entry.
 * Registry packages stay locked as they were.
 */
function isGitSpec(spec) {
    if (typeof spec !== 'string')
        return false;
    return (/^git(\+[a-z]+)?:/i.test(spec) ||
        /^github:/i.test(spec) ||
        /^git@/i.test(spec) ||
        /^(https?|ssh):\/\/(git@)?github\.com\//i.test(spec));
}
function isArchiveFile(spec) {
    return typeof spec === 'string' && /^file:/i.test(spec) && /\.(tgz|tar\.gz|tar)$/i.test(spec);
}
function moduleNameOfPath(path) {
    const i = path.lastIndexOf('node_modules/');
    return i >= 0 ? path.slice(i + 'node_modules/'.length) : path;
}
/**
 * Removes the entries described above from a parsed lockfile (v1, v2 or v3). Returns the removed paths or names.
 */
function sanitizeLock(lock, spinalModules) {
    const removed = [];
    const drop = (name, entry) => spinalModules.has(name) ||
        isGitSpec(entry?.resolved) ||
        isGitSpec(entry?.version) ||
        isArchiveFile(entry?.resolved) ||
        isArchiveFile(entry?.version);
    if (lock && typeof lock.packages === 'object' && lock.packages) {
        const keys = Object.keys(lock.packages).filter((k) => k !== '');
        const gone = [];
        for (const key of keys) {
            if (drop(moduleNameOfPath(key), lock.packages[key]))
                gone.push(key);
        }
        for (const key of keys) {
            if (gone.some((g) => key === g || key.startsWith(g + '/node_modules/'))) {
                delete lock.packages[key];
                removed.push(key);
            }
        }
    }
    // lockfile v1 (and the copy kept by v2): a tree of "dependencies"
    const walk = (deps, prefix) => {
        if (!deps || typeof deps !== 'object')
            return;
        for (const name of Object.keys(deps)) {
            if (drop(name, deps[name])) {
                delete deps[name];
                removed.push(prefix + name);
            }
            else {
                walk(deps[name]?.dependencies, prefix + name + '>');
            }
        }
    };
    walk(lock?.dependencies, '');
    return removed;
}
/** Sets the root entry of a v2/v3 lockfile back to the dependencies of the real package.json. */
function setLockRoot(lock, packageJson) {
    const root = lock?.packages?.[''];
    if (!root)
        return;
    for (const field of ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies']) {
        if (packageJson[field] && Object.keys(packageJson[field]).length)
            root[field] = { ...packageJson[field] };
        else
            delete root[field];
    }
}
//# sourceMappingURL=npmLock.js.map