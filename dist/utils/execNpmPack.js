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
exports.execNpmPack = execNpmPack;
exports.packedFileName = packedFileName;
const child_process_1 = require("child_process");
/**
 * npm pack of a module into tarOutputDir. Resolves with the file name npm wrote (from npm pack --json), or undefined
 * when npm did not say it: the name is not always <name>-<x.y.z>.tgz (a version like "v1.1.0" is kept as is).
 */
async function execNpmPack(repoPath, tarOutputDir, moduleName, ignoreScripts = false) {
    return new Promise((resolve, reject) => {
        const cmd = `npm pack --json${ignoreScripts ? ' --ignore-scripts' : ''} --pack-destination="${tarOutputDir}" "${repoPath}" 2> >(grep -v \"npm notice\" >&2)`;
        const childProcess = (0, child_process_1.exec)(cmd, { cwd: tarOutputDir, shell: '/bin/bash', maxBuffer: 64 * 1024 * 1024 });
        let stdout = '';
        childProcess.stdout?.on('data', (d) => (stdout += d));
        childProcess.stderr?.pipe(process.stderr);
        childProcess.once('exit', (code) => {
            if (code === 0)
                return resolve(packedFileName(stdout));
            return reject(new Error('npm pack failed for module: ' +
                moduleName +
                ' with exit code: ' +
                code));
        });
    });
}
/** The file name in the output of npm pack --json (the last JSON array: scripts of the module may print before it). */
function packedFileName(stdout) {
    const start = stdout.lastIndexOf('\n[') >= 0 ? stdout.lastIndexOf('\n[') + 1 : stdout.indexOf('[');
    if (start < 0)
        return undefined;
    try {
        const out = JSON.parse(stdout.slice(start));
        const name = Array.isArray(out) ? out[0]?.filename : undefined;
        return typeof name === 'string' ? name.split('/').pop() : undefined;
    }
    catch {
        return undefined;
    }
}
//# sourceMappingURL=execNpmPack.js.map