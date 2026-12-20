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
