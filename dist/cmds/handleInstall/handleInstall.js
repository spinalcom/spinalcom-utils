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
async function handleInstall(packageToInstall, options) {
    const timeStart = Date.now();
    const cacheDirPath = (0, path_1.resolve)(options.cache);
    const mainPackageJsonPath = options.path;
    const conflitFilePath = (0, getJSONFilePath_1.getJSONFilePath)(mainPackageJsonPath, constants_1.CONFLIT_FILE_NAME);
    const resolvedConfit = await (0, getResolvedConflit_1.getResolvedConflit)(conflitFilePath);
    const missing = (0, getMissingEditResolvedModuleName_1.getMissingEditResolvedModuleName)(resolvedConfit);
    if (missing.length > 0) {
        return console.error(`Parse Error set attribute 'forceCommit' for module ${missing.join(',')} in ${conflitFilePath}`);
    }
    const { conflitMap, seen, tarOutputDir, dependancies } = await (0, cloneAndPackAll_1.cloneAndPackAll)(packageToInstall, cacheDirPath, mainPackageJsonPath, resolvedConfit, options.dryRun, options.addPostInstall);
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
    packages.forEach((itm) => console.log(`  ${itm.moduleName}@${itm.version}`));
    if (options.dryRun === false) {
        const packageJsonPath = (0, getJSONFilePath_1.getJSONFilePath)(mainPackageJsonPath, 'package.json', false);
        if (options.onlySpinalcom === false) {
            console.log('Start installing main dependencies...');
            await (0, execNpmInstall_1.execNpmInstall)(packageJsonPath);
        }
        const pathPackageToInstall = packages.map((itm) => {
            const regRes = /^v?(?<Major>0|(?:[1-9]\d*))(?:\.(?<Minor>0|(?:[1-9]\d*))(?:\.(?<Patch>0|(?:[1-9]\d*)))?(?:\-(?<PreRelease>[0-9A-Z\.-]+))?(?:\+(?<Meta>[0-9A-Z\.-]+))?)?/i.exec(itm.version);
            const version = `${regRes?.groups?.Major}.${regRes?.groups?.Minor}.${regRes?.groups?.Patch}`;
            // the archive npm pack wrote; else <name>-<version as written>.tgz, else <name>-<x.y.z>.tgz
            const base = itm.moduleName.replace(/^@/, '').replace(/\//g, '-');
            const candidates = [itm.tarball, `${base}-${itm.version}.tgz`, `${base}-${version}.tgz`].filter((x) => !!x);
            const found = candidates.find((f) => (0, fs_1.existsSync)((0, path_1.resolve)(tarOutputDir, f)));
            return (0, path_1.resolve)(tarOutputDir, found ?? candidates[candidates.length - 1]);
        });
        console.log('Start installing spinalcom dependencies...');
        await (0, execNpmInstall_1.execNpmInstall)(packageJsonPath, pathPackageToInstall);
        if (options.save) {
            await (0, readAndEditPackageJson_1.readAndEditPackageJson)(mainPackageJsonPath, options.addPostInstall, true, dependancies);
        }
    }
    await (0, promises_1.rm)((0, path_1.resolve)(tarOutputDir, '..'), {
        force: true,
        recursive: true,
    });
    console.log('Install done in %d ms', Date.now() - timeStart);
}
//# sourceMappingURL=handleInstall.js.map