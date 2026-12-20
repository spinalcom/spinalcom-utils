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
exports.handleInstall = handleInstall;
const fs_1 = require("fs");
const promises_1 = require("fs/promises");
const constants_1 = require("../../constants");
const getJSONFilePath_1 = require("../../utils/getJSONFilePath");
const transformConfitToJSON_1 = require("./transformConfitToJSON");
const getMissingEditResolvedModuleName_1 = require("./getMissingEditResolvedModuleName");
const hasConflitNotResolved_1 = require("./hasConflitNotResolved");
const getResolvedConflit_1 = require("./getResolvedConflit");
const cloneAndPackAll_1 = require("./cloneAndPackAll");
const path_1 = require("path");
const execNpmInstall_1 = require("../../utils/execNpmInstall");
const readAndEditPackageJson_1 = require("../../utils/readAndEditPackageJson");
const spinalLock_1 = require("../../utils/spinalLock");
async function handleInstall(packageToInstall, options) {
    const timeStart = Date.now();
    // a git login prompt in the terminal would block the parallel clones: fail instead (and retry over SSH).
    // A GIT_ASKPASS program (e.g. VS Code) or a credential helper still answers.
    if (process.env.GIT_TERMINAL_PROMPT === undefined)
        process.env.GIT_TERMINAL_PROMPT = '0';
    const cacheDirPath = (0, path_1.resolve)(options.cache);
    const mainPackageJsonPath = options.path;
    const conflitFilePath = (0, getJSONFilePath_1.getJSONFilePath)(mainPackageJsonPath, constants_1.CONFLIT_FILE_NAME);
    const resolvedConfit = await (0, getResolvedConflit_1.getResolvedConflit)(conflitFilePath);
    const missing = (0, getMissingEditResolvedModuleName_1.getMissingEditResolvedModuleName)(resolvedConfit);
    if (missing.length > 0) {
        return console.error(`Parse Error set attribute 'forceCommit' for module ${missing.join(',')} in ${conflitFilePath}`);
    }
    const spinalLockPath = (0, getJSONFilePath_1.getJSONFilePath)(mainPackageJsonPath, spinalLock_1.SPINAL_LOCK_FILE_NAME);
    const spinalLock = await (0, spinalLock_1.readSpinalLock)(spinalLockPath);
    if (options.frozen && !spinalLock) {
        return console.error('--frozen: no %s next to package.json', spinalLock_1.SPINAL_LOCK_FILE_NAME);
    }
    let resolved;
    try {
        resolved = await (0, cloneAndPackAll_1.cloneAndPackAll)(packageToInstall, cacheDirPath, mainPackageJsonPath, resolvedConfit, options.dryRun, options.addPostInstall, {
            lock: spinalLock,
            update: options.update,
            frozen: options.frozen,
            ssh: options.ssh,
            ignoreScripts: options.ignoreScripts,
        });
    }
    catch (error) {
        console.error(error.message ?? error);
        process.exitCode = 1;
        return;
    }
    const { conflitMap, seen, tarOutputDir, dependancies } = resolved;
    if (options.outputList) {
        const packages = Array.from(seen);
        await (0, promises_1.writeFile)('spinalPackages.json', JSON.stringify(packages, null, 2));
    }
    if (conflitMap) {
        const res = (0, transformConfitToJSON_1.transformConfitToJSON)(resolvedConfit, conflitMap);
        if ((0, hasConflitNotResolved_1.hasConflitNotResolved)(res)) {
            await (0, promises_1.writeFile)(conflitFilePath, JSON.stringify(res, null, 2));
            console.error('Some conflit found, edit file %s', conflitFilePath);
            return;
        }
    }
    const packages = Array.from(seen);
    console.log('%d Spinalcom package found :', packages.length);
    packages.forEach((itm) => console.log(`  ${itm.moduleName}@${itm.version} ${itm.sha?.slice(0, 7) ?? ''}${itm.pin ? ' (locked)' : ''}`));
    if (options.dryRun === false) {
        const packageJsonPath = (0, getJSONFilePath_1.getJSONFilePath)(mainPackageJsonPath, 'package.json', false);
        // one npm run: the main dependencies and the Spinalcom archives together (--only-spinalcom gives the same run)
        const tarballs = packages.map((itm) => {
            const regRes = /^v?(?<Major>0|(?:[1-9]\d*))(?:\.(?<Minor>0|(?:[1-9]\d*))(?:\.(?<Patch>0|(?:[1-9]\d*)))?(?:\-(?<PreRelease>[0-9A-Z\.-]+))?(?:\+(?<Meta>[0-9A-Z\.-]+))?)?/i.exec(itm.version);
            const version = `${regRes?.groups?.Major}.${regRes?.groups?.Minor}.${regRes?.groups?.Patch}`;
            // the archive npm pack wrote; else <name>-<version as written>.tgz, else <name>-<x.y.z>.tgz
            const base = itm.moduleName.replace(/^@/, '').replace(/\//g, '-');
            const candidates = [itm.tarball, `${base}-${itm.version}.tgz`, `${base}-${version}.tgz`].filter((x) => !!x);
            const found = candidates.find((f) => (0, fs_1.existsSync)((0, path_1.resolve)(tarOutputDir, f)));
            return { name: itm.moduleName, path: (0, path_1.resolve)(tarOutputDir, found ?? candidates[candidates.length - 1]) };
        });
        console.log('Start installing dependencies...');
        try {
            await (0, execNpmInstall_1.execNpmInstall)(packageJsonPath, tarballs, { ignoreScripts: options.ignoreScripts });
        }
        catch (error) {
            console.error(error.message ?? error);
            await (0, promises_1.rm)((0, path_1.resolve)(tarOutputDir, '..'), { force: true, recursive: true });
            process.exitCode = 1;
            return;
        }
        await (0, spinalLock_1.writeSpinalLock)(spinalLockPath, (0, spinalLock_1.makeSpinalLock)(packages, spinalLock, packageToInstall.length > 0));
        if (options.save) {
            await (0, readAndEditPackageJson_1.readAndEditPackageJson)(mainPackageJsonPath, options.addPostInstall, true, dependancies);
        }
    }
    await (0, promises_1.rm)((0, path_1.resolve)(tarOutputDir, '..'), {
        force: true,
        recursive: true,
    });
    console.log('Install done in %d ms', Date.now() - timeStart);
    const outdated = (0, spinalLock_1.outdatedModules)(packages);
    if (outdated.length > 0) {
        console.log('\n%d Spinalcom module%s ha%s newer commits than %s:', outdated.length, outdated.length > 1 ? 's' : '', outdated.length > 1 ? 've' : 's', spinalLock_1.SPINAL_LOCK_FILE_NAME);
        outdated.forEach((itm) => console.log(`  ${itm.moduleName} (${itm.commit || 'default branch'}): ${itm.sha.slice(0, 7)} -> ${itm.latest.slice(0, 7)}`));
        console.log('Run the install again with --update to take them (and update %s).', spinalLock_1.SPINAL_LOCK_FILE_NAME);
    }
}
//# sourceMappingURL=handleInstall.js.map