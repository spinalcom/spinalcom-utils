export interface ITarball {
    /** module name, as in spinalDependencies */
    name: string;
    /** absolute path of the archive written by npm pack */
    path: string;
}
export interface INpmInstallOpt {
    ignoreScripts?: boolean;
}
/**
 * One `npm install` that takes the Spinalcom modules from their packed archives and never resolves a git URL:
 * - package-lock.json: git entries, old archive entries and the Spinalcom modules are removed first;
 * - package.json: for this run only, each Spinalcom module is a `file:` dependency on its archive, with an override
 *   so that every nested reference to it uses the same archive;
 * - afterwards package.json is put back as it was and the lockfile keeps only what a later run can use.
 * If npm fails, package.json and package-lock.json are both put back as they were.
 */
export declare function execNpmInstall(packageJsonPath: string, tarballs: ITarball[], opt?: INpmInstallOpt): Promise<void>;
