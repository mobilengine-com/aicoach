// This is called by `npm run build`.
// It builds each HTML file in `html_form/` into a single-file HTML in `dist/`.
import { Solution } from '@mobilengine-com/vite-mobilengine-simulator';
import { execSync } from 'child_process';
import { mkdirSync, renameSync } from 'fs';
import { glob } from 'glob';
import { dirname, join } from 'path';

const solutionDir = join(import.meta.dirname, '..');
const solution = new Solution(solutionDir);
const dist = join(solutionDir, 'dist');
// az aicoach megoldásnak nincs package.xml-je: ilyenkor a név és a verzió alapértéket kap (csak a build-azonosítóban látszik)
const packageName = solution.package?.name ?? 'aicoach';
const packageVersion = solution.package?.version ?? '0.0';
const buildNumber = process.env.BUILD_NUMBER || 0;
const gitCommit = process.env.GIT_COMMIT?.slice(0, 7) || '0000000';
const version = `${packageVersion}.${buildNumber}.${gitCommit}`;
process.env.APP_NAME = packageName;
process.env.APP_VERSION = version;

const files = glob.sync('html_form/**/*.html', { cwd: solutionDir });
let first = true;
for (const file of files) {
    console.log(`\nBuilding ${file}`);
    process.env.BUILD_INPUT = file;
    process.env.CLEAN = String(first);
    execSync('npx vite build --config build/build.config.ts', {
        stdio: 'inherit',
        cwd: solutionDir
    });
    first = false;
}

// Move source maps to separate folder
const sourceMapFiles = glob.sync('*.js.map', { cwd: dist });
for (const file of sourceMapFiles) {
    const sourceMapPath = join(dist, file);;
    const destPath = join(dist, 'sourcemaps', file);
    mkdirSync(dirname(destPath), { recursive: true });
    renameSync(sourceMapPath, destPath);
}