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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.cloneAndPackAll = cloneAndPackAll;
const path_1 = require("path");
const mkdirp_1 = require("mkdirp");
const readAndEditPackageJson_1 = require("../../utils/readAndEditPackageJson");
const getRepositoryName_1 = require("../../utils/getRepositoryName");
const cliProgress = require("cli-progress");
const CloneEditAndStore_1 = require("./CloneEditAndStore");
const spinalLock_1 = require("../../utils/spinalLock");
const promises_1 = require("fs/promises");
const hasSeenRepo_1 = require("./hasSeenRepo");
const pushInConfitMap_1 = require("./pushInConfitMap");
const crypto_1 = require("crypto");
const p_queue_1 = __importDefault(require("p-queue"));
async function cloneAndPackAll(packageToInstall, cacheDirPath, mainPackageJsonPath, resolvedConfit, isDryRun, addPostInstall, options = {}) {
    const conflitMap = new Map();
    const seen = new Set();
    await (0, mkdirp_1.mkdirp)(cacheDirPath);
    const tmpDir = (0, path_1.resolve)(cacheDirPath, (0, crypto_1.randomUUID)());
    const tarOutputDir = (0, path_1.resolve)(tmpDir, 'repositories');
    let packageJson;
    if (packageToInstall.length <= 0) {
        packageJson = await (0, readAndEditPackageJson_1.readAndEditPackageJson)(mainPackageJsonPath, addPostInstall, !isDryRun);
    }
    else {
        packageJson = {
            name: 'cli',
            version: '',
            spinalDependencies: {},
        };
        for (let index = 0; index < packageToInstall.length; index++) {
            const name = packageToInstall[index];
            packageJson.spinalDependencies[`undefined-${index}`] = name;
        }
    }
    await (0, promises_1.rm)(tmpDir, {
        force: true,
        recursive: true,
    });
    await (0, mkdirp_1.mkdirp)(tarOutputDir);
    await (0, promises_1.rm)((0, path_1.resolve)(tmpDir, 'tmp'), {
        force: true,
        recursive: true,
    });
    const multibar = new cliProgress.MultiBar({
        clearOnComplete: true,
        hideCursor: true,
        format: ' {bar} | {modulename} | {percentage}%',
    }, cliProgress.Presets.shades_grey);
    let resPackageJsonDep = {};
    let currentGen = [];
    let nextGen = [packageJson];
    // let bars: cliProgress.Bar[] = [];
    const queue = new p_queue_1.default({ concurrency: 10 });
    multibar.log('downloading...');
    while (nextGen.length) {
        currentGen = nextGen;
        nextGen = [];
        let toDo = [];
        const frozenErrors = [];
        for (const currPackageJson of currentGen) {
            const spinalDependencies = currPackageJson.spinalDependencies;
            for (const key in spinalDependencies) {
                if (Object.prototype.hasOwnProperty.call(spinalDependencies, key)) {
                    const element = spinalDependencies[key];
                    const repo = (0, getRepositoryName_1.getRepositoryName)(key, element, currPackageJson.name, resolvedConfit);
                    if (currPackageJson === packageJson) {
                        resPackageJsonDep[repo.moduleName] =
                            repo.gitname + (repo.commit ? `@${repo.commit}` : '');
                    }
                    const s = (0, hasSeenRepo_1.hasSeenRepo)(seen, repo);
                    if (s === hasSeenRepo_1.EHasSeenRepo.FOUND)
                        continue;
                    else if (s === hasSeenRepo_1.EHasSeenRepo.NOT_FOUND) {
                        if (!options.update)
                            repo.pin = (0, spinalLock_1.lockedCommit)(options.lock, repo);
                        if (options.frozen && !repo.pin) {
                            frozenErrors.push(`${repo.moduleName} (${repo.gitowner}/${repo.gitname}${repo.commit ? '#' + repo.commit : ''}, ` +
                                `from ${repo.from}) is not in spinal-lock.json or its branch changed: run without --frozen to lock it`);
                            continue;
                        }
                        seen.add(repo);
                        toDo.push(repo);
                    }
                    else {
                        (0, pushInConfitMap_1.pushInConfitMap)(conflitMap, repo, s);
                    }
                }
            }
        }
        if (frozenErrors.length) {
            multibar.stop();
            await (0, promises_1.rm)(tmpDir, { force: true, recursive: true });
            throw new Error(frozenErrors.join('\n'));
        }
        const promises = toDo.map((repo) => {
            return queue.add(async () => {
                const bar = multibar.create(110, 0, { modulename: repo.moduleName });
                const pj = await (0, CloneEditAndStore_1.CloneEditAndStore)(tmpDir, repo, tarOutputDir, multibar, bar, addPostInstall, options);
                multibar.remove(bar);
                return pj;
            });
        });
        try {
            const next = await Promise.all(promises);
            nextGen.push(...next);
        }
        catch (error) {
            console.error(error);
            await (0, promises_1.rm)(tmpDir, {
                force: true,
                recursive: true,
            });
            process.exit(1);
        }
    }
    multibar.stop();
    await (0, promises_1.rm)((0, path_1.resolve)(tmpDir, 'tmp'), {
        force: true,
        recursive: true,
    });
    return { conflitMap, seen, tarOutputDir, dependancies: resPackageJsonDep };
}
//# sourceMappingURL=cloneAndPackAll.js.map