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
exports.isAuthError = isAuthError;
exports.CloneEditAndStore = CloneEditAndStore;
const path_1 = require("path");
const mkdirp_1 = require("mkdirp");
const readAndEditPackageJson_1 = require("../../utils/readAndEditPackageJson");
const promises_1 = require("fs/promises");
const spinalLock_1 = require("../../utils/spinalLock");
const crypto_1 = require("crypto");
const simple_git_1 = require("simple-git");
const execNpmPack_1 = require("../../utils/execNpmPack");
const FULL_COMMIT = /^[0-9a-f]{40}$/i;
const SSH_HINT = 'A private repository could not be read over HTTPS: trying SSH (git@github.com:). ' +
    'To use SSH directly: --ssh, or once per machine: ' +
    'git config --global url."git@github.com:".insteadOf "https://github.com/"';
let sshHintShown = false;
/** git failed because HTTPS needs a login it does not have (GitHub answers "not found" for a private repository). */
function isAuthError(error) {
    const message = String(error?.message ?? error);
    return /could not read (Username|Password)|terminal prompts disabled|Authentication failed|Repository not found|Invalid username or password|Password authentication is not supported|returned error: 40[13]/i.test(message);
}
async function CloneEditAndStore(cacheDir, repo, tarOutputDir, multibar, bar, addPostInstall, options = {}) {
    const repoPath = (0, path_1.resolve)(cacheDir, 'tmp', (0, crypto_1.randomUUID)());
    await (0, mkdirp_1.mkdirp)(repoPath);
    const progress = ({ progress }) => {
        bar.update(progress, { modulename: repo.moduleName });
    };
    const httpsUrl = `https://github.com/${repo.gitowner}/${repo.gitname}.git`;
    const sshUrl = `git@github.com:${repo.gitowner}/${repo.gitname}.git`;
    // a commit: the one locked in spinal-lock.json, or a full commit id written in the dependency itself
    const commit = repo.pin || (repo.commit && FULL_COMMIT.test(repo.commit) ? repo.commit : undefined);
    // simple-git >= 4 drops the GIT_* variables (GIT_TERMINAL_PROMPT, GIT_CONFIG_COUNT/KEY/VALUE, GIT_SSH_COMMAND...)
    // and a few others of our environment before running git: let them all through, as simple-git 3 did
    const git = (0, simple_git_1.simpleGit)({ baseDir: repoPath, progress, allowEnvironment: Object.keys(process.env) });
    const getSources = async (url) => {
        if (commit) {
            await git.init();
            await git.addRemote('origin', url);
            await git.raw('fetch', '--depth', '1', 'origin', commit);
            await git.raw('checkout', '--detach', 'FETCH_HEAD');
        }
        else if (repo.commit) {
            await git.raw('clone', '--depth', '1', '--branch', repo.commit, '--single-branch', url, repoPath);
        }
        else {
            await git.raw('clone', '--depth', '1', '--single-branch', url, repoPath);
        }
    };
    if (options.ssh) {
        await getSources(sshUrl);
    }
    else {
        try {
            await getSources(httpsUrl);
        }
        catch (error) {
            if (!isAuthError(error))
                throw error;
            // private repository and no HTTPS login on this machine: try the SSH key
            if (!sshHintShown) {
                sshHintShown = true;
                multibar.log(SSH_HINT + '\n');
            }
            await (0, promises_1.rm)(repoPath, { force: true, recursive: true });
            await (0, mkdirp_1.mkdirp)(repoPath);
            try {
                await getSources(sshUrl);
            }
            catch (sshError) {
                throw new Error(`${repo.moduleName}: ${repo.gitowner}/${repo.gitname} could not be read over HTTPS (no login) ` +
                    `nor over SSH: ${sshError.message?.trim()}\n` +
                    'Add an SSH key to your GitHub account, or set up a git credential helper (gh auth setup-git).');
            }
        }
    }
    repo.sha = (await git.revparse(['HEAD'])).trim();
    if (commit && repo.sha !== commit) {
        throw new Error(`${repo.moduleName}: got commit ${repo.sha} instead of ${commit}`);
    }
    if (repo.pin) {
        // installed from spinal-lock.json: note the branch's latest commit, to tell the user --update would change it
        try {
            const refs = await git.raw('ls-remote', 'origin', ...(repo.commit ? [repo.commit] : ['HEAD']));
            repo.latest = (0, spinalLock_1.commitOfRef)(refs, repo.commit || undefined);
        }
        catch {
            // not known: no reminder for this module
        }
    }
    bar.update(100);
    const modulePackageJson = await (0, readAndEditPackageJson_1.readAndEditPackageJson)(repoPath, addPostInstall, true);
    bar.update(101, {
        modulename: `${repo.moduleName}@${modulePackageJson.version}`,
    });
    repo.version = modulePackageJson.version;
    repo.tarball = await (0, execNpmPack_1.execNpmPack)(repoPath, tarOutputDir, repo.moduleName, options.ignoreScripts);
    await (0, promises_1.rm)(repoPath, {
        force: true,
        recursive: true,
    });
    bar.update(110);
    return modulePackageJson;
}
//# sourceMappingURL=CloneEditAndStore.js.map