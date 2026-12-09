import crypto from 'node:crypto';
import { execFile, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

export const VOICESTUDIO_REPO = 'https://github.com/debpalash/VoiceStudio.git';
export const VOICESTUDIO_RELEASE_WIN_URL =
  'https://github.com/debpalash/VoiceStudio/releases/download/v0.5.9-beta.12/VoiceStudio-0.5.9-beta.12-win-x64.exe';
export const HF_GGUF_BASE =
  'https://huggingface.co/Serveurperso/OmniVoice-GGUF/resolve/361609388ae572a820d085185bbbe2a2aac4b30e';

export const VOICESTUDIO_QUANTS = {
  Q4_K_M: {
    id: 'Q4_K_M',
    base: 'omnivoice-base-Q4_K_M.gguf',
    tokenizer: 'omnivoice-tokenizer-Q4_K_M.gguf',
    baseBytes: 407485216,
    tokenizerBytes: 252474112,
    sizeMb: 659,
    label: 'Q4_K_M (Nhẹ máy · 659 MB · CPU & GPU)',
  },
  Q8_0: {
    id: 'Q8_0',
    base: 'omnivoice-base-Q8_0.gguf',
    tokenizer: 'omnivoice-tokenizer-Q8_0.gguf',
    baseBytes: 656395008,
    tokenizerBytes: 288889600,
    sizeMb: 945,
    label: 'Q8_0 (Chất lượng cao · 945 MB · GPU ≥4GB)',
  },
};

let gpuFallbackCpu = false;
const ACTIVE_PROCS = new Set();
let vsCancelled = false;

export function cancelVoiceStudio() {
  vsCancelled = true;
  for (const proc of ACTIVE_PROCS) {
    try { proc.kill('SIGKILL'); } catch {}
  }
  ACTIVE_PROCS.clear();
}

export function resetVoiceStudioCancel() {
  vsCancelled = false;
}

function resolveVoiceStudioRoot(dataDir) {
  const isAscii = /^[\x00-\x7F]+$/.test(String(dataDir || ''));
  if (isAscii && dataDir) {
    return path.join(dataDir, 'VoiceStudio');
  }
  const pub = process.env.PUBLIC || 'C:\\Users\\Public';
  return path.join(pub, 'TroLyDungVideo-VoiceStudio');
}

const INSTALL_JOB = {
  installing: false,
  quant: 'Q4_K_M',
  installStep: '',
  installPercent: 0,
  installError: '',
};

function findBinaryInDirs(dirs, names) {
  for (const dir of dirs) {
    if (!dir || !fs.existsSync(dir)) continue;
    for (const name of names) {
      const p = path.join(dir, name);
      try {
        if (fs.existsSync(p) && fs.statSync(p).size > 10240) {
          return { binaryPath: p, binDir: dir };
        }
      } catch {
        // ignore
      }
    }
  }
  return { binaryPath: '', binDir: '' };
}

function findQuantPairInDirs(dirs, spec) {
  for (const dir of dirs) {
    if (!dir || !fs.existsSync(dir)) continue;
    const basePath = path.join(dir, spec.base);
    const tokPath = path.join(dir, spec.tokenizer);
    try {
      if (
        fs.existsSync(basePath) &&
        fs.existsSync(tokPath) &&
        fs.statSync(basePath).size > 100 * 1024 * 1024 &&
        fs.statSync(tokPath).size > 100 * 1024 * 1024
      ) {
        return { basePath, tokPath };
      }
    } catch {
      // ignore
    }
  }
  return null;
}

export function getVoiceStudioPaths(dataDir) {
  const rootDir = resolveVoiceStudioRoot(dataDir);
  const binDir = path.join(rootDir, 'bin');
  const modelsDir = path.join(rootDir, 'models');
  const localAppData = process.env.LOCALAPPDATA || '';
  const progFiles = process.env.ProgramFiles || 'C:\\Program Files';

  const binCandidates = [
    binDir,
    localAppData ? path.join(localAppData, 'Programs', 'VoiceStudio', 'resources', 'bin') : '',
    path.join(progFiles, 'VoiceStudio', 'resources', 'bin'),
  ].filter(Boolean);

  const binNames =
    process.platform === 'win32'
      ? ['omnivoice-tts-windows-x86_64.exe', 'omnivoice-tts.exe']
      : process.platform === 'darwin'
        ? ['omnivoice-tts-darwin-arm64', 'omnivoice-tts-darwin-x86_64', 'omnivoice-tts']
        : ['omnivoice-tts-linux-x86_64', 'omnivoice-tts'];

  const foundBin = findBinaryInDirs(binCandidates, binNames);

  const hfCacheSnapshots = [];
  if (localAppData) {
    const snapRoot = path.join(localAppData, 'OmniVoice', 'hf_cache', 'models--Serveurperso--OmniVoice-GGUF', 'snapshots');
    if (fs.existsSync(snapRoot)) {
      try {
        for (const sub of fs.readdirSync(snapRoot)) {
          hfCacheSnapshots.push(path.join(snapRoot, sub));
        }
      } catch {
        // ignore
      }
    }
  }

  const availableQuants = [];
  const quantPairs = {};
  for (const [qid, spec] of Object.entries(VOICESTUDIO_QUANTS)) {
    const pair = findQuantPairInDirs([path.join(modelsDir, qid), modelsDir, ...hfCacheSnapshots], spec);
    if (pair) {
      availableQuants.push(qid);
      quantPairs[qid] = pair;
    }
  }

  return {
    rootDir,
    binDir: foundBin.binDir || binDir,
    binaryPath: foundBin.binaryPath,
    modelsDir,
    repoCloned: fs.existsSync(path.join(rootDir, '.git')),
    availableQuants,
    quantPairs,
  };
}

export function getVoiceStudioStatus(dataDir, quant = 'Q4_K_M') {
  const q = VOICESTUDIO_QUANTS[quant] ? quant : 'Q4_K_M';
  const paths = getVoiceStudioPaths(dataDir);
  const activeQuant = paths.quantPairs[q] ? q : (paths.availableQuants[0] || q);
  const hasBinary = Boolean(paths.binaryPath);
  const hasModel = Boolean(paths.quantPairs[q]);
  const hasAnyModel = paths.availableQuants.length > 0;
  return {
    ready: hasBinary && hasAnyModel,
    hasBinary,
    hasModel,
    hasAnyModel,
    binaryPath: paths.binaryPath,
    quant: activeQuant,
    requestedQuant: q,
    availableQuants: paths.availableQuants,
    installing: INSTALL_JOB.installing,
    installStep: INSTALL_JOB.installStep,
    installPercent: INSTALL_JOB.installPercent,
    installError: INSTALL_JOB.installError,
    gpuFallbackCpu,
    repoCloned: paths.repoCloned,
  };
}

async function downloadFileAtomic(url, destPath, expectedBytes, onProgress) {
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  if (fs.existsSync(destPath)) {
    const st = fs.statSync(destPath);
    if (!expectedBytes || st.size === expectedBytes) return;
  }
  const partPath = `${destPath}.part`;
  const res = await fetch(url, { redirect: 'follow' });
  if (!res.ok || !res.body) {
    throw new Error(`Tải ${path.basename(destPath)} thất bại (HTTP ${res.status})`);
  }
  const total = Number(res.headers.get('content-length') || expectedBytes || 0);
  const out = fs.createWriteStream(partPath);
  let received = 0;
  const reader = res.body.getReader();
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      received += value.byteLength;
      if (!out.write(value)) {
        await new Promise((resolve) => out.once('drain', resolve));
      }
      if (onProgress && total > 0) {
        onProgress(Math.min(1, received / total));
      }
    }
    await new Promise((resolve, reject) => {
      out.end(resolve);
      out.on('error', reject);
    });
    if (expectedBytes && fs.statSync(partPath).size !== expectedBytes) {
      throw new Error(`Kích thước file ${path.basename(destPath)} không khớp.`);
    }
    fs.renameSync(partPath, destPath);
  } catch (err) {
    try { out.destroy(); } catch {}
    try { fs.rmSync(partPath, { force: true }); } catch {}
    throw err;
  }
}

async function ensureBinaryInstalled(paths, updateProgress) {
  if (paths.binaryPath && fs.existsSync(paths.binaryPath)) return;
  if (process.platform !== 'win32') {
    throw new Error('Tự động cài lõi VoiceStudio hiện chỉ hỗ trợ Windows x64.');
  }
  updateProgress(5, 'Đang tải lõi VoiceStudio OmniVoice GGUF (~151 MB)…');
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'vs-inst-'));
  try {
    const exePath = path.join(tmpDir, 'vs-installer.exe');
    await downloadFileAtomic(VOICESTUDIO_RELEASE_WIN_URL, exePath, 0, (r) => {
      updateProgress(5 + Math.round(r * 25), `Đang tải lõi VoiceStudio (${Math.round(r * 100)}%)…`);
    });
    updateProgress(32, 'Đang giải nén nhân OmniVoice (ggml + Vulkan)…');
    let sevenZa = '';
    try {
      const mod = await import('7zip-bin');
      sevenZa = mod.path7za || mod.default?.path7za || '';
    } catch {
      const sevenDir = path.join(tmpDir, '7ztool');
      fs.mkdirSync(sevenDir, { recursive: true });
      await execFileAsync('npm', ['--prefix', sevenDir, 'install', '--no-save', '7zip-bin'], {
        windowsHide: true,
        shell: true,
      });
      sevenZa = path.join(sevenDir, 'node_modules', '7zip-bin', 'win', 'x64', '7za.exe');
    }
    if (!sevenZa || !fs.existsSync(sevenZa)) {
      throw new Error('Không tìm thấy công cụ giải nén 7za.');
    }
    const stage = path.join(tmpDir, 'stage');
    fs.mkdirSync(stage, { recursive: true });
    await execFileAsync(sevenZa, ['x', '-y', `-o${stage}`, exePath, 'resources\\bin\\*'], {
      windowsHide: true,
      maxBuffer: 10 * 1024 * 1024,
    });
    const extBin = path.join(stage, 'resources', 'bin');
    if (!fs.existsSync(extBin)) {
      throw new Error('Không tìm thấy thư mục resources/bin trong gói cài đặt.');
    }
    fs.mkdirSync(paths.binDir, { recursive: true });
    fs.cpSync(extBin, paths.binDir, { recursive: true, force: true });
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

export function startVoiceStudioInstall(dataDir, quant = 'Q4_K_M') {
  const q = VOICESTUDIO_QUANTS[quant] ? quant : 'Q4_K_M';
  if (INSTALL_JOB.installing) {
    return getVoiceStudioStatus(dataDir, q);
  }
  Object.assign(INSTALL_JOB, {
    installing: true,
    quant: q,
    installStep: `Đang chuẩn bị cài VoiceStudio (${q})…`,
    installPercent: 2,
    installError: '',
  });

  (async () => {
    try {
      const paths = getVoiceStudioPaths(dataDir);
      const spec = VOICESTUDIO_QUANTS[q];
      const modelSubDir = path.join(paths.modelsDir, q);
      fs.mkdirSync(modelSubDir, { recursive: true });

      const updateProgress = (pct, step) => {
        INSTALL_JOB.installPercent = Math.max(0, Math.min(100, Math.round(pct)));
        INSTALL_JOB.installStep = step;
      };

      await ensureBinaryInstalled(paths, updateProgress);

      const baseDst = path.join(modelSubDir, spec.base);
      const tokDst = path.join(modelSubDir, spec.tokenizer);

      updateProgress(38, `Đang tải model ${spec.base}…`);
      await downloadFileAtomic(`${HF_GGUF_BASE}/${spec.base}`, baseDst, spec.baseBytes, (r) => {
        updateProgress(38 + Math.round(r * 38), `Đang tải ${spec.base} (${Math.round(r * 100)}%)…`);
      });

      updateProgress(78, `Đang tải tokenizer ${spec.tokenizer}…`);
      await downloadFileAtomic(`${HF_GGUF_BASE}/${spec.tokenizer}`, tokDst, spec.tokenizerBytes, (r) => {
        updateProgress(78 + Math.round(r * 20), `Đang tải ${spec.tokenizer} (${Math.round(r * 100)}%)…`);
      });

      Object.assign(INSTALL_JOB, {
        installing: false,
        installPercent: 100,
        installStep: `Đã sẵn sàng VoiceStudio ${q} ✓`,
        installError: '',
      });
    } catch (err) {
      Object.assign(INSTALL_JOB, {
        installing: false,
        installError: err.message || 'Lỗi cài đặt VoiceStudio',
        installStep: `Lỗi: ${err.message}`,
      });
    }
  })();

  return getVoiceStudioStatus(dataDir, q);
}

function splitVietnameseSentences(text, maxChars = 220) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  if (clean.length <= maxChars) return [clean];

  const rawParts = clean.split(/(?<=[.!?;…])\s+/);
  const chunks = [];
  let buf = '';
  for (const part of rawParts) {
    if (!part) continue;
    if ((buf ? `${buf} ${part}` : part).length <= maxChars) {
      buf = buf ? `${buf} ${part}` : part;
    } else {
      if (buf) chunks.push(buf);
      if (part.length <= maxChars) {
        buf = part;
      } else {
        const subParts = part.split(/(?<=,)\s+/);
        let subBuf = '';
        for (const sp of subParts) {
          if ((subBuf ? `${subBuf} ${sp}` : sp).length <= maxChars) {
            subBuf = subBuf ? `${subBuf} ${sp}` : sp;
          } else {
            if (subBuf) chunks.push(subBuf);
            subBuf = sp;
          }
        }
        buf = subBuf;
      }
    }
  }
  if (buf) chunks.push(buf);
  return chunks.length ? chunks : [clean];
}

function spawnOmniVoiceCli(binaryPath, binDir, args, stdinText, useCpu = false, timeoutMs = 240000, onProgress = null) {
  return new Promise((resolve, reject) => {
    if (vsCancelled) {
      reject(new Error('Đã hủy xuất video theo yêu cầu.'));
      return;
    }
    const env = { ...process.env };
    if (useCpu) {
      env.GGML_BACKEND = 'CPU';
    } else {
      delete env.GGML_BACKEND;
    }
    const proc = spawn(binaryPath, args, {
      cwd: binDir,
      env,
      shell: false,
      windowsHide: true,
    });
    ACTIVE_PROCS.add(proc);
    let stderr = '';
    let chunkCur = 1;
    let chunkTotal = 1;
    let stepCur = 0;
    let stepTotal = 12;

    const timer = setTimeout(() => {
      ACTIVE_PROCS.delete(proc);
      try { proc.kill('SIGKILL'); } catch {}
      reject(new Error('VoiceStudio xử lý quá thời gian cho phép (timeout).'));
    }, timeoutMs);

    proc.stderr.on('data', (chunk) => {
      const txt = chunk.toString('utf8');
      stderr += txt;
      if (stderr.length > 32768) stderr = stderr.slice(-16384);
      if (onProgress) {
        const cm = txt.match(/\[TTS-Long\]\s+Chunk\s+(\d+)\/(\d+)/);
        if (cm) {
          chunkCur = Number(cm[1]) || 1;
          chunkTotal = Math.max(1, Number(cm[2]) || 1);
          stepCur = 0;
        }
        const sm = txt.match(/\[MaskGIT-Step\]\s+(\d+)\/(\d+)/g);
        if (sm && sm.length) {
          const last = sm[sm.length - 1].match(/(\d+)\/(\d+)/);
          if (last) {
            stepCur = Number(last[1]) || 0;
            stepTotal = Math.max(1, Number(last[2]) || 12);
          }
        }
        if (cm || sm) {
          const ratio = Math.min(0.96, ((chunkCur - 1) + (stepCur / stepTotal)) / chunkTotal);
          onProgress({ chunkCur, chunkTotal, stepCur, stepTotal, ratio });
        }
      }
    });
    proc.on('error', (err) => {
      clearTimeout(timer);
      ACTIVE_PROCS.delete(proc);
      reject(err);
    });
    proc.on('exit', (code) => {
      clearTimeout(timer);
      ACTIVE_PROCS.delete(proc);
      if (vsCancelled) {
        reject(new Error('Đã hủy xuất video theo yêu cầu.'));
        return;
      }
      if (code === 0) {
        resolve({ code, stderr });
      } else {
        const tail = stderr.trim().split(/\r?\n/).slice(-5).join(' | ');
        const err = new Error(`OmniVoice CLI lỗi (mã ${code}): ${tail || 'không rõ nguyên nhân'}`);
        err.exitCode = code;
        err.stderr = stderr;
        reject(err);
      }
    });
    proc.stdin.end(String(stdinText || ''), 'utf8');
  });
}

async function tryExternalVoiceStudioApi({ baseUrl, text, refAudioPath, refText, outWav, speed, runFfmpeg }) {
  const url = String(baseUrl || '').trim().replace(/\/+$/, '');
  if (!url) return null;
  const hRes = await fetch(`${url}/health`, { signal: AbortSignal.timeout(2500) });
  if (!hRes.ok) return null;

  const form = new FormData();
  form.append('text', text);
  form.append('language', 'vi');
  if (refAudioPath && fs.existsSync(refAudioPath)) {
    form.append('ref_audio', new Blob([fs.readFileSync(refAudioPath)], { type: 'audio/wav' }), 'ref.wav');
  }
  if (refText) form.append('ref_text', refText);

  const res = await fetch(`${url}/generate`, {
    method: 'POST',
    body: form,
    signal: AbortSignal.timeout(90000),
  });
  if (!res.ok) return null;
  const tmpRaw = `${outWav}.api.wav`;
  fs.writeFileSync(tmpRaw, Buffer.from(await res.arrayBuffer()));
  await finalizeStudioWav(tmpRaw, outWav, speed, runFfmpeg);
  try { fs.rmSync(tmpRaw, { force: true }); } catch {}
  return { wavPath: outWav, engine: 'VoiceStudio HTTP API', quant: 'api', backendUsed: 'http' };
}

async function finalizeStudioWav(rawAudioPath, outWav, speed, runFfmpeg) {
  const spd = Math.max(0.75, Math.min(1.35, Number(speed || 1.0)));
  const atempo = Math.abs(spd - 1.0) > 0.02 ? `atempo=${spd.toFixed(3)},` : '';
  fs.mkdirSync(path.dirname(outWav), { recursive: true });
  await runFfmpeg([
    '-i', rawAudioPath,
    '-f', 'lavfi', '-i', 'anoisesrc=color=pink:r=48000:d=300:amplitude=0.00025',
    '-filter_complex', `[0:a]${atempo}highpass=f=60,alimiter=limit=0.96,loudnorm=I=-14:TP=-1.0:LRA=11,aformat=sample_rates=48000:channel_layouts=stereo[v];[1:a]lowpass=f=680,pan=stereo|c0=c0|c1=c0[air];[v][air]amix=inputs=2:duration=first:dropout_transition=0:normalize=0[out]`,
    '-map', '[out]',
    '-ar', '48000',
    '-ac', '2',
    '-c:a', 'pcm_s16le',
    outWav,
  ]);
  return outWav;
}

export async function synthesizeVoiceStudioLocal({
  text,
  refAudioPath,
  refText = '',
  quant = 'Q4_K_M',
  device = 'auto',
  speed = 1.0,
  steps = 8,
  voicestudioUrl = '',
  outWav,
  dataDir,
  runFfmpeg,
  onProgress = null,
}) {
  if (!refAudioPath || !fs.existsSync(refAudioPath)) {
    throw new Error('Chưa có mẫu giọng thật (10–30s). Hãy thu âm hoặc tải file ghi âm mẫu lên ở Tab 01.');
  }
  const spokenText = String(text || '').replace(/\s+/g, ' ').trim();
  if (!spokenText) throw new Error('Lời thoại trống.');

  if (voicestudioUrl) {
    try {
      const apiRes = await tryExternalVoiceStudioApi({
        baseUrl: voicestudioUrl,
        text: spokenText,
        refAudioPath,
        refText,
        outWav,
        speed,
        runFfmpeg,
      });
      if (apiRes) return apiRes;
    } catch {
      // fall through to bundled OmniVoice GGUF binary
    }
  }

  const paths = getVoiceStudioPaths(dataDir);
  const reqQuant = VOICESTUDIO_QUANTS[quant] ? quant : 'Q4_K_M';
  const activeQuant = paths.quantPairs[reqQuant] ? reqQuant : paths.availableQuants[0];
  const pair = activeQuant ? paths.quantPairs[activeQuant] : null;

  if (!paths.binaryPath || !pair) {
    throw new Error(
      `Chưa cài lõi VoiceStudio (${reqQuant}). Hãy bấm nút "Tải & Cài lõi VoiceStudio (~659 MB)" ngay trong mục Giọng đọc để tái tạo giọng miễn phí không giới hạn.`,
    );
  }

  const asciiTmpBase = path.join(paths.rootDir, 'tmp');
  fs.mkdirSync(asciiTmpBase, { recursive: true });
  const workDir = path.join(asciiTmpBase, `vs-${crypto.randomBytes(4).toString('hex')}`);
  fs.mkdirSync(workDir, { recursive: true });

  try {
    const refWav = path.join(workDir, 'ref.wav');
    const cleanRefTxt = String(refText || '').replace(/\s+/g, ' ').trim();
    const maxRefSec = cleanRefTxt ? '7.5' : '4.5';
    await runFfmpeg([
      '-i', refAudioPath,
      '-t', maxRefSec,
      '-af', 'silenceremove=start_periods=1:start_silence=0.08:start_threshold=-40dB,highpass=f=75,loudnorm=I=-16:TP=-1.5:LRA=10',
      '-ar', '24000',
      '-ac', '1',
      '-c:a', 'pcm_s16le',
      refWav,
    ]);

    const refTxtPath = path.join(workDir, 'ref.txt');
    const effectiveRefTxt = cleanRefTxt || 'Xin chào các bạn, đây là giọng đọc tự nhiên của tôi.';
    fs.writeFileSync(refTxtPath, effectiveRefTxt, 'utf8');

    const rawOut = path.join(workDir, 'raw.wav');
    let useCpu = device === 'cpu' || gpuFallbackCpu;
    const numSteps = Math.max(6, Math.min(32, Number(steps || 8)));
    const args = [
      '--model', pair.basePath,
      '--codec', pair.tokPath,
      '--lang', 'Vietnamese',
      '--steps', String(numSteps),
      '--chunk-duration', '14',
      '--chunk-threshold', '20',
      '--ref-wav', refWav,
      '--ref-text', refTxtPath,
      '-o', rawOut,
    ];

    try {
      await spawnOmniVoiceCli(paths.binaryPath, paths.binDir, args, spokenText, useCpu, 240000, onProgress);
    } catch (err) {
      if (vsCancelled) throw err;
      const isGpuCrash =
        !useCpu &&
        device !== 'cpu' &&
        (err.exitCode === 3221225477 || err.exitCode === -1073741819 || /vulkan|vk_|ggml_vulkan/i.test(err.stderr || ''));
      if (isGpuCrash) {
        gpuFallbackCpu = true;
        useCpu = true;
        await spawnOmniVoiceCli(paths.binaryPath, paths.binDir, args, spokenText, true, 240000, onProgress);
      } else {
        throw err;
      }
    }
    if (!fs.existsSync(rawOut) || fs.statSync(rawOut).size < 1024) {
      throw new Error('VoiceStudio không tạo được file âm thanh đầu ra.');
    }

    if (onProgress) onProgress({ chunkCur: 1, chunkTotal: 1, stepCur: numSteps, stepTotal: numSteps, ratio: 0.98, mastering: true });
    fs.mkdirSync(path.dirname(outWav), { recursive: true });
    await finalizeStudioWav(rawOut, outWav, speed, runFfmpeg);
    return {
      wavPath: outWav,
      engine: 'VoiceStudio OmniVoice GGUF',
      quant: activeQuant,
      backendUsed: useCpu ? 'CPU' : 'Vulkan GPU',
    };
  } finally {
    fs.rmSync(workDir, { recursive: true, force: true });
  }
}

function findRiffWaveHeader(buf, startIdx = 0) {
  for (let i = Math.max(0, startIdx); i <= buf.length - 12; i += 1) {
    if (
      buf[i] === 0x52 && buf[i + 1] === 0x49 && buf[i + 2] === 0x46 && buf[i + 3] === 0x46 &&
      buf[i + 8] === 0x57 && buf[i + 9] === 0x41 && buf[i + 10] === 0x56 && buf[i + 11] === 0x45
    ) {
      return i;
    }
  }
  return -1;
}

function spawnOmniVoiceStreamBatch({
  binaryPath,
  binDir,
  args,
  items,
  useCpu,
  speed,
  workDir,
  runFfmpeg,
  onProgress,
  onItemDone,
}) {
  return new Promise((resolve, reject) => {
    if (vsCancelled) {
      reject(new Error('Đã hủy xuất video theo yêu cầu.'));
      return;
    }
    const env = { ...process.env };
    if (useCpu) env.GGML_BACKEND = 'CPU';
    else delete env.GGML_BACKEND;

    const proc = spawn(binaryPath, args, {
      cwd: binDir,
      env,
      shell: false,
      windowsHide: true,
    });
    ACTIVE_PROCS.add(proc);

    let stderr = '';
    let streamBuf = Buffer.alloc(0);
    let itemCursor = 0;
    let chunkCur = 1;
    let chunkTotal = 1;
    let stepCur = 0;
    let stepTotal = 8;
    let finalizeChain = Promise.resolve();
    let settled = false;

    const queueFinalizeSlice = (rawSlice, idx) => {
      const item = items[idx];
      if (!item || rawSlice.length < 48) return;
      const wavBuf = Buffer.from(rawSlice);
      wavBuf.writeUInt32LE(wavBuf.length - 8, 4);
      wavBuf.writeUInt32LE(wavBuf.length - 44, 40);
      const rawWav = path.join(workDir, `batch-raw-${idx}.wav`);
      fs.writeFileSync(rawWav, wavBuf);

      finalizeChain = finalizeChain.then(async () => {
        if (vsCancelled) return;
        await finalizeStudioWav(rawWav, item.outWav, speed, runFfmpeg);
        if (item.cacheWav) {
          try {
            fs.mkdirSync(path.dirname(item.cacheWav), { recursive: true });
            fs.copyFileSync(item.outWav, item.cacheWav);
          } catch {
            // ignore cache error
          }
        }
        if (onItemDone) await onItemDone(item);
      });
    };

    const drainCompletedHeaders = (flushAll = false) => {
      let firstOff = findRiffWaveHeader(streamBuf, 0);
      if (firstOff < 0) return;
      if (firstOff > 0) streamBuf = streamBuf.subarray(firstOff);

      while (true) {
        const nextOff = findRiffWaveHeader(streamBuf, 12);
        if (nextOff < 0) break;
        const slice = streamBuf.subarray(0, nextOff);
        streamBuf = streamBuf.subarray(nextOff);
        const idx = itemCursor;
        itemCursor += 1;
        queueFinalizeSlice(slice, idx);
      }

      if (flushAll && streamBuf.length >= 48 && itemCursor < items.length) {
        const slice = streamBuf;
        streamBuf = Buffer.alloc(0);
        const idx = itemCursor;
        itemCursor += 1;
        queueFinalizeSlice(slice, idx);
      }
    };

    proc.stdout.on('data', (chunk) => {
      streamBuf = streamBuf.length ? Buffer.concat([streamBuf, chunk]) : Buffer.from(chunk);
      drainCompletedHeaders(false);
    });

    proc.stderr.on('data', (chunk) => {
      const txt = chunk.toString('utf8');
      stderr += txt;
      if (stderr.length > 32768) stderr = stderr.slice(-16384);
      if (onProgress) {
        const cm = txt.match(/\[TTS-Long\]\s+Chunk\s+(\d+)\/(\d+)/);
        if (cm) {
          chunkCur = Number(cm[1]) || 1;
          chunkTotal = Math.max(1, Number(cm[2]) || 1);
          stepCur = 0;
        }
        const sm = txt.match(/\[MaskGIT-Step\]\s+(\d+)\/(\d+)/g);
        if (sm && sm.length) {
          const last = sm[sm.length - 1].match(/(\d+)\/(\d+)/);
          if (last) {
            stepCur = Number(last[1]) || 0;
            stepTotal = Math.max(1, Number(last[2]) || 8);
          }
        }
        if (/\[TTS-Stream\]\s+Done/.test(txt)) {
          chunkCur = 1;
          chunkTotal = 1;
          stepCur = stepTotal;
        }
        if (cm || sm) {
          const itemFrac = ((chunkCur - 1) + (stepCur / stepTotal)) / chunkTotal;
          const curIdx = Math.min(items.length - 1, itemCursor);
          const ratio = Math.min(0.99, (curIdx + itemFrac) / Math.max(1, items.length));
          onProgress({
            itemIdx: curIdx + 1,
            itemTotal: items.length,
            chunkCur,
            chunkTotal,
            stepCur,
            stepTotal,
            ratio,
          });
        }
      }
    });

    proc.on('error', (err) => {
      ACTIVE_PROCS.delete(proc);
      if (!settled) {
        settled = true;
        reject(err);
      }
    });

    proc.on('exit', async (code) => {
      ACTIVE_PROCS.delete(proc);
      if (settled) return;
      settled = true;
      if (vsCancelled) {
        reject(new Error('Đã hủy xuất video theo yêu cầu.'));
        return;
      }
      if (code === 0) {
        try {
          drainCompletedHeaders(true);
          await finalizeChain;
          resolve({ produced: itemCursor, stderr });
        } catch (err) {
          reject(err);
        }
      } else {
        const tail = stderr.trim().split(/\r?\n/).slice(-5).join(' | ');
        const err = new Error(`OmniVoice Batch lỗi (mã ${code}): ${tail || 'không rõ nguyên nhân'}`);
        err.exitCode = code;
        err.stderr = stderr;
        err.produced = itemCursor;
        reject(err);
      }
    });

    const inputPayload = `${items.map((it) => String(it.text || '').replace(/\s+/g, ' ').trim()).join('\n')}\n`;
    proc.stdin.end(inputPayload, 'utf8');
  });
}

export async function synthesizeVoiceStudioBatch({
  items = [],
  refAudioPath,
  refText = '',
  quant = 'Q4_K_M',
  device = 'auto',
  speed = 1.0,
  steps = 8,
  dataDir,
  runFfmpeg,
  onProgress = null,
  onItemDone = null,
}) {
  if (!items.length) return { count: 0 };
  if (!refAudioPath || !fs.existsSync(refAudioPath)) {
    throw new Error('Chưa có mẫu giọng thật (10–30s). Hãy thu âm hoặc tải file ghi âm mẫu lên ở Tab 01.');
  }

  const paths = getVoiceStudioPaths(dataDir);
  const reqQuant = VOICESTUDIO_QUANTS[quant] ? quant : 'Q4_K_M';
  const activeQuant = paths.quantPairs[reqQuant] ? reqQuant : paths.availableQuants[0];
  const pair = activeQuant ? paths.quantPairs[activeQuant] : null;
  if (!paths.binaryPath || !pair) {
    throw new Error(
      `Chưa cài lõi VoiceStudio (${reqQuant}). Hãy bấm nút "Tải & Cài lõi VoiceStudio (~659 MB)" ngay trong mục Giọng đọc để tái tạo giọng miễn phí không giới hạn.`,
    );
  }

  const asciiTmpBase = path.join(paths.rootDir, 'tmp');
  fs.mkdirSync(asciiTmpBase, { recursive: true });
  const workDir = path.join(asciiTmpBase, `vs-batch-${crypto.randomBytes(4).toString('hex')}`);
  fs.mkdirSync(workDir, { recursive: true });

  try {
    const refWav = path.join(workDir, 'ref.wav');
    const cleanRefTxt = String(refText || '').replace(/\s+/g, ' ').trim();
    await runFfmpeg([
      '-i', refAudioPath,
      '-t', cleanRefTxt ? '7.5' : '4.5',
      '-af', 'silenceremove=start_periods=1:start_silence=0.08:start_threshold=-40dB,highpass=f=75,loudnorm=I=-16:TP=-1.5:LRA=10',
      '-ar', '24000',
      '-ac', '1',
      '-c:a', 'pcm_s16le',
      refWav,
    ]);
    const refTxtPath = path.join(workDir, 'ref.txt');
    fs.writeFileSync(refTxtPath, cleanRefTxt || 'Xin chào các bạn, đây là giọng đọc tự nhiên của tôi.', 'utf8');

    const numSteps = Math.max(6, Math.min(32, Number(steps || 8)));
    const args = [
      '--model', pair.basePath,
      '--codec', pair.tokPath,
      '--lang', 'Vietnamese',
      '--steps', String(numSteps),
      '--chunk-duration', '14',
      '--chunk-threshold', '20',
      '--ref-wav', refWav,
      '--ref-text', refTxtPath,
      '--stream-by-line',
      '-o', '-',
    ];

    let useCpu = device === 'cpu' || gpuFallbackCpu;
    try {
      await spawnOmniVoiceStreamBatch({
        binaryPath: paths.binaryPath,
        binDir: paths.binDir,
        args,
        items,
        useCpu,
        speed,
        workDir,
        runFfmpeg,
        onProgress,
        onItemDone,
      });
    } catch (err) {
      if (vsCancelled) throw err;
      const isGpuCrash =
        !useCpu &&
        device !== 'cpu' &&
        (err.exitCode === 3221225477 || err.exitCode === -1073741819 || /vulkan|vk_|ggml_vulkan/i.test(err.stderr || ''));
      if (isGpuCrash) {
        gpuFallbackCpu = true;
        useCpu = true;
        const remaining = items.slice(err.produced || 0);
        if (remaining.length) {
          await spawnOmniVoiceStreamBatch({
            binaryPath: paths.binaryPath,
            binDir: paths.binDir,
            args,
            items: remaining,
            useCpu: true,
            speed,
            workDir,
            runFfmpeg,
            onProgress,
            onItemDone,
          });
        }
      } else {
        throw err;
      }
    }
    return { count: items.length, quant: activeQuant, backendUsed: useCpu ? 'CPU' : 'Vulkan GPU' };
  } finally {
    fs.rmSync(workDir, { recursive: true, force: true });
  }
}
