// Build sederhana: cek sintaks semua file sumber, lalu salin ke dist/.
import { cpSync, rmSync, readdirSync, mkdirSync, copyFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const SRC = 'src/main';
const OUT = 'dist';

for (const file of readdirSync(SRC).filter((f) => f.endsWith('.js'))) {
  execFileSync(process.execPath, ['--check', join(SRC, file)], { stdio: 'inherit' });
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
cpSync(SRC, join(OUT, 'src'), { recursive: true });
copyFileSync('package.json', join(OUT, 'package.json'));
if (readdirSync('.').includes('public')) cpSync('public', join(OUT, 'public'), { recursive: true });
console.log(`Build sukses -> ${OUT}/`);
