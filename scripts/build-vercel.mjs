import { execSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const rootDir = resolve(__dirname, '..');
const outDir = join(rootDir, 'dist');

function run(cmd, cwd, extraEnv = {}) {
  console.log(`\n[OMEN:VercelBuild] (${cwd}) $ ${cmd}`);
  execSync(cmd, {
    cwd,
    stdio: 'inherit',
    env: { ...process.env, ...extraEnv },
  });
}

function ensureDeps(dir) {
  if (!existsSync(join(dir, 'node_modules'))) {
    run('npm install --include=dev --no-audit --no-fund', dir);
  }
}

function copyPublicAssets(srcPublicDir, destDir) {
  if (!existsSync(srcPublicDir)) return;
  for (const entry of readdirSync(srcPublicDir, { withFileTypes: true })) {
    if (entry.name.startsWith('favicon') || entry.name === 'index.html') {
      continue;
    }
    cpSync(join(srcPublicDir, entry.name), join(destDir, entry.name), {
      recursive: true,
      force: true,
    });
  }
}

console.log('[OMEN:VercelBuild] Preparing unified output directory...');
rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

// 1. Build omen-light -> dist/
const lightDir = join(rootDir, 'omen-light');
ensureDeps(lightDir);
run('npm run build', lightDir, {
  VITE_BASE_PATH: '/',
  VITE_DARK_LANDING_URL: process.env.VITE_DARK_LANDING_URL || '/dark',
});
cpSync(join(lightDir, 'dist'), outDir, { recursive: true });

// 2. Build omen-landing -> dist/dark/
const darkDir = join(rootDir, 'omen-landing');
ensureDeps(darkDir);
run('npm run build', darkDir, {
  VITE_BASE_PATH: '/dark/',
  VITE_PLATFORM_URL: process.env.VITE_PLATFORM_URL || '/app',
});
const darkOutDir = join(outDir, 'dark');
mkdirSync(darkOutDir, { recursive: true });
cpSync(join(darkDir, 'dist'), darkOutDir, { recursive: true });
copyPublicAssets(join(darkDir, 'public'), outDir);

// 3. Build platform/frontend -> dist/app/
const platformDir = join(rootDir, 'platform');
ensureDeps(platformDir);
run('npm run build:frontend', platformDir, {
  VITE_BASE_PATH: '/app/',
  VITE_API_URL: process.env.VITE_API_URL || '',
});
const appOutDir = join(outDir, 'app');
mkdirSync(appOutDir, { recursive: true });
cpSync(join(platformDir, 'frontend', 'dist'), appOutDir, { recursive: true });
copyPublicAssets(join(platformDir, 'frontend', 'public'), outDir);

console.log('\n[OMEN:VercelBuild] Unified dist/ ready:');
console.log('  - /         -> omen-light');
console.log('  - /dark/    -> omen-landing');
console.log('  - /app/     -> platform/frontend');
console.log('  - /api/*    -> api/index.ts (platform/backend)');

