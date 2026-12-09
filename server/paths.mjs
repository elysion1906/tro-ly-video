import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import ffmpegStatic from 'ffmpeg-static';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const PLUGIN_ROOT = path.resolve(__dirname, '..');

let activeDataDir = '';

export function resolveDataDir(cliDataDir = '') {
  if (cliDataDir && cliDataDir.trim()) {
    activeDataDir = path.resolve(cliDataDir.trim());
    return activeDataDir;
  }
  if (activeDataDir) {
    return activeDataDir;
  }
  if (process.platform === 'win32') {
    const base = process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local');
    return path.join(base, 'ThuyetTrinhAI', 'plugin-data');
  }
  if (process.platform === 'darwin') {
    return path.join(os.homedir(), 'Library', 'Application Support', 'ThuyetTrinhAI', 'plugin-data');
  }
  return path.join(os.homedir(), '.local', 'share', 'thuyettrinh-ai');
}

export function getOutputDirs(dataDir = resolveDataDir()) {
  const base = path.resolve(dataDir);
  const inputRoot = path.join(base, 'input');
  const outputRoot = path.join(base, 'output');
  const taiLieuGoc = path.join(inputRoot, '01-tai-lieu-goc');
  const giongDoc = path.join(inputRoot, '02-giong-doc-mau');
  const nhacNen = path.join(inputRoot, '03-nhac-nen-rieng');
  const boNhoDem = path.join(outputRoot, '99-bo-nho-dem');
  return {
    inputRoot,
    outputRoot,
    root: outputRoot,
    taiLieuGoc,
    anhNhung: path.join(taiLieuGoc, 'anh-nhung'),
    giongDoc,
    nhacNen,
    kichBanHeThong: path.join(outputRoot, '01-kich-ban-he-thong'),
    kichBanDaDuyet: path.join(outputRoot, '02-kich-ban-da-duyet'),
    anhVaSvgAi: path.join(outputRoot, '03-anh-va-svg-ai'),
    videoXuatRa: path.join(outputRoot, '04-video-xuat-ra'),
    boNhoDem,
    boNhoDemAudio: path.join(boNhoDem, 'audio-cache'),
    boNhoDemTts: path.join(boNhoDem, 'tts-cache'),
  };
}

export const getProjectDirs = getOutputDirs;

export function ensureDataDirs(dataDir) {
  activeDataDir = path.resolve(dataDir);
  const dirs = getOutputDirs(activeDataDir);
  fs.mkdirSync(activeDataDir, { recursive: true });
  for (const dirPath of Object.values(dirs)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
  return activeDataDir;
}

export function findFfmpegPath() {
  if (ffmpegStatic && fs.existsSync(ffmpegStatic)) {
    return ffmpegStatic;
  }
  if (process.env.FFMPEG_EXE && fs.existsSync(process.env.FFMPEG_EXE)) {
    return process.env.FFMPEG_EXE;
  }
  const cmd = process.platform === 'win32' ? 'where.exe' : 'which';
  try {
    const out = execFileSync(cmd, ['ffmpeg'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    const first = out.split(/\r?\n/)[0]?.trim();
    if (first && fs.existsSync(first)) return first;
  } catch {
    // ignore
  }
  throw new Error('Không tìm thấy ffmpeg (ffmpeg-static hoặc ffmpeg trên PATH).');
}

export function findBrowserExecutable() {
  const envPath = process.env.CHROME_PATH || process.env.PUPPETEER_EXECUTABLE_PATH;
  if (envPath && fs.existsSync(envPath)) {
    return envPath;
  }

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
      path.join(localApp, 'Chromium', 'Application', 'chrome.exe'),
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

  for (const c of candidates) {
    if (c && fs.existsSync(c)) return c;
  }

  const cmd = process.platform === 'win32' ? 'where.exe' : 'which';
  for (const bin of ['msedge', 'chrome', 'google-chrome', 'chromium']) {
    try {
      const out = execFileSync(cmd, [bin], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
      const first = out.split(/\r?\n/)[0]?.trim();
      if (first && fs.existsSync(first)) return first;
    } catch {
      // ignore
    }
  }
  throw new Error('Không tìm thấy Microsoft Edge hoặc Google Chrome trên máy để render video.');
}
