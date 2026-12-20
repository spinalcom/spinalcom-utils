# 1.2.0

- install: one `npm install` that never resolves a git URL. package-lock.json loses its git entries (an old lockfile
  has one per Spinalcom module, and npm cloned and installed each of them recursively); the Spinalcom modules are
  `file:` dependencies on their archives with overrides, for that run only. package.json and package-lock.json are put
  back if npm fails. On spinal-organ-api-otis: 15 s and 450 MB, against an install that kept cloning.
- install: `spinal-lock.json` records the commit of each Spinalcom module; later installs fetch those commits.
  `--update` takes the heads again, `--frozen` installs exactly the lock.
- install: a private repository that HTTPS cannot read is retried over SSH (hint printed once); `--ssh` to use SSH
  directly. No login prompt in the terminal during the install.
- install: shallow clones; a full commit id in a dependency (`#<40 hex>`) works; `--ignore-scripts`.
- install: dependencies from a `spinalcom` GitHub repository are handled even when not named `spinal-*`.

# 1.1.2

- install: use the archive npm pack really wrote (npm pack --json). A module whose package.json has a version like
  "v1.1.0" is packed by npm as <name>-v1.1.0.tgz, and the install looked for <name>-1.1.0.tgz (ENOENT, "tarball seems
  to be corrupted"); e.g. spinal-env-drive-core in spinal-browser-drive.

# 1.0.2

- parse version module
- alias i
- install option add -i, --add-post-install
- install option alias -o to --only-spinalcom

# 1.0.1

typo in 'utils'

# 1.0.0

1st version
