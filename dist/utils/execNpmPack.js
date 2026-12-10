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
Object.defineProperty(exports, "__esModule", { value: true });
exports.packedFileName = exports.execNpmPack = void 0;
var child_process_1 = require("child_process");
/**
 * npm pack of a module into tarOutputDir. Resolves with the file name npm wrote (from npm pack --json), or undefined
 * when npm did not say it: the name is not always <name>-<x.y.z>.tgz (a version like "v1.1.0" is kept as is).
 */
function execNpmPack(repoPath, tarOutputDir, moduleName, ignoreScripts) {
    if (ignoreScripts === void 0) { ignoreScripts = false; }
    return __awaiter(this, void 0, void 0, function () {
        return __generator(this, function (_a) {
            return [2 /*return*/, new Promise(function (resolve, reject) {
                    var _a, _b;
                    var cmd = "npm pack --json".concat(ignoreScripts ? ' --ignore-scripts' : '', " --pack-destination=\"").concat(tarOutputDir, "\" \"").concat(repoPath, "\" 2> >(grep -v \"npm notice\" >&2)");
                    var childProcess = (0, child_process_1.exec)(cmd, { cwd: tarOutputDir, shell: '/bin/bash', maxBuffer: 64 * 1024 * 1024 });
                    var stdout = '';
                    (_a = childProcess.stdout) === null || _a === void 0 ? void 0 : _a.on('data', function (d) { return (stdout += d); });
                    (_b = childProcess.stderr) === null || _b === void 0 ? void 0 : _b.pipe(process.stderr);
                    childProcess.once('exit', function (code) {
                        if (code === 0)
                            return resolve(packedFileName(stdout));
                        return reject(new Error('npm pack failed for module: ' +
                            moduleName +
                            ' with exit code: ' +
                            code));
                    });
                })];
        });
    });
}
exports.execNpmPack = execNpmPack;
/** The file name in the output of npm pack --json (the last JSON array: scripts of the module may print before it). */
function packedFileName(stdout) {
    var _a;
    var start = stdout.lastIndexOf('\n[') >= 0 ? stdout.lastIndexOf('\n[') + 1 : stdout.indexOf('[');
    if (start < 0)
        return undefined;
    try {
        var out = JSON.parse(stdout.slice(start));
        var name_1 = Array.isArray(out) ? (_a = out[0]) === null || _a === void 0 ? void 0 : _a.filename : undefined;
        return typeof name_1 === 'string' ? name_1.split('/').pop() : undefined;
    }
    catch (_b) {
        return undefined;
    }
}
exports.packedFileName = packedFileName;
//# sourceMappingURL=execNpmPack.js.map