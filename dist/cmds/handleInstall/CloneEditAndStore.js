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
exports.CloneEditAndStore = CloneEditAndStore;
const path_1 = require("path");
const mkdirp_1 = require("mkdirp");
const readAndEditPackageJson_1 = require("../../utils/readAndEditPackageJson");
const promises_1 = require("fs/promises");
const crypto_1 = require("crypto");
const simple_git_1 = require("simple-git");
const execNpmPack_1 = require("../../utils/execNpmPack");
async function CloneEditAndStore(cacheDir, repo, tarOutputDir, multibar, bar, addPostInstall) {
    const repoPath = (0, path_1.resolve)(cacheDir, 'tmp', (0, crypto_1.randomUUID)());
    await (0, mkdirp_1.mkdirp)(repoPath);
    const progress = ({ progress }) => {
        bar.update(progress, { modulename: repo.moduleName });
    };
    // simple-git >= 4 drops the GIT_* variables (GIT_TERMINAL_PROMPT, GIT_CONFIG_COUNT/KEY/VALUE, GIT_SSH_COMMAND...)
    // and a few others of our environment before running git: let them all through, as simple-git 3 did
    const git = (0, simple_git_1.simpleGit)({ progress, allowEnvironment: Object.keys(process.env) });
    if (repo.commit) {
        await git.raw('clone', `https://github.com/${repo.gitowner}/${repo.gitname}.git`, '--branch', repo.commit, '--single-branch', repoPath);
    }
    else if (process.env.SPINAL_BRANCH) {
        // a release channel (Spinal Fleet beta / alpha): the first branch of the list (SPINAL_BRANCH=alpha,beta) the
        // library has, else its default branch as without it
        const url = `https://github.com/${repo.gitowner}/${repo.gitname}.git`;
        const branches = process.env.SPINAL_BRANCH.split(',').map((b) => b.trim()).filter(Boolean);
        let cloned = false;
        for (const branch of branches) {
            try {
                await git.raw('clone', url, '--branch', branch, '--single-branch', repoPath);
                console.log(`${repo.moduleName}: branch ${branch}`);
                cloned = true;
                break;
            }
            catch (error) {
                if (!/Remote branch .* not found/i.test(String(error?.message ?? error)))
                    throw error;
                await (0, promises_1.rm)(repoPath, { force: true, recursive: true });
                await (0, mkdirp_1.mkdirp)(repoPath);
            }
        }
        if (!cloned)
            await git.raw('clone', url, '--single-branch', repoPath);
    }
    else {
        await git.raw('clone', `https://github.com/${repo.gitowner}/${repo.gitname}.git`, '--single-branch', repoPath);
    }
    bar.update(100);
    const modulePackageJson = await (0, readAndEditPackageJson_1.readAndEditPackageJson)(repoPath, addPostInstall, true);
    bar.update(101, {
        modulename: `${repo.moduleName}@${modulePackageJson.version}`,
    });
    repo.version = modulePackageJson.version;
    repo.tarball = await (0, execNpmPack_1.execNpmPack)(repoPath, tarOutputDir, repo.moduleName);
    await (0, promises_1.rm)(repoPath, {
        force: true,
        recursive: true,
    });
    bar.update(110);
    return modulePackageJson;
}
//# sourceMappingURL=CloneEditAndStore.js.map