"use strict";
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRepositoryName = getRepositoryName;
const constants_1 = require("../constants");
function getRepositoryName(moduleName, repositoryURI, from, resolvedConfit) {
    const res = constants_1.PARSE_REG_REPOSITORY.exec(repositoryURI);
    if (res?.groups?.gitname) {
        let commit = resolvedConfit[moduleName]?.forceCommit || res.groups.commit;
        return {
            moduleName,
            gitname: res.groups.gitname,
            gitowner: res.groups.owner,
            commit,
            from,
        };
    }
    let [module, _commit] = repositoryURI.split(/@|#/);
    if (module.endsWith('.git'))
        module = module.replace(/\.git$/, '');
    let gitName = module;
    for (const ExecpMname in constants_1.EXCEPTION_MODULES) {
        if (Object.prototype.hasOwnProperty.call(constants_1.EXCEPTION_MODULES, ExecpMname)) {
            if (ExecpMname === module)
                gitName = constants_1.EXCEPTION_MODULES[ExecpMname];
        }
    }
    return {
        moduleName: !moduleName.startsWith('undefined-') ? moduleName : module,
        gitname: gitName,
        gitowner: constants_1.DEFAULT_GITOWNER,
        commit: _commit,
        from,
    };
}
//# sourceMappingURL=getRepositoryName.js.map