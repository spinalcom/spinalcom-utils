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
exports.execNpmInstall = execNpmInstall;
const child_process_1 = require("child_process");
const fs_1 = require("fs");
const promises_1 = require("fs/promises");
const path_1 = require("path");
const npmLock_1 = require("./npmLock");
function runNpm(cwd, params) {
    return new Promise((resolve, reject) => {
        const childProcess = (0, child_process_1.spawn)('npm', params, { cwd, stdio: ['ignore', 'pipe', 'pipe'] });
        childProcess.stdout.pipe(process.stdout);
        childProcess.stderr.pipe(process.stderr);
        childProcess.on('error', reject);
        childProcess.on('exit', (code) => {
            if (code === 0)
                return resolve();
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
async function execNpmInstall(packageJsonPath, tarballs, opt = {}) {
    const pkgPath = (0, path_1.resolve)(packageJsonPath);
    const dir = (0, path_1.dirname)(pkgPath);
    const lockPath = (0, path_1.resolve)(dir, 'package-lock.json');
    const pkgText = await (0, promises_1.readFile)(pkgPath, { encoding: 'utf-8' });
    const lockText = (0, fs_1.existsSync)(lockPath) ? await (0, promises_1.readFile)(lockPath, { encoding: 'utf-8' }) : undefined;
    const names = new Set(tarballs.map((t) => t.name));
    const pkg = JSON.parse(pkgText);
    for (const field of ['devDependencies', 'peerDependencies', 'optionalDependencies']) {
        for (const name of names)
            if (pkg[field])
                delete pkg[field][name];
    }
    pkg.dependencies = pkg.dependencies || {};
    pkg.overrides = { ...(pkg.overrides || {}) };
    for (const t of tarballs) {
        pkg.dependencies[t.name] = 'file:' + t.path;
        pkg.overrides[t.name] = '$' + t.name;
    }
    const leftGit = Object.entries({ ...pkg.dependencies, ...(pkg.devDependencies || {}) })
        .filter(([name, spec]) => !names.has(name) && (0, npmLock_1.isGitSpec)(spec))
        .map(([name]) => name);
    if (leftGit.length) {
        console.warn('Warning: npm will clone these git dependencies itself: %s', leftGit.join(', '));
    }
    if (lockText) {
        const lock = JSON.parse(lockText);
        const removed = (0, npmLock_1.sanitizeLock)(lock, names);
        if (removed.length) {
            console.log('package-lock.json: %d git or archive entries left out of this install', removed.length);
        }
        await (0, promises_1.writeFile)(lockPath, JSON.stringify(lock, null, 2) + '\n');
    }
    await (0, promises_1.writeFile)(pkgPath, JSON.stringify(pkg, null, 2) + '\n');
    const params = ['install', '--no-audit', '--no-fund'];
    if (opt.ignoreScripts)
        params.push('--ignore-scripts');
    try {
        await runNpm(dir, params);
    }
    catch (error) {
        await (0, promises_1.writeFile)(pkgPath, pkgText);
        if (lockText !== undefined)
            await (0, promises_1.writeFile)(lockPath, lockText);
        throw error;
    }
    await (0, promises_1.writeFile)(pkgPath, pkgText);
    if ((0, fs_1.existsSync)(lockPath)) {
        const lock = JSON.parse(await (0, promises_1.readFile)(lockPath, { encoding: 'utf-8' }));
        (0, npmLock_1.sanitizeLock)(lock, names);
        (0, npmLock_1.setLockRoot)(lock, JSON.parse(pkgText));
        await (0, promises_1.writeFile)(lockPath, JSON.stringify(lock, null, 2) + '\n');
    }
}
//# sourceMappingURL=execNpmInstall.js.map