import { cp, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const adminOutput = path.join(root, 'admin', 'dist');
const combinedOutput = path.join(root, 'frontend', 'dist', 'admin');
await mkdir(combinedOutput, { recursive: true });
await cp(adminOutput, combinedOutput, { recursive: true, force: true });
