/**
 * npm pack of a module into tarOutputDir. Resolves with the file name npm wrote (from npm pack --json), or undefined
 * when npm did not say it: the name is not always <name>-<x.y.z>.tgz (a version like "v1.1.0" is kept as is).
 */
export declare function execNpmPack(repoPath: string, tarOutputDir: string, moduleName: string, ignoreScripts?: boolean): Promise<string | undefined>;
/** The file name in the output of npm pack --json (the last JSON array: scripts of the module may print before it). */
export declare function packedFileName(stdout: string): string | undefined;
