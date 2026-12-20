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

import { existsSync } from 'fs';
import { rm, writeFile } from 'fs/promises';
import { CONFLIT_FILE_NAME } from '../../constants';
import type { IConflit } from '../../interfaces/IConflit';
import { getJSONFilePath } from '../../utils/getJSONFilePath';
import { transformConfitToJSON } from './transformConfitToJSON';
import { getMissingEditResolvedModuleName } from './getMissingEditResolvedModuleName';
import { hasConflitNotResolved } from './hasConflitNotResolved';
import { getResolvedConflit } from './getResolvedConflit';
import { cloneAndPackAll } from './cloneAndPackAll';
import { resolve } from 'path';
import { execNpmInstall } from '../../utils/execNpmInstall';
import { readAndEditPackageJson } from '../../utils/readAndEditPackageJson';
import {
  SPINAL_LOCK_FILE_NAME,
  makeSpinalLock,
  outdatedModules,
  readSpinalLock,
  writeSpinalLock,
} from '../../utils/spinalLock';
export interface IInstallOpt {
  cache: string;
  path: string;
  dryRun: boolean;
  onlySpinalcom: boolean;
  save: boolean;
  addPostInstall: boolean;
  outputList: boolean;
  update: boolean;
  frozen: boolean;
  ssh: boolean;
  ignoreScripts: boolean;
}

export async function handleInstall(
  packageToInstall: string[],
  options: IInstallOpt
) {
  const timeStart = Date.now();
  // a git login prompt in the terminal would block the parallel clones: fail instead (and retry over SSH).
  // A GIT_ASKPASS program (e.g. VS Code) or a credential helper still answers.
  if (process.env.GIT_TERMINAL_PROMPT === undefined) process.env.GIT_TERMINAL_PROMPT = '0';
  const cacheDirPath: string = resolve(options.cache);
  const mainPackageJsonPath: string = options.path;
  const conflitFilePath = getJSONFilePath(
    mainPackageJsonPath,
    CONFLIT_FILE_NAME
  );
  const resolvedConfit = await getResolvedConflit(conflitFilePath);
  const missing: string[] = getMissingEditResolvedModuleName(resolvedConfit);
  if (missing.length > 0) {
    return console.error(
      `Parse Error set attribute 'forceCommit' for module ${missing.join(
        ','
      )} in ${conflitFilePath}`
    );
  }
  const spinalLockPath = getJSONFilePath(mainPackageJsonPath, SPINAL_LOCK_FILE_NAME);
  const spinalLock = await readSpinalLock(spinalLockPath);
  if (options.frozen && !spinalLock) {
    return console.error('--frozen: no %s next to package.json', SPINAL_LOCK_FILE_NAME);
  }
  let resolved;
  try {
    resolved = await cloneAndPackAll(
      packageToInstall,
      cacheDirPath,
      mainPackageJsonPath,
      resolvedConfit,
      options.dryRun,
      options.addPostInstall,
      {
        lock: spinalLock,
        update: options.update,
        frozen: options.frozen,
        ssh: options.ssh,
        ignoreScripts: options.ignoreScripts,
      }
    );
  } catch (error) {
    console.error((error as Error).message ?? error);
    process.exitCode = 1;
    return;
  }
  const { conflitMap, seen, tarOutputDir, dependancies } = resolved;
  if (options.outputList) {
    const packages = Array.from(seen);
    await writeFile('spinalPackages.json', JSON.stringify(packages, null, 2));
  }
  if (conflitMap) {
    const res: IConflit = transformConfitToJSON(resolvedConfit, conflitMap);
    if (hasConflitNotResolved(res)) {
      await writeFile(conflitFilePath, JSON.stringify(res, null, 2));
      console.error('Some conflit found, edit file %s', conflitFilePath);
      return;
    }
  }
  const packages = Array.from(seen);
  console.log('%d Spinalcom package found :', packages.length);
  packages.forEach((itm) =>
    console.log(
      `  ${itm.moduleName}@${itm.version} ${itm.sha?.slice(0, 7) ?? ''}${itm.pin ? ' (locked)' : ''}`
    )
  );
  if (options.dryRun === false) {
    const packageJsonPath = getJSONFilePath(
      mainPackageJsonPath,
      'package.json',
      false
    );
    // one npm run: the main dependencies and the Spinalcom archives together (--only-spinalcom gives the same run)
    const tarballs = packages.map((itm) => {
      const regRes =
        /^v?(?<Major>0|(?:[1-9]\d*))(?:\.(?<Minor>0|(?:[1-9]\d*))(?:\.(?<Patch>0|(?:[1-9]\d*)))?(?:\-(?<PreRelease>[0-9A-Z\.-]+))?(?:\+(?<Meta>[0-9A-Z\.-]+))?)?/i.exec(
          itm.version!
        );
      const version = `${regRes?.groups?.Major}.${regRes?.groups?.Minor}.${regRes?.groups?.Patch}`;
      // the archive npm pack wrote; else <name>-<version as written>.tgz, else <name>-<x.y.z>.tgz
      const base = itm.moduleName.replace(/^@/, '').replace(/\//g, '-');
      const candidates = [itm.tarball, `${base}-${itm.version}.tgz`, `${base}-${version}.tgz`].filter(
        (x): x is string => !!x
      );
      const found = candidates.find((f) => existsSync(resolve(tarOutputDir, f)));
      return { name: itm.moduleName, path: resolve(tarOutputDir, found ?? candidates[candidates.length - 1]) };
    });
    console.log('Start installing dependencies...');
    try {
      await execNpmInstall(packageJsonPath, tarballs, { ignoreScripts: options.ignoreScripts });
    } catch (error) {
      console.error((error as Error).message ?? error);
      await rm(resolve(tarOutputDir, '..'), { force: true, recursive: true });
      process.exitCode = 1;
      return;
    }
    await writeSpinalLock(
      spinalLockPath,
      makeSpinalLock(packages, spinalLock, packageToInstall.length > 0)
    );
    if (options.save) {
      await readAndEditPackageJson(
        mainPackageJsonPath,
        options.addPostInstall,
        true,
        dependancies
      );
    }
  }
  await rm(resolve(tarOutputDir, '..'), {
    force: true,
    recursive: true,
  });
  console.log('Install done in %d ms', Date.now() - timeStart);
  const outdated = outdatedModules(packages);
  if (outdated.length > 0) {
    console.log(
      '\n%d Spinalcom module%s ha%s newer commits than %s:',
      outdated.length,
      outdated.length > 1 ? 's' : '',
      outdated.length > 1 ? 've' : 's',
      SPINAL_LOCK_FILE_NAME
    );
    outdated.forEach((itm) =>
      console.log(`  ${itm.moduleName} (${itm.commit || 'default branch'}): ${itm.sha!.slice(0, 7)} -> ${itm.latest!.slice(0, 7)}`)
    );
    console.log('Run the install again with --update to take them (and update %s).', SPINAL_LOCK_FILE_NAME);
  }
}
