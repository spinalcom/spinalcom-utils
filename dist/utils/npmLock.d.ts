/**
 * npm lockfile cleaning before and after an install.
 *
 * A lockfile entry resolved from git makes npm clone that repository and run a nested `npm install` inside it, and
 * so on for its own git dependencies. An entry resolved from a packed archive points to a temporary folder that is
 * gone after the install. Both kinds are removed, together with every entry of the Spinalcom modules installed from
 * archives (they are added again from the new archives) and anything nested under a removed entry.
 * Registry packages stay locked as they were.
 */
export declare function isGitSpec(spec: unknown): boolean;
export declare function isArchiveFile(spec: unknown): boolean;
/**
 * Removes the entries described above from a parsed lockfile (v1, v2 or v3). Returns the removed paths or names.
 */
export declare function sanitizeLock(lock: any, spinalModules: Set<string>): string[];
/** Sets the root entry of a v2/v3 lockfile back to the dependencies of the real package.json. */
export declare function setLockRoot(lock: any, packageJson: any): void;
