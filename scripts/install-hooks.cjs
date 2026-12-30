const { existsSync } = require('node:fs');
const { join } = require('node:path');
const { spawnSync } = require('node:child_process');

const projectRoot = join(__dirname, '..');
const huskyBin = join(projectRoot, 'node_modules', 'husky', 'bin.mjs');

// Production installs may omit Husky's dev dependency. Skip hook setup there.
if (!existsSync(join(projectRoot, '.git')) || !existsSync(huskyBin)) {
  process.exit(0);
}

const result = spawnSync(process.execPath, [huskyBin], {
  cwd: projectRoot,
  stdio: 'inherit',
});

if (result.error) throw result.error;
process.exit(result.status ?? 1);
