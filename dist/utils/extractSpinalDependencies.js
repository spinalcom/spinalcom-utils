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
exports.extractSpinalDependencies = exports.isSpinalDependency = void 0;
var constants_1 = require("../constants");
/** A dependency installed by spinalcom-utils: named spinal-*, or taken from a spinalcom repository on GitHub. */
function isSpinalDependency(name, spec) {
    var _a, _b;
    if (name.toLowerCase().startsWith('spinal-'))
        return true;
    var res = constants_1.PARSE_REG_REPOSITORY.exec(spec || '');
    return ((_b = (_a = res === null || res === void 0 ? void 0 : res.groups) === null || _a === void 0 ? void 0 : _a.owner) === null || _b === void 0 ? void 0 : _b.toLowerCase()) === constants_1.DEFAULT_GITOWNER;
}
exports.isSpinalDependency = isSpinalDependency;
function extractSpinalDependencies(dependencies, spinalModules) {
    if (!dependencies)
        return;
    for (var key in dependencies) {
        if (Object.prototype.hasOwnProperty.call(dependencies, key)) {
            if (isSpinalDependency(key, dependencies[key])) {
                spinalModules.set(key, dependencies[key]);
                delete dependencies[key];
            }
        }
    }
}
exports.extractSpinalDependencies = extractSpinalDependencies;
//# sourceMappingURL=extractSpinalDependencies.js.map