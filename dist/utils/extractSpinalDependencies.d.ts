import type { IDependencies } from '../interfaces/IPackageJson';
/** A dependency installed by spinalcom-utils: named spinal-*, or taken from a spinalcom repository on GitHub. */
export declare function isSpinalDependency(name: string, spec: string): boolean;
export declare function extractSpinalDependencies(dependencies: IDependencies | undefined, spinalModules: Map<string, string>): void;
