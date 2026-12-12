import crypto from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import {
  alignScriptToAudio,
  buildCaptionCues,
  cleanSpokenText,
  masterAudio,
  mixBgmAutoDuck,
  mixTransitionSfx,
  probeDuration,
  resolveFreeVoicePreset,
  runFfmpeg,
  synthesizeCloudTts,
  synthesizeEdgeTts,
} from './audio-engine.mjs';
import { findBrowserExecutable, findFfmpegPath, getOutputDirs, resolveDataDir } from './paths.mjs';
import { ASPECT_RATIOS, buildTemplateSlideHtml, resolveDimensions, wrapCustomHtmlForMotion } from './templates.mjs';
import { pathToFileURL } from 'node:url';

let _veTplCache = { mtime: 0, mod: null };
async function getVeTemplatesMod() {
  try {
    const p = path.join(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), 'templates.mjs');
    const mt = Math.round(fs.statSync(p).mtimeMs);
    if (_veTplCache.mod && _veTplCache.mtime === mt) return _veTplCache.mod;
    const mod = await import(`${pathToFileURL(p).href}?v=${mt}`);
    _veTplCache = { mtime: mt, mod };
    return mod;
  } catch {
    return { buildTemplateSlideHtml, wrapCustomHtmlForMotion };
  }
}
import {
  cancelVoiceStudio,
  getVoiceStudioStatus,
  resetVoiceStudioCancel,
  synthesizeVoiceStudioBatch,
} from './voicestudio-client.mjs';
import {
  cancelVieneuLocal,
  getVieneuLocalStatus,
  resetVieneuCancel,
} from './vieneu-local-client.mjs';

let cachedHwEncoder = null;
function detectHwH264Encoder() {
  if (cachedHwEncoder) return cachedHwEncoder;
  const ffmpeg = findFfmpegPath();
  const candidates = [
    { name: 'h264_nvenc', args: ['-c:v', 'h264_nvenc', '-preset', 'p1', '-cq', '23', '-pix_fmt', 'yuv420p'] },
    { name: 'h264_qsv', args: ['-c:v', 'h264_qsv', '-global_quality', '23', '-pix_fmt', 'yuv420p'] },
    { name: 'h264_amf', args: ['-c:v', 'h264_amf', '-quality', 'speed', '-pix_fmt', 'yuv420p'] },
  ];
  for (const cand of candidates) {
    try {
      const r = spawnSync(
        ffmpeg,
        ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'lavfi', '-i', 'color=c=black:s=640x360:d=0.2:r=12', ...cand.args, '-f', 'null', '-'],
        { windowsHide: true, timeout: 5000 },
      );
      if (r.status === 0) {
        cachedHwEncoder = cand;
        return cachedHwEncoder;
      }
    } catch {
      // ignore probe error
    }
  }
  cachedHwEncoder = { name: 'libx264', args: ['-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '22', '-pix_fmt', 'yuv420p'] };
  return cachedHwEncoder;
}

let cancelCurrentRender = false;
const activeFfmpegProcs = new Set();

const INSTANT_TRANSITIONS = ['none', 'dipblack'];
const AUTO_XFADES = ['smoothleft', 'zoomin', 'fadeblack', 'dissolve', 'smoothup', 'smoothright'];

const VALID_XFADES = new Set(['fade', 'fadeblack', 'smoothleft', 'smoothright', 'smoothup', 'smoothdown', 'dissolve', 'circleopen', 'zoomin', 'wipeleft', 'wiperight', 'radial', 'horzopen']);

function resolveXfade(tr, i) {
  const raw = String(tr || 'auto').toLowerCase();
  if (raw === 'auto') return AUTO_XFADES[i % AUTO_XFADES.length];
  if (raw === 'crossfade' || raw === 'none') return 'fade';
  if (raw === 'dipblack') return 'fadeblack';
  return VALID_XFADES.has(raw) ? raw : 'fade';
}

export function requestCancelRender() {
  cancelCurrentRender = true;
  cancelVoiceStudio();
  cancelVieneuLocal();
  for (const p of activeFfmpegProcs) {
    try { p.kill('SIGKILL'); } catch {}
  }
  activeFfmpegProcs.clear();
}

function checkCancelled() {
  if (cancelCurrentRender) throw new Error('Đã dừng xuất video theo yêu cầu.');
}

async function runPool(items, concurrency, fn) {
  const results = new Array(items.length);
  let nextIdx = 0;
  const worker = async () => {
    while (nextIdx < items.length) {
      checkCancelled();
      const idx = nextIdx++;
      results[idx] = await fn(items[idx], idx);
    }
  };
  await Promise.all(Array.from({ length: Math.min(concurrency, Math.max(1, items.length)) }, () => worker()));
  return results;
}

function formatAssTime(sec) {
  const s = Math.max(0, Number(sec || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = (s % 60).toFixed(2).padStart(5, '0');
  return `${h}:${String(m).padStart(2, '0')}:${r}`;
}

function writeAssFromCues(cues, assPath, width, height) {
  if (!cues?.length) return false;
  const isPortrait = height > width;
  const fontSz = Math.max(24, Math.floor(Math.min(width, height) / 24));
  const marginH = isPortrait ? 36 : 64;
  const marginV = isPortrait ? Math.max(54, Math.floor(height / 14)) : Math.max(26, Math.floor(height / 18));

  const lines = [
    '[Script Info]',
    'ScriptType: v4.00+',
    `PlayResX: ${width}`,
    `PlayResY: ${height}`,
    '',
    '[V4+ Styles]',
    'Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding',
    `Style: Default,Segoe UI,${fontSz},&H00FFFFFF,&H000000FF,&H00080A10,&H80000000,-1,0,0,0,100,100,0,0,1,2.2,2,2,${marginH},${marginH},${marginV},1`,
    '',
    '[Events]',
    'Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text',
  ];

  for (const c of cues) {
    lines.push(`Dialogue: 0,${formatAssTime(c.start)},${formatAssTime(c.end)},Default,,0,0,0,,${c.text}`);
  }
  fs.writeFileSync(assPath, lines.join('\n'), 'utf8');
  return true;
}

function inMotionWindow(t, dur) {
  if (t <= Math.min(dur, 2.8)) return true;
  const first = Math.min(0.65, dur * 0.11);
  const last = Math.max(first, Math.min(dur * 0.70, dur - 1.3));
  const step = (last - first) / 3;
  for (let k = 0; k < 4; k += 1) {
    const start = first + k * step;
    if (t >= start - 0.05 && t <= start + 0.60) return true;
  }
  return false;
}

async function renderMotionClipPipe({
  page,
  cdp,
  html,
  speechWav,
  outMkv,
  width,
  height,
  fps,
  duration,
  cues,
  smartDelta = false,
  fadeEnds = false,
  tplId = '',
  hwEncoder = null,
  onFrameProgress,
}) {
  const ffmpeg = findFfmpegPath();
  await page.setViewport({ width, height, deviceScaleFactor: 1 });
  await page.setContent(html, { waitUntil: 'load', timeout: 15000 });
  const stepStarts = await page.evaluate((durSec) => {
    window.__RENDER_MODE__ = true;
    if (typeof window.__seekTo === 'function') window.__seekTo(0, durSec, null);
    return Array.isArray(window.__ttStepStarts) ? window.__ttStepStarts : [];
  }, duration);

  const totalFrames = Math.max(fps, Math.ceil(duration * fps));
  const args = [
    '-hide_banner', '-loglevel', 'error', '-y',
    '-f', 'image2pipe', '-vcodec', 'mjpeg', '-framerate', String(fps), '-i', 'pipe:0',
    '-i', speechWav,
    '-shortest',
  ];
  if (fadeEnds) {
    const outSt = Math.max(0, duration - 0.26).toFixed(3);
    const aOutSt = Math.max(0, duration - 0.24).toFixed(3);
    args.push('-vf', `fade=t=in:st=0:d=0.22,fade=t=out:st=${outSt}:d=0.26`);
    args.push('-af', `afade=t=in:st=0:d=0.12,afade=t=out:st=${aOutSt}:d=0.24`);
  }
  const vCodecArgs = hwEncoder && hwEncoder.name !== 'libx264'
    ? hwEncoder.args
    : ['-c:v', 'libx264', '-preset', smartDelta ? 'ultrafast' : 'veryfast', '-crf', smartDelta ? '22' : '20', '-pix_fmt', 'yuv420p'];
  args.push(
    ...vCodecArgs,
    '-c:a', 'pcm_s16le', '-ar', '48000', '-ac', '2',
    outMkv,
  );

  const proc = spawn(ffmpeg, args, { windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'] });
  activeFfmpegProcs.add(proc);
  let stderr = '';
  let procExited = false;
  proc.stderr.on('data', (d) => { stderr += d.toString(); });
  proc.stdin.on('error', () => {});

  const exitPromise = new Promise((resolve, reject) => {
    proc.once('exit', (code) => {
      activeFfmpegProcs.delete(proc);
      procExited = true;
      if (code === 0) resolve();
      else reject(new Error(`FFmpeg pipe lỗi (${code}): ${stderr.slice(-300)}`));
    });
    proc.once('error', (err) => {
      activeFfmpegProcs.delete(proc);
      procExited = true;
      reject(err);
    });
  });

  const isContinuous = tplId === 'podcast-wave';
  let lastStateKey = '';
  let lastJpegBuf = null;

  try {
    for (let f = 0; f < totalFrames; f += 1) {
      checkCancelled();
      if (procExited || proc.exitCode !== null || proc.stdin.destroyed || proc.stdin.writableEnded) break;
      const t = f / fps;
      const cueIdx = cues.findIndex((c) => t >= c.start && t <= c.end);
      const activeCue = cueIdx >= 0 ? cues[cueIdx] : null;
      const activeWordIdx = activeCue?.words ? activeCue.words.findIndex((w) => t >= w.start && t <= w.end) : -1;

      let buf = null;
      if (smartDelta) {
        const inStepTransition = stepStarts.some((st) => t >= st - 0.25 && t <= st + 0.75);
        const isHeroMotion = isContinuous || inStepTransition || t <= Math.min(duration, 3.0) || t >= Math.max(0, duration - 1.0) || inMotionWindow(t, duration);
        const stateKey = isHeroMotion
          ? `m:${f}`
          : `g:${Math.floor(f / 2)}:${cueIdx}:${activeWordIdx}`;
        if (stateKey === lastStateKey && lastJpegBuf) {
          buf = lastJpegBuf;
        } else {
          lastStateKey = stateKey;
        }
      }

      if (!buf) {
        await page.evaluate((timeSec, durSec, cue) => {
          if (typeof window.__seekTo === 'function') {
            window.__seekTo(timeSec, durSec, cue);
          }
        }, t, duration, activeCue);

        const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: smartDelta ? 86 : 90 });
        buf = Buffer.from(data, 'base64');
        lastJpegBuf = buf;
      }

      if (procExited || proc.exitCode !== null || proc.stdin.destroyed) break;
      if (!proc.stdin.write(buf)) {
        await new Promise((resolve) => {
          const done = () => {
            proc.stdin.off('drain', done);
            proc.stdin.off('close', done);
            proc.off('exit', done);
            resolve();
          };
          proc.stdin.once('drain', done);
          proc.stdin.once('close', done);
          proc.once('exit', done);
        });
      }
      if (onFrameProgress && (f % Math.max(1, Math.floor(totalFrames / 6)) === 0)) {
        onFrameProgress(f / totalFrames);
      }
    }
    if (!proc.stdin.destroyed && !proc.stdin.writableEnded) {
      proc.stdin.end();
    }
    await exitPromise;
    return outMkv;
  } catch (err) {
    try { proc.kill('SIGKILL'); } catch {}
    throw err;
  }
}

async function renderFastClip({
  page,
  cdp,
  html,
  speechWav,
  outMkv,
  width,
  height,
  fps,
  duration,
  cues,
  showSubtitles,
  kenBurns,
  fadeEnds = false,
  workDir,
  idx,
  hwEncoder = null,
}) {
  checkCancelled();
  await page.setViewport({ width, height, deviceScaleFactor: 1 });
  await page.setContent(html, { waitUntil: 'load', timeout: 15000 });
  await page.evaluate((dur) => {
    window.__RENDER_MODE__ = true;
    if (typeof window.__seekTo === 'function') {
      window.__seekTo(Math.min(dur * 0.65, Math.max(3.5, dur * 0.5)), dur, null);
    }
  }, duration);

  const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
  const pngName = `slide-${String(idx).padStart(3, '0')}.png`;
  fs.writeFileSync(path.join(workDir, pngName), Buffer.from(data, 'base64'));

  const vf = [`scale=${width}:${height}:force_original_aspect_ratio=decrease,pad=${width}:${height}:(ow-iw)/2:(oh-ih)/2:color=#0D0F12`];
  if (kenBurns) {
    const frames = Math.max(fps, Math.round(duration * fps));
    vf.push('scale=trunc(iw*1.12/2)*2:trunc(ih*1.12/2)*2');
    vf.push(`zoompan=z='min(zoom+0.0004,1.05)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${frames}:s=${width}x${height}:fps=${fps}`);
  } else {
    vf.push(`fps=${fps}`);
  }

  if (showSubtitles && cues.length) {
    const assName = `sub-${String(idx).padStart(3, '0')}.ass`;
    if (writeAssFromCues(cues, path.join(workDir, assName), width, height)) {
      vf.push(`ass='${assName}'`);
    }
  }
  if (fadeEnds) {
    const outSt = Math.max(0, duration - 0.26).toFixed(3);
    vf.push(`fade=t=in:st=0:d=0.22,fade=t=out:st=${outSt}:d=0.26`);
  }
  vf.push('format=yuv420p');

  const ffArgs = [
    '-loop', '1', '-framerate', String(kenBurns ? fps : Math.min(10, fps)), '-t', duration.toFixed(3), '-i', pngName,
    '-i', path.basename(speechWav), '-shortest',
    '-vf', vf.join(','),
  ];
  if (fadeEnds) {
    const aOutSt = Math.max(0, duration - 0.24).toFixed(3);
    ffArgs.push('-af', `afade=t=in:st=0:d=0.12,afade=t=out:st=${aOutSt}:d=0.24`);
  }
  const vFastArgs = hwEncoder && hwEncoder.name !== 'libx264'
    ? hwEncoder.args
    : ['-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '21', ...(kenBurns ? [] : ['-tune', 'stillimage']), '-pix_fmt', 'yuv420p'];
  ffArgs.push(...vFastArgs, '-c:a', 'pcm_s16le', '-ar', '48000', '-ac', '2', path.basename(outMkv));

  await runFfmpeg(ffArgs, workDir);
  return outMkv;
}

export async function buildVideoMp4(project, provider, cfg, voiceProfile, outputMp4, progressCb = null) {
  cancelCurrentRender = false;
  resetVoiceStudioCancel();
  resetVieneuCancel();
  const scenes = project.scenes || [];
  if (!scenes.length) throw new Error('Chưa có phân cảnh nào để xuất video.');

  const report = (pct, stage, msg, curSlide = 0) => {
    if (progressCb) progressCb(Math.max(0, Math.min(100, Math.round(pct))), stage, msg, curSlide, scenes.length);
  };

  const resMode = project.resolution || '720p';
  const aspectRatio = project.aspectRatio || '16:9';
  const [width, height] = resolveDimensions(aspectRatio, resMode);
  const isPortrait = (ASPECT_RATIOS[aspectRatio] || ASPECT_RATIOS['16:9']).isPortrait;
  const stylePreset = project.stylePreset || 'documentary-stage';
  const visualTheme = project.visualTheme || 'none';
  const useTemplateOverride = Boolean(project.useTemplateOverride);
  const projTitle = project.title || 'BÀI GIẢNG VIDEO';
  const defaultTr = String(project.transition || 'auto').toLowerCase();
  const showSubs = project.showSubtitles !== false;
  const subtitleStyle = project.subtitleStyle || cfg.subtitleStyle || 'cinema';
  const kenBurns = project.kenBurns !== false;
  const renderMode = (project.renderMode || cfg.renderMode || 'smart').toLowerCase();
  const fps = renderMode === 'motion' && resMode === '1080p' ? 30 : 24;
  const bgmPreset = String(cfg.bgmPreset || 'documentary_warm');
  const ttsCacheDir = getOutputDirs().boNhoDemTts;

  let hwEncoder = detectHwH264Encoder();
  const modeLabel = renderMode === 'fast' ? 'Siêu tốc' : (renderMode === 'motion' ? 'Cinema' : 'Thông minh');
  const hwLabel = hwEncoder.name !== 'libx264' ? ` · ${hwEncoder.name.replace('h264_', '').toUpperCase()}` : '';
  report(2, 'init', `Đang chuẩn bị xuất ${scenes.length} cảnh (${aspectRatio} · ${width}×${height} · ${modeLabel}${hwLabel})…`, 0);

  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ttai-vid-'));
  let browser = null;

  try {
    const total = scenes.length;
    let audioDone = 0;
    let clipsDone = 0;

    const exePath = findBrowserExecutable();
    browser = await puppeteer.launch({
      executablePath: exePath,
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
        '--disable-renderer-backgrounding',
        '--disable-backgrounding-occluded-windows',
        '--disable-background-timer-throttling',
        '--hide-scrollbars',
      ],
    });
    const page = await browser.newPage();
    await page.evaluateOnNewDocument(() => { window.__RENDER_MODE__ = true; });
    const cdp = await page.createCDPSession();

    const useInstantFadeConcat = total === 1 || (
      INSTANT_TRANSITIONS.includes(defaultTr) &&
      scenes.slice(0, -1).every((sc) => {
        const tr = String(sc.transition || 'default').toLowerCase();
        return INSTANT_TRANSITIONS.includes(tr === 'default' ? defaultTr : tr);
      })
    );
    const fadeEnds = useInstantFadeConcat && defaultTr === 'dipblack' && total > 1;

    const prepared = new Array(total);
    let renderChain = Promise.resolve();

    const finalizeAndQueueClip = async (i, speechRaw, rawWords = []) => {
      const scene = scenes[i];
      const idx = i + 1;
      const speechClean = path.join(workDir, `speech-${String(idx).padStart(3, '0')}.wav`);
      await runFfmpeg([
        '-i', speechRaw,
        '-af', 'adelay=120|120,apad=pad_dur=0.28',
        '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le',
        speechClean,
      ]);

      const duration = Math.max(1.5, await probeDuration(speechClean));
      const shiftedWords = rawWords.map((w) => ({
        text: w.text,
        start: Number((w.start + 0.12).toFixed(3)),
        end: Number((w.end + 0.12).toFixed(3)),
      }));
      const cues = buildCaptionCues(scene.script || '', duration, shiftedWords, isPortrait);
      const customHtml = (scene.htmlSlide || '').trim();
      const tplId = useTemplateOverride ? stylePreset : (scene.template || stylePreset);
      const forceTpl = Boolean(useTemplateOverride);
      const isLightTheme = ['vox_editorial', 'paper_dossier'].includes(String(visualTheme || '').toLowerCase());
      const { buildTemplateSlideHtml: liveBuildTpl, wrapCustomHtmlForMotion: liveWrapCustom } = await getVeTemplatesMod();
      const html = (customHtml && !forceTpl)
        ? liveWrapCustom(customHtml, aspectRatio, {
          cues,
          showSubtitles: showSubs,
          subtitleStyle,
          cameraMove: scene.cameraMove || 'auto',
          emphasisMode: scene.emphasisMode || 'spotlight',
          sceneIdx: idx,
          isLight: isLightTheme,
        })
        : liveBuildTpl({ ...scene, template: tplId }, total, tplId, aspectRatio, projTitle, { cues, showSubtitles: showSubs, subtitleStyle, visualTheme });

      const tr = String(scene.transition || 'default').toLowerCase();
      const item = {
        idx,
        tplId,
        speechClean,
        duration,
        cues,
        html,
        clipName: `clip-${String(idx).padStart(3, '0')}.mkv`,
        clipPath: path.join(workDir, `clip-${String(idx).padStart(3, '0')}.mkv`),
        transition: tr === 'default' ? defaultTr : tr,
      };
      prepared[i] = item;
      audioDone += 1;

      renderChain = renderChain.then(async () => {
        checkCancelled();
        const runClipWithEncoder = async (enc) => {
          if (renderMode === 'fast') {
            await renderFastClip({
              page, cdp, html: item.html, speechWav: item.speechClean, outMkv: item.clipPath,
              width, height, fps, duration: item.duration, cues: item.cues,
              showSubtitles: showSubs && subtitleStyle !== 'none', kenBurns, fadeEnds, workDir, idx: item.idx,
              hwEncoder: enc,
            });
          } else {
            await renderMotionClipPipe({
              page, cdp, html: item.html, speechWav: item.speechClean, outMkv: item.clipPath,
              width, height, fps, duration: item.duration, cues: item.cues,
              smartDelta: renderMode !== 'motion', fadeEnds, tplId: item.tplId, hwEncoder: enc,
              onFrameProgress: (frac) => {
                const overall = Math.min(86, 20 + ((clipsDone + frac * 0.9) / total) * 66);
                report(overall, 'clips', `Dựng cảnh ${item.idx}/${total}: ${Math.round(frac * 100)}%…`, item.idx);
              },
            });
          }
        };

        try {
          await runClipWithEncoder(hwEncoder);
        } catch (clipErr) {
          if (cancelCurrentRender || hwEncoder.name === 'libx264') throw clipErr;
          hwEncoder = { name: 'libx264', args: ['-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '22', '-pix_fmt', 'yuv420p'] };
          cachedHwEncoder = hwEncoder;
          await runClipWithEncoder(hwEncoder);
        }
        clipsDone += 1;
        report(20 + (clipsDone / total) * 66, 'clips', `Đã dựng xong ${clipsDone}/${total} cảnh…`, clipsDone);
      });
    };

    const useVoiceStudioBatch = provider === 'voicestudio_local';

    if (useVoiceStudioBatch) {
      const steps = Math.max(6, Math.min(32, Number(cfg.voicestudioSteps || 8)));
      const quant = cfg.voicestudioQuant || 'Q4_K_M';
      const device = cfg.voicestudioDevice || 'auto';
      const refPath = voiceProfile?.audioPath && fs.existsSync(voiceProfile.audioPath) ? voiceProfile.audioPath : '';
      const refText = voiceProfile?.referenceText || '';
      const refStat = refPath ? `${fs.statSync(refPath).size}:${path.basename(refPath)}` : '';
      const batchItems = [];

      for (let i = 0; i < total; i += 1) {
        checkCancelled();
        const scene = scenes[i];
        const idx = i + 1;
        const speechRaw = path.join(workDir, `speech-raw-${String(idx).padStart(3, '0')}.wav`);
        const recPath = scene.recordingPath;

        if (recPath && fs.existsSync(recPath)) {
          await masterAudio(recPath, speechRaw, {
            enhance: cfg.studioEnhance !== false,
            mastering: cfg.masteringPreset || 'youtube_energy',
            speed: Number(cfg.speed || 1.0),
            trimSilence: Boolean(cfg.trimSilence),
            paceMode: cfg.paceMode || 'normal',
            clarity: Number(cfg.voiceClarity || 0),
            warmth: Number(cfg.voiceWarmth || 0),
            pitchPct: Number(cfg.voicePitch || 0),
          });
          const aligned = await alignScriptToAudio(speechRaw, scene.script || '', cfg);
          await finalizeAndQueueClip(i, speechRaw, aligned.words);
        } else if (cleanSpokenText(scene.script || '')) {
          if (!refPath) {
            throw new Error('Chưa có mẫu giọng thật (10–30s). Hãy thu âm hoặc tải file ghi âm mẫu lên ở Tab 01 để VoiceStudio tái tạo giọng của bạn.');
          }
          const spoken = cleanSpokenText(scene.script || '');
          const cacheKey = crypto.createHash('sha256').update(JSON.stringify({
            v: 'vs3',
            spoken,
            quant,
            device,
            steps,
            speed: Number(cfg.speed || 1.0),
            refStat,
            refText,
          })).digest('hex').slice(0, 24);
          const cacheWav = path.join(ttsCacheDir, `${cacheKey}.wav`);
          if (fs.existsSync(cacheWav) && fs.statSync(cacheWav).size > 1024) {
            fs.copyFileSync(cacheWav, speechRaw);
            const aligned = await alignScriptToAudio(speechRaw, scene.script || '', cfg);
            await finalizeAndQueueClip(i, speechRaw, aligned.words);
          } else {
            batchItems.push({ index: i, idx, text: spoken, outWav: speechRaw, cacheWav, script: scene.script || '' });
          }
        } else {
          await runFfmpeg([
            '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo',
            '-t', '4', '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le',
            speechRaw,
          ]);
          await finalizeAndQueueClip(i, speechRaw, []);
        }
      }

      if (batchItems.length) {
        report(5, 'voice', `Đang nạp VoiceStudio 1 lần cho ${batchItems.length} cảnh (${steps} bước · ${hwLabel.trim() || 'CPU'})…`, 1);
        await synthesizeVoiceStudioBatch({
          items: batchItems,
          refAudioPath: refPath,
          refText,
          quant,
          device,
          speed: Number(cfg.speed || 1.0),
          steps,
          dataDir: resolveDataDir(),
          runFfmpeg,
          onProgress: (p) => {
            const pct = Math.min(25, 4 + (p.ratio || 0) * 21);
            report(pct, 'voice', `VoiceStudio cảnh ${p.itemIdx}/${p.itemTotal} · đoạn ${p.chunkCur}/${p.chunkTotal} (bước ${p.stepCur}/${p.stepTotal})…`, p.itemIdx);
          },
          onItemDone: async (it) => {
            const aligned = await alignScriptToAudio(it.outWav, it.script, cfg);
            await finalizeAndQueueClip(it.index, it.outWav, aligned.words);
          },
        });
      }
      await renderChain;
    } else {
      // Standard Stage 1 + Stage 2 pipeline for VieNeu / Edge / Cloud / Real Voice
      const lockSingleVoice = cfg.lockSingleVoice !== false;
      const allowSceneRec = ['real_voice', 'scene_record'].includes(provider) || !lockSingleVoice;
      if (['real_voice', 'scene_record'].includes(provider)) {
        const hasAnyRec = scenes.some((s) => s.recordingPath && fs.existsSync(s.recordingPath))
          || Boolean(state.fullVoicePath && fs.existsSync(state.fullVoicePath));
        if (!hasAnyRec) {
          throw new Error('Bạn đang chọn chế độ Giọng tải lên / Thu âm nhưng chưa có file giọng. Hãy tải file giọng ở tab Giọng & Nhạc, hoặc chuyển sang "⚡ Giọng AI Miễn Phí (12 giọng)".');
        }
        const missingNums = scenes.filter((s) => !(s.recordingPath && fs.existsSync(s.recordingPath)) && cleanSpokenText(s.script || '')).map((s) => s.number);
        if (lockSingleVoice && missingNums.length > 0) {
          throw new Error(`Đang bật Đồng bộ 1 giọng duy nhất: Cảnh ${missingNums.join(', ')} chưa có file thu âm nên không thể ghép lẫn giọng AI. Hãy thu đủ hoặc tắt khóa đồng bộ.`);
        }
      }

      const audioConcurrency = ['vieneu_local', 'vieneu_preset_local', 'gemini_tts'].includes(provider)
        ? 1
        : (['hf_clone', 'vieneu_preset'].includes(provider) ? 2 : 3);
      await runPool(scenes, audioConcurrency, async (scene, i) => {
        const idx = i + 1;
        const speechRaw = path.join(workDir, `speech-raw-${String(idx).padStart(3, '0')}.wav`);
        let rawWords = [];
        const recPath = scene.recordingPath;

        if (allowSceneRec && recPath && fs.existsSync(recPath)) {
          report(4 + (audioDone / total) * 18, 'voice', `Cảnh ${idx}/${total}: Xử lý giọng thật…`, idx);
          await masterAudio(recPath, speechRaw, {
            enhance: cfg.studioEnhance !== false,
            mastering: cfg.masteringPreset || 'youtube_energy',
            speed: Number(cfg.speed || 1.0),
            trimSilence: Boolean(cfg.trimSilence),
            paceMode: cfg.paceMode || 'normal',
            clarity: Number(cfg.voiceClarity || 0),
            warmth: Number(cfg.voiceWarmth || 0),
            pitchPct: Number(cfg.voicePitch || 0),
          });
          const aligned = await alignScriptToAudio(speechRaw, scene.script || '', cfg);
          rawWords = aligned.words;
        } else if (cleanSpokenText(scene.script || '')) {
          if (['edge_free', 'real_voice', 'scene_record', 'personal_studio', 'personal_pro_vc', 'narrator_48k', ''].includes(provider)) {
            report(4 + (audioDone / total) * 18, 'voice', `Cảnh ${idx}/${total}: Đang tạo giọng AI…`, idx);
            const fv = resolveFreeVoicePreset(cfg.freeVoiceId || cfg.edgeVoice);
            const edgeRes = await synthesizeEdgeTts(scene.script, {
              voice: cfg.edgeVoice || fv.edgeVoice || 'vi-VN-NamMinhNeural',
              speed: Number(cfg.speed ?? fv.speed ?? 1.0),
              pitch: Number(cfg.edgePitch ?? fv.edgePitch ?? 0),
              extraPitchPct: Number((cfg.voicePitch ?? fv.pitchPct ?? 0) - (fv.pitchPct ?? 0)),
              enhance: cfg.studioEnhance !== false,
              mastering: cfg.masteringPreset || fv.mastering || 'natural_human',
              paceMode: cfg.paceMode || fv.paceMode || 'normal',
              clarity: Number(cfg.voiceClarity ?? 0),
              warmth: Number(cfg.voiceWarmth ?? 0),
              pitchPct: Number(cfg.voicePitch ?? fv.pitchPct ?? 0),
              cacheDir: ttsCacheDir,
              prosodyOverrides: scene.prosodyOverrides || null,
            }, speechRaw);
            rawWords = edgeRes.words;
          } else {
            const label = provider === 'vieneu_local'
              ? 'Giọng Thật 48kHz'
              : (provider === 'vieneu_preset_local'
                ? 'Phát Thanh Viên 48kHz'
                : (provider === 'gemini_tts' ? `Giọng Diễn Xuất AI · ${cfg.geminiVoice || 'Orus'}` : provider));
            report(4 + (audioDone / total) * 18, 'voice', `Cảnh ${idx}/${total}: Đang tạo giọng (${label})…`, idx);
            await synthesizeCloudTts(
              provider,
              scene.script,
              cfg,
              voiceProfile,
              speechRaw,
              (msg) => {
                if (typeof msg === 'string' && msg.trim()) {
                  report(4 + (audioDone / total) * 18, 'voice', `Cảnh ${idx}/${total}: ${msg}`, idx);
                }
              },
              scene.prosodyOverrides || null,
            );
            const aligned = await alignScriptToAudio(speechRaw, scene.script || '', cfg);
            rawWords = aligned.words;
          }
        } else {
          await runFfmpeg([
            '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo',
            '-t', '4', '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le',
            speechRaw,
          ]);
        }

        await finalizeAndQueueClip(i, speechRaw, rawWords);
        report(4 + (audioDone / total) * 18, 'voice', `Xong giọng đọc ${audioDone}/${total} cảnh…`, audioDone);
      });
      await renderChain;
    }

    await browser.close();
    browser = null;
    checkCancelled();

    fs.mkdirSync(path.dirname(outputMp4), { recursive: true });
    const mergedDry = path.join(workDir, 'merged_dry.mkv');
    report(88, 'merge', 'Đang ghép cảnh siêu tốc…', total);

    const clips = prepared.map((p) => p.clipName);
    const transitions = prepared.map((p) => p.transition);
    const cutTimesSec = [];

    if (useInstantFadeConcat) {
      let acc = 0;
      for (let i = 0; i < prepared.length - 1; i += 1) {
        acc += Number(prepared[i].duration || 0);
        cutTimesSec.push(acc);
      }
      const manifest = path.join(workDir, 'concat.txt');
      fs.writeFileSync(manifest, clips.map((c) => `file '${c}'\n`).join(''), 'ascii');
      await runFfmpeg(['-f', 'concat', '-safe', '1', '-i', 'concat.txt', '-c', 'copy', 'merged_dry.mkv'], workDir);
    } else {
      const xfadeDur = 0.55;
      const padDur = 0.35;
      const padded = [];
      report(88, 'merge', 'Đang tạo chuyển cảnh hòa trộn điện ảnh…', total);
      for (let i = 0; i < clips.length; i += 1) {
        checkCancelled();
        if (i < clips.length - 1) {
          const pName = `pad-${String(i + 1).padStart(3, '0')}.mkv`;
          await runFfmpeg([
            '-i', clips[i],
            '-vf', `tpad=stop_mode=clone:stop_duration=${padDur}`,
            '-af', `apad=pad_dur=${padDur}`,
            ...hwEncoder.args,
            '-c:a', 'pcm_s16le', '-ar', '48000', '-ac', '2',
            pName,
          ], workDir);
          padded.push(pName);
        } else {
          padded.push(clips[i]);
        }
      }

      const durations = [];
      for (const p of padded) {
        durations.push(await probeDuration(path.join(workDir, p)));
      }
      const minClipDur = Math.min(...durations);
      const safeXfade = Math.min(xfadeDur, Math.max(0.15, minClipDur * 0.35));

      const inputs = padded.flatMap((c) => ['-i', c]);
      const filters = padded.map((_, i) => `[${i}:v]fps=${fps},settb=AVTB,format=yuv420p[n${i}]`);
      let vPrev = '[n0]';
      let aPrev = '[0:a]';
      let offset = 0;
      for (let i = 0; i < padded.length - 1; i += 1) {
        const tr = resolveXfade(transitions[i] === 'none' ? 'fade' : transitions[i], i);
        offset += Math.max(0.5, durations[i] - safeXfade);
        cutTimesSec.push(offset);
        const vOut = i < padded.length - 2 ? `[v${i}]` : '[vout]';
        const aOut = i < padded.length - 2 ? `[a${i}]` : '[aout]';
        filters.push(`${vPrev}[n${i + 1}]xfade=transition=${tr}:duration=${safeXfade.toFixed(3)}:offset=${offset.toFixed(3)}${vOut}`);
        filters.push(`${aPrev}[${i + 1}:a]acrossfade=d=${safeXfade.toFixed(3)}${aOut}`);
        vPrev = vOut;
        aPrev = aOut;
      }

      await runFfmpeg([
        ...inputs,
        '-filter_complex', filters.join(';'),
        '-map', '[vout]', '-map', '[aout]',
        ...hwEncoder.args,
        '-c:a', 'pcm_s16le', '-ar', '48000', '-ac', '2',
        'merged_dry.mkv',
      ], workDir);
    }

    checkCancelled();
    report(94, 'bgm', 'Đang hòa âm nhạc nền & đóng gói MP4…', total);
    const hasBgm = !['none', '', 'off'].includes(bgmPreset.toLowerCase());
    const useSfx = Boolean(cfg.sfxEnabled) && cutTimesSec.length > 0;
    if (hasBgm || useSfx) {
      const mergedSpeech = path.join(workDir, 'merged_speech.wav');
      const withSfxWav = path.join(workDir, 'merged_sfx.wav');
      const finalMix = path.join(workDir, 'final_mix.wav');
      await runFfmpeg(['-i', 'merged_dry.mkv', '-vn', '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', 'merged_speech.wav'], workDir);
      let baseAudio = mergedSpeech;
      if (useSfx) {
        try {
          await mixTransitionSfx(mergedSpeech, cutTimesSec, withSfxWav, 0.28);
          baseAudio = withSfxWav;
        } catch {
          baseAudio = mergedSpeech;
        }
      }
      if (hasBgm) {
        await mixBgmAutoDuck(baseAudio, finalMix, bgmPreset, cfg.bgmCustomPath || '', Number(cfg.bgmVolume ?? 42));
      } else {
        fs.copyFileSync(baseAudio, finalMix);
      }
      await runFfmpeg([
        '-i', 'merged_dry.mkv',
        '-i', 'final_mix.wav',
        '-map', '0:v:0', '-map', '1:a:0',
        '-c:v', 'copy',
        '-c:a', 'aac', '-ar', '48000', '-ac', '2', '-b:a', '256k',
        '-movflags', '+faststart',
        outputMp4,
      ], workDir);
    } else {
      await runFfmpeg([
        '-i', 'merged_dry.mkv',
        '-c:v', 'copy',
        '-c:a', 'aac', '-ar', '48000', '-ac', '2', '-b:a', '256k',
        '-movflags', '+faststart',
        outputMp4,
      ], workDir);
    }

    report(100, 'done', 'Hoàn tất xuất video MP4!', total);
    return outputMp4;
  } finally {
    if (browser) {
      try { await browser.close(); } catch {}
    }
    fs.rmSync(workDir, { recursive: true, force: true });
  }
}
