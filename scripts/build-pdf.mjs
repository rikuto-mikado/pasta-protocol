/**
 * Build the two LA PASTA editions with headless Chrome:
 *   public/pdf/la-pasta-ja.pdf, public/pdf/la-pasta-en.pdf
 * and record page count / size in src/data/editions.json for the landing page.
 *
 *   npm run pdf        (set CHROME_PATH to override browser detection)
 *
 * Flow: vite build → serve dist → print book.html?lang=… → vite build again so
 * dist/ ships the fresh PDFs and metadata. Fails on any layout overflow.
 */
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

const root = resolve(import.meta.dirname, '..');
const outDir = resolve(root, 'public/pdf');
const vite = resolve(root, 'node_modules/vite/bin/vite.js');
const PORT = 4179;
const base = `http://localhost:${PORT}/`;

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean);
  const hit = candidates.find((p) => existsSync(p));
  if (!hit) throw new Error('Chrome/Chromium not found — set CHROME_PATH.');
  return hit;
}

const viteBuild = () => execFileSync(process.execPath, [vite, 'build', '--logLevel', 'warn'], { cwd: root, stdio: 'inherit' });

const chrome = findChrome();
const flags = ['--headless=new', '--disable-gpu', '--no-first-run', '--hide-scrollbars', '--virtual-time-budget=10000'];
const quiet = { stdio: ['ignore', 'pipe', 'ignore'], encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 };

viteBuild();
const server = spawn(process.execPath, [vite, 'preview', '--port', String(PORT), '--strictPort'], { cwd: root, stdio: 'ignore' });
const stop = () => server.kill();
process.on('exit', stop);

async function waitForServer() {
  for (let k = 0; k < 50; k++) {
    try {
      if ((await fetch(base)).ok) return;
    } catch {}
    await sleep(200);
  }
  throw new Error('preview server did not start');
}

let failed = false;
const editions = {};
try {
  await waitForServer();
  mkdirSync(outDir, { recursive: true });

  for (const lang of ['ja', 'en']) {
    const url = `${base}book.html?lang=${lang}`;

    // 1) Layout gate — the page reports overflowing slots/sheets after fonts load.
    const dom = execFileSync(chrome, [...flags, '--window-size=1200,2000', '--dump-dom', url], quiet);
    const overflow = /data-overflow="([^"]*)"/.exec(dom)?.[1] ?? null;
    const sheets = Number(/data-sheets="(\d+)"/.exec(dom)?.[1] ?? NaN);
    if (overflow === null) {
      console.error(`✗ [${lang}] layout report missing`);
      failed = true;
    } else if (overflow) {
      console.error(`✗ [${lang}] overflow: ${overflow}`);
      failed = true;
    } else {
      console.log(`✓ [${lang}] ${sheets} A4 sheets, no overflow`);
    }

    // 2) Print.
    const file = resolve(outDir, `la-pasta-${lang}.pdf`);
    execFileSync(chrome, [...flags, '--no-pdf-header-footer', '--generate-pdf-document-outline', `--print-to-pdf=${file}`, url], quiet);
    const pages = (readFileSync(file, 'latin1').match(/\/Type\s*\/Page(?!s)/g) || []).length;
    const bytes = statSync(file).size;
    console.log(`  → public/pdf/la-pasta-${lang}.pdf  ${pages} pages, ${(bytes / 1e6).toFixed(2)} MB`);
    if (pages !== sheets) {
      console.error(`✗ [${lang}] PDF has ${pages} pages but ${sheets} sheets were laid out`);
      failed = true;
    }
    editions[lang] = { pages, bytes };
  }
} finally {
  stop();
}

if (failed) process.exit(1);
writeFileSync(resolve(root, 'src/data/editions.json'), JSON.stringify(editions, null, 2) + '\n');
viteBuild(); // ship fresh PDFs + metadata in dist/
console.log('✓ dist/ rebuilt with both editions');
process.exit(0);
