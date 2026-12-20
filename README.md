# spinalcom-utils

CLI for some Spinalcom utilities

## Install

```sh
git clone https://github.com/spinalcom/spinalcom-utils.git
cd spinalcom-utils
npm pack
npm i -g spinalcom-utils-1.1.0.tgz
# or replace the 'spinalcom-utils-1.1.0.tgz' with the correct version number.
```

## Usage

```
Usage: spinalcom-utils [options] [command]

CLI for some Spinalcom utilities

Options:
  -V, --version                        output the version number
  -h, --help                           display help for command

Commands:
  clear                                clear the cache folder
  install [options] [module_names...]  install spinalcom dependencies
  help [command]                       display help for command
```

### install spinalcom dependency

#### install options

```
Usage: spinalcom-utils install [options] [module_names...]

install spinalcom dependencies

Options:
  --dry-run           Will do everything but stop at install (default: false)
  --only-spinalcom    Install only spinalcom dependencies (same single npm run as without it) (default: false)
  -s, --save          Save to package.json (default: true)
  -p, --path <path>   Path to folder containing package.json or the file itself (default: ".")
  -c, --cache <path>  path to cache directory (default: "/tmp/spinal-utils")
  -u, --update        ignore spinal-lock.json: take the current head of each branch or tag (default: false)
  --frozen            install exactly the commits of spinal-lock.json, fail if one is missing (default: false)
  --ssh               clone over SSH (git@github.com:) instead of HTTPS (default: false)
  --ignore-scripts    run no package script (npm pack and npm install) (default: false)
  -h, --help          display help for command
```

#### exemple usage

```sh
# install all
spinalcom-utils install

# install only spinalcom dependencies
spinalcom-utils install --only-spinalcom

# install one package
spinalcom-utils install spinal-core-connectorjs
spinalcom-utils install spinal-core-connectorjs@2.5.15
spinalcom-utils install https://github.com/spinalcom/spinal-core-connectorjs.git#2.5.15

# install multiple packages
spinalcom-utils install spinal-core-connectorjs spinal-core-connectorjs_type

# install --only-spinalcom also works here
spinalcom-utils install --only-spinalcom spinal-core-connectorjs

# to not save it in the package.json
spinalcom-utils install --only-spinalcom --save=false spinal-core-connectorjs

# ...
```

### How it works

1. Extract the Spinalcom dependencies from package.json (named `spinal-*`, or taken from a `spinalcom` repository on
   GitHub) and move them to a `spinalDependencies` attribute.
1. Recursively clone the dependencies (shallow, at the commit of `spinal-lock.json` when there is one), edit their
   package.json the same way and `npm pack` them.
1. Check for git branch conflicts.
1. One `npm install` for everything: the Spinalcom modules come from their archives. npm never resolves a git URL, so
   it never clones a repository nor runs nested installs (see below).
1. Save `spinal-lock.json`, `package.json` and `package-lock.json`, clean up.

#### No git for npm

Git URLs in `dependencies`, or git entries in `package-lock.json` (an old lockfile often has one per Spinalcom module),
make npm clone each repository and run `npm install --force` inside it, recursively: hundreds of processes and
gigabytes on a big project. So, for the install only:

- `package-lock.json` loses its git entries, its entries of archives from an earlier install and the Spinalcom modules;
  registry packages stay locked as they were;
- `package.json` gets each Spinalcom module as a `file:` dependency on its archive, with an `overrides` entry so that
  every nested reference uses the same archive.

Afterwards `package.json` is put back, and `package-lock.json` keeps only what a later install can use. If npm fails,
both files are put back as they were. A plain `npm install` run later still removes the Spinalcom modules (they are
not in `dependencies`): install with spinalcom-utils.

#### spinal-lock.json: the same commits on every install

After an install, `spinal-lock.json` (next to package.json, to commit) holds for each Spinalcom module its repository,
the branch or tag asked for and the commit installed:

```json
{
  "lockfileVersion": 1,
  "modules": {
    "spinal-core-connectorjs": {
      "repository": "spinalcom/spinal-core-connectorjs",
      "commit": "3e74d5cce3cb2152f2a6b937415efcdee08f251c",
      "version": "2.5.23"
    },
    "spinal-model-graph": {
      "repository": "spinalcom/spinal-model-graph",
      "ref": "beta",
      "commit": "…",
      "version": "2.5.8"
    }
  }
}
```

On the next install a module is fetched at its locked commit when it comes from the same repository and the same
branch or tag (`ref` absent = default branch). Its own `spinalDependencies` are then read at that commit, so the whole
tree stays the same. A module that is new, or whose branch or tag changed in a package.json (or in
`spinalconflit.json`), takes the current head of that branch or tag and the lock is updated.

- `--update`: take the current head of every branch or tag and rewrite the lock.
- At the end of an install from the lock, the modules whose branch or tag has newer commits on GitHub are listed,
  with a reminder that `--update` takes them.
- `--frozen`: install exactly the lock (for servers and CI); stops before installing if a module is missing from it or
  its branch changed.
- Installing named modules (`spinalcom-utils install spinal-x`) adds them to the lock and keeps the other entries.

#### Private repositories

Clones use HTTPS, which needs no login for public repositories. When a repository cannot be read over HTTPS (private
repository and no login on this machine), the clone is retried over SSH with your SSH key, and a hint is printed once.
A login prompt in the terminal is disabled during the install (it would block the parallel clones); a credential
helper or a `GIT_ASKPASS` program (VS Code) still works.

To use SSH everywhere, either pass `--ssh`, or once per machine:

```sh
git config --global url."git@github.com:".insteadOf "https://github.com/"
```

On a server, `ssh -A` forwards your key for an install you run there. For unattended installs, use a read-only key of a
machine account (or a GitHub App) rather than a personal token.

example package.json output

```json
{
  // ...
  "dependencies": {},
  "spinalDependencies": {
    "spinal-core-connectorjs": "spinal-core-connectorjs@2.5.15"
  }
}
```

It accecpt the following syntaxt:

```
"https://github.com/spinalcom/spinal-core-connectorjs#2.5.15"
"https://github.com/spinalcom/spinal-core-connectorjs.git#2.5.15"
"git+https://github.com/spinalcom/spinal-core-connectorjs.git"
"git+https://github.com/spinalcom/spinal-core-connectorjs.git#2.5.15"
"git@github.com:spinalcom/spinal-core-connectorjs.git"
"git+git@github.com:spinalcom/spinal-core-connectorjs.git#2.5.15"
"git@github.com:spinal-core-connectorjs.git#2.5.15"
"github:spinalcom/spinal-core-connectorjs"
"spinal-core-connectorjs"
"spinal-core-connectorjs#2.5.15"
"spinal-core-connectorjs@2.5.15"
...
```

**in the exemple `#2.5.15` or `@2.5.15` are git tag or commit name.**

### Handle conflits

If 2 or more packgage have dependencies with 2 or more commit version. The following message will happen.

```
Some conflit found, edit file /path/to/package.json/folder/spinalconflit.json
```

At this point for each modules in the file you only need to change the `forceCommit` attribut to a git commit / tag name, then run install again.

```sh
"forceCommit": "EDIT_ME",
# for exemple to
"forceCommit": "2.5.14",
```

Exemple `spinalconflit.json` output

```json
{
  "spinal-core-connectorjs": {
    "forceCommit": "EDIT_ME",
    "found": {
      "2.5.14": ["spinal-browser-spinaltwin"],
      "": [
        "spinal-env-viewer-task-service",
        "spinal-model-graph",
        "spinal-models-building-elements",
        "spinal-core-connectorjs_type",
        "spinal-models-ticket",
        "spinal-models-documentation"
      ]
    }
  }
}
```

**The program will find error even if `2.5.14` is the `main`/`master` branch.**
**Here the `""` is the `master` / `main` branch**
