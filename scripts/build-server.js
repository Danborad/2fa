import { statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildRuntime, writeRuntime } from './build-runtime.js';

const rootDir = fileURLToPath(new URL('../', import.meta.url));
const outputPath = join(rootDir, 'dist', 'worker.js');

const result = await buildRuntime({ rootDir, minify: true });
writeRuntime(outputPath, result.code);

const sizeKb = (statSync(outputPath).size / 1024).toFixed(1);
console.log(`Built server worker bundle: dist/worker.js (${sizeKb} KB, buildId=${result.buildId.slice(0, 12)})`);
