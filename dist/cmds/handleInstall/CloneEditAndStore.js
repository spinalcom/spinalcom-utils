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
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g;
    return g = { next: verb(0), "throw": verb(1), "return": verb(2) }, typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
var __read = (this && this.__read) || function (o, n) {
    var m = typeof Symbol === "function" && o[Symbol.iterator];
    if (!m) return o;
    var i = m.call(o), r, ar = [], e;
    try {
        while ((n === void 0 || n-- > 0) && !(r = i.next()).done) ar.push(r.value);
    }
    catch (error) { e = { error: error }; }
    finally {
        try {
            if (r && !r.done && (m = i["return"])) m.call(i);
        }
        finally { if (e) throw e.error; }
    }
    return ar;
};
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CloneEditAndStore = exports.isAuthError = void 0;
var path_1 = require("path");
var mkdirp_1 = require("mkdirp");
var readAndEditPackageJson_1 = require("../../utils/readAndEditPackageJson");
var promises_1 = require("fs/promises");
var spinalLock_1 = require("../../utils/spinalLock");
var crypto_1 = require("crypto");
var simple_git_1 = require("simple-git");
var execNpmPack_1 = require("../../utils/execNpmPack");
var FULL_COMMIT = /^[0-9a-f]{40}$/i;
var SSH_HINT = 'A private repository could not be read over HTTPS: trying SSH (git@github.com:). ' +
    'To use SSH directly: --ssh, or once per machine: ' +
    'git config --global url."git@github.com:".insteadOf "https://github.com/"';
var sshHintShown = false;
/** git failed because HTTPS needs a login it does not have (GitHub answers "not found" for a private repository). */
function isAuthError(error) {
    var _a;
    var message = String((_a = error === null || error === void 0 ? void 0 : error.message) !== null && _a !== void 0 ? _a : error);
    return /could not read (Username|Password)|terminal prompts disabled|Authentication failed|Repository not found|Invalid username or password|Password authentication is not supported|returned error: 40[13]/i.test(message);
}
exports.isAuthError = isAuthError;
function CloneEditAndStore(cacheDir, repo, tarOutputDir, multibar, bar, addPostInstall, options) {
    var _a;
    if (options === void 0) { options = {}; }
    return __awaiter(this, void 0, void 0, function () {
        var repoPath, progress, httpsUrl, sshUrl, commit, git, getSources, error_1, sshError_1, _b, refs, _c, modulePackageJson, _d;
        var _this = this;
        return __generator(this, function (_e) {
            switch (_e.label) {
                case 0:
                    repoPath = (0, path_1.resolve)(cacheDir, 'tmp', (0, crypto_1.randomUUID)());
                    return [4 /*yield*/, (0, mkdirp_1.mkdirp)(repoPath)];
                case 1:
                    _e.sent();
                    progress = function (_a) {
                        var progress = _a.progress;
                        bar.update(progress, { modulename: repo.moduleName });
                    };
                    httpsUrl = "https://github.com/".concat(repo.gitowner, "/").concat(repo.gitname, ".git");
                    sshUrl = "git@github.com:".concat(repo.gitowner, "/").concat(repo.gitname, ".git");
                    commit = repo.pin || (repo.commit && FULL_COMMIT.test(repo.commit) ? repo.commit : undefined);
                    git = (0, simple_git_1.simpleGit)({ baseDir: repoPath, progress: progress });
                    getSources = function (url) { return __awaiter(_this, void 0, void 0, function () {
                        return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0:
                                    if (!commit) return [3 /*break*/, 5];
                                    return [4 /*yield*/, git.init()];
                                case 1:
                                    _a.sent();
                                    return [4 /*yield*/, git.addRemote('origin', url)];
                                case 2:
                                    _a.sent();
                                    return [4 /*yield*/, git.raw('fetch', '--depth', '1', 'origin', commit)];
                                case 3:
                                    _a.sent();
                                    return [4 /*yield*/, git.raw('checkout', '--detach', 'FETCH_HEAD')];
                                case 4:
                                    _a.sent();
                                    return [3 /*break*/, 9];
                                case 5:
                                    if (!repo.commit) return [3 /*break*/, 7];
                                    return [4 /*yield*/, git.raw('clone', '--depth', '1', '--branch', repo.commit, '--single-branch', url, repoPath)];
                                case 6:
                                    _a.sent();
                                    return [3 /*break*/, 9];
                                case 7: return [4 /*yield*/, git.raw('clone', '--depth', '1', '--single-branch', url, repoPath)];
                                case 8:
                                    _a.sent();
                                    _a.label = 9;
                                case 9: return [2 /*return*/];
                            }
                        });
                    }); };
                    if (!options.ssh) return [3 /*break*/, 3];
                    return [4 /*yield*/, getSources(sshUrl)];
                case 2:
                    _e.sent();
                    return [3 /*break*/, 12];
                case 3:
                    _e.trys.push([3, 5, , 12]);
                    return [4 /*yield*/, getSources(httpsUrl)];
                case 4:
                    _e.sent();
                    return [3 /*break*/, 12];
                case 5:
                    error_1 = _e.sent();
                    if (!isAuthError(error_1))
                        throw error_1;
                    // private repository and no HTTPS login on this machine: try the SSH key
                    if (!sshHintShown) {
                        sshHintShown = true;
                        multibar.log(SSH_HINT + '\n');
                    }
                    return [4 /*yield*/, (0, promises_1.rm)(repoPath, { force: true, recursive: true })];
                case 6:
                    _e.sent();
                    return [4 /*yield*/, (0, mkdirp_1.mkdirp)(repoPath)];
                case 7:
                    _e.sent();
                    _e.label = 8;
                case 8:
                    _e.trys.push([8, 10, , 11]);
                    return [4 /*yield*/, getSources(sshUrl)];
                case 9:
                    _e.sent();
                    return [3 /*break*/, 11];
                case 10:
                    sshError_1 = _e.sent();
                    throw new Error("".concat(repo.moduleName, ": ").concat(repo.gitowner, "/").concat(repo.gitname, " could not be read over HTTPS (no login) ") +
                        "nor over SSH: ".concat((_a = sshError_1.message) === null || _a === void 0 ? void 0 : _a.trim(), "\n") +
                        'Add an SSH key to your GitHub account, or set up a git credential helper (gh auth setup-git).');
                case 11: return [3 /*break*/, 12];
                case 12:
                    _b = repo;
                    return [4 /*yield*/, git.revparse(['HEAD'])];
                case 13:
                    _b.sha = (_e.sent()).trim();
                    if (commit && repo.sha !== commit) {
                        throw new Error("".concat(repo.moduleName, ": got commit ").concat(repo.sha, " instead of ").concat(commit));
                    }
                    if (!repo.pin) return [3 /*break*/, 17];
                    _e.label = 14;
                case 14:
                    _e.trys.push([14, 16, , 17]);
                    return [4 /*yield*/, git.raw.apply(git, __spreadArray(['ls-remote', 'origin'], __read((repo.commit ? [repo.commit] : ['HEAD'])), false))];
                case 15:
                    refs = _e.sent();
                    repo.latest = (0, spinalLock_1.commitOfRef)(refs, repo.commit || undefined);
                    return [3 /*break*/, 17];
                case 16:
                    _c = _e.sent();
                    return [3 /*break*/, 17];
                case 17:
                    bar.update(100);
                    return [4 /*yield*/, (0, readAndEditPackageJson_1.readAndEditPackageJson)(repoPath, addPostInstall, true)];
                case 18:
                    modulePackageJson = _e.sent();
                    bar.update(101, {
                        modulename: "".concat(repo.moduleName, "@").concat(modulePackageJson.version),
                    });
                    repo.version = modulePackageJson.version;
                    _d = repo;
                    return [4 /*yield*/, (0, execNpmPack_1.execNpmPack)(repoPath, tarOutputDir, repo.moduleName, options.ignoreScripts)];
                case 19:
                    _d.tarball = _e.sent();
                    return [4 /*yield*/, (0, promises_1.rm)(repoPath, {
                            force: true,
                            recursive: true,
                        })];
                case 20:
                    _e.sent();
                    bar.update(110);
                    return [2 /*return*/, modulePackageJson];
            }
        });
    });
}
exports.CloneEditAndStore = CloneEditAndStore;
//# sourceMappingURL=CloneEditAndStore.js.map