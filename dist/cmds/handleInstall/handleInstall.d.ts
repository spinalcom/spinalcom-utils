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
export declare function handleInstall(packageToInstall: string[], options: IInstallOpt): Promise<void>;
