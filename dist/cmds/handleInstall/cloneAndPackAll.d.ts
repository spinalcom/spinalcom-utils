import type { IGitRepo } from '../../interfaces/IGitRepo';
import type { IDependencies } from '../../interfaces/IPackageJson';
import { type ICloneOpt } from './CloneEditAndStore';
import { type ISpinalLock } from '../../utils/spinalLock';
export interface IResolveOpt extends ICloneOpt {
    /** spinal-lock.json read before the install */
    lock?: ISpinalLock;
    /** ignore the lock: take the current head of every branch or tag */
    update?: boolean;
    /** fail when a module is not in the lock or its branch or tag changed */
    frozen?: boolean;
}
import type { IConflit } from '../../interfaces/IConflit';
export declare function cloneAndPackAll(packageToInstall: string[], cacheDirPath: string, mainPackageJsonPath: string, resolvedConfit: IConflit, isDryRun: boolean, addPostInstall: boolean, options?: IResolveOpt): Promise<{
    conflitMap: Map<string, IGitRepo[]>;
    seen: Set<IGitRepo>;
    tarOutputDir: string;
    dependancies: IDependencies;
}>;
