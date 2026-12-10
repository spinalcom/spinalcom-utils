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
Object.defineProperty(exports, "__esModule", { value: true });
exports.setLockRoot = exports.sanitizeLock = exports.isArchiveFile = exports.isGitSpec = void 0;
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
exports.isGitSpec = isGitSpec;
function isArchiveFile(spec) {
    return typeof spec === 'string' && /^file:/i.test(spec) && /\.(tgz|tar\.gz|tar)$/i.test(spec);
}
exports.isArchiveFile = isArchiveFile;
function moduleNameOfPath(path) {
    var i = path.lastIndexOf('node_modules/');
    return i >= 0 ? path.slice(i + 'node_modules/'.length) : path;
}
/**
 * Removes the entries described above from a parsed lockfile (v1, v2 or v3). Returns the removed paths or names.
 */
function sanitizeLock(lock, spinalModules) {
    var e_1, _a, e_2, _b;
    var removed = [];
    var drop = function (name, entry) {
        return spinalModules.has(name) ||
            isGitSpec(entry === null || entry === void 0 ? void 0 : entry.resolved) ||
            isGitSpec(entry === null || entry === void 0 ? void 0 : entry.version) ||
            isArchiveFile(entry === null || entry === void 0 ? void 0 : entry.resolved) ||
            isArchiveFile(entry === null || entry === void 0 ? void 0 : entry.version);
    };
    if (lock && typeof lock.packages === 'object' && lock.packages) {
        var keys = Object.keys(lock.packages).filter(function (k) { return k !== ''; });
        var gone = [];
        try {
            for (var keys_1 = __values(keys), keys_1_1 = keys_1.next(); !keys_1_1.done; keys_1_1 = keys_1.next()) {
                var key = keys_1_1.value;
                if (drop(moduleNameOfPath(key), lock.packages[key]))
                    gone.push(key);
            }
        }
        catch (e_1_1) { e_1 = { error: e_1_1 }; }
        finally {
            try {
                if (keys_1_1 && !keys_1_1.done && (_a = keys_1.return)) _a.call(keys_1);
            }
            finally { if (e_1) throw e_1.error; }
        }
        var _loop_1 = function (key) {
            if (gone.some(function (g) { return key === g || key.startsWith(g + '/node_modules/'); })) {
                delete lock.packages[key];
                removed.push(key);
            }
        };
        try {
            for (var keys_2 = __values(keys), keys_2_1 = keys_2.next(); !keys_2_1.done; keys_2_1 = keys_2.next()) {
                var key = keys_2_1.value;
                _loop_1(key);
            }
        }
        catch (e_2_1) { e_2 = { error: e_2_1 }; }
        finally {
            try {
                if (keys_2_1 && !keys_2_1.done && (_b = keys_2.return)) _b.call(keys_2);
            }
            finally { if (e_2) throw e_2.error; }
        }
    }
    // lockfile v1 (and the copy kept by v2): a tree of "dependencies"
    var walk = function (deps, prefix) {
        var e_3, _a;
        var _b;
        if (!deps || typeof deps !== 'object')
            return;
        try {
            for (var _c = __values(Object.keys(deps)), _d = _c.next(); !_d.done; _d = _c.next()) {
                var name_1 = _d.value;
                if (drop(name_1, deps[name_1])) {
                    delete deps[name_1];
                    removed.push(prefix + name_1);
                }
                else {
                    walk((_b = deps[name_1]) === null || _b === void 0 ? void 0 : _b.dependencies, prefix + name_1 + '>');
                }
            }
        }
        catch (e_3_1) { e_3 = { error: e_3_1 }; }
        finally {
            try {
                if (_d && !_d.done && (_a = _c.return)) _a.call(_c);
            }
            finally { if (e_3) throw e_3.error; }
        }
    };
    walk(lock === null || lock === void 0 ? void 0 : lock.dependencies, '');
    return removed;
}
exports.sanitizeLock = sanitizeLock;
/** Sets the root entry of a v2/v3 lockfile back to the dependencies of the real package.json. */
function setLockRoot(lock, packageJson) {
    var e_4, _a;
    var _b;
    var root = (_b = lock === null || lock === void 0 ? void 0 : lock.packages) === null || _b === void 0 ? void 0 : _b[''];
    if (!root)
        return;
    try {
        for (var _c = __values(['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies']), _d = _c.next(); !_d.done; _d = _c.next()) {
            var field = _d.value;
            if (packageJson[field] && Object.keys(packageJson[field]).length)
                root[field] = __assign({}, packageJson[field]);
            else
                delete root[field];
        }
    }
    catch (e_4_1) { e_4 = { error: e_4_1 }; }
    finally {
        try {
            if (_d && !_d.done && (_a = _c.return)) _a.call(_c);
        }
        finally { if (e_4) throw e_4.error; }
    }
}
exports.setLockRoot = setLockRoot;
//# sourceMappingURL=npmLock.js.map