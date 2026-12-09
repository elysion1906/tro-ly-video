import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const VIENEU_PRESET_VOICES = [
  'Thiện Minh',
  'Thiền Tâm Đức',
  'Hải Đăng',
  'Quang Sơn',
  'Trúc Ly',
  'Mai Anh',
  'Thùy Dung',
  'Ngọc Huyền',
  'Ngọc Trân',
];

const UPLOAD_CACHE = new Map(); // key -> { remotePath, ts }

function gradioHeaders(hfToken = '') {
  const h = {};
  const tok = String(hfToken || '').trim();
  if (tok) h.Authorization = `Bearer ${tok}`;
  return h;
}

async function gradioUpload(baseUrl, filePath, hfToken = '', timeoutMs = 45000) {
  const buf = fs.readFileSync(filePath);
  const hash = crypto.createHash('sha1').update(buf).digest('hex').slice(0, 16);
  const key = `${baseUrl}|${hash}`;
  const cached = UPLOAD_CACHE.get(key);
  if (cached && (Date.now() - cached.ts) < 15 * 60 * 1000) {
    return cached.remotePath;
  }

  const form = new FormData();
  form.append('files', new Blob([buf], { type: 'audio/wav' }), path.basename(filePath));
  const res = await fetch(`${baseUrl.replace(/\/+$/, '')}/gradio_api/upload`, {
    method: 'POST',
    headers: gradioHeaders(hfToken),
    body: form,
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new Error(`Upload HTTP ${res.status}`);
  const arr = await res.json();
  const remotePath = Array.isArray(arr) ? arr[0] : arr?.path;
  if (!remotePath) throw new Error('Không nhận được đường dẫn upload từ GPU.');
  UPLOAD_CACHE.set(key, { remotePath, ts: Date.now() });
  return remotePath;
}

async function gradioCall(baseUrl, apiName, data, hfToken = '', timeoutMs = 90000) {
  const base = baseUrl.replace(/\/+$/, '');
  const ep = apiName.replace(/^\//, '');
  const res = await fetch(`${base}/gradio_api/call/${ep}`, {
    method: 'POST',
    headers: { ...gradioHeaders(hfToken), 'Content-Type': 'application/json' },
    body: JSON.stringify({ data }),
    signal: AbortSignal.timeout(25000),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(`Gradio call HTTP ${res.status}: ${detail.slice(0, 200)}`);
  }
  const { event_id: eventId } = await res.json();
  if (!eventId) throw new Error('Không nhận được event_id từ Gradio.');

  const sseRes = await fetch(`${base}/gradio_api/call/${ep}/${eventId}`, {
    headers: gradioHeaders(hfToken),
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!sseRes.ok) throw new Error(`Gradio SSE HTTP ${sseRes.status}`);
  const txt = await sseRes.text();
  const lines = txt.split(/\r?\n/);
  for (let i = 0; i < lines.length; i += 1) {
    if (lines[i].startsWith('event: error')) {
      const errData = lines.slice(i + 1).find((l) => l.startsWith('data: ')) || '';
      throw new Error(`GPU báo lỗi: ${errData.slice(6, 220) || 'Quota hoặc hàng đợi bận'}`);
    }
    if (lines[i].startsWith('event: complete')) {
      const dLine = lines.slice(i + 1).find((l) => l.startsWith('data: '));
      if (dLine) return JSON.parse(dLine.slice(6));
    }
  }
  throw new Error(`Phản hồi SSE không hợp lệ: ${txt.slice(0, 200)}`);
}

async function downloadGradioAudio(baseUrl, item, dstPath, hfToken = '') {
  let url = '';
  if (item && typeof item === 'object') {
    url = item.url || (item.path ? `${baseUrl.replace(/\/+$/, '')}/gradio_api/file=${item.path}` : '');
  } else if (typeof item === 'string') {
    url = item.startsWith('http') ? item : `${baseUrl.replace(/\/+$/, '')}/gradio_api/file=${item}`;
  }
  if (!url) throw new Error('Server GPU không trả về file âm thanh.');
  const res = await fetch(url, {
    headers: gradioHeaders(hfToken),
    signal: AbortSignal.timeout(45000),
  });
  if (!res.ok) throw new Error(`Tải audio lỗi HTTP ${res.status}`);
  fs.writeFileSync(dstPath, Buffer.from(await res.arrayBuffer()));
  return dstPath;
}

export async function prepareConditionedRefWav(srcAudioPath, outWav, maxSec, runFfmpeg) {
  fs.mkdirSync(path.dirname(outWav), { recursive: true });
  await runFfmpeg([
    '-i', srcAudioPath,
    '-t', String(maxSec),
    '-af', 'silenceremove=start_periods=1:start_silence=0.08:start_threshold=-40dB,highpass=f=75,equalizer=f=320:t=q:w=1.5:g=-1.5,equalizer=f=3200:t=q:w=1.3:g=1.3,loudnorm=I=-16:TP=-1.5:LRA=10',
    '-ar', '24000',
    '-ac', '1',
    '-c:a', 'pcm_s16le',
    outWav,
  ]);
  return outWav;
}

async function finalizeStudioWav(rawAudioPath, outWav, speed, runFfmpeg) {
  const spd = Math.max(0.75, Math.min(1.35, Number(speed || 1.0)));
  const atempo = Math.abs(spd - 1.0) > 0.02 ? `atempo=${spd.toFixed(3)},` : '';
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ttai-fin-'));
  try {
    const cleanWav = path.join(tmpDir, 'clean.wav');
    await runFfmpeg([
      '-i', rawAudioPath,
      '-af', `${atempo}highpass=f=60,alimiter=limit=0.96,loudnorm=I=-14:TP=-1.0:LRA=11`,
      '-ar', '48000',
      '-ac', '2',
      '-c:a', 'pcm_s16le',
      cleanWav,
    ]);
    await runFfmpeg([
      '-i', cleanWav,
      '-f', 'lavfi', '-i', 'anoisesrc=color=pink:r=48000:d=180:amplitude=0.00028',
      '-filter_complex', '[1:a]lowpass=f=680,pan=stereo|c0=c0|c1=c0[air];[0:a][air]amix=inputs=2:duration=first:dropout_transition=0:normalize=0[out]',
      '-map', '[out]',
      '-ar', '48000',
      '-ac', '2',
      '-c:a', 'pcm_s16le',
      outWav,
    ]);
    return outWav;
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

export async function synthesizeZeroKeyClone({
  text,
  refAudioPath,
  cloneStyle = 'vieneu_auto',
  presetVoice = 'Hải Đăng',
  speed = 1.0,
  hfToken = '',
  outWav,
  runFfmpeg,
  buildGuideWav = null,
}) {
  if (!refAudioPath || !fs.existsSync(refAudioPath)) {
    throw new Error('Chưa có mẫu giọng thật (10–30s). Hãy thu âm hoặc tải file ghi âm mẫu lên ở Tab 01.');
  }
  const spokenText = String(text || '').replace(/\s+/g, ' ').trim();
  if (!spokenText) throw new Error('Lời thoại trống.');

  const spaces = cloneStyle === 'seedvc_pro'
    ? [
        { kind: 'seedvc', label: 'Seed-VC Broadcaster', url: 'https://plachta-seed-vc.hf.space', maxSec: 12.0, timeout: 25000 },
        { kind: 'vieneu', label: 'VieNeu-v3-Turbo', url: 'https://pnnbao-ump-vieneu-tts-v3-turbo.hf.space', maxSec: 4.8, timeout: 22000 },
        { kind: 'f5', label: 'hynt-F5-TTS', url: 'https://hynt-f5-tts-vietnamese-100h.hf.space', maxSec: 7.2, timeout: 22000 },
      ]
    : [
        { kind: 'vieneu', label: 'VieNeu-v3-Turbo', url: 'https://pnnbao-ump-vieneu-tts-v3-turbo.hf.space', maxSec: 4.8, timeout: 22000 },
        { kind: 'f5', label: 'hynt-F5-TTS', url: 'https://hynt-f5-tts-vietnamese-100h.hf.space', maxSec: 7.2, timeout: 22000 },
        { kind: 'seedvc', label: 'Seed-VC Broadcaster', url: 'https://plachta-seed-vc.hf.space', maxSec: 12.0, timeout: 25000 },
      ];

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ttai-zclone-'));
  try {
    let lastErr = null;
    for (const sp of spaces) {
      try {
        const refWav = path.join(tmpDir, `ref-${sp.kind}.wav`);
        await prepareConditionedRefWav(refAudioPath, refWav, sp.maxSec, runFfmpeg);
        const refRemote = await gradioUpload(sp.url, refWav, hfToken);
        const refObj = { path: refRemote, meta: { _type: 'gradio.FileData' } };

        let outList;
        if (sp.kind === 'vieneu') {
          const validPreset = VIENEU_PRESET_VOICES.includes(presetVoice) ? presetVoice : 'Hải Đăng';
          outList = await gradioCall(
            sp.url,
            '/synthesize',
            [spokenText, validPreset, refObj, 0.75, 24, 0.94, 1.2, 300, 250],
            hfToken,
            sp.timeout,
          );
        } else if (sp.kind === 'f5') {
          const spd = Math.max(0.75, Math.min(1.3, Number(speed || 1.0)));
          outList = await gradioCall(
            sp.url,
            '/infer_tts',
            [refObj, spokenText, spd],
            hfToken,
            sp.timeout,
          );
        } else {
          if (typeof buildGuideWav !== 'function') throw new Error('Thiếu guide audio cho Seed-VC.');
          const guideWav = path.join(tmpDir, 'guide.wav');
          await buildGuideWav(spokenText, guideWav);
          const guideRemote = await gradioUpload(sp.url, guideWav, hfToken);
          const guideObj = { path: guideRemote, meta: { _type: 'gradio.FileData' } };
          outList = await gradioCall(
            sp.url,
            '/predict_1',
            [guideObj, refObj, 18, 1.0, 0.72, false, true, 0],
            hfToken,
            sp.timeout,
          );
        }

        const item = Array.isArray(outList) ? (outList[1] || outList[0]) : outList;
        const rawClip = path.join(tmpDir, `raw-${sp.kind}.wav`);
        await downloadGradioAudio(sp.url, item, rawClip, hfToken);
        fs.mkdirSync(path.dirname(outWav), { recursive: true });
        await finalizeStudioWav(rawClip, outWav, sp.kind === 'f5' ? 1.0 : speed, runFfmpeg);
        return { wavPath: outWav, engine: sp.label };
      } catch (err) {
        lastErr = err;
      }
    }
    throw new Error(`GPU miễn phí cho khách vãng lai đã hết lượt (${lastErr?.message || 'ZeroGPU quota'}). Hãy mở Cài đặt → dán HuggingFace Token miễn phí (huggingface.co/settings/tokens) để tái tạo giọng thật 48kHz cho cả video.`);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

export async function synthesizeVieneuPreset({
  text,
  presetVoice = 'Thiện Minh',
  speed = 1.0,
  hfToken = '',
  outWav,
  runFfmpeg,
}) {
  const spokenText = String(text || '').replace(/\s+/g, ' ').trim();
  if (!spokenText) throw new Error('Lời thoại trống.');
  const validPreset = VIENEU_PRESET_VOICES.includes(presetVoice) ? presetVoice : 'Thiện Minh';
  const baseUrl = 'https://pnnbao-ump-vieneu-tts-v3-turbo.hf.space';
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ttai-vpre-'));
  try {
    const outList = await gradioCall(
      baseUrl,
      '/synthesize',
      [spokenText, validPreset, null, 0.75, 24, 0.94, 1.2, 300, 250],
      hfToken,
      45000,
    );
    const rawClip = path.join(tmpDir, 'preset.wav');
    await downloadGradioAudio(baseUrl, Array.isArray(outList) ? outList[0] : outList, rawClip, hfToken);
    fs.mkdirSync(path.dirname(outWav), { recursive: true });
    await finalizeStudioWav(rawClip, outWav, speed, runFfmpeg);
    return { wavPath: outWav, voice: validPreset };
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}
