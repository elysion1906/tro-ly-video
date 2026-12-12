#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const args = process.argv.slice(2);
function getFlagValue(flag) {
  const idx = args.indexOf(flag);
  if (idx >= 0 && idx + 1 < args.length) return args[idx + 1];
  const pref = `${flag}=`;
  const eq = args.find((a) => a.startsWith(pref));
  return eq ? eq.slice(pref.length) : '';
}

const skipNpm = args.includes('--skip-npm');
const dryRun = args.includes('--dry-run');
const jsonOut = args.includes('--json');

const nodeMajor = Number(process.versions.node.split('.')[0] || 0);
if (nodeMajor < 20) {
  console.error(`[LOI] Can Node.js >= 20 (hien tai: v${process.versions.node}). Vui long cai tai https://nodejs.org`);
  process.exit(1);
}

const customDest = getFlagValue('--dest');
const destDir = path.resolve(
  customDest || path.join(os.homedir(), '.gemini', 'config', 'plugins', 'tro-ly-dung-video'),
);
const dataDir = path.join(os.homedir(), '.gemini', 'antigravity', 'plugin_data', 'tro-ly-dung-video');

const EXCLUDE_DIRS = new Set(['.git', 'node_modules', '__pycache__']);
const EXCLUDE_EXTS = new Set(['.pyc', '.log', '.tmp']);
const EXCLUDE_FILES = new Set(['.DS_Store', 'Thumbs.db']);

function copyPluginTree(srcRoot, dstRoot) {
  let count = 0;
  function walk(curSrc, curDst) {
    if (!dryRun) fs.mkdirSync(curDst, { recursive: true });
    for (const entry of fs.readdirSync(curSrc, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        if (EXCLUDE_DIRS.has(entry.name)) continue;
        walk(path.join(curSrc, entry.name), path.join(curDst, entry.name));
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name).toLowerCase();
        if (EXCLUDE_FILES.has(entry.name) || EXCLUDE_EXTS.has(ext)) continue;
        if (!dryRun) {
          fs.copyFileSync(path.join(curSrc, entry.name), path.join(curDst, entry.name));
        }
        count += 1;
      }
    }
  }
  walk(srcRoot, dstRoot);
  return count;
}

function detectBrowser() {
  const candidates = [];
  if (process.platform === 'win32') {
    const pf86 = process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)';
    const pf = process.env.ProgramFiles || 'C:\\Program Files';
    const localApp = process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local');
    candidates.push(
      path.join(pf86, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
      path.join(pf, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
      path.join(pf, 'Google', 'Chrome', 'Application', 'chrome.exe'),
      path.join(pf86, 'Google', 'Chrome', 'Application', 'chrome.exe'),
      path.join(localApp, 'Google', 'Chrome', 'Application', 'chrome.exe'),
    );
  } else if (process.platform === 'darwin') {
    candidates.push(
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
      '/Applications/Chromium.app/Contents/MacOS/Chromium',
    );
  } else {
    candidates.push(
      '/usr/bin/google-chrome',
      '/usr/bin/google-chrome-stable',
      '/usr/bin/microsoft-edge',
      '/usr/bin/chromium',
      '/usr/bin/chromium-browser',
    );
  }
  return candidates.find((p) => fs.existsSync(p)) || '';
}

const log = (msg) => { if (!jsonOut) console.log(msg); };

log(`=== CAI DAT PLUGIN TRO LY DUNG VIDEO (v3.0) ===`);
log(`Node.js: v${process.versions.node}`);
log(`Nguon: ${__dirname}`);
log(`Dich:  ${destDir}${dryRun ? ' (dry-run)' : ''}`);

const copiedFiles = copyPluginTree(__dirname, destDir);
log(`[1/3] Da sao chep ${copiedFiles} tep plugin.`);

if (!dryRun && !skipNpm) {
  log(`[2/3] Dang cai dat thu vien Node.js (npm install --omit=dev)...`);
  const npmExe = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  const res = spawnSync(npmExe, ['install', '--omit=dev', '--no-audit', '--no-fund'], {
    cwd: destDir,
    stdio: jsonOut ? 'pipe' : 'inherit',
    shell: process.platform === 'win32',
  });
  if (res.status !== 0) {
    console.error('[LOI] npm install that bai. Vui long kiem tra ket noi mang.');
    process.exit(res.status || 1);
  }
} else {
  log(`[2/3] Bo qua npm install (${dryRun ? 'dry-run' : '--skip-npm'}).`);
}

const requiredFiles = [
  'plugin.json',
  'mcp_config.json',
  'studio.html',
  'server/index.mjs',
  'rules/AGENTS.md',
  'skills/doc-tai-lieu/SKILL.md',
  'skills/len-kich-ban/SKILL.md',
  'skills/dung-phan-canh/SKILL.md',
  'skills/thiet-ke-giao-dien/SKILL.md',
  'skills/duyet-va-chinh-sua/SKILL.md',
  'skills/giong-doc-va-nhac/SKILL.md',
  'skills/xuat-video-mp4/SKILL.md',
  'skills/phong-cach-toan-bo-lich-su/SKILL.md',
  'skills/kich-ban-giu-chan-youtube/SKILL.md',
];

const checkBase = dryRun ? __dirname : destDir;
const missing = requiredFiles.filter((rel) => !fs.existsSync(path.join(checkBase, rel)));
if (missing.length) {
  console.error(`[LOI] Thieu tep bat buoc: ${missing.join(', ')}`);
  process.exit(1);
}

execFileSync(process.execPath, ['--check', path.join(checkBase, 'server', 'index.mjs')], {
  stdio: 'pipe',
});
log(`[3/3] Kiem tra cu phap server/index.mjs & 7 skills OK.`);

const browserPath = detectBrowser();
if (!browserPath) {
  log(`[CANH BAO] Chua tim thay Microsoft Edge hoac Google Chrome. Hay cai Edge/Chrome de xuat video MP4.`);
} else {
  log(`[TRINH DUYET] San sang: ${browserPath}`);
}

const mcpSnippet = {
  mcpServers: {
    'tro-ly-dung-video': {
      command: 'node',
      args: [
        path.join(destDir, 'server', 'index.mjs'),
        `--data-dir=${dataDir}`,
      ],
    },
  },
};

if (jsonOut) {
  console.log(JSON.stringify({
    INSTALL_OK: true,
    pluginDir: destDir,
    dataDir,
    copiedFiles,
    browserPath: browserPath || null,
    mcpSnippet,
  }, null, 2));
} else {
  console.log('');
  console.log('INSTALL_OK=true');
  console.log(`PLUGIN_DIR=${destDir}`);
  console.log(`DATA_DIR=${dataDir}`);
  console.log('');
  console.log('--- HUONG DAN HOAN TAT ---');
  console.log('1. Neu dung Antigravity: Mo Plugins Manager -> bat (hoac Refresh) "Tro Ly Dung Video".');
  console.log('2. Neu dung Claude Code / Cursor / Windsurf / Codex: Them cau hinh MCP sau:');
  console.log(JSON.stringify(mcpSnippet, null, 2));
}
