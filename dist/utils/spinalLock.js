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
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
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
var __values = (this && this.__values) || function(o) {
    var s = typeof Symbol === "function" && Symbol.iterator, m = s && o[s], i = 0;
    if (m) return m.call(o);
    if (o && typeof o.length === "number") return {
        next: function () {
            if (o && i >= o.length) o = void 0;
            return { value: o && o[i++], done: !o };
        }
    };
    throw new TypeError(s ? "Object is not iterable." : "Symbol.iterator is not defined.");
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.outdatedModules = exports.commitOfRef = exports.writeSpinalLock = exports.makeSpinalLock = exports.lockedCommit = exports.repositoryOf = exports.readSpinalLock = exports.SPINAL_LOCK_FILE_NAME = void 0;
var promises_1 = require("fs/promises");
exports.SPINAL_LOCK_FILE_NAME = 'spinal-lock.json';
function readSpinalLock(path) {
    return __awaiter(this, void 0, void 0, function () {
        var text, _a, lock;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _b.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, (0, promises_1.readFile)(path, { encoding: 'utf-8' })];
                case 1:
                    text = _b.sent();
                    return [3 /*break*/, 3];
                case 2:
                    _a = _b.sent();
                    return [2 /*return*/, undefined];
                case 3:
                    lock = JSON.parse(text);
                    if (!lock || lock.lockfileVersion !== 1 || typeof lock.modules !== 'object') {
                        throw new Error(path + ': unknown format');
                    }
                    return [2 /*return*/, lock];
            }
        });
    });
}
exports.readSpinalLock = readSpinalLock;
function repositoryOf(repo) {
    return "".concat(repo.gitowner, "/").concat(repo.gitname);
}
exports.repositoryOf = repositoryOf;
/**
 * The commit to install for a module: the locked one when the lock was made for the same repository and the same
 * branch or tag, else undefined (resolve the branch or tag again).
 */
function lockedCommit(lock, repo) {
    var entry = lock === null || lock === void 0 ? void 0 : lock.modules[repo.moduleName];
    if (!entry)
        return undefined;
    if (entry.repository.toLowerCase() !== repositoryOf(repo).toLowerCase())
        return undefined;
    if ((entry.ref || '') !== (repo.commit || ''))
        return undefined;
    return entry.commit;
}
exports.lockedCommit = lockedCommit;
/**
 * Lock of the modules just installed. With `merge`, entries of other modules already in the lock are kept (install of
 * named modules); otherwise the lock holds exactly the modules of this install.
 */
function makeSpinalLock(repos, previous, merge) {
    var e_1, _a, e_2, _b;
    if (merge === void 0) { merge = false; }
    var modules = merge && previous ? __assign({}, previous.modules) : {};
    try {
        for (var repos_1 = __values(repos), repos_1_1 = repos_1.next(); !repos_1_1.done; repos_1_1 = repos_1.next()) {
            var repo = repos_1_1.value;
            if (!repo.sha)
                continue;
            var entry = { repository: repositoryOf(repo), commit: repo.sha };
            if (repo.commit)
                entry.ref = repo.commit;
            if (repo.version)
                entry.version = repo.version;
            modules[repo.moduleName] = entry;
        }
    }
    catch (e_1_1) { e_1 = { error: e_1_1 }; }
    finally {
        try {
            if (repos_1_1 && !repos_1_1.done && (_a = repos_1.return)) _a.call(repos_1);
        }
        finally { if (e_1) throw e_1.error; }
    }
    var sorted = {};
    try {
        for (var _c = __values(Object.keys(modules).sort()), _d = _c.next(); !_d.done; _d = _c.next()) {
            var name_1 = _d.value;
            sorted[name_1] = modules[name_1];
        }
    }
    catch (e_2_1) { e_2 = { error: e_2_1 }; }
    finally {
        try {
            if (_d && !_d.done && (_b = _c.return)) _b.call(_c);
        }
        finally { if (e_2) throw e_2.error; }
    }
    return { lockfileVersion: 1, modules: sorted };
}
exports.makeSpinalLock = makeSpinalLock;
function writeSpinalLock(path, lock) {
    return __awaiter(this, void 0, void 0, function () {
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, (0, promises_1.writeFile)(path, JSON.stringify(lock, null, 2) + '\n')];
                case 1:
                    _a.sent();
                    return [2 /*return*/];
            }
        });
    });
}
exports.writeSpinalLock = writeSpinalLock;
/**
 * Commit of a branch or tag in `git ls-remote` output: the branch, else the commit a tag points to (peeled), else the
 * tag itself; no ref = the default branch (HEAD). Undefined when the ref is not there.
 */
function commitOfRef(lsRemote, ref) {
    var e_3, _a;
    var _b, _c;
    var refs = new Map();
    try {
        for (var _d = __values(lsRemote.split('\n')), _e = _d.next(); !_e.done; _e = _d.next()) {
            var line = _e.value;
            var _f = __read(line.trim().split(/\s+/), 2), sha = _f[0], name_2 = _f[1];
            if (sha && name_2)
                refs.set(name_2, sha);
        }
    }
    catch (e_3_1) { e_3 = { error: e_3_1 }; }
    finally {
        try {
            if (_e && !_e.done && (_a = _d.return)) _a.call(_d);
        }
        finally { if (e_3) throw e_3.error; }
    }
    if (!ref)
        return refs.get('HEAD');
    return (_c = (_b = refs.get("refs/heads/".concat(ref))) !== null && _b !== void 0 ? _b : refs.get("refs/tags/".concat(ref, "^{}"))) !== null && _c !== void 0 ? _c : refs.get("refs/tags/".concat(ref));
}
exports.commitOfRef = commitOfRef;
/** Modules installed from spinal-lock.json whose branch or tag has moved on since: `--update` would take them. */
function outdatedModules(repos) {
    var e_4, _a;
    var out = [];
    try {
        for (var repos_2 = __values(repos), repos_2_1 = repos_2.next(); !repos_2_1.done; repos_2_1 = repos_2.next()) {
            var repo = repos_2_1.value;
            if (repo.pin && repo.latest && repo.sha && repo.latest !== repo.sha)
                out.push(repo);
        }
    }
    catch (e_4_1) { e_4 = { error: e_4_1 }; }
    finally {
        try {
            if (repos_2_1 && !repos_2_1.done && (_a = repos_2.return)) _a.call(repos_2);
        }
        finally { if (e_4) throw e_4.error; }
    }
    return out.sort(function (a, b) { return a.moduleName.localeCompare(b.moduleName); });
}
exports.outdatedModules = outdatedModules;
//# sourceMappingURL=spinalLock.js.map