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
