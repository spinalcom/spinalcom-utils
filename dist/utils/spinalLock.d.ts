import type { IGitRepo } from '../interfaces/IGitRepo';
export declare const SPINAL_LOCK_FILE_NAME = "spinal-lock.json";
export interface ISpinalLockEntry {
    /** owner/name on GitHub */
    repository: string;
    /** branch or tag asked for (after spinalconflit.json); absent = default branch */
    ref?: string;
    /** commit installed */
    commit: string;
    version?: string;
}
export interface ISpinalLock {
    lockfileVersion: 1;
    modules: {
        [moduleName: string]: ISpinalLockEntry;
    };
}
export declare function readSpinalLock(path: string): Promise<ISpinalLock | undefined>;
export declare function repositoryOf(repo: IGitRepo): string;
/**
 * The commit to install for a module: the locked one when the lock was made for the same repository and the same
 * branch or tag, else undefined (resolve the branch or tag again).
 */
export declare function lockedCommit(lock: ISpinalLock | undefined, repo: IGitRepo): string | undefined;
/**
 * Lock of the modules just installed. With `merge`, entries of other modules already in the lock are kept (install of
 * named modules); otherwise the lock holds exactly the modules of this install.
 */
export declare function makeSpinalLock(repos: Iterable<IGitRepo>, previous?: ISpinalLock, merge?: boolean): ISpinalLock;
export declare function writeSpinalLock(path: string, lock: ISpinalLock): Promise<void>;
/**
 * Commit of a branch or tag in `git ls-remote` output: the branch, else the commit a tag points to (peeled), else the
 * tag itself; no ref = the default branch (HEAD). Undefined when the ref is not there.
 */
export declare function commitOfRef(lsRemote: string, ref?: string): string | undefined;
/** Modules installed from spinal-lock.json whose branch or tag has moved on since: `--update` would take them. */
export declare function outdatedModules(repos: Iterable<IGitRepo>): IGitRepo[];
