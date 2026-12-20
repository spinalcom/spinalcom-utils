import type { IGitRepo } from '../../interfaces/IGitRepo';
import type { IPackageJson } from '../../interfaces/IPackageJson';
import cliProgress = require('cli-progress');
/** git failed because HTTPS needs a login it does not have (GitHub answers "not found" for a private repository). */
export declare function isAuthError(error: unknown): boolean;
export interface ICloneOpt {
    /** clone over SSH (git@github.com:) instead of HTTPS */
    ssh?: boolean;
    /** npm pack without running the module's scripts */
    ignoreScripts?: boolean;
}
export declare function CloneEditAndStore(cacheDir: string, repo: IGitRepo, tarOutputDir: string, multibar: cliProgress.MultiBar, bar: cliProgress.Bar, addPostInstall: boolean, options?: ICloneOpt): Promise<IPackageJson>;
