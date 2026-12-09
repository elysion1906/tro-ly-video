import crypto from 'node:crypto';
import { execFile, execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WORKER_SCRIPT = path.join(__dirname, 'vieneu-worker.py');

export const VIENEU_DEMO_CATALOG = [
  { name: 'Thiện Minh', slug: 'thien-minh', tag: 'Nam Bắc · Nhanh & có hồn' },
  { name: 'Hải Đăng', slug: 'hai-dang', tag: 'Nam trẻ · Sáng rõ' },
  { name: 'Minh Triết', slug: 'minh-triet', tag: 'Nam Nam · Nhịp tin tức' },
  { name: 'Quốc Tuấn', slug: 'quoc-tuan', tag: 'Nam Bắc · Tự nhiên' },
  { name: 'Thái Sơn', slug: 'thai-son', tag: 'Nam Nam · Kể chuyện' },
  { name: 'Thiền Tâm Đức', slug: 'thien-tam-duc', tag: 'Nam trầm · Lịch sử' },
  { name: 'Ngọc Huyền', slug: 'ngoc-huyen', tag: 'Nữ Bắc · Dẫn chuyện' },
  { name: 'Mai Anh', slug: 'mai-anh', tag: 'Nữ Bắc · Thanh lịch' },
  { name: 'Trúc Ly', slug: 'truc-ly', tag: 'Nữ Bắc · Truyền cảm' },
  { name: 'Mỹ Duyên', slug: 'my-duyen', tag: 'Nữ Nam · Đọc truyện' },
];

export const USER_TONE_FILTERS = {
  bright: 'highpass=f=75,equalizer=f=240:t=q:w=1.0:g=-1.4,equalizer=f=3600:t=q:w=1.2:g=2.4,equalizer=f=8500:t=q:w=1.0:g=1.4',
  natural: 'highpass=f=60',
  warm: 'highpass=f=60,equalizer=f=135:t=q:w=1.2:g=1.8,equalizer=f=3000:t=q:w=1.3:g=0.8',
};

export function getPresetDemoDataUrl(voiceName) {
  const item = VIENEU_DEMO_CATALOG.find((v) => v.name === voiceName) || VIENEU_DEMO_CATALOG[0];
  if (!item) return null;
  const mp3Path = path.join(__dirname, 'voice-demos', `${item.slug}.mp3`);
  if (!fs.existsSync(mp3Path)) return null;
  return {
    hasDemo: true,
    name: item.name,
    instant: true,
    audioDataUrl: `data:audio/mpeg;base64,${fs.readFileSync(mp3Path).toString('base64')}`,
  };
}

export const VIENEU_LOCAL_PRESETS = [
  'Thiền Tâm Đức',
  'Thiện Minh',
  'Hải Đăng',
  'Minh Triết',
  'Quốc Tuấn',
  'Ngọc Huyền',
  'Trúc Ly',
  'Mai Anh',
  'Thái Sơn',
  'Mỹ Duyên',
  'Quang Sơn',
  'Thùy Dung',
  'Ngọc Trân',
];

export const VIENEU_CLONE_VARIANTS = {
  clone_expressive: {
    id: 'clone_expressive',
    label: 'Giọng bạn · Truyền cảm (Hết buồn ngủ)',
    desc: 'Giữ màu giọng bạn, AI tự tạo ngữ điệu lên xuống tự nhiên 48kHz',
    useRefCodes: false,
    temperature: 0.95,
    speedMult: 1.06,
    eq: 'highpass=f=65,equalizer=f=130:t=q:w=1.2:g=1.2,equalizer=f=3200:t=q:w=1.3:g=1.4',
  },
  clone_energetic: {
    id: 'clone_energetic',
    label: 'Giọng bạn · Năng lượng YouTube',
    desc: 'Nhịp nhanh gọn (1.08×), sáng rõ, cuốn hút cho video giải thích / Shorts',
    useRefCodes: false,
    temperature: 0.98,
    speedMult: 1.12,
    eq: 'highpass=f=70,equalizer=f=145:t=q:w=1.2:g=1.4,equalizer=f=3500:t=q:w=1.3:g=1.8',
  },
  clone_faithful: {
    id: 'clone_faithful',
    label: 'Giọng bạn · Sát bản thu gốc',
    desc: 'Giữ nguyên nhịp thở & sắc thái của bản ghi âm gốc',
    useRefCodes: true,
    temperature: 0.78,
    speedMult: 1.0,
    eq: 'highpass=f=60',
  },
  clone_blend: {
    id: 'clone_blend',
    label: 'Phối giọng thật + giọng mẫu',
    desc: 'Lấy ngữ điệu giọng mẫu, pha màu giọng bạn theo mức tùy chọn',
    useRefCodes: true,
    temperature: 0.92,
    speedMult: 1.03,
    eq: 'highpass=f=65,equalizer=f=130:t=q:w=1.2:g=1.0',
  },
};

let cachedPythonPath = null;
let vnCancelled = false;
let workerProc = null;
let workerRl = null;
let workerBusy = Promise.resolve();
let workerIdleTimer = null;
const PENDING_REQUESTS = [];

const INSTALL_JOB = {
  installing: false,
  installStep: '',
  installPercent: 0,
  installError: '',
};

function resolveAsciiVenvRoot(dataDir) {
  const isAscii = /^[\x00-\x7F]+$/.test(String(dataDir || ''));
  if (isAscii && dataDir) {
    return path.join(dataDir, 'vieneu-venv');
  }
  const pub = process.env.PUBLIC || 'C:\\Users\\Public';
  return path.join(pub, 'TroLyDungVideo-VieNeu');
}

function resolveAsciiTmpRoot(dataDir) {
  const isAscii = /^[\x00-\x7F]+$/.test(String(dataDir || ''));
  if (isAscii && dataDir) {
    return path.join(dataDir, 'tmp-vieneu');
  }
  const pub = process.env.PUBLIC || 'C:\\Users\\Public';
  return path.join(pub, 'TroLyDungVideo-Tmp');
}

function probePythonHasVieneu(pyExe) {
  if (!pyExe) return false;
  try {
    execFileSync(pyExe, ['-c', 'import vieneu, soundfile'], {
      windowsHide: true,
      stdio: 'ignore',
      timeout: 8000,
    });
    return true;
  } catch {
    return false;
  }
}

export function findVieneuPython(dataDir = '') {
  if (cachedPythonPath && fs.existsSync(cachedPythonPath)) {
    return cachedPythonPath;
  }
  const venvRoot = resolveAsciiVenvRoot(dataDir);
  const venvPy = process.platform === 'win32'
    ? path.join(venvRoot, 'Scripts', 'python.exe')
    : path.join(venvRoot, 'bin', 'python');

  const siblingBoGiong = path.resolve(__dirname, '..', '..', '..', '..', 'ThuyetTrinhAI', 'Ban-Windows', 'BaiGiangVideo-DungNgay', 'BoGiong', 'python', 'python.exe');
  const customBoGiong = process.env.VIENEU_BOGIONG_DIR
    ? path.join(process.env.VIENEU_BOGIONG_DIR, 'python', 'python.exe')
    : '';

  const candidates = [
    process.env.VIENEU_PYTHON || '',
    venvPy,
    customBoGiong,
    siblingBoGiong,
    'python',
    'python3',
  ].filter(Boolean);

  for (const cand of candidates) {
    const isCmd = !cand.includes(path.sep) && !cand.includes('/');
    if (!isCmd && !fs.existsSync(cand)) continue;
    if (probePythonHasVieneu(cand)) {
      cachedPythonPath = cand;
      return cand;
    }
  }
  return '';
}

export function getVieneuLocalStatus(dataDir) {
  const py = findVieneuPython(dataDir);
  return {
    ready: Boolean(py),
    pythonPath: py,
    installing: INSTALL_JOB.installing,
    installStep: INSTALL_JOB.installStep,
    installPercent: INSTALL_JOB.installPercent,
    installError: INSTALL_JOB.installError,
  };
}

export function startVieneuInstall(dataDir) {
  if (INSTALL_JOB.installing) {
    return getVieneuLocalStatus(dataDir);
  }
  Object.assign(INSTALL_JOB, {
    installing: true,
    installStep: 'Đang chuẩn bị cài bộ giọng Việt 48kHz…',
    installPercent: 5,
    installError: '',
  });

  (async () => {
    try {
      const venvRoot = resolveAsciiVenvRoot(dataDir);
      const venvPy = process.platform === 'win32'
        ? path.join(venvRoot, 'Scripts', 'python.exe')
        : path.join(venvRoot, 'bin', 'python');

      if (!fs.existsSync(venvPy)) {
        INSTALL_JOB.installPercent = 15;
        INSTALL_JOB.installStep = 'Đang tạo môi trường chạy gọn nhẹ…';
        await execFileAsync('python', ['-m', 'venv', venvRoot], { windowsHide: true, timeout: 120000 });
      }

      INSTALL_JOB.installPercent = 35;
      INSTALL_JOB.installStep = 'Đang tải & cài lõi giọng Việt 48kHz (chạy CPU không cần GPU)…';
      await execFileAsync(venvPy, ['-m', 'pip', 'install', '--no-cache-dir', 'vieneu', 'soundfile'], {
        windowsHide: true,
        timeout: 600000,
        maxBuffer: 10 * 1024 * 1024,
      });

      cachedPythonPath = null;
      const verified = findVieneuPython(dataDir);
      if (!verified) {
        throw new Error('Cài đặt xong nhưng chưa tìm thấy module vieneu.');
      }

      Object.assign(INSTALL_JOB, {
        installing: false,
        installPercent: 100,
        installStep: 'Đã sẵn sàng bộ giọng Việt 48kHz ✓',
        installError: '',
      });
    } catch (err) {
      Object.assign(INSTALL_JOB, {
        installing: false,
        installError: err.message || 'Lỗi cài bộ giọng Việt 48kHz',
        installStep: `Lỗi: ${err.message}`,
      });
    }
  })();

  return getVieneuLocalStatus(dataDir);
}

function stopWorker() {
  if (workerIdleTimer) {
    clearTimeout(workerIdleTimer);
    workerIdleTimer = null;
  }
  while (PENDING_REQUESTS.length) {
    const p = PENDING_REQUESTS.shift();
    p.reject(new Error('Đã hủy xử lý giọng đọc theo yêu cầu.'));
  }
  if (workerRl) {
    try { workerRl.close(); } catch {}
    workerRl = null;
  }
  if (workerProc) {
    try { workerProc.kill('SIGKILL'); } catch {}
    workerProc = null;
  }
}

export function cancelVieneuLocal() {
  vnCancelled = true;
  stopWorker();
}

export function resetVieneuCancel() {
  vnCancelled = false;
}

function scheduleWorkerIdleStop() {
  if (workerIdleTimer) clearTimeout(workerIdleTimer);
  workerIdleTimer = setTimeout(() => {
    stopWorker();
  }, 5 * 60 * 1000);
  if (workerIdleTimer.unref) workerIdleTimer.unref();
}

function ensureWorker(pyExe) {
  if (workerProc && workerProc.exitCode === null && !workerProc.killed) {
    scheduleWorkerIdleStop();
    return workerProc;
  }

  workerProc = spawn(pyExe, ['-X', 'utf8', '-u', WORKER_SCRIPT], {
    windowsHide: true,
    env: {
      ...process.env,
      PYTHONUTF8: '1',
      PYTHONIOENCODING: 'utf-8',
    },
    stdio: ['pipe', 'pipe', 'pipe'],
  });
  workerRl = readline.createInterface({ input: workerProc.stdout, crlfDelay: Infinity });
  workerRl.on('line', (line) => {
    const req = PENDING_REQUESTS.shift();
    if (!req) return;
    try {
      const data = JSON.parse(line);
      if (data.ok) req.resolve(data);
      else req.reject(new Error(data.error || 'Lỗi sinh giọng VieNeu 48kHz'));
    } catch (err) {
      req.reject(new Error(`Phản hồi không hợp lệ từ worker giọng đọc: ${err.message}`));
    }
  });
  workerProc.on('exit', () => {
    while (PENDING_REQUESTS.length) {
      const req = PENDING_REQUESTS.shift();
      req.reject(new Error(vnCancelled ? 'Đã hủy xuất video theo yêu cầu.' : 'Tiến trình giọng đọc VieNeu đã dừng bất ngờ.'));
    }
    workerProc = null;
    workerRl = null;
  });
  workerProc.on('error', (err) => {
    while (PENDING_REQUESTS.length) {
      const req = PENDING_REQUESTS.shift();
      req.reject(err);
    }
    workerProc = null;
    workerRl = null;
  });

  scheduleWorkerIdleStop();
  return workerProc;
}

function runWorkerRequest(pyExe, payload, timeoutMs = 180000) {
  const run = () => new Promise((resolve, reject) => {
    if (vnCancelled) {
      reject(new Error('Đã hủy xuất video theo yêu cầu.'));
      return;
    }
    const proc = ensureWorker(pyExe);
    const timer = setTimeout(() => {
      const idx = PENDING_REQUESTS.findIndex((p) => p.resolve === resolve);
      if (idx >= 0) PENDING_REQUESTS.splice(idx, 1);
      stopWorker();
      reject(new Error('Sinh giọng VieNeu quá thời gian cho phép.'));
    }, timeoutMs);

    PENDING_REQUESTS.push({
      resolve: (v) => { clearTimeout(timer); resolve(v); },
      reject: (e) => { clearTimeout(timer); reject(e); },
    });
    // Escape non-ASCII in JSON wire payload so stdin is 100% pure 7-bit ASCII
    const asciiJson = JSON.stringify(payload).replace(/[\u007f-\uffff]/g, (ch) => `\\u${ch.charCodeAt(0).toString(16).padStart(4, '0')}`);
    proc.stdin.write(`${asciiJson}\n`, 'ascii');
  });

  workerBusy = workerBusy.then(run, run);
  return workerBusy;
}

async function prepareConditionedRef(refAudioPath, dataDir, runFfmpeg) {
  const tmpRoot = resolveAsciiTmpRoot(dataDir);
  fs.mkdirSync(tmpRoot, { recursive: true });
  const st = fs.statSync(refAudioPath);
  const hash = crypto.createHash('sha1').update(`${refAudioPath}|${st.size}|${st.mtimeMs}`).digest('hex').slice(0, 12);
  const outRef = path.join(tmpRoot, `ref-${hash}.wav`);
  if (fs.existsSync(outRef) && fs.statSync(outRef).size > 4096) {
    return outRef;
  }
  await runFfmpeg([
    '-i', refAudioPath,
    '-t', '6.0',
    '-af', 'silenceremove=start_periods=1:start_silence=0.08:start_threshold=-40dB,highpass=f=75,loudnorm=I=-16:TP=-1.5:LRA=10',
    '-ar', '24000',
    '-ac', '1',
    '-c:a', 'pcm_s16le',
    outRef,
  ]);
  return outRef;
}

async function masterVieneuOutput(rawWav, outWav, variantSpec, userSpeed, userTone, runFfmpeg) {
  const totalSpeed = Math.max(0.75, Math.min(1.35, Number(userSpeed || 1.0) * (variantSpec?.speedMult || 1.0)));
  const atempo = Math.abs(totalSpeed - 1.0) > 0.02 ? `atempo=${totalSpeed.toFixed(3)},` : '';
  const eq = USER_TONE_FILTERS[userTone] || variantSpec?.eq || 'highpass=f=60';
  fs.mkdirSync(path.dirname(outWav), { recursive: true });
  await runFfmpeg([
    '-i', rawWav,
    '-f', 'lavfi', '-i', 'anoisesrc=color=pink:r=48000:d=300:amplitude=0.0002',
    '-filter_complex', `[0:a]${atempo}${eq},equalizer=f=230:t=q:w=1.0:g=-1.2,equalizer=f=4300:t=q:w=1.3:g=1.8,acompressor=threshold=-22dB:ratio=1.8:attack=12:release=170:makeup=1.2,alimiter=limit=0.96,loudnorm=I=-14:TP=-1.0:LRA=15,aformat=sample_rates=48000:channel_layouts=stereo[v];[1:a]lowpass=f=680,pan=stereo|c0=c0|c1=c0[air];[v][air]amix=inputs=2:duration=first:dropout_transition=0:normalize=0[out]`,
    '-map', '[out]',
    '-ar', '48000',
    '-ac', '2',
    '-c:a', 'pcm_s16le',
    outWav,
  ]);
}

// Split narration into short spoken phrases so each one gets its own intonation contour
export function splitProsodySentences(text) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  const wc = (s) => String(s || '').trim().split(/\s+/).filter(Boolean).length;
  const parts = clean.split(/(?<=[.!?…;])\s+|\s*[—–]\s*/).map((s) => s.trim()).filter(Boolean);
  const colonSplit = [];
  for (const p of parts) {
    if (wc(p) >= 9 && /:\s+/.test(p)) {
      const idx = p.search(/:\s+/);
      const left = p.slice(0, idx + 1).trim();
      const right = p.slice(idx + 1).trim();
      if (wc(left) >= 4 && wc(right) >= 4) {
        colonSplit.push(left, right);
        continue;
      }
    }
    colonSplit.push(p);
  }
  const PIVOT_RE = /,\s+(?=(?:nhưng|tuy nhiên|thực chất|ngược lại|vì vậy|do đó|chẳng hạn|ví dụ)\b)/i;
  const pivotSplit = [];
  for (const p of colonSplit) {
    if (wc(p) >= 10 && PIVOT_RE.test(p)) {
      const subs = p.split(PIVOT_RE).map((s) => s.trim()).filter(Boolean);
      if (subs.length > 1 && subs.every((s) => wc(s) >= 4)) {
        pivotSplit.push(...subs);
        continue;
      }
    }
    pivotSplit.push(p);
  }
  const out = [];
  for (const p of pivotSplit) {
    if (p.length <= 110) {
      out.push(p);
      continue;
    }
    let buf = '';
    for (const piece of p.split(/(?<=,)\s+|\s+(?=(?:nhưng|mà|và rồi|rồi|vì vậy|thế nên|tuy nhiên|nghĩa là)\s)/i)) {
      const next = buf ? `${buf} ${piece}` : piece;
      if (buf && next.length > 95) {
        out.push(/[,.!?…;:]$/.test(buf) ? buf : `${buf},`);
        buf = piece;
      } else {
        buf = next;
      }
    }
    if (buf) out.push(buf);
  }
  return out.map((s) => (/[.!?…;,:]$/.test(s) ? s : `${s}.`));
}

const TEMPO_PATTERN = [1.0, 1.035, 0.985, 1.025, 1.0, 1.045, 0.99];
const TEMP_JITTER = [0, 0.04, -0.03, 0.05, -0.02, 0.03];
const PAUSE_JITTER = [0, 0.05, -0.03, 0.07, -0.04, 0.02];

function pauseAfter(sentence, i, isLast) {
  if (isLast) return 0.12;
  const end = sentence.slice(-1);
  const base = end === '?' ? 0.52 : end === '!' ? 0.44 : end === ',' ? 0.2 : end === ';' ? 0.32 : 0.4;
  return Math.max(0.14, base + PAUSE_JITTER[i % PAUSE_JITTER.length]);
}

async function assembleDirectedTake(rawWavs, sentences, outWav, runFfmpeg, prosodyOverrides = null) {
  const inputs = rawWavs.flatMap((w) => ['-i', w]);
  const chains = rawWavs.map((_, i) => {
    const s = sentences[i];
    const ov = prosodyOverrides?.[i] || prosodyOverrides?.[String(i)] || null;
    let tempo = s.endsWith('?') ? 0.985 : TEMPO_PATTERN[i % TEMPO_PATTERN.length];
    let pad = pauseAfter(s, i, i === rawWavs.length - 1);
    if (ov && typeof ov === 'object') {
      const t = String(ov.tone || '').toLowerCase();
      if (t === 'emphasis') tempo = 0.94;
      else if (t === 'deep') tempo = 0.91;
      else if (t === 'hype') tempo = 1.06;
      else if (t === 'calm') tempo = 1.0;
      if (ov.pauseSec !== undefined && ov.pauseSec !== null && ov.pauseSec !== 'auto' && !Number.isNaN(Number(ov.pauseSec))) {
        pad = Math.max(0.08, Math.min(1.5, Number(ov.pauseSec)));
      }
    }
    return `[${i}:a]aresample=48000,aformat=channel_layouts=mono,`
      + 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02,areverse,'
      + 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.06,areverse,'
      + `atempo=${tempo.toFixed(3)},apad=pad_dur=${pad.toFixed(3)}[s${i}]`;
  });
  const concatIn = rawWavs.map((_, i) => `[s${i}]`).join('');
  await runFfmpeg([
    ...inputs,
    '-filter_complex', `${chains.join(';')};${concatIn}concat=n=${rawWavs.length}:v=0:a=1[cat]`,
    '-map', '[cat]',
    '-ar', '48000',
    '-ac', '1',
    '-c:a', 'pcm_s16le',
    outWav,
  ]);
}

export async function synthesizeVieneuLocal({
  text,
  refAudioPath = '',
  variant = 'clone_expressive',
  presetVoice = 'Thiền Tâm Đức',
  speed = 1.0,
  outWav,
  dataDir,
  runFfmpeg,
  directed = true,
  blendVoice = 'Thiện Minh',
  blendLevel = 70,
  userTone = 'bright',
  prosodyOverrides = null,
}) {
  const spokenText = String(text || '').replace(/\s+/g, ' ').trim();
  if (!spokenText) throw new Error('Lời thoại trống.');

  const pyExe = findVieneuPython(dataDir);
  if (!pyExe) {
    throw new Error('Chưa cài bộ giọng Việt 48kHz trên máy này. Hãy bấm nút "Cài bộ giọng Việt 48kHz miễn phí" ở Tab 01.');
  }

  const isPreset = variant === 'preset';
  const vSpec = isPreset
    ? { id: 'preset', useRefCodes: true, temperature: 0.92, speedMult: 1.03, eq: 'highpass=f=60,equalizer=f=125:t=q:w=1.2:g=1.0' }
    : (VIENEU_CLONE_VARIANTS[variant] || VIENEU_CLONE_VARIANTS.clone_expressive);

  let refWav = '';
  if (!isPreset) {
    if (!refAudioPath || !fs.existsSync(refAudioPath)) {
      throw new Error('Chưa có mẫu giọng thật (10–30s). Hãy thu âm hoặc tải file ghi âm mẫu lên ở Tab 01.');
    }
    refWav = await prepareConditionedRef(refAudioPath, dataDir, runFfmpeg);
  }

  const tmpRoot = resolveAsciiTmpRoot(dataDir);
  fs.mkdirSync(tmpRoot, { recursive: true });
  const tag = crypto.randomBytes(5).toString('hex');
  const rawOut = path.join(tmpRoot, `vn-${tag}.wav`);
  const validPreset = VIENEU_LOCAL_PRESETS.includes(presetVoice) ? presetVoice : 'Thiền Tâm Đức';
  const isBlend = vSpec.id === 'clone_blend';
  const donor = isBlend ? (VIENEU_LOCAL_PRESETS.includes(blendVoice) ? blendVoice : 'Thiện Minh') : validPreset;
  const blendAlpha = isBlend ? Math.max(0, Math.min(100, Number(blendLevel ?? 70))) / 100 : null;
  const sentences = splitProsodySentences(spokenText);
  const useDirected = directed && vSpec.id !== 'clone_faithful' && sentences.length > 1;
  const sentenceWavs = [];

  try {
    if (useDirected) {
      // Each phrase gets its own sampling pass, so intonation varies instead of one flat contour
      for (let i = 0; i < sentences.length; i += 1) {
        const part = path.join(tmpRoot, `vn-${tag}-${i}.wav`);
        await runWorkerRequest(pyExe, {
          cmd: 'synth',
          text: sentences[i],
          out_wav: part,
          ref_wav: refWav,
          voice: donor,
          use_ref_codes: vSpec.useRefCodes,
          blend_alpha: blendAlpha,
          temperature: Math.min(1.05, vSpec.temperature + TEMP_JITTER[i % TEMP_JITTER.length]),
        });
        sentenceWavs.push(part);
      }
      await assembleDirectedTake(sentenceWavs, sentences, rawOut, runFfmpeg, prosodyOverrides);
    } else {
      await runWorkerRequest(pyExe, {
        cmd: 'synth',
        text: spokenText,
        out_wav: rawOut,
        ref_wav: refWav,
        voice: donor,
        use_ref_codes: vSpec.useRefCodes,
        blend_alpha: blendAlpha,
        temperature: vSpec.temperature,
      });
    }
    if (!fs.existsSync(rawOut) || fs.statSync(rawOut).size < 1024) {
      throw new Error('Không tạo được file âm thanh đầu ra.');
    }
    await masterVieneuOutput(rawOut, outWav, vSpec, speed, userTone, runFfmpeg);
    return {
      wavPath: outWav,
      engine: 'VieNeu 48kHz Local',
      variant: vSpec.id,
      phrases: useDirected ? sentences.length : 1,
    };
  } finally {
    for (const p of [rawOut, ...sentenceWavs]) {
      try { fs.rmSync(p, { force: true }); } catch {}
    }
  }
}
