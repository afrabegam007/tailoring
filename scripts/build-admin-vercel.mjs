import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const npmCliPath = process.env.npm_execpath;
const result = spawnSync(
  npmCliPath ? process.execPath : process.platform === 'win32' ? 'npm.cmd' : 'npm',
  npmCliPath ? [npmCliPath, 'run', 'build'] : ['run', 'build'],
  {
  cwd: path.join(root, 'admin'),
  env: { ...process.env, VITE_APP_BASE: '/admin/' },
  shell: !npmCliPath && process.platform === 'win32',
  stdio: 'inherit',
  }
);
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
