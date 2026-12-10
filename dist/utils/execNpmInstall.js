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
exports.execNpmInstall = void 0;
var child_process_1 = require("child_process");
var fs_1 = require("fs");
var promises_1 = require("fs/promises");
var path_1 = require("path");
var npmLock_1 = require("./npmLock");
function runNpm(cwd, params) {
    return new Promise(function (resolve, reject) {
        var childProcess = (0, child_process_1.spawn)('npm', params, { cwd: cwd, stdio: ['ignore', 'pipe', 'pipe'] });
        childProcess.stdout.pipe(process.stdout);
        childProcess.stderr.pipe(process.stderr);
        childProcess.on('error', reject);
        childProcess.on('exit', function (code) {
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
function execNpmInstall(packageJsonPath, tarballs, opt) {
    if (opt === void 0) { opt = {}; }
    return __awaiter(this, void 0, void 0, function () {
        var pkgPath, dir, lockPath, pkgText, lockText, _a, names, pkg, _b, _c, field, names_1, names_1_1, name_1, tarballs_1, tarballs_1_1, t, leftGit, lock, removed, params, error_1, lock, _d, _e;
        var e_1, _f, e_2, _g, e_3, _h;
        return __generator(this, function (_j) {
            switch (_j.label) {
                case 0:
                    pkgPath = (0, path_1.resolve)(packageJsonPath);
                    dir = (0, path_1.dirname)(pkgPath);
                    lockPath = (0, path_1.resolve)(dir, 'package-lock.json');
                    return [4 /*yield*/, (0, promises_1.readFile)(pkgPath, { encoding: 'utf-8' })];
                case 1:
                    pkgText = _j.sent();
                    if (!(0, fs_1.existsSync)(lockPath)) return [3 /*break*/, 3];
                    return [4 /*yield*/, (0, promises_1.readFile)(lockPath, { encoding: 'utf-8' })];
                case 2:
                    _a = _j.sent();
                    return [3 /*break*/, 4];
                case 3:
                    _a = undefined;
                    _j.label = 4;
                case 4:
                    lockText = _a;
                    names = new Set(tarballs.map(function (t) { return t.name; }));
                    pkg = JSON.parse(pkgText);
                    try {
                        for (_b = __values(['devDependencies', 'peerDependencies', 'optionalDependencies']), _c = _b.next(); !_c.done; _c = _b.next()) {
                            field = _c.value;
                            try {
                                for (names_1 = (e_2 = void 0, __values(names)), names_1_1 = names_1.next(); !names_1_1.done; names_1_1 = names_1.next()) {
                                    name_1 = names_1_1.value;
                                    if (pkg[field])
                                        delete pkg[field][name_1];
                                }
                            }
                            catch (e_2_1) { e_2 = { error: e_2_1 }; }
                            finally {
                                try {
                                    if (names_1_1 && !names_1_1.done && (_g = names_1.return)) _g.call(names_1);
                                }
                                finally { if (e_2) throw e_2.error; }
                            }
                        }
                    }
                    catch (e_1_1) { e_1 = { error: e_1_1 }; }
                    finally {
                        try {
                            if (_c && !_c.done && (_f = _b.return)) _f.call(_b);
                        }
                        finally { if (e_1) throw e_1.error; }
                    }
                    pkg.dependencies = pkg.dependencies || {};
                    pkg.overrides = __assign({}, (pkg.overrides || {}));
                    try {
                        for (tarballs_1 = __values(tarballs), tarballs_1_1 = tarballs_1.next(); !tarballs_1_1.done; tarballs_1_1 = tarballs_1.next()) {
                            t = tarballs_1_1.value;
                            pkg.dependencies[t.name] = 'file:' + t.path;
                            pkg.overrides[t.name] = '$' + t.name;
                        }
                    }
                    catch (e_3_1) { e_3 = { error: e_3_1 }; }
                    finally {
                        try {
                            if (tarballs_1_1 && !tarballs_1_1.done && (_h = tarballs_1.return)) _h.call(tarballs_1);
                        }
                        finally { if (e_3) throw e_3.error; }
                    }
                    leftGit = Object.entries(__assign(__assign({}, pkg.dependencies), (pkg.devDependencies || {})))
                        .filter(function (_a) {
                        var _b = __read(_a, 2), name = _b[0], spec = _b[1];
                        return !names.has(name) && (0, npmLock_1.isGitSpec)(spec);
                    })
                        .map(function (_a) {
                        var _b = __read(_a, 1), name = _b[0];
                        return name;
                    });
                    if (leftGit.length) {
                        console.warn('Warning: npm will clone these git dependencies itself: %s', leftGit.join(', '));
                    }
                    if (!lockText) return [3 /*break*/, 6];
                    lock = JSON.parse(lockText);
                    removed = (0, npmLock_1.sanitizeLock)(lock, names);
                    if (removed.length) {
                        console.log('package-lock.json: %d git or archive entries left out of this install', removed.length);
                    }
                    return [4 /*yield*/, (0, promises_1.writeFile)(lockPath, JSON.stringify(lock, null, 2) + '\n')];
                case 5:
                    _j.sent();
                    _j.label = 6;
                case 6: return [4 /*yield*/, (0, promises_1.writeFile)(pkgPath, JSON.stringify(pkg, null, 2) + '\n')];
                case 7:
                    _j.sent();
                    params = ['install', '--no-audit', '--no-fund'];
                    if (opt.ignoreScripts)
                        params.push('--ignore-scripts');
                    _j.label = 8;
                case 8:
                    _j.trys.push([8, 10, , 14]);
                    return [4 /*yield*/, runNpm(dir, params)];
                case 9:
                    _j.sent();
                    return [3 /*break*/, 14];
                case 10:
                    error_1 = _j.sent();
                    return [4 /*yield*/, (0, promises_1.writeFile)(pkgPath, pkgText)];
                case 11:
                    _j.sent();
                    if (!(lockText !== undefined)) return [3 /*break*/, 13];
                    return [4 /*yield*/, (0, promises_1.writeFile)(lockPath, lockText)];
                case 12:
                    _j.sent();
                    _j.label = 13;
                case 13: throw error_1;
                case 14: return [4 /*yield*/, (0, promises_1.writeFile)(pkgPath, pkgText)];
                case 15:
                    _j.sent();
                    if (!(0, fs_1.existsSync)(lockPath)) return [3 /*break*/, 18];
                    _e = (_d = JSON).parse;
                    return [4 /*yield*/, (0, promises_1.readFile)(lockPath, { encoding: 'utf-8' })];
                case 16:
                    lock = _e.apply(_d, [_j.sent()]);
                    (0, npmLock_1.sanitizeLock)(lock, names);
                    (0, npmLock_1.setLockRoot)(lock, JSON.parse(pkgText));
                    return [4 /*yield*/, (0, promises_1.writeFile)(lockPath, JSON.stringify(lock, null, 2) + '\n')];
                case 17:
                    _j.sent();
                    _j.label = 18;
                case 18: return [2 /*return*/];
            }
        });
    });
}
exports.execNpmInstall = execNpmInstall;
//# sourceMappingURL=execNpmInstall.js.map