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

export interface IGitRepo {
  gitname: string;
  gitowner: string;
  commit: string;
  moduleName: string;
  from: string;
  version?: string;
  /** file name of the archive written by npm pack (npm keeps an invalid version as is, e.g. name-v1.1.0.tgz) */
  tarball?: string;
  /** commit to check out, from spinal-lock.json */
  pin?: string;
  /** commit actually installed */
  sha?: string;
  /** latest commit of the branch or tag on GitHub, read when the locked commit was installed */
  latest?: string;
}
