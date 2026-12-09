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
exports.readAndEditPackageJson = readAndEditPackageJson;
const promises_1 = require("fs/promises");
const extractSpinalDependencies_1 = require("./extractSpinalDependencies");
const addSpinalDependencies_1 = require("./addSpinalDependencies");
const getJSONFilePath_1 = require("./getJSONFilePath");
async function readAndEditPackageJson(packageJsonPath, addPostInstall, doWriteFile = false, overwriteDependancies) {
    packageJsonPath = (0, getJSONFilePath_1.getJSONFilePath)(packageJsonPath, 'package.json', false);
    const file = await (0, promises_1.readFile)(packageJsonPath, { encoding: 'utf-8' });
    const packageJson = JSON.parse(file);
    const spinalModules = new Map();
    (0, extractSpinalDependencies_1.extractSpinalDependencies)(packageJson.dependencies, spinalModules);
    (0, extractSpinalDependencies_1.extractSpinalDependencies)(packageJson.devDependencies, spinalModules);
    if (!packageJson.spinalDependencies)
        packageJson.spinalDependencies = {};
    (0, addSpinalDependencies_1.addSpinalDependencies)(packageJson.spinalDependencies, spinalModules);
    if (overwriteDependancies) {
        for (const key in overwriteDependancies) {
            if (Object.prototype.hasOwnProperty.call(overwriteDependancies, key)) {
                packageJson.spinalDependencies[key] = overwriteDependancies[key];
            }
        }
    }
    if (addPostInstall === false && packageJson.scripts?.['postinstall']) {
        packageJson.scripts['cut-postinstall'] = packageJson.scripts['postinstall'];
        delete packageJson.scripts['postinstall'];
    }
    if (doWriteFile)
        await (0, promises_1.writeFile)(packageJsonPath, JSON.stringify(packageJson, null, 2));
    return {
        name: packageJson.name,
        version: packageJson.version,
        spinalDependencies: packageJson.spinalDependencies,
    };
}
//# sourceMappingURL=readAndEditPackageJson.js.map