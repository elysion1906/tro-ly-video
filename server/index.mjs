import { execFile, spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import readline from 'node:readline';
import {
  alignScriptToAudio,
  buildCaptionCues,
  cleanSpokenText,
  cloneVoiceElevenlabs,
  FREE_VOICE_CATALOG,
  generateBgmPreviewMp3,
  listMicDevices,
  masterAudio,
  mixBgmAutoDuck,
  probeDuration,
  resolveFreeVoicePreset,
  runFfmpeg,
  splitDirectedClauses,
  splitFullVoiceToScenes,
  startMicRecord,
  stopMicRecord,
  synthesizeCloudTts,
  synthesizeEdgeTts,
} from './audio-engine.mjs';
import { docToDraftScenes, parseDocument } from './doc-parser.mjs';
import { ensureDataDirs, getOutputDirs, PLUGIN_ROOT, resolveDataDir } from './paths.mjs';
import { registerVideo } from './share-server.mjs';
import { ASPECT_RATIOS, buildTemplateSlideHtml, TEMPLATE_CATALOG, VISUAL_THEMES, wrapCustomHtmlForMotion } from './templates.mjs';
import { pathToFileURL } from 'node:url';

let _tplCache = { mtime: 0, mod: null };
async function getLiveTemplatesMod() {
  try {
    const p = path.join(PLUGIN_ROOT, 'server', 'templates.mjs');
    const mt = Math.round(fs.statSync(p).mtimeMs);
    if (_tplCache.mod && _tplCache.mtime === mt) return _tplCache.mod;
    const mod = await import(`${pathToFileURL(p).href}?v=${mt}`);
    _tplCache = { mtime: mt, mod };
    return mod;
  } catch {
    return { buildTemplateSlideHtml, wrapCustomHtmlForMotion };
  }
}
import { buildVideoMp4, requestCancelRender } from './video-engine.mjs';
import { getVoiceStudioStatus, startVoiceStudioInstall } from './voicestudio-client.mjs';
import { getVieneuLocalStatus, getPresetDemoDataUrl, startVieneuInstall, VIENEU_DEMO_CATALOG } from './vieneu-local-client.mjs';
import { runInPluginAiDirector } from './ai-director.mjs';

const APP_URI = 'ui://tro-ly-dung-video/studio.html';
const UI_HTML_PATH = path.join(PLUGIN_ROOT, 'studio.html');
let SERVER_BUILD_ID = 'unknown';
try {
  const meta = JSON.parse(fs.readFileSync(path.join(PLUGIN_ROOT, 'server', 'build-meta.json'), 'utf8'));
  if (meta?.buildId) SERVER_BUILD_ID = String(meta.buildId);
} catch { /* ignore */ }

function parseCliDataDir() {
  for (let i = 2; i < process.argv.length; i += 1) {
    const arg = process.argv[i];
    if (arg.startsWith('--data-dir=')) return arg.slice('--data-dir='.length);
    if (arg.startsWith('--data_dir=')) return arg.slice('--data_dir='.length);
    if ((arg === '--data-dir' || arg === '--data_dir') && process.argv[i + 1]) {
      return process.argv[i + 1];
    }
  }
  return '';
}

const DATA_DIR = ensureDataDirs(resolveDataDir(parseCliDataDir()));
const OUT_DIRS = getOutputDirs(DATA_DIR);
const CONFIG_PATH = path.join(DATA_DIR, 'config.json');
const STATE_PATH = path.join(DATA_DIR, 'state.json');

function defaultConfig() {
  return {
    provider: 'edge_free',
    freeVoiceId: 'nam_youtube',
    edgeVoice: 'vi-VN-NamMinhNeural',
    edgePitch: 0,
    cloneStyle: 'vieneu_auto',
    vieneuStyle: 'clone_expressive',
    vieneuVoice: 'Thiền Tâm Đức',
    blendVoice: 'Thiện Minh',
    blendLevel: 65,
    userTone: 'bright',
    voicestudioQuant: 'Q4_K_M',
    voicestudioDevice: 'auto',
    voicestudioSteps: 8,
    voicestudioUrl: '',
    hfToken: '',
    geminiKey: '',
    geminiVoice: 'Orus',
    geminiModel: 'gemini-2.5-flash-preview-tts',
    geminiStyle: 'history_cinema',
    geminiAccent: 'north',
    geminiStyleCustom: '',
    elevenlabsKey: '',
    elevenlabsModel: 'eleven_multilingual_v2',
    elevenlabsVoiceId: '',
    fishKey: '',
    fishReferenceId: '',
    minimaxKey: '',
    minimaxGroupId: '',
    minimaxVoiceId: 'Vietnamese_male_1',
    openaiBaseUrl: 'https://api.openai.com/v1',
    openaiKey: '',
    openaiTtsModel: 'gpt-4o-mini-tts',
    openaiVoice: 'onyx',
    groqKey: '',
    stability: 0.42,
    similarity: 0.82,
    style: 0.45,
    speed: 1.0,
    studioEnhance: true,
    lockSingleVoice: true,
    trimSilence: false,
    masteringPreset: 'natural_human',
    voicePitch: 0,
    voiceClarity: 0,
    voiceWarmth: 0,
    paceMode: 'normal',
    bgmPreset: 'documentary_warm',
    bgmVolume: 42,
    bgmCustomPath: '',
    bgmCustomName: '',
    renderMode: 'smart',
    subtitleStyle: 'cinema',
    micDevice: '',
    exportDir: '',
    voiceLocked: true,
    setupConfirmed: false,
  };
}

function loadConfig() {
  const cfg = defaultConfig();
  if (fs.existsSync(CONFIG_PATH)) {
    try {
      Object.assign(cfg, JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8')));
    } catch {
      // ignore corrupted config
    }
  }
  const legacyLocal = new Set(['personal_pro_vc', 'personal_studio', 'narrator_48k', 'humanized_ai', 'gemini_seed_vc', 'hybrid_youtube', 'hf_clone_free']);
  if (legacyLocal.has(cfg.provider)) {
    cfg.provider = 'edge_free';
  }
  if (['voicestudio_local', 'vieneu_preset'].includes(cfg.provider)) {
    cfg.provider = 'edge_free';
  }
  if (!['edge_free', 'gemini_tts', 'vieneu_local', 'vieneu_preset_local', 'hf_clone', 'real_voice', 'scene_record'].includes(cfg.provider)) {
    cfg.provider = 'edge_free';
  }
  if (!cfg.freeVoiceId) {
    cfg.freeVoiceId = 'nam_youtube';
  }
  cfg.speed = Number.isFinite(Number(cfg.speed)) ? Math.max(0.75, Math.min(1.4, Number(cfg.speed))) : 1.0;
  cfg.voicePitch = Number.isFinite(Number(cfg.voicePitch)) ? Math.max(-8, Math.min(8, Number(cfg.voicePitch))) : 0;
  cfg.voiceClarity = Number.isFinite(Number(cfg.voiceClarity)) ? Math.max(0, Math.min(2, Number(cfg.voiceClarity))) : 0;
  cfg.voiceWarmth = Number.isFinite(Number(cfg.voiceWarmth)) ? Math.max(0, Math.min(2, Number(cfg.voiceWarmth))) : 0;
  cfg.edgePitch = Number.isFinite(Number(cfg.edgePitch)) ? Number(cfg.edgePitch) : 0;
  cfg.voicestudioSteps = Number.isFinite(Number(cfg.voicestudioSteps)) ? Number(cfg.voicestudioSteps) : 8;
  cfg.trimSilence = Boolean(cfg.trimSilence);
  cfg.studioEnhance = cfg.studioEnhance !== false;
  cfg.sfxEnabled = cfg.sfxEnabled !== false;
  cfg.setupConfirmed = Boolean(cfg.setupConfirmed);
  return cfg;
}

function saveConfig(cfg) {
  ensureDataDirs(DATA_DIR);
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(cfg, null, 2), 'utf8');
  return cfg;
}

function defaultState() {
  return {
    title: 'Bài giảng mới',
    stylePreset: 'documentary-stage',
    visualTheme: 'none',
    aspectRatio: '16:9',
    useTemplateOverride: false,
    resolution: '720p',
    renderMode: 'smart',
    transition: 'auto',
    showSubtitles: true,
    subtitleStyle: 'cinema',
    kenBurns: true,
    approved: false,
    isDraft: false,
    sourceName: '',
    sourcePath: '',
    sourceText: '',
    scenes: [],
    voiceProfiles: [],
    activeVoiceId: null,
    fullVoicePath: '',
    fullVoiceName: '',
    lastExportMp4: '',
    lastExportShare: {},
  };
}

function loadState() {
  const state = defaultState();
  if (fs.existsSync(STATE_PATH)) {
    try {
      Object.assign(state, JSON.parse(fs.readFileSync(STATE_PATH, 'utf8')));
    } catch {
      // ignore corrupted state
    }
  }
  for (const sc of state.scenes || []) {
    if (sc.script && sc.script.includes('[')) {
      sc.script = cleanSpokenText(sc.script);
    }
  }
  return state;
}

function saveState(state) {
  ensureDataDirs(DATA_DIR);
  fs.writeFileSync(STATE_PATH, JSON.stringify(state, null, 2), 'utf8');
  return state;
}

function maskKey(key) {
  if (!key) return '';
  if (key.length < 8) return '••••';
  return `${key.slice(0, 4)}••••${key.slice(-4)}`;
}

function publicConfig(cfg) {
  const envGem = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '';
  const envGroq = process.env.GROQ_API_KEY || '';
  return {
    provider: cfg.provider || 'edge_free',
    freeVoiceId: cfg.freeVoiceId || 'nam_youtube',
    edgeVoice: cfg.edgeVoice || 'vi-VN-NamMinhNeural',
    edgePitch: cfg.edgePitch ?? 0,
    cloneStyle: cfg.cloneStyle || 'vieneu_auto',
    vieneuStyle: cfg.vieneuStyle || 'clone_expressive',
    vieneuVoice: cfg.vieneuVoice || 'Thiền Tâm Đức',
    blendVoice: cfg.blendVoice || 'Thiện Minh',
    blendLevel: Number(cfg.blendLevel ?? 65),
    userTone: cfg.userTone || 'bright',
    voicestudioQuant: cfg.voicestudioQuant || 'Q4_K_M',
    voicestudioDevice: cfg.voicestudioDevice || 'auto',
    voicestudioSteps: Number(cfg.voicestudioSteps || 8),
    voicestudioUrl: cfg.voicestudioUrl || '',
    geminiVoice: cfg.geminiVoice || 'Orus',
    geminiModel: cfg.geminiModel || 'gemini-2.5-flash-preview-tts',
    geminiStyle: cfg.geminiStyle || 'history_cinema',
    geminiAccent: cfg.geminiAccent || 'north',
    geminiStyleCustom: cfg.geminiStyleCustom || '',
    elevenlabsModel: cfg.elevenlabsModel || 'eleven_multilingual_v2',
    elevenlabsVoiceId: cfg.elevenlabsVoiceId || '',
    fishReferenceId: cfg.fishReferenceId || '',
    minimaxGroupId: cfg.minimaxGroupId || '',
    minimaxVoiceId: cfg.minimaxVoiceId || 'Vietnamese_male_1',
    openaiBaseUrl: cfg.openaiBaseUrl || 'https://api.openai.com/v1',
    openaiTtsModel: cfg.openaiTtsModel || 'gpt-4o-mini-tts',
    openaiVoice: cfg.openaiVoice || 'onyx',
    stability: cfg.stability ?? 0.42,
    similarity: cfg.similarity ?? 0.82,
    style: cfg.style ?? 0.45,
    speed: cfg.speed ?? 1.0,
    studioEnhance: cfg.studioEnhance !== false,
    lockSingleVoice: cfg.lockSingleVoice !== false,
    trimSilence: Boolean(cfg.trimSilence),
    masteringPreset: cfg.masteringPreset || 'natural_human',
    voicePitch: Number(cfg.voicePitch || 0),
    voiceClarity: Number(cfg.voiceClarity || 0),
    voiceWarmth: Number(cfg.voiceWarmth || 0),
    paceMode: cfg.paceMode || 'normal',
    bgmPreset: cfg.bgmPreset || 'documentary_warm',
    bgmVolume: Number(cfg.bgmVolume ?? 42),
    bgmCustomName: cfg.bgmCustomPath && fs.existsSync(cfg.bgmCustomPath) ? cfg.bgmCustomName : '',
    renderMode: cfg.renderMode || 'smart',
    subtitleStyle: cfg.subtitleStyle || 'cinema',
    micDevice: cfg.micDevice || '',
    exportDir: cfg.exportDir || '',
    resolvedExportDir: resolveExportDir(cfg),
    setupConfirmed: Boolean(cfg.setupConfirmed),
    hasGeminiKey: Boolean(cfg.geminiKey || envGem),
    hasElevenlabsKey: Boolean(cfg.elevenlabsKey),
    hasFishKey: Boolean(cfg.fishKey),
    hasMinimaxKey: Boolean(cfg.minimaxKey),
    hasOpenaiKey: Boolean(cfg.openaiKey),
    hasGroqKey: Boolean(cfg.groqKey || envGroq),
    hasHfToken: Boolean(cfg.hfToken || process.env.HF_TOKEN),
    maskedGeminiKey: maskKey(cfg.geminiKey || envGem),
    maskedElevenlabsKey: maskKey(cfg.elevenlabsKey || ''),
    maskedFishKey: maskKey(cfg.fishKey || ''),
    maskedMinimaxKey: maskKey(cfg.minimaxKey || ''),
    maskedOpenaiKey: maskKey(cfg.openaiKey || ''),
    maskedGroqKey: maskKey(cfg.groqKey || envGroq),
    maskedHfToken: maskKey(cfg.hfToken || process.env.HF_TOKEN || ''),
  };
}

function activeVoiceProfile(state) {
  const aid = state.activeVoiceId;
  const profiles = state.voiceProfiles || [];
  return profiles.find((p) => p.id === aid) || profiles[0] || null;
}

async function uiPayload(state, cfgOverride = null) {
  const cfg = cfgOverride || loadConfig();
  return {
    title: state.title || 'Bài giảng mới',
    stylePreset: state.stylePreset || 'documentary-stage',
    visualTheme: state.visualTheme || 'none',
    visualThemes: VISUAL_THEMES,
    aspectRatio: state.aspectRatio || '16:9',
    useTemplateOverride: Boolean(state.useTemplateOverride),
    resolution: state.resolution || '720p',
    renderMode: state.renderMode || cfg.renderMode || 'smart',
    transition: state.transition || 'fade',
    showSubtitles: state.showSubtitles !== false,
    subtitleStyle: state.subtitleStyle || cfg.subtitleStyle || 'cinema',
    kenBurns: state.kenBurns !== false,
    approved: Boolean(state.approved),
    isDraft: Boolean(state.isDraft),
    sourceName: state.sourceName || '',
    sourcePath: state.sourcePath || '',
    scenes: state.scenes || [],
    voiceProfiles: state.voiceProfiles || [],
    activeVoiceId: state.activeVoiceId || null,
    fullVoiceName: state.fullVoiceName || '',
    lastExportMp4: state.lastExportMp4 || '',
    lastExportShare: state.lastExportShare || {},
    templates: TEMPLATE_CATALOG,
    micDevices: await listMicDevices(),
    voiceStudio: getVoiceStudioStatus(DATA_DIR, cfg.voicestudioQuant || 'Q4_K_M'),
    vieneuLocal: getVieneuLocalStatus(DATA_DIR),
    presetDemos: VIENEU_DEMO_CATALOG,
    freeVoices: FREE_VOICE_CATALOG,
    serverBuildId: SERVER_BUILD_ID,
    config: publicConfig(cfg),
  };
}

function slugify(str) {
  return String(str || 'bai-giang')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'bai-giang';
}

function resolveExportDir(cfg = null) {
  const custom = String(cfg?.exportDir || '').trim();
  return custom ? path.resolve(custom) : OUT_DIRS.videoXuatRa;
}

function defaultExportMp4Path(title, cfg = null, suffix = '') {
  const dir = resolveExportDir(cfg || loadConfig());
  fs.mkdirSync(dir, { recursive: true });
  return path.join(dir, `${slugify(title)}${suffix}.mp4`);
}

function parseSceneNumbers(input, validNums = []) {
  const validSet = new Set(validNums.map((n) => Number(n)));
  const out = new Set();
  if (Array.isArray(input)) {
    for (const v of input) {
      const n = Number(v);
      if (Number.isInteger(n) && (!validSet.size || validSet.has(n))) out.add(n);
    }
  } else if (typeof input === 'string' && input.trim()) {
    for (const part of input.split(/[,\s;]+/)) {
      const m = part.trim().match(/^(\d+)\s*-\s*(\d+)$/);
      if (m) {
        const a = Math.min(Number(m[1]), Number(m[2]));
        const b = Math.max(Number(m[1]), Number(m[2]));
        for (let k = a; k <= b; k += 1) {
          if (!validSet.size || validSet.has(k)) out.add(k);
        }
      } else {
        const n = Number(part.trim());
        if (Number.isInteger(n) && n > 0 && (!validSet.size || validSet.has(n))) out.add(n);
      }
    }
  }
  return [...out].sort((a, b) => a - b);
}

function resolveExportScenes(allScenes = [], scope = 'all', sceneNumbers = null, activeSlide = 1) {
  const scenes = Array.isArray(allScenes) ? allScenes : [];
  if (!scenes.length) throw new Error('Chưa có phân cảnh nào để xuất video.');
  const normScope = String(scope || 'all').toLowerCase();
  if (normScope === 'current') {
    const target = scenes.find((s) => Number(s.number) === Number(activeSlide || 1)) || scenes[0];
    return { scenes: [target], suffix: `-canh-${target.number}`, label: `Cảnh ${target.number}` };
  }
  const hasExplicit = Array.isArray(sceneNumbers) ? sceneNumbers.length > 0 : Boolean(String(sceneNumbers || '').trim());
  if (normScope === 'custom' || hasExplicit) {
    const validNums = scenes.map((s) => Number(s.number));
    const picked = parseSceneNumbers(sceneNumbers, validNums);
    const chosen = scenes.filter((s) => picked.includes(Number(s.number)));
    if (!chosen.length) {
      throw new Error('Hãy chọn ít nhất 1 phân cảnh hợp lệ để xuất thử.');
    }
    if (chosen.length === scenes.length) {
      return { scenes, suffix: '', label: `Toàn bộ ${scenes.length} cảnh` };
    }
    const nums = chosen.map((s) => Number(s.number));
    let suffix = '';
    let label = '';
    const isContiguous = nums.length > 1 && nums.every((v, idx) => idx === 0 || v === nums[idx - 1] + 1);
    if (nums.length === 1) {
      suffix = `-canh-${nums[0]}`;
      label = `Cảnh ${nums[0]}`;
    } else if (isContiguous) {
      suffix = `-canh-${nums[0]}-${nums[nums.length - 1]}`;
      label = `Cảnh ${nums[0]}–${nums[nums.length - 1]}`;
    } else {
      suffix = `-canh-${nums.slice(0, 4).join('-')}${nums.length > 4 ? '-va-khac' : ''}`;
      label = `${nums.length} cảnh tùy chọn`;
    }
    return { scenes: chosen, suffix, label };
  }
  return { scenes, suffix: '', label: `Toàn bộ ${scenes.length} cảnh` };
}

function exportScriptArchive(dir, state, suffix = '') {
  if (!state?.scenes?.length) return '';
  fs.mkdirSync(dir, { recursive: true });
  const baseName = `${slugify(state.title || 'kich-ban')}${suffix}`;
  const jsonPath = path.join(dir, `${baseName}.ttai.json`);
  const mdPath = path.join(dir, `${baseName}.md`);
  const payload = {
    title: state.title || 'Bài giảng AI',
    aspectRatio: state.aspectRatio || '16:9',
    visualTheme: state.visualTheme || 'obsidian_pro',
    subtitleStyle: state.subtitleStyle || 'cinema',
    approved: Boolean(state.approved),
    scenes: state.scenes,
  };
  fs.writeFileSync(jsonPath, JSON.stringify(payload, null, 2), 'utf8');
  const mdLines = [
    `# ${payload.title}`,
    `- **Khung hình:** ${payload.aspectRatio} · **Chủ đề màu:** ${payload.visualTheme} · **Trạng thái:** ${payload.approved ? 'Đã duyệt' : 'Bản hệ thống tạo'}`,
    '',
    ...payload.scenes.flatMap((s) => [
      `## Cảnh ${s.number}: ${s.title || ''}`,
      `- **Mẫu:** \`${s.template || 'documentary-stage'}\``,
      ...(Array.isArray(s.points) && s.points.length ? [`- **Ý trên hình:** ${s.points.join(' | ')}`] : []),
      `- **Lời thoại:** ${s.script || ''}`,
      '',
    ]),
  ];
  fs.writeFileSync(mdPath, mdLines.join('\n'), 'utf8');
  fs.mkdirSync(OUT_DIRS.anhVaSvgAi, { recursive: true });
  for (const s of payload.scenes) {
    const svg = String(s?.svgVisual || '').trim();
    if (svg && svg.includes('<svg')) {
      const svgPath = path.join(OUT_DIRS.anhVaSvgAi, `canh-${String(s.number).padStart(2, '0')}-so-do.svg`);
      try { fs.writeFileSync(svgPath, svg, 'utf8'); } catch { /* ignore */ }
    }
  }
  return jsonPath;
}

// ---- Model-Visible Tool Handlers ----

async function toolOpenStudio() {
  return {
    content: [{ type: 'text', text: 'Đã mở giao diện Trợ Lý Dựng Video ở khung bên.' }],
    structuredContent: await uiPayload(loadState()),
  };
}

async function toolReadDocument(args) {
  const filePath = path.resolve(String(args.path || ''));
  if (!fs.existsSync(filePath)) {
    throw new Error(`Không tìm thấy file: ${filePath}`);
  }
  const parsed = await parseDocument(filePath, OUT_DIRS.anhNhung);
  return {
    content: [{ type: 'text', text: JSON.stringify(parsed) }],
  };
}

async function toolListTemplates() {
  return {
    content: [{ type: 'text', text: JSON.stringify(TEMPLATE_CATALOG, null, 2) }],
  };
}

async function toolSaveLessonPackage(args) {
  const raw = args.package_json;
  const pkg = typeof raw === 'string' ? JSON.parse(raw) : raw;
  if (!pkg || typeof pkg !== 'object' || !Array.isArray(pkg.scenes) || !pkg.scenes.length) {
    throw new Error('package_json phải chứa danh sách scenes không rỗng.');
  }

  const state = loadState();
  const oldRecs = new Map();
  const oldImgs = new Map();
  const oldDurs = new Map();
  const oldPo = new Map();
  const sameOutline = !state.isDraft && (state.scenes || []).length === pkg.scenes.length;
  if (sameOutline) {
    for (const s of state.scenes || []) {
      if (s.recordingPath) oldRecs.set(Number(s.number), s.recordingPath);
      if (s.imagePath) oldImgs.set(Number(s.number), s.imagePath);
      if (s.audioDuration) oldDurs.set(Number(s.number), s.audioDuration);
      if (s.prosodyOverrides && Object.keys(s.prosodyOverrides).length) {
        oldPo.set(Number(s.number), { script: cleanSpokenText(s.script || ''), po: s.prosodyOverrides });
      }
    }
  }

  const autoCamPool = ['punch_in', 'push_in', 'pan_right', 'pull_out', 'dutch_tilt', 'pan_left'];
  const autoEmphPool = ['punch_zoom', 'spotlight', 'dim_focus', 'marker_highlight'];
  const newScenes = pkg.scenes.map((s, idx) => {
    const num = Number(s.number || idx + 1);
    const rec = s.recordingPath || oldRecs.get(num) || '';
    const dur = s.audioDuration || (rec ? oldDurs.get(num) || 0 : 0);
    const nextScript = cleanSpokenText(s.script || '');
    const prevPo = oldPo.get(num);
    const prosodyOverrides = s.prosodyOverrides || (prevPo && prevPo.script === nextScript ? prevPo.po : undefined);
    return {
      number: num,
      title: s.title || `Cảnh ${num}`,
      points: Array.isArray(s.points) ? s.points : [],
      script: nextScript,
      template: s.template || pkg.theme || state.stylePreset || 'documentary-stage',
      transition: s.transition || 'default',
      svgVisual: s.svgVisual || '',
      htmlSlide: s.htmlSlide || '',
      leftLabel: s.leftLabel || '',
      rightLabel: s.rightLabel || '',
      layoutVariant: s.layoutVariant !== undefined ? Number(s.layoutVariant) : 0,
      imagePath: s.imagePath || oldImgs.get(num) || '',
      cameraMove: s.cameraMove || autoCamPool[idx % autoCamPool.length],
      emphasisMode: s.emphasisMode || autoEmphPool[idx % autoEmphPool.length],
      imageFit: s.imageFit || 'stage',
      recordingPath: rec,
      audioDuration: dur,
      ...(prosodyOverrides ? { prosodyOverrides } : {}),
    };
  });

  state.title = pkg.title || state.title || 'Bài giảng AI';
  if (pkg.theme) state.stylePreset = pkg.theme;
  if (pkg.visualTheme) state.visualTheme = String(pkg.visualTheme);
  if (pkg.aspectRatio) state.aspectRatio = pkg.aspectRatio;
  if (pkg.subtitleStyle) state.subtitleStyle = String(pkg.subtitleStyle);
  state.transition = pkg.defaultTransition || state.transition || 'auto';
  state.useTemplateOverride = false;
  state.scenes = newScenes;
  state.approved = false;
  state.isDraft = false;
  saveState(state);
  exportScriptArchive(OUT_DIRS.kichBanHeThong, state);

  const target = args.output_path
    ? path.resolve(args.output_path)
    : exportScriptArchive(OUT_DIRS.kichBanHeThong, state);
  if (args.output_path) {
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, JSON.stringify(pkg, null, 2), 'utf8');
  }

  return {
    content: [{ type: 'text', text: JSON.stringify({ savedPath: target, sceneCount: newScenes.length }) }],
    structuredContent: await uiPayload(state),
  };
}

async function toolUpdateSlide(args) {
  const num = Number(args.slide_number);
  const state = loadState();
  const scene = (state.scenes || []).find((s) => Number(s.number) === num);
  if (!scene) throw new Error(`Không tìm thấy Slide ${num} trong dự án hiện tại.`);

  if (args.title !== undefined && args.title !== null) scene.title = args.title;
  if (args.points !== undefined && args.points !== null) scene.points = args.points;
  if (args.script !== undefined && args.script !== null) {
    const nextScript = cleanSpokenText(args.script);
    if (nextScript !== cleanSpokenText(scene.script || '')) {
      delete scene._aiPreviewCues;
      delete scene._aiPreviewText;
    }
    scene.script = nextScript;
  }
  if (args.html_slide !== undefined && args.html_slide !== null) scene.htmlSlide = args.html_slide;
  if (args.svg_visual !== undefined && args.svg_visual !== null) scene.svgVisual = args.svg_visual;
  if (args.image_path !== undefined && args.image_path !== null) {
    scene.imagePath = args.image_path ? path.resolve(String(args.image_path)) : '';
  }
  if (args.template !== undefined && args.template !== null) scene.template = args.template;
  if (args.transition !== undefined && args.transition !== null) scene.transition = args.transition;
  if (args.camera_move !== undefined && args.camera_move !== null) scene.cameraMove = String(args.camera_move);
  if (args.emphasis_mode !== undefined && args.emphasis_mode !== null) scene.emphasisMode = String(args.emphasis_mode);
  if (args.image_fit !== undefined && args.image_fit !== null) scene.imageFit = String(args.image_fit);

  saveState(state);
  return {
    content: [{ type: 'text', text: `Đã cập nhật Slide ${num} lên giao diện Studio.` }],
    structuredContent: await uiPayload(state),
  };
}

async function toolImportRealVoice(args) {
  const audioPath = path.resolve(String(args.audio_path || ''));
  if (!fs.existsSync(audioPath)) {
    throw new Error(`Không tìm thấy file âm thanh: ${audioPath}`);
  }
  const mode = String(args.mode || 'full').toLowerCase();
  const state = loadState();
  const cfg = loadConfig();

  if (mode === 'scene') {
    const num = Number(args.slide_number || 1);
    const scene = (state.scenes || []).find((s) => Number(s.number) === num);
    if (!scene) throw new Error(`Không tìm thấy Slide ${num}.`);
    const ext = path.extname(audioPath) || '.wav';
    const dest = path.join(OUT_DIRS.giongDoc, `scene-${num}-${Date.now()}${ext}`);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(audioPath, dest);
    scene.recordingPath = dest;
    scene.audioDuration = Number((await probeDuration(dest)).toFixed(2));
    cfg.provider = cfg.provider === 'scene_record' ? 'scene_record' : 'real_voice';
    saveConfig(cfg);
    saveState(state);
    return {
      content: [{ type: 'text', text: JSON.stringify({ mode: 'scene', slideNumber: num, recordingPath: dest }) }],
      structuredContent: await uiPayload(state, cfg),
    };
  }

  const rawDur = await probeDuration(audioPath);
  if (!Number.isFinite(rawDur) || rawDur < 0.5) {
    throw new Error('File âm thanh bị hỏng hoặc quá ngắn dưới 0.5 giây.');
  }
  const totalScriptWords = (state.scenes || []).reduce((acc, s) => acc + cleanSpokenText(s.script || '').split(/\s+/).filter(Boolean).length, 0);
  const expectedMinSec = Math.max(20, (totalScriptWords / 3.2) * 0.45);

  if (!state.scenes?.length || rawDur < expectedMinSec) {
    const vid = crypto.randomBytes(4).toString('hex');
    const cleanName = path.basename(audioPath).replace(/^full-[0-9a-f]{6,10}-/i, '');
    const ext = path.extname(cleanName) || '.mp3';
    const sampleDest = path.join(OUT_DIRS.giongDoc, `${vid}-${cleanName}`);
    fs.mkdirSync(path.dirname(sampleDest), { recursive: true });
    if (path.resolve(audioPath) !== path.resolve(sampleDest)) {
      fs.copyFileSync(audioPath, sampleDest);
    }
    const masterWav = path.join(OUT_DIRS.giongDoc, `studio48k-${vid}.wav`);
    await masterAudio(sampleDest, masterWav, { enhance: true, mastering: 'natural_human' });
    const durSec = Number((await probeDuration(masterWav)).toFixed(1)) || Number(rawDur.toFixed(1));
    const vp = {
      id: vid,
      name: path.basename(cleanName, ext),
      audioPath: sampleDest,
      studioMasterPath: masterWav,
      durationSec: durSec,
      referenceText: '',
      elevenlabsVoiceId: '',
      fishReferenceId: '',
    };
    state.voiceProfiles = [vp, ...(state.voiceProfiles || [])];
    state.activeVoiceId = vp.id;
    state.fullVoicePath = '';
    state.fullVoiceName = '';
    for (const sc of state.scenes || []) {
      sc.recordingPath = '';
      sc.audioDuration = 0;
    }
    const vnReady = getVieneuLocalStatus(DATA_DIR).ready;
    cfg.provider = vnReady ? 'vieneu_local' : 'hf_clone';
    cfg.vieneuStyle = 'clone_expressive';
    cfg.lockSingleVoice = true;
    saveConfig(cfg);
    saveState(state);

    return {
      content: [{
        type: 'text',
        text: JSON.stringify({
          mode: 'cloned_sample',
          profileId: vp.id,
          sampleName: vp.name,
          sampleDuration: durSec,
          provider: cfg.provider,
        }),
      }],
      structuredContent: {
        ...(await uiPayload(state, cfg)),
        clonedFromSample: true,
        sampleName: vp.name,
        sampleDuration: durSec,
      },
    };
  }

  const splitRes = await splitFullVoiceToScenes(audioPath, state.scenes, cfg, OUT_DIRS.giongDoc);
  for (const clip of splitRes.clips) {
    const sc = state.scenes.find((s) => Number(s.number) === Number(clip.slideNumber));
    if (sc) {
      sc.recordingPath = clip.recordingPath;
      sc.audioDuration = clip.duration;
    }
  }
  state.fullVoicePath = splitRes.masteredFull;
  state.fullVoiceName = path.basename(audioPath).replace(/^full-[0-9a-f]{6,10}-/i, '');
  cfg.provider = 'real_voice';
  saveConfig(cfg);
  saveState(state);

  return {
    content: [{
      type: 'text',
      text: JSON.stringify({
        mode: 'full',
        totalDuration: splitRes.totalDuration,
        matchedScenes: splitRes.clips.length,
        clips: splitRes.clips,
      }),
    }],
    structuredContent: await uiPayload(state, cfg),
  };
}

async function toolListVoices() {
  const state = loadState();
  const cfg = loadConfig();
  const info = {
    activeVoiceId: state.activeVoiceId,
    fullVoiceName: state.fullVoiceName || '',
    profiles: (state.voiceProfiles || []).map((vp) => ({
      id: vp.id,
      name: vp.name,
      durationSec: vp.durationSec || 0,
      hasElevenlabsClone: Boolean(vp.elevenlabsVoiceId),
      hasFishReference: Boolean(vp.fishReferenceId),
    })),
    voiceStudio: getVoiceStudioStatus(DATA_DIR, cfg.voicestudioQuant || 'Q4_K_M'),
    config: publicConfig(cfg),
  };
  return {
    content: [{ type: 'text', text: JSON.stringify(info, null, 2) }],
  };
}

async function toolRenderVideo(args) {
  const state = loadState();
  const cfg = loadConfig();
  if (!state.scenes?.length) {
    throw new Error('Chưa có phân cảnh nào để xuất video.');
  }

  const provider = args.provider || cfg.provider || 'edge_free';
  cfg.provider = provider;
  if (args.free_voice_id) {
    const fv = resolveFreeVoicePreset(args.free_voice_id);
    cfg.freeVoiceId = fv.id;
    cfg.edgeVoice = fv.edgeVoice;
    cfg.edgePitch = fv.edgePitch;
  }
  if (args.gemini_voice) cfg.geminiVoice = String(args.gemini_voice);
  if (args.gemini_style) cfg.geminiStyle = String(args.gemini_style);
  if (args.gemini_accent) cfg.geminiAccent = String(args.gemini_accent);
  if (args.resolution) state.resolution = args.resolution;
  if (args.aspect_ratio) state.aspectRatio = args.aspect_ratio;
  if (args.render_mode) {
    state.renderMode = args.render_mode;
    cfg.renderMode = args.render_mode;
  }
  if (args.template) {
    state.stylePreset = args.template;
    state.useTemplateOverride = true;
  }
  if (args.bgm_preset) {
    cfg.bgmPreset = args.bgm_preset;
  }
  if (args.subtitle_style) {
    state.subtitleStyle = String(args.subtitle_style);
    state.showSubtitles = state.subtitleStyle !== 'none';
    cfg.subtitleStyle = state.subtitleStyle;
  }
  saveConfig(cfg);
  saveState(state);

  const selected = resolveExportScenes(state.scenes, args.export_scope || (args.scene_numbers ? 'custom' : 'all'), args.scene_numbers, args.active_slide);
  const outMp4 = args.output_mp4 ? path.resolve(args.output_mp4) : defaultExportMp4Path(state.title, cfg, selected.suffix);
  const vp = activeVoiceProfile(state);
  const renderState = { ...state, scenes: selected.scenes };
  await buildVideoMp4(renderState, provider, cfg, vp, outMp4);

  const shareInfo = await registerVideo(outMp4, state.title || '');
  const durSec = Number((await probeDuration(outMp4)).toFixed(1));
  shareInfo.durationSec = durSec;

  state.lastExportMp4 = outMp4;
  state.lastExportShare = shareInfo;
  saveState(state);

  return {
    content: [{
      type: 'text',
      text: JSON.stringify({
        outputMp4: outMp4,
        provider,
        renderMode: state.renderMode || 'motion',
        shareUrl: shareInfo.shareUrl,
        sizeBytes: shareInfo.sizeBytes,
        durationSec: durSec,
      }),
    }],
    structuredContent: await uiPayload(state, cfg),
  };
}

// ---- App-Only Tool Handlers ----

const MIC_TARGET = { target: 'profile', slideNumber: 0 };

async function toolGetProject() {
  const state = loadState();
  const info = {
    title: state.title,
    sourceName: state.sourceName,
    sourcePath: state.sourcePath,
    aspectRatio: state.aspectRatio,
    subtitleStyle: state.subtitleStyle || 'cinema',
    isDraft: Boolean(state.isDraft),
    approved: Boolean(state.approved),
    scenes: (state.scenes || []).map((s) => ({
      number: s.number,
      title: s.title,
      points: s.points,
      script: s.script,
      template: s.template,
      svgVisual: s.svgVisual || '',
      hasSvg: Boolean(s.svgVisual),
      hasRealVoice: Boolean(s.recordingPath),
      audioDuration: s.audioDuration || 0,
    })),
    sourceText: String(state.sourceText || '').slice(0, 40000),
  };
  return { content: [{ type: 'text', text: JSON.stringify(info) }] };
}

async function appGetState() {
  return {
    content: [{ type: 'text', text: 'ok' }],
    structuredContent: await uiPayload(loadState()),
  };
}

async function appUploadDocument(args) {
  const filename = path.basename(String(args.filename || 'document.txt'));
  const raw = Buffer.from(String(args.base64_data || ''), 'base64');
  const dest = path.join(OUT_DIRS.taiLieuGoc, `${crypto.randomBytes(4).toString('hex')}-${filename}`);
  fs.writeFileSync(dest, raw);

  const ext = path.extname(filename).toLowerCase();
  if (ext === '.json' || filename.toLowerCase().endsWith('.ttai.json')) {
    const pkg = JSON.parse(raw.toString('utf8').replace(/^\uFEFF/, ''));
    const state = loadState();
    state.title = pkg.title || path.basename(filename, ext);
    if (pkg.theme) state.stylePreset = pkg.theme;
    if (pkg.defaultTransition) state.transition = pkg.defaultTransition;
    state.scenes = pkg.scenes || [];
    state.sourceName = filename;
    state.sourcePath = dest;
    state.approved = false;
    state.isDraft = false;
    saveState(state);
    return { content: [{ type: 'text', text: 'imported' }], structuredContent: await uiPayload(state) };
  }

  const parsed = await parseDocument(dest, OUT_DIRS.anhNhung);
  const { scenes, fullText } = docToDraftScenes(parsed);
  const state = loadState();
  const cfg = loadConfig();
  state.title = path.basename(filename, ext);
  state.sourceName = filename;
  state.sourcePath = dest;
  state.sourceText = fullText.slice(0, 60000);
  state.scenes = scenes;
  state.fullVoicePath = '';
  state.fullVoiceName = '';
  state.lastExportMp4 = '';
  state.lastExportShare = {};
  state.approved = false;
  state.isDraft = false;

  const targetCount = Math.min(8, Math.max(4, scenes.length));
  let aiRes = null;
  try {
    aiRes = await runInPluginAiDirector({
      action: 'rewrite_all',
      state,
      cfg,
      sceneCount: targetCount,
    });
    if (Array.isArray(aiRes?.scenes) && aiRes.scenes.length) {
      state.scenes = aiRes.scenes;
    }
    if (aiRes?.title) state.title = aiRes.title;
    state.visualTheme = aiRes?.visualTheme || 'obsidian_pro';
    state.useTemplateOverride = false;
  } catch {
    state.isDraft = true;
  }
  saveState(state);
  exportScriptArchive(OUT_DIRS.kichBanHeThong, state);

  return {
    content: [{ type: 'text', text: `uploaded ${filename}` }],
    structuredContent: {
      ...(await uiPayload(state, cfg)),
      usedCloud: Boolean(aiRes?.usedCloud),
    },
  };
}

async function appSaveScenes(args) {
  const state = loadState();
  for (const k of ['title', 'stylePreset', 'visualTheme', 'aspectRatio', 'useTemplateOverride', 'resolution', 'renderMode', 'transition', 'showSubtitles', 'subtitleStyle', 'kenBurns', 'approved', 'activeVoiceId', 'voiceProfiles']) {
    if (args[k] !== undefined && args[k] !== null) state[k] = args[k];
  }
  if (Array.isArray(args.scenes)) state.scenes = args.scenes;
  if (args.approved === true) {
    state.isDraft = false;
    exportScriptArchive(OUT_DIRS.kichBanDaDuyet, state, '-da-duyet');
  }
  saveState(state);
  return { content: [{ type: 'text', text: 'saved' }], structuredContent: await uiPayload(state) };
}

async function appApplyTemplate(args) {
  const state = loadState();
  if (args.template) state.stylePreset = String(args.template);
  if (args.visual_theme !== undefined && args.visual_theme !== null) state.visualTheme = String(args.visual_theme);
  if (args.aspect_ratio) state.aspectRatio = String(args.aspect_ratio);
  if (args.use_template_override !== undefined && args.use_template_override !== null) {
    state.useTemplateOverride = Boolean(args.use_template_override);
  }
  if (state.useTemplateOverride) {
    (state.scenes || []).forEach((s) => {
      s.template = state.stylePreset;
      s.htmlSlide = '';
    });
  }
  saveState(state);
  return { content: [{ type: 'text', text: 'template applied' }], structuredContent: await uiPayload(state) };
}

async function appRenderTemplateHtml(args) {
  const state = loadState();
  const cfg = loadConfig();
  const num = Number(args.slide_number || 1);
  const scene = (state.scenes || []).find((s) => Number(s.number) === num) || {
    number: 1,
    title: state.title || 'Bài giảng mới',
    points: ['Nội dung trọng tâm'],
  };
  const ar = String(args.aspect_ratio || state.aspectRatio || '16:9');
  const tid = String(args.template || (state.useTemplateOverride ? state.stylePreset : (scene.template || state.stylePreset)) || 'documentary-stage');
  const total = Math.max(1, (state.scenes || []).length);
  const custom = (scene.htmlSlide || '').trim();
  const words = cleanSpokenText(scene.script || '').split(/\s+/).filter(Boolean).length;
  const spd = Math.max(0.75, Math.min(1.4, Number(cfg.speed || 1.0)));
  const useRecDur = (['real_voice', 'scene_record'].includes(cfg.provider) || cfg.lockSingleVoice === false)
    && scene.recordingPath && fs.existsSync(scene.recordingPath) && Number(scene.audioDuration) > 0.5;
  const cleanTxt = cleanSpokenText(scene.script || '');
  const hasAiSync = !useRecDur && Number(scene._aiPreviewDur) > 0.5 && scene._aiPreviewText === cleanTxt;
  const dur = useRecDur
    ? Number(scene.audioDuration)
    : (hasAiSync ? Number(scene._aiPreviewDur) : Math.max(4.5, Math.min(90, Number((words / (2.6 * spd) + 1.0).toFixed(1)))));
  const isPortrait = Boolean((ASPECT_RATIOS[ar] || ASPECT_RATIOS['16:9']).isPortrait);
  const cues = (hasAiSync && Array.isArray(scene._aiPreviewCues) && scene._aiPreviewCues.length > 0)
    ? scene._aiPreviewCues
    : buildCaptionCues(scene.script || '', dur, [], isPortrait);
  const showSubtitles = state.showSubtitles !== false && (state.subtitleStyle || 'cinema') !== 'none';
  const subtitleStyle = state.subtitleStyle || 'cinema';
  const visualTheme = String(args.visual_theme || state.visualTheme || 'none');
  const layoutVariant = args.layout_variant !== undefined ? Number(args.layout_variant) : Number(scene.layoutVariant || 0);
  const forceTpl = Boolean(state.useTemplateOverride || args.force_template);
  const isLightTheme = ['vox_editorial', 'paper_dossier'].includes(visualTheme.toLowerCase());
  const { buildTemplateSlideHtml: liveBuildTpl, wrapCustomHtmlForMotion: liveWrapCustom } = await getLiveTemplatesMod();
  const htmlSlide = (custom && !forceTpl)
    ? liveWrapCustom(custom, ar, {
      cues,
      showSubtitles,
      subtitleStyle,
      cameraMove: scene.cameraMove || 'auto',
      emphasisMode: scene.emphasisMode || 'spotlight',
      sceneIdx: num - 1,
      isLight: isLightTheme,
    })
    : liveBuildTpl({ ...scene, template: tid, layoutVariant }, total, tid, ar, state.title || '', { cues, showSubtitles, subtitleStyle, visualTheme });

  return {
    content: [{ type: 'text', text: 'ok' }],
    structuredContent: { htmlSlide, aspectRatio: ar, template: tid, cues, showSubtitles },
  };
}

async function appStartMicRecord(args) {
  const vid = crypto.randomBytes(4).toString('hex');
  const rawWav = path.join(OUT_DIRS.giongDoc, `mic-${vid}.wav`);
  const cfg = loadConfig();
  const dev = String(args.device || cfg.micDevice || '');
  const target = String(args.target || 'profile');
  await startMicRecord(rawWav, dev, target === 'full' ? 1200 : 600);
  MIC_TARGET.target = target;
  MIC_TARGET.slideNumber = Number(args.slide_number || 0);
  return { content: [{ type: 'text', text: 'recording' }], structuredContent: { recording: true, target: MIC_TARGET.target } };
}

async function appStopMicRecord() {
  const rawWav = await stopMicRecord();
  const { target, slideNumber } = MIC_TARGET;
  MIC_TARGET.target = 'profile';
  MIC_TARGET.slideNumber = 0;

  if (target === 'scene') {
    const state = loadState();
    const scene = (state.scenes || []).find((s) => Number(s.number) === slideNumber);
    if (!scene) throw new Error(`Không tìm thấy Cảnh ${slideNumber}.`);
    const cfg = loadConfig();
    scene.recordingPath = rawWav;
    scene.audioDuration = Number((await probeDuration(rawWav)).toFixed(2));
    cfg.provider = cfg.provider === 'scene_record' ? 'scene_record' : 'real_voice';
    saveConfig(cfg);
    saveState(state);
    return { content: [{ type: 'text', text: `scene ${slideNumber} recorded` }], structuredContent: await uiPayload(state, cfg) };
  }
  if (target === 'full') {
    return toolImportRealVoice({ audio_path: rawWav, mode: 'full' });
  }

  const vid = crypto.randomBytes(4).toString('hex');
  const masterWav = path.join(OUT_DIRS.giongDoc, `studio48k-${vid}.wav`);
  await masterAudio(rawWav, masterWav, { enhance: true, mastering: 'natural_human' });
  const dur = Number((await probeDuration(masterWav)).toFixed(1));
  const vp = {
    id: vid,
    name: `Giọng thu trực tiếp (${dur}s)`,
    audioPath: rawWav,
    studioMasterPath: masterWav,
    durationSec: dur,
    referenceText: '',
    elevenlabsVoiceId: '',
    fishReferenceId: '',
  };
  const state = loadState();
  state.voiceProfiles = [vp, ...(state.voiceProfiles || [])];
  state.activeVoiceId = vp.id;
  state.fullVoicePath = '';
  state.fullVoiceName = '';
  for (const sc of state.scenes || []) {
    sc.recordingPath = '';
    sc.audioDuration = 0;
  }
  const cfg = loadConfig();
  cfg.provider = getVieneuLocalStatus(DATA_DIR).ready ? 'vieneu_local' : 'hf_clone';
  cfg.vieneuStyle = 'clone_expressive';
  cfg.lockSingleVoice = true;
  saveConfig(cfg);
  saveState(state);
  return { content: [{ type: 'text', text: 'mic saved' }], structuredContent: await uiPayload(state, cfg) };
}

async function appUploadVoice(args) {
  const filename = path.basename(String(args.filename || 'voice.wav'));
  const raw = Buffer.from(String(args.base64_data || ''), 'base64');
  const vid = crypto.randomBytes(4).toString('hex');
  const dest = path.join(OUT_DIRS.giongDoc, `${vid}-${filename}`);
  fs.writeFileSync(dest, raw);
  const masterWav = path.join(OUT_DIRS.giongDoc, `studio48k-${vid}.wav`);
  await masterAudio(dest, masterWav, { enhance: true, mastering: 'natural_human' });
  const dur = Number((await probeDuration(masterWav)).toFixed(1));
  const vp = {
    id: vid,
    name: args.name || path.basename(filename, path.extname(filename)),
    audioPath: dest,
    studioMasterPath: masterWav,
    durationSec: dur,
    referenceText: args.reference_text || '',
    elevenlabsVoiceId: '',
    fishReferenceId: '',
  };
  const state = loadState();
  state.voiceProfiles = [vp, ...(state.voiceProfiles || [])];
  state.activeVoiceId = vp.id;
  state.fullVoicePath = '';
  state.fullVoiceName = '';
  for (const sc of state.scenes || []) {
    sc.recordingPath = '';
    sc.audioDuration = 0;
  }
  const cfg = loadConfig();
  cfg.provider = getVieneuLocalStatus(DATA_DIR).ready ? 'vieneu_local' : 'hf_clone';
  cfg.vieneuStyle = 'clone_expressive';
  cfg.lockSingleVoice = true;
  saveConfig(cfg);
  saveState(state);
  return { content: [{ type: 'text', text: 'voice saved' }], structuredContent: await uiPayload(state, cfg) };
}

async function appUploadFullVoice(args) {
  const filename = path.basename(String(args.filename || 'full-voice.mp3'));
  const raw = Buffer.from(String(args.base64_data || ''), 'base64');
  const dest = path.join(OUT_DIRS.giongDoc, `full-${crypto.randomBytes(4).toString('hex')}-${filename}`);
  fs.writeFileSync(dest, raw);
  try {
    return await toolImportRealVoice({ audio_path: dest, mode: 'full' });
  } catch (err) {
    try { fs.unlinkSync(dest); } catch {}
    throw err;
  }
}

async function appDeleteVoiceProfile(args) {
  const pid = String(args.profile_id || '');
  const state = loadState();
  state.voiceProfiles = (state.voiceProfiles || []).filter((vp) => vp.id !== pid);
  if (state.activeVoiceId === pid) {
    state.activeVoiceId = state.voiceProfiles[0]?.id || null;
  }
  saveState(state);
  return { content: [{ type: 'text', text: 'deleted' }], structuredContent: await uiPayload(state) };
}

async function appAttachSlideAudio(args) {
  const num = Number(args.slide_number);
  const state = loadState();
  const cfg = loadConfig();
  const b64 = String(args.base64_data || '');
  if (num === 0 && !b64) {
    state.fullVoicePath = '';
    state.fullVoiceName = '';
    for (const s of state.scenes || []) {
      s.recordingPath = '';
      s.audioDuration = 0;
    }
    cfg.provider = 'edge_free';
    saveConfig(cfg);
    saveState(state);
    return { content: [{ type: 'text', text: 'cleared all recordings' }], structuredContent: await uiPayload(state, cfg) };
  }
  const scene = (state.scenes || []).find((s) => Number(s.number) === num);
  if (!scene) throw new Error(`Không tìm thấy Slide ${num}.`);
  if (!b64) {
    scene.recordingPath = '';
    scene.audioDuration = 0;
  } else {
    const filename = path.basename(String(args.filename || `slide-${num}.wav`));
    const rawDest = path.join(OUT_DIRS.giongDoc, `s${num}-${crypto.randomBytes(3).toString('hex')}-${filename}`);
    fs.writeFileSync(rawDest, Buffer.from(b64, 'base64'));
    scene.recordingPath = rawDest;
    scene.audioDuration = Number((await probeDuration(rawDest)).toFixed(2));
    cfg.provider = cfg.provider === 'scene_record' ? 'scene_record' : 'real_voice';
    saveConfig(cfg);
  }
  saveState(state);
  return { content: [{ type: 'text', text: 'attached' }], structuredContent: await uiPayload(state, cfg) };
}

async function appPlayVoiceSample(args) {
  const state = loadState();
  const pid = args.profile_id || state.activeVoiceId;
  const vp = (state.voiceProfiles || []).find((p) => p.id === pid);
  if (!vp || !vp.audioPath || !fs.existsSync(vp.audioPath)) {
    throw new Error('Không tìm thấy file mẫu giọng đã tải lên.');
  }
  const mastered = Boolean(args.mastered);
  let src = vp.audioPath;
  if (mastered) {
    if (!vp.studioMasterPath || !fs.existsSync(vp.studioMasterPath)) {
      const mPath = path.join(OUT_DIRS.giongDoc, `studio48k-${vp.id}.wav`);
      await masterAudio(vp.audioPath, mPath, { enhance: true, mastering: args.mastering || 'youtube_story' });
      vp.studioMasterPath = mPath;
      saveState(state);
    }
    src = vp.studioMasterPath;
  }
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ttai-smp-'));
  try {
    const mp3 = path.join(tmpDir, 'sample.mp3');
    await runFfmpeg(['-i', src, '-c:a', 'libmp3lame', '-b:a', '192k', mp3]);
    const dataUrl = `data:audio/mpeg;base64,${fs.readFileSync(mp3).toString('base64')}`;
    return {
      content: [{ type: 'text', text: 'sample ok' }],
      structuredContent: { audioDataUrl: dataUrl, name: vp.name || '', mastered },
    };
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

async function appCloneVoiceOnline(args) {
  const state = loadState();
  const cfg = loadConfig();
  const pid = args.profile_id || state.activeVoiceId;
  const vp = (state.voiceProfiles || []).find((p) => p.id === pid);
  if (!vp || !vp.audioPath) throw new Error('Chưa chọn mẫu giọng cá nhân để clone.');
  const vid = await cloneVoiceElevenlabs(cfg.elevenlabsKey, vp.name, vp.audioPath);
  vp.elevenlabsVoiceId = vid;
  cfg.elevenlabsVoiceId = vid;
  cfg.provider = 'elevenlabs';
  saveState(state);
  saveConfig(cfg);
  return { content: [{ type: 'text', text: vid }], structuredContent: await uiPayload(state, cfg) };
}

async function appUploadBgm(args) {
  const filename = path.basename(String(args.filename || 'bgm.mp3'));
  const raw = Buffer.from(String(args.base64_data || ''), 'base64');
  if (raw.length < 1024) throw new Error('File nhạc nền quá nhỏ hoặc bị lỗi.');
  const dest = path.join(OUT_DIRS.nhacNen, `${crypto.randomBytes(4).toString('hex')}-${filename}`);
  fs.writeFileSync(dest, raw);
  const cfg = loadConfig();
  cfg.bgmCustomPath = dest;
  cfg.bgmCustomName = path.basename(filename, path.extname(filename));
  cfg.bgmPreset = 'custom';
  saveConfig(cfg);
  return { content: [{ type: 'text', text: 'bgm saved' }], structuredContent: await uiPayload(loadState(), cfg) };
}

async function appPreviewBgm(args) {
  const state = loadState();
  const cfg = loadConfig();
  let changed = false;
  if (args.bgm_preset !== undefined && args.bgm_preset !== null) {
    cfg.bgmPreset = String(args.bgm_preset);
    changed = true;
  }
  if (args.bgm_volume !== undefined && args.bgm_volume !== null) {
    cfg.bgmVolume = Math.max(0, Math.min(100, Number(args.bgm_volume)));
    changed = true;
  }
  if (changed) saveConfig(cfg);

  const preset = String(cfg.bgmPreset || 'documentary_warm');
  const vol = Math.max(0, Math.min(100, Number(cfg.bgmVolume ?? 42)));
  const customPath = cfg.bgmCustomPath || '';
  const customMtime = preset === 'custom' && customPath && fs.existsSync(customPath)
    ? Math.round(fs.statSync(customPath).mtimeMs)
    : 0;
  const key = crypto.createHash('sha256').update(JSON.stringify({ v: 'bgm2', preset, vol, customPath, customMtime })).digest('hex').slice(0, 16);
  const cacheDir = OUT_DIRS.boNhoDemAudio;
  fs.mkdirSync(cacheDir, { recursive: true });
  const cacheMp3 = path.join(cacheDir, `bgmprev-${key}.mp3`);
  if (!fs.existsSync(cacheMp3) || fs.statSync(cacheMp3).size < 1024) {
    await generateBgmPreviewMp3(preset, customPath, vol, cacheMp3);
  }
  const dur = Number((await probeDuration(cacheMp3)).toFixed(2));
  const dataUrl = `data:audio/mpeg;base64,${fs.readFileSync(cacheMp3).toString('base64')}`;
  return {
    content: [{ type: 'text', text: 'bgm preview ok' }],
    structuredContent: { audioDataUrl: dataUrl, durationSec: dur, preset, bgmVolume: vol },
  };
}

async function appAttachSceneImage(args) {
  const num = Number(args.slide_number || 1);
  const state = loadState();
  const scene = (state.scenes || []).find((s) => Number(s.number) === num);
  if (!scene) throw new Error(`Không tìm thấy Cảnh ${num}.`);
  if (args.action === 'clear') {
    scene.imagePath = '';
    saveState(state);
    return { content: [{ type: 'text', text: 'cleared' }], structuredContent: await uiPayload(state) };
  }
  const raw = Buffer.from(String(args.base64_data || ''), 'base64');
  if (raw.length < 128) throw new Error('File ảnh không hợp lệ hoặc bị trống.');
  const ext = path.extname(String(args.filename || 'scene.png')).toLowerCase() || '.png';
  const uploadDir = OUT_DIRS.anhNhung;
  fs.mkdirSync(uploadDir, { recursive: true });
  const dest = path.join(uploadDir, `img-s${num}-${Date.now()}${ext}`);
  fs.writeFileSync(dest, raw);
  scene.imagePath = dest;
  saveState(state);
  return { content: [{ type: 'text', text: 'image attached' }], structuredContent: await uiPayload(state) };
}

async function generateImageViaGemini(apiKey, prompt, aspectRatio = '16:9') {
  if (!apiKey) return null;
  const geminiModels = ['gemini-2.5-flash-image-preview', 'gemini-2.0-flash-preview-image-generation'];
  for (const model of geminiModels) {
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseModalities: ['TEXT', 'IMAGE'] },
        }),
      });
      if (!res.ok) continue;
      const data = await res.json();
      const parts = data?.candidates?.[0]?.content?.parts || [];
      const imgPart = parts.find((p) => p?.inlineData?.data);
      if (imgPart?.inlineData?.data) {
        const mime = String(imgPart.inlineData.mimeType || 'image/png').toLowerCase();
        const ext = mime.includes('jpeg') || mime.includes('jpg') ? '.jpg' : (mime.includes('webp') ? '.webp' : '.png');
        return { buffer: Buffer.from(imgPart.inlineData.data, 'base64'), ext };
      }
    } catch { /* try next */ }
  }
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-002:predict?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        instances: [{ prompt }],
        parameters: { sampleCount: 1, aspectRatio: ['16:9', '9:16', '1:1', '4:5'].includes(aspectRatio) ? aspectRatio : '16:9' },
      }),
    });
    if (res.ok) {
      const data = await res.json();
      const b64 = data?.predictions?.[0]?.bytesBase64Encoded;
      if (b64) return { buffer: Buffer.from(b64, 'base64'), ext: '.png' };
    }
  } catch { /* ignore */ }
  return null;
}

async function appGenerateSceneImage(args) {
  const state = loadState();
  const cfg = loadConfig();
  const scenes = state.scenes || [];
  if (!scenes.length) throw new Error('Chưa có phân cảnh nào để tạo minh họa.');
  const mode = String(args.mode || 'single').toLowerCase();
  const num = Number(args.slide_number || 1);
  const targets = mode === 'all'
    ? scenes
    : scenes.filter((s) => Number(s.number) === num);
  if (!targets.length) throw new Error(`Không tìm thấy Cảnh ${num}.`);

  const apiKey = String(cfg.geminiKey || process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '').trim();
  const ar = state.aspectRatio || '16:9';
  const uploadDir = OUT_DIRS.anhVaSvgAi;
  fs.mkdirSync(uploadDir, { recursive: true });

  let generatedImages = 0;
  let generatedSvgs = 0;
  for (const sc of targets) {
    const prompt = `Create a ${ar} cinematic documentary illustration in the style of Vox / history essays for scene "${sc.title || ''}". Concept: ${(sc.script || (sc.points || []).join(', ')).slice(0, 220)}. Warm amber gold (#f59e0b) and cyan blue (#38bdf8) lighting on deep dark obsidian background. Strictly NO purple/violet hues, NO text, letters, or numbers anywhere.`;
    const img = apiKey ? await generateImageViaGemini(apiKey, prompt, ar) : null;
    if (img?.buffer?.length > 128) {
      const dest = path.join(uploadDir, `ai-s${sc.number}-${Date.now()}${img.ext}`);
      fs.writeFileSync(dest, img.buffer);
      sc.imagePath = dest;
      generatedImages += 1;
    } else {
      const svgRes = await runInPluginAiDirector({ action: 'draw_svg', state, cfg, slideNumber: sc.number });
      const updated = (svgRes?.scenes || []).find((x) => Number(x.number) === Number(sc.number));
      if (updated?.svgVisual) {
        sc.svgVisual = updated.svgVisual;
        if (!sc.template || sc.template === 'chapter-hook' || sc.template === 'quote-cinema') {
          sc.template = 'documentary-stage';
        }
        generatedSvgs += 1;
      }
    }
  }
  saveState(state);
  const msg = generatedImages > 0
    ? `✓ Đã tạo ${generatedImages} ảnh minh họa điện ảnh${generatedSvgs ? ` và ${generatedSvgs} sơ đồ SVG động` : ''} ngay trong plugin`
    : `✓ Đã tự vẽ ${generatedSvgs} sơ đồ SVG minh họa động ngay trong plugin`;
  return {
    content: [{ type: 'text', text: msg }],
    structuredContent: {
      ...(await uiPayload(state, cfg)),
      generatedImages,
      generatedSvgs,
      aiMessage: msg,
    },
  };
}

// ---- Async Preview Worker ----

const PREVIEW_JOB = {
  jobId: '',
  status: 'idle',
  step: '',
  startedAt: 0,
  elapsedSec: 0,
  slideNumber: 0,
  provider: '',
  audioDataUrl: '',
  durationSec: 0,
  error: '',
};

function previewSnapshot() {
  const snap = { ...PREVIEW_JOB };
  if (snap.status === 'running' && snap.startedAt) {
    snap.elapsedSec = Number(((Date.now() - snap.startedAt) / 1000).toFixed(1));
  }
  return snap;
}

async function appStartPreviewAudio(args) {
  const num = Number(args.slide_number || 0);
  const state = loadState();
  const cfg = loadConfig();

  let cfgChanged = false;
  if (args.free_voice_id && String(args.free_voice_id) !== String(cfg.freeVoiceId || '')) {
    const fvSync = resolveFreeVoicePreset(args.free_voice_id);
    cfg.freeVoiceId = fvSync.id;
    cfg.edgeVoice = fvSync.edgeVoice;
    cfg.edgePitch = fvSync.edgePitch;
    cfgChanged = true;
  }
  for (const [ak, ck] of [['provider', 'provider'], ['free_voice_id', 'freeVoiceId'], ['edge_voice', 'edgeVoice'], ['gemini_voice', 'geminiVoice'], ['gemini_model', 'geminiModel'], ['gemini_style', 'geminiStyle'], ['gemini_accent', 'geminiAccent'], ['gemini_style_custom', 'geminiStyleCustom'], ['clone_style', 'cloneStyle'], ['vieneu_style', 'vieneuStyle'], ['blend_voice', 'blendVoice'], ['user_tone', 'userTone'], ['vieneu_voice', 'vieneuVoice'], ['voicestudio_quant', 'voicestudioQuant'], ['voicestudio_device', 'voicestudioDevice'], ['voicestudio_steps', 'voicestudioSteps'], ['mastering', 'masteringPreset'], ['pace_mode', 'paceMode'], ['bgm_preset', 'bgmPreset']]) {
    if (args[ak]) { cfg[ck] = String(args[ak]); cfgChanged = true; }
  }
  if (args.speed !== undefined && args.speed !== null) {
    cfg.speed = Math.max(0.75, Math.min(1.35, Number(args.speed)));
    cfgChanged = true;
  }
  if (args.edge_pitch !== undefined && args.edge_pitch !== null) {
    cfg.edgePitch = Number(args.edge_pitch);
    cfgChanged = true;
  }
  if (args.blend_level !== undefined && args.blend_level !== null) {
    cfg.blendLevel = Math.max(0, Math.min(100, Number(args.blend_level)));
    cfgChanged = true;
  }
  if (args.voice_pitch !== undefined && args.voice_pitch !== null) {
    cfg.voicePitch = Math.max(-8, Math.min(8, Number(args.voice_pitch)));
    cfgChanged = true;
  }
  if (args.voice_clarity !== undefined && args.voice_clarity !== null) {
    cfg.voiceClarity = Math.max(0, Math.min(2, Number(args.voice_clarity)));
    cfgChanged = true;
  }
  if (args.bgm_preset !== undefined && args.bgm_preset !== null) {
    cfg.bgmPreset = String(args.bgm_preset);
    cfgChanged = true;
  }
  if (args.bgm_volume !== undefined && args.bgm_volume !== null) {
    cfg.bgmVolume = Math.max(0, Math.min(100, Number(args.bgm_volume)));
    cfgChanged = true;
  }
  if (args.voice_warmth !== undefined && args.voice_warmth !== null) {
    cfg.voiceWarmth = Math.max(0, Math.min(2, Number(args.voice_warmth)));
    cfgChanged = true;
  }
  if (cfgChanged) saveConfig(cfg);

  const provider = cfg.provider || 'edge_free';
  const isRealVoiceMode = ['real_voice', 'scene_record'].includes(provider);
  const lockSingleVoice = cfg.lockSingleVoice !== false;
  const allowSceneRec = isRealVoiceMode || !lockSingleVoice;
  const forceOnline = !allowSceneRec || num === 0 || Boolean(args.force_online);
  let text = '';
  let recPath = '';
  if (num === 0 && isRealVoiceMode) {
    recPath = (state.scenes || []).find((s) => s.recordingPath && fs.existsSync(s.recordingPath))?.recordingPath
      || (state.fullVoicePath && fs.existsSync(state.fullVoicePath) ? state.fullVoicePath : '')
      || activeVoiceProfile(state)?.audioPath
      || '';
    if (!recPath || !fs.existsSync(recPath)) {
      throw new Error(provider === 'scene_record'
        ? 'Chế độ Thu riêng từng cảnh: hãy bấm nút "Thu giọng" ở tab Nội dung để thu âm qua Máy nhắc chữ rồi nghe thử.'
        : 'Chưa có bản thu giọng thật. Hãy tải file giọng đọc lên hoặc bấm "Thu âm trực tiếp" trước khi nghe thử.');
    }
  } else if (num === 0 && (provider === 'vieneu_local' || provider === 'vieneu_preset_local')) {
    text = 'Nhiều người nghĩ nghiên cứu khoa học bắt đầu từ phòng thí nghiệm, nhưng thật ra mọi công trình đều khởi nguồn từ một câu hỏi đúng.';
  } else if (num === 0 && provider === 'voicestudio_local') {
    text = 'Xin chào các bạn, đây là giọng đọc của tôi đã được tái tạo miễn phí không giới hạn bằng VoiceStudio ngay trên máy.';
  } else if (num === 0 && provider === 'hf_clone') {
    text = 'Xin chào các bạn, đây là giọng đọc của tôi đã được tái tạo chuẩn phòng thu cho toàn bộ video.';
  } else if (num === 0 && provider === 'gemini_tts') {
    text = 'Nhiều người lầm tưởng những công trình vĩ đại bắt đầu từ phòng thí nghiệm... Nhưng thực chất, mọi bước ngoặt lịch sử đều khởi nguồn từ một câu hỏi đúng.';
  } else if (num === 0) {
    const fv = resolveFreeVoicePreset(cfg.freeVoiceId || cfg.edgeVoice);
    text = fv.demoText || 'Xin chào, đây là giọng đọc đã được chuẩn hóa phòng thu, sẵn sàng lồng tiếng cho video của bạn.';
  } else {
    const sc = (state.scenes || []).find((s) => Number(s.number) === num);
    if (!sc) throw new Error(`Không tìm thấy Slide ${num}.`);
    text = cleanSpokenText(sc.script || '');
    recPath = sc.recordingPath || '';
    const hasRecFile = Boolean(recPath && fs.existsSync(recPath));
    if (isRealVoiceMode) {
      const hasAnyRec = (state.scenes || []).some((s) => s.recordingPath && fs.existsSync(s.recordingPath))
        || Boolean(state.fullVoicePath && fs.existsSync(state.fullVoicePath));
      if (!hasAnyRec) {
        throw new Error('Bạn đang chọn chế độ Giọng tải lên / Thu âm nhưng chưa có file giọng. Hãy tải file giọng ở tab Giọng & Nhạc, hoặc chuyển sang "⚡ Giọng AI Miễn Phí (12 giọng)".');
      }
      if (!hasRecFile && lockSingleVoice) {
        throw new Error(`Đang bật Đồng bộ 1 giọng cho toàn bộ cảnh nhưng Cảnh ${num} chưa có bản thu giọng thật (không chèn giọng AI để tránh lẫn giọng). Hãy thu bổ sung Cảnh ${num} hoặc tắt khóa đồng bộ.`);
      }
    }
    if ((!hasRecFile || forceOnline) && !text) {
      throw new Error('Slide này chưa có lời thoại.');
    }
  }

  const useRecordedAudio = Boolean(recPath && fs.existsSync(recPath) && !forceOnline && (isRealVoiceMode || !lockSingleVoice));
  const recMtime = useRecordedAudio ? Math.round(fs.statSync(recPath).mtimeMs) : 0;

  const fv = resolveFreeVoicePreset(cfg.freeVoiceId || cfg.edgeVoice);
  const vp = activeVoiceProfile(state);
  const accentLbl = ({ north: 'Bắc', south: 'Nam', central: 'Trung' })[cfg.geminiAccent || 'north'] || 'Bắc';
  const voiceLabel = useRecordedAudio
    ? (provider === 'scene_record' ? 'Giọng thu từng cảnh' : 'Giọng thật đã tải lên')
    : (provider === 'gemini_tts'
      ? `🎭 Giọng Diễn Xuất AI (${cfg.geminiVoice || 'Orus'} · ${accentLbl})`
      : (['vieneu_local', 'hf_clone'].includes(provider) ? `Giọng của bạn (${vp?.name || 'Nhân bản 48kHz'})` : (fv?.name || 'Giọng AI')));
  const scForPo = num > 0 ? (state.scenes || []).find((s) => Number(s.number) === num) : null;
  const prosodyOverrides = scForPo?.prosodyOverrides || null;
  const bv = Number(cfg.bgmVolume ?? 42);
  const keyHash = crypto.createHash('sha256').update(JSON.stringify({
    text, provider, fv: fv.id, ev: cfg.edgeVoice, ep: cfg.edgePitch, gv: cfg.geminiVoice, gm: cfg.geminiModel, gs: cfg.geminiStyle, ga: cfg.geminiAccent || 'north', gsc: cfg.geminiStyleCustom,
    cs: cfg.cloneStyle, vns: cfg.vieneuStyle, vv: cfg.vieneuVoice, bv: cfg.blendVoice, bl: cfg.blendLevel, ut: cfg.userTone,
    vsq: cfg.voicestudioQuant, vsd: cfg.voicestudioDevice, vss: cfg.voicestudioSteps,
    m: cfg.masteringPreset, bgm: cfg.bgmPreset, bgmv: bv, s: cfg.speed, e: cfg.studioEnhance,
    vpitch: Number(cfg.voicePitch || 0), vclar: Number(cfg.voiceClarity || 0), vwarm: Number(cfg.voiceWarmth || 0), pmode: cfg.paceMode || 'normal',
    ts: Boolean(cfg.trimSilence), recPath: useRecordedAudio ? recPath : '', recMtime,
    vpId: vp?.id || '', refTxt: vp?.referenceText || '', po: prosodyOverrides, pv: 'expr12',
  })).digest('hex').slice(0, 20);
  const cacheMp3 = path.join(OUT_DIRS.boNhoDemAudio, `${keyHash}.mp3`);
  const cacheCuesPath = cacheMp3.replace(/\.mp3$/, '.cues.json');
  const isPortrait = Boolean((ASPECT_RATIOS[state.aspectRatio || '16:9'] || ASPECT_RATIOS['16:9']).isPortrait);
  const cleanTxt = cleanSpokenText(text);

  if (fs.existsSync(cacheMp3) && fs.statSync(cacheMp3).size > 512) {
    const dur = Number((await probeDuration(cacheMp3)).toFixed(2));
    const dataUrl = `data:audio/mpeg;base64,${fs.readFileSync(cacheMp3).toString('base64')}`;
    let cues = [];
    if (fs.existsSync(cacheCuesPath)) {
      try { cues = JSON.parse(fs.readFileSync(cacheCuesPath, 'utf8')); } catch {}
    }
    if ((!Array.isArray(cues) || !cues.length) && num > 0 && cleanTxt) {
      try {
        const al = await alignScriptToAudio(cacheMp3, text, cfg);
        cues = buildCaptionCues(text, dur, al.words || [], isPortrait);
        fs.writeFileSync(cacheCuesPath, JSON.stringify(cues), 'utf8');
      } catch {
        cues = buildCaptionCues(text, dur, [], isPortrait);
      }
    }
    if (num > 0) {
      const scMatch = (state.scenes || []).find((s) => Number(s.number) === num);
      if (scMatch) {
        scMatch._aiPreviewDur = dur;
        scMatch._aiPreviewText = cleanTxt;
        scMatch._aiPreviewCues = cues;
        saveState(state);
      }
    }
    return {
      content: [{ type: 'text', text: 'preview cached' }],
      structuredContent: {
        jobId: 'cached',
        status: 'done',
        step: 'Đã nạp từ bộ nhớ đệm ✓',
        elapsedSec: 0,
        slideNumber: num,
        provider,
        voiceLabel,
        durationSec: dur,
        audioDataUrl: dataUrl,
        cues,
      },
    };
  }

  const jobId = crypto.randomBytes(4).toString('hex');
  Object.assign(PREVIEW_JOB, {
    jobId,
    status: 'running',
    step: provider === 'vieneu_local'
      ? `Đang dựng lời thoại bằng giọng "${vp?.name || 'của bạn'}" (lần đầu ~10–18s, sau đó phát ngay)…`
      : (provider === 'gemini_tts'
        ? `🎭 Đang diễn xuất giọng đọc AI (${cfg.geminiVoice || 'Orus'})…`
        : 'Đang tạo bản nghe thử 48kHz…'),
    startedAt: Date.now(),
    elapsedSec: 0,
    slideNumber: num,
    provider,
    voiceLabel,
    audioDataUrl: '',
    durationSec: 0,
    cues: [],
    error: '',
  });

  (async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ttai-prev-'));
    try {
      const voicedWav = path.join(tmpDir, 'voiced.wav');
      const mixedWav = path.join(tmpDir, 'mixed.wav');
      let rawWords = [];
      if (useRecordedAudio) {
        let srcForMaster = recPath;
        if (num === 0) {
          const trimWav = path.join(tmpDir, 'trim15.wav');
          await runFfmpeg(['-t', '15', '-i', recPath, '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', trimWav]);
          srcForMaster = trimWav;
        }
        await masterAudio(srcForMaster, voicedWav, {
          enhance: cfg.studioEnhance !== false,
          mastering: cfg.masteringPreset || 'natural_human',
          speed: Number(cfg.speed || 1.0),
          trimSilence: Boolean(cfg.trimSilence),
          paceMode: cfg.paceMode || 'normal',
          clarity: Number(cfg.voiceClarity || 0),
          warmth: Number(cfg.voiceWarmth || 0),
          pitchPct: Number(cfg.voicePitch || 0),
        });
        if (num > 0 && cleanTxt) {
          try {
            const al = await alignScriptToAudio(voicedWav, text, cfg);
            rawWords = al.words || [];
          } catch {}
        }
      } else if (['edge_free', 'real_voice', 'scene_record', ''].includes(provider)) {
        if (!cleanTxt) {
          throw new Error('Cảnh này chưa có lời thoại để tạo giọng đọc.');
        }
        const edgeRes = await synthesizeEdgeTts(text, {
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
          cacheDir: OUT_DIRS.boNhoDemTts,
          prosodyOverrides,
        }, voicedWav);
        rawWords = edgeRes.words || [];
      } else {
        await synthesizeCloudTts(provider, text, cfg, vp, voicedWav, null, prosodyOverrides);
        if (num > 0 && cleanTxt) {
          try {
            const al = await alignScriptToAudio(voicedWav, text, cfg);
            rawWords = al.words || [];
          } catch {}
        }
      }

      await mixBgmAutoDuck(voicedWav, mixedWav, cfg.bgmPreset || 'none', cfg.bgmCustomPath || '', bv);
      const outMp3 = path.join(tmpDir, 'preview.mp3');
      await runFfmpeg(['-i', mixedWav, '-c:a', 'libmp3lame', '-b:a', '128k', outMp3]);
      const mp3Buf = fs.readFileSync(outMp3);
      fs.writeFileSync(cacheMp3, mp3Buf);
      const dur = Number((await probeDuration(outMp3)).toFixed(2));
      const cues = (num > 0 && cleanTxt) ? buildCaptionCues(text, dur, rawWords, isPortrait) : [];
      try { fs.writeFileSync(cacheCuesPath, JSON.stringify(cues), 'utf8'); } catch {}
      if (num > 0) {
        const latestState = loadState();
        const scMatch = (latestState.scenes || []).find((s) => Number(s.number) === num);
        if (scMatch) {
          scMatch._aiPreviewDur = dur;
          scMatch._aiPreviewText = cleanTxt;
          scMatch._aiPreviewCues = cues;
          saveState(latestState);
        }
      }
      if (PREVIEW_JOB.jobId === jobId) {
        Object.assign(PREVIEW_JOB, {
          status: 'done',
          step: 'Sẵn sàng phát thử ✓',
          elapsedSec: Number(((Date.now() - PREVIEW_JOB.startedAt) / 1000).toFixed(1)),
          durationSec: dur,
          audioDataUrl: `data:audio/mpeg;base64,${mp3Buf.toString('base64')}`,
          cues,
        });
      }
    } catch (err) {
      if (PREVIEW_JOB.jobId === jobId) {
        Object.assign(PREVIEW_JOB, {
          status: 'error',
          step: `Lỗi: ${err.message}`,
          elapsedSec: Number(((Date.now() - PREVIEW_JOB.startedAt) / 1000).toFixed(1)),
          error: err.message,
        });
      }
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  })();

  return { content: [{ type: 'text', text: 'preview started' }], structuredContent: previewSnapshot() };
}

async function appPreviewStatus() {
  const snap = previewSnapshot();
  return { content: [{ type: 'text', text: snap.status }], structuredContent: snap };
}

// ---- Async Render Worker ----

const RENDER_JOB = {
  jobId: '',
  status: 'idle',
  percent: 0,
  stage: 'idle',
  step: '',
  currentSlide: 0,
  totalSlides: 0,
  startedAt: 0,
  elapsedSec: 0,
  outputMp4: '',
  sizeBytes: 0,
  durationSec: 0,
  shareUrl: '',
  localUrl: '',
  downloadUrl: '',
  qrSvg: '',
  error: '',
};

function renderSnapshot() {
  const snap = { ...RENDER_JOB };
  if (snap.status === 'running' && snap.startedAt) {
    snap.elapsedSec = Number(((Date.now() - snap.startedAt) / 1000).toFixed(1));
  }
  return snap;
}

async function appStartRenderVideo(args) {
  if (RENDER_JOB.status === 'running') {
    return { content: [{ type: 'text', text: 'already running' }], structuredContent: renderSnapshot() };
  }
  const state = loadState();
  const cfg = loadConfig();
  if (!state.scenes?.length) throw new Error('Chưa có phân cảnh nào để xuất video.');

  const provider = args.provider || cfg.provider || 'edge_free';
  cfg.provider = provider;
  if (args.free_voice_id) {
    const fv = resolveFreeVoicePreset(args.free_voice_id);
    cfg.freeVoiceId = fv.id;
    cfg.edgeVoice = fv.edgeVoice;
    cfg.edgePitch = fv.edgePitch;
  }
  if (args.gemini_voice) cfg.geminiVoice = String(args.gemini_voice);
  if (args.gemini_style) cfg.geminiStyle = String(args.gemini_style);
  if (args.gemini_accent) cfg.geminiAccent = String(args.gemini_accent);
  if (args.resolution) state.resolution = args.resolution;
  if (args.aspect_ratio) state.aspectRatio = args.aspect_ratio;
  if (args.render_mode) { state.renderMode = args.render_mode; cfg.renderMode = args.render_mode; }
  if (args.template) state.stylePreset = args.template;
  if (args.bgm_preset) cfg.bgmPreset = args.bgm_preset;
  if (args.sfx_enabled !== undefined && args.sfx_enabled !== null) cfg.sfxEnabled = Boolean(args.sfx_enabled);
  if (args.bgm_volume !== undefined && args.bgm_volume !== null) {
    cfg.bgmVolume = Math.max(0, Math.min(100, Number(args.bgm_volume)));
  }
  if (args.subtitle_style) {
    state.subtitleStyle = String(args.subtitle_style);
    state.showSubtitles = state.subtitleStyle !== 'none';
    cfg.subtitleStyle = state.subtitleStyle;
  }
  if (args.export_dir !== undefined && args.export_dir !== null) {
    const rawDir = String(args.export_dir).trim();
    if (!rawDir) {
      cfg.exportDir = '';
    } else {
      const resolvedDir = path.resolve(rawDir);
      fs.mkdirSync(resolvedDir, { recursive: true });
      cfg.exportDir = resolvedDir;
    }
  }
  saveConfig(cfg);
  saveState(state);

  const selected = resolveExportScenes(state.scenes, args.export_scope || (args.scene_numbers ? 'custom' : 'all'), args.scene_numbers, args.active_slide);
  const outMp4 = defaultExportMp4Path(state.title, cfg, selected.suffix);
  const vp = activeVoiceProfile(state);
  const renderState = { ...state, scenes: selected.scenes };
  const jobId = crypto.randomBytes(4).toString('hex');

  Object.assign(RENDER_JOB, {
    jobId,
    status: 'running',
    percent: 1,
    stage: 'init',
    step: `Đang khởi tạo xuất MP4 (${selected.label})…`,
    currentSlide: 0,
    totalSlides: selected.scenes.length,
    startedAt: Date.now(),
    elapsedSec: 0,
    outputMp4: '',
    sizeBytes: 0,
    durationSec: 0,
    shareUrl: '',
    localUrl: '',
    downloadUrl: '',
    qrSvg: '',
    error: '',
  });

  (async () => {
    try {
      await buildVideoMp4(renderState, provider, cfg, vp, outMp4, (pct, stage, msg, cur, tot) => {
        Object.assign(RENDER_JOB, {
          percent: pct,
          stage,
          step: msg,
          currentSlide: cur,
          totalSlides: tot,
          elapsedSec: Number(((Date.now() - RENDER_JOB.startedAt) / 1000).toFixed(1)),
        });
      });
      const shareInfo = await registerVideo(outMp4, state.title || '');
      const durSec = Number((await probeDuration(outMp4)).toFixed(1));
      shareInfo.durationSec = durSec;

      const latest = loadState();
      latest.lastExportMp4 = outMp4;
      latest.lastExportShare = shareInfo;
      saveState(latest);

      Object.assign(RENDER_JOB, {
        status: 'done',
        percent: 100,
        stage: 'done',
        step: 'Hoàn tất xuất video MP4!',
        elapsedSec: Number(((Date.now() - RENDER_JOB.startedAt) / 1000).toFixed(1)),
        outputMp4: outMp4,
        sizeBytes: shareInfo.sizeBytes,
        durationSec: durSec,
        shareUrl: shareInfo.shareUrl,
        localUrl: shareInfo.localUrl,
        downloadUrl: shareInfo.downloadUrl,
        qrSvg: shareInfo.qrSvg,
      });
    } catch (err) {
      Object.assign(RENDER_JOB, {
        status: 'error',
        stage: 'error',
        step: `Lỗi xuất video: ${err.message}`,
        elapsedSec: Number(((Date.now() - RENDER_JOB.startedAt) / 1000).toFixed(1)),
        error: err.message,
      });
    }
  })();

  return { content: [{ type: 'text', text: 'render started' }], structuredContent: renderSnapshot() };
}

async function appRenderStatus() {
  const snap = renderSnapshot();
  if (snap.status === 'idle') {
    const st = loadState();
    const mp4 = st.lastExportMp4 || '';
    if (mp4 && fs.existsSync(mp4)) {
      const shareInfo = await registerVideo(mp4, st.title || '');
      snap.outputMp4 = mp4;
      snap.sizeBytes = shareInfo.sizeBytes;
      snap.durationSec = st.lastExportShare?.durationSec || Number((await probeDuration(mp4)).toFixed(1));
      snap.shareUrl = shareInfo.shareUrl;
      snap.localUrl = shareInfo.localUrl;
      snap.downloadUrl = shareInfo.downloadUrl;
      snap.qrSvg = shareInfo.qrSvg;
    }
  }
  return { content: [{ type: 'text', text: snap.status }], structuredContent: snap };
}

async function appCancelRender() {
  requestCancelRender();
  if (RENDER_JOB.status === 'running') {
    RENDER_JOB.step = 'Đang dừng xuất video…';
  }
  return { content: [{ type: 'text', text: 'cancel requested' }], structuredContent: renderSnapshot() };
}

async function appGetVideoChunk(args) {
  const st = loadState();
  const mp4 = st.lastExportMp4 || '';
  if (!mp4 || !fs.existsSync(mp4)) throw new Error('Chưa có file video MP4 đã xuất.');
  const total = fs.statSync(mp4).size;
  const offset = Math.max(0, Number(args.offset || 0));
  const length = Math.min(2097152, Math.max(65536, Number(args.length || 1572864)));
  const fd = fs.openSync(mp4, 'r');
  try {
    const buf = Buffer.alloc(Math.min(length, Math.max(0, total - offset)));
    const bytesRead = fs.readSync(fd, buf, 0, buf.length, offset);
    const nextOffset = offset + bytesRead;
    return {
      content: [{ type: 'text', text: 'chunk ok' }],
      structuredContent: {
        chunkBase64: buf.subarray(0, bytesRead).toString('base64'),
        offset,
        nextOffset,
        totalSize: total,
        done: nextOffset >= total,
        filename: path.basename(mp4),
      },
    };
  } finally {
    fs.closeSync(fd);
  }
}

async function appManageScene(args) {
  const action = String(args.action || 'add').toLowerCase();
  const num = Number(args.slide_number || 1);
  const state = loadState();
  const scenes = [...(state.scenes || [])];
  const idx = scenes.findIndex((s) => Number(s.number) === num);

  if (action === 'add') {
    const insertAt = idx >= 0 ? idx + 1 : scenes.length;
    scenes.splice(insertAt, 0, {
      number: insertAt + 1,
      title: 'Cảnh mới',
      points: ['Ý chính 1', 'Ý chính 2'],
      script: '',
      template: state.stylePreset || 'documentary-stage',
      transition: 'default',
      svgVisual: '',
      htmlSlide: '',
      imagePath: '',
      recordingPath: '',
      audioDuration: 0,
    });
  } else if (action === 'duplicate' && idx >= 0) {
    const copy = { ...scenes[idx], recordingPath: '', audioDuration: 0 };
    scenes.splice(idx + 1, 0, copy);
  } else if (action === 'delete' && idx >= 0) {
    if (scenes.length <= 1) throw new Error('Cần giữ lại ít nhất 1 phân cảnh.');
    scenes.splice(idx, 1);
  } else if (action === 'move_left' && idx > 0) {
    const [item] = scenes.splice(idx, 1);
    scenes.splice(idx - 1, 0, item);
  } else if (action === 'move_right' && idx >= 0 && idx < scenes.length - 1) {
    const [item] = scenes.splice(idx, 1);
    scenes.splice(idx + 1, 0, item);
  } else if (action === 'reorder') {
    const fromIdx = Number(args.from_index);
    const toIdx = Number(args.to_index);
    if (Number.isInteger(fromIdx) && Number.isInteger(toIdx) && fromIdx >= 0 && fromIdx < scenes.length && toIdx >= 0 && toIdx < scenes.length && fromIdx !== toIdx) {
      const [item] = scenes.splice(fromIdx, 1);
      scenes.splice(toIdx, 0, item);
    }
  }

  scenes.forEach((s, i) => { s.number = i + 1; });
  state.scenes = scenes;
  saveState(state);
  return { content: [{ type: 'text', text: `scene ${action} ok` }], structuredContent: await uiPayload(state) };
}

async function appGetSceneAudio(args) {
  const num = Number(args.slide_number || 1);
  const state = loadState();
  const cfg = loadConfig();
  const scene = (state.scenes || []).find((s) => Number(s.number) === num);
  if (!scene || !scene.recordingPath || !fs.existsSync(scene.recordingPath)) {
    return { content: [{ type: 'text', text: 'no audio' }], structuredContent: { hasAudio: false, audioDataUrl: '', durationSec: 0 } };
  }
  const mtime = Math.round(fs.statSync(scene.recordingPath).mtimeMs);
  const cacheKey = crypto.createHash('sha256').update(JSON.stringify({
    v: 'saud2',
    path: scene.recordingPath,
    mtime,
    enhance: cfg.studioEnhance !== false,
    mastering: cfg.masteringPreset || 'natural_human',
    speed: Number(cfg.speed || 1.0),
    trimSilence: Boolean(cfg.trimSilence),
    paceMode: cfg.paceMode || 'normal',
    clarity: Number(cfg.voiceClarity || 0),
    warmth: Number(cfg.voiceWarmth || 0),
    pitchPct: Number(cfg.voicePitch || 0),
  })).digest('hex').slice(0, 20);
  const cacheDir = OUT_DIRS.boNhoDemAudio;
  fs.mkdirSync(cacheDir, { recursive: true });
  const cacheMp3 = path.join(cacheDir, `saud-${cacheKey}.mp3`);
  if (fs.existsSync(cacheMp3) && fs.statSync(cacheMp3).size > 512) {
    const dur = Number((await probeDuration(cacheMp3)).toFixed(2));
    return {
      content: [{ type: 'text', text: 'ok' }],
      structuredContent: {
        hasAudio: true,
        durationSec: dur,
        audioDataUrl: `data:audio/mpeg;base64,${fs.readFileSync(cacheMp3).toString('base64')}`,
      },
    };
  }
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ttai-saud-'));
  try {
    const masteredWav = path.join(tmpDir, 'mastered.wav');
    await masterAudio(scene.recordingPath, masteredWav, {
      enhance: cfg.studioEnhance !== false,
      mastering: cfg.masteringPreset || 'natural_human',
      speed: Number(cfg.speed || 1.0),
      trimSilence: Boolean(cfg.trimSilence),
      paceMode: cfg.paceMode || 'normal',
      clarity: Number(cfg.voiceClarity || 0),
      warmth: Number(cfg.voiceWarmth || 0),
      pitchPct: Number(cfg.voicePitch || 0),
    });
    const mp3 = path.join(tmpDir, 'scene.mp3');
    await runFfmpeg(['-i', masteredWav, '-c:a', 'libmp3lame', '-b:a', '128k', mp3]);
    const mp3Buf = fs.readFileSync(mp3);
    try { fs.writeFileSync(cacheMp3, mp3Buf); } catch {}
    const dur = Number((await probeDuration(masteredWav)).toFixed(2));
    return {
      content: [{ type: 'text', text: 'ok' }],
      structuredContent: {
        hasAudio: true,
        durationSec: dur,
        audioDataUrl: `data:audio/mpeg;base64,${mp3Buf.toString('base64')}`,
      },
    };
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

async function appAiDirector(args) {
  const state = loadState();
  const cfg = loadConfig();
  const action = String(args.action || 'rewrite_all');
  const slideNumber = Number(args.slide_number || 1);
  const instruction = String(args.instruction || '');
  const createMode = String(args.create_mode || '');
  const genre = String(args.genre || '');
  const sceneCount = Number(args.scene_count || 0);
  const aspectRatio = String(args.aspect_ratio || '');
  const autoVoice = args.auto_voice !== false;
  const res = await runInPluginAiDirector({ action, state, cfg, slideNumber, instruction, createMode, genre, sceneCount, aspectRatio });
  if (Array.isArray(res.scenes) && res.scenes.length) state.scenes = res.scenes;
  if (res.title) state.title = res.title;
  if (res.visualTheme) state.visualTheme = String(res.visualTheme);
  if (res.aspectRatio) state.aspectRatio = res.aspectRatio;
  if (res.subtitleStyle) {
    state.subtitleStyle = res.subtitleStyle;
    state.showSubtitles = res.subtitleStyle !== 'none';
  }
  if (res.useTemplateOverride !== undefined) state.useTemplateOverride = Boolean(res.useTemplateOverride);
  if (createMode === 'from_prompt') {
    state.fullVoicePath = '';
    state.fullVoiceName = '';
    state.sourceName = '';
  }
  if (autoVoice && (res.recommendedVoiceId || res.recommendedBgm)) {
    if (res.recommendedVoiceId && (cfg.provider || 'edge_free') === 'edge_free') {
      const fv = resolveFreeVoicePreset(res.recommendedVoiceId);
      cfg.freeVoiceId = fv.id;
      cfg.edgeVoice = fv.edgeVoice;
      cfg.edgePitch = fv.edgePitch;
      cfg.masteringPreset = fv.mastering;
      cfg.paceMode = fv.paceMode;
      cfg.speed = fv.speed;
    }
    if (res.recommendedBgm) cfg.bgmPreset = res.recommendedBgm;
    saveConfig(cfg);
  }
  state.isDraft = false;
  saveState(state);
  exportScriptArchive(OUT_DIRS.kichBanHeThong, state);
  return {
    content: [{ type: 'text', text: res.message || 'AI director ok' }],
    structuredContent: {
      ...(await uiPayload(state, cfg)),
      usedCloud: Boolean(res.usedCloud),
      aiMessage: res.message || 'Đã cập nhật xong ✓',
    },
  };
}

async function appSaveSettings(args) {
  const cfg = loadConfig();
  if (args.freeVoiceId) {
    const fv = resolveFreeVoicePreset(args.freeVoiceId);
    cfg.freeVoiceId = fv.id;
    cfg.edgeVoice = args.edgeVoice ?? fv.edgeVoice;
    cfg.edgePitch = Number(args.edgePitch ?? fv.edgePitch ?? 0);
    cfg.speed = Number(args.speed ?? fv.speed ?? 1.0);
    cfg.masteringPreset = args.masteringPreset || fv.mastering || 'natural_human';
    cfg.paceMode = args.paceMode || fv.paceMode || 'normal';
    cfg.voicePitch = Number(args.voicePitch ?? fv.pitchPct ?? 0);
    cfg.voiceClarity = Number(args.voiceClarity ?? 0);
    cfg.voiceWarmth = Number(args.voiceWarmth ?? 0);
  }
  for (const k of [
    'provider', 'freeVoiceId', 'edgeVoice', 'edgePitch', 'geminiVoice', 'geminiModel', 'geminiStyle', 'geminiAccent', 'geminiStyleCustom', 'cloneStyle', 'vieneuStyle', 'vieneuVoice', 'blendVoice', 'blendLevel', 'userTone', 'voicestudioQuant', 'voicestudioDevice', 'voicestudioSteps', 'voicestudioUrl', 'masteringPreset', 'voicePitch', 'voiceClarity', 'voiceWarmth', 'paceMode', 'bgmPreset', 'bgmVolume',
    'elevenlabsModel', 'elevenlabsVoiceId', 'fishReferenceId', 'minimaxGroupId', 'minimaxVoiceId',
    'openaiBaseUrl', 'openaiTtsModel', 'openaiVoice', 'stability', 'similarity', 'style', 'speed',
    'studioEnhance', 'lockSingleVoice', 'trimSilence', 'renderMode', 'subtitleStyle', 'micDevice', 'voiceLocked', 'setupConfirmed', 'sfxEnabled',
  ]) {
    if (args[k] !== undefined && args[k] !== null) cfg[k] = args[k];
  }
  for (const sk of ['geminiKey', 'elevenlabsKey', 'fishKey', 'minimaxKey', 'openaiKey', 'groqKey', 'hfToken']) {
    const val = args[sk];
    if (typeof val === 'string' && val.trim() && !val.includes('••••')) {
      cfg[sk] = val.trim();
    }
  }
  if (args.exportDir !== undefined && args.exportDir !== null) {
    const rawDir = String(args.exportDir).trim();
    if (!rawDir) {
      cfg.exportDir = '';
    } else {
      const resolved = path.resolve(rawDir);
      fs.mkdirSync(resolved, { recursive: true });
      cfg.exportDir = resolved;
    }
  }
  saveConfig(cfg);
  return { content: [{ type: 'text', text: 'settings saved' }], structuredContent: await uiPayload(loadState(), cfg) };
}

async function appPickExportDir() {
  const cfg = loadConfig();
  const initDir = resolveExportDir(cfg);
  try { fs.mkdirSync(initDir, { recursive: true }); } catch {}

  let chosen = '';
  if (process.platform === 'win32') {
    const psScript = `
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
Add-Type -AssemblyName System.Windows.Forms
$dlg = New-Object System.Windows.Forms.FolderBrowserDialog
$dlg.Description = 'Chon thu muc luu file video MP4'
$dlg.ShowNewFolderButton = $true
if ($env:TT_INIT_DIR -and (Test-Path $env:TT_INIT_DIR)) { $dlg.SelectedPath = $env:TT_INIT_DIR }
$owner = New-Object System.Windows.Forms.Form -Property @{ TopMost = $true }
if ($dlg.ShowDialog($owner) -eq [System.Windows.Forms.DialogResult]::OK) {
  Write-Output $dlg.SelectedPath
}
$owner.Dispose()
`;
    chosen = await new Promise((resolve, reject) => {
      execFile(
        'powershell.exe',
        ['-NoProfile', '-STA', '-Command', psScript],
        { env: { ...process.env, TT_INIT_DIR: initDir }, encoding: 'utf8', windowsHide: true, timeout: 120000 },
        (err, stdout) => {
          if (err && !stdout) reject(err);
          else resolve(String(stdout || '').trim());
        },
      );
    });
  } else if (process.platform === 'darwin') {
    chosen = await new Promise((resolve) => {
      execFile(
        'osascript',
        ['-e', 'POSIX path of (choose folder with prompt "Chọn thư mục lưu file MP4")'],
        { encoding: 'utf8', timeout: 120000 },
        (_err, stdout) => resolve(String(stdout || '').trim()),
      );
    });
  } else {
    chosen = await new Promise((resolve) => {
      execFile(
        'zenity',
        ['--file-selection', '--directory', '--title=Chọn thư mục lưu file MP4'],
        { encoding: 'utf8', timeout: 120000 },
        (_err, stdout) => resolve(String(stdout || '').trim()),
      );
    });
  }

  if (!chosen) {
    return {
      content: [{ type: 'text', text: 'cancelled' }],
      structuredContent: { ...(await uiPayload(loadState(), cfg)), cancelled: true },
    };
  }
  const resolved = path.resolve(chosen);
  fs.mkdirSync(resolved, { recursive: true });
  cfg.exportDir = resolved;
  saveConfig(cfg);
  return {
    content: [{ type: 'text', text: resolved }],
    structuredContent: { ...(await uiPayload(loadState(), cfg)), cancelled: false },
  };
}

async function appOpenExportDir() {
  const dir = resolveExportDir(loadConfig());
  fs.mkdirSync(dir, { recursive: true });
  const cmd = process.platform === 'win32' ? 'explorer.exe' : (process.platform === 'darwin' ? 'open' : 'xdg-open');
  const child = spawn(cmd, [dir], { detached: true, stdio: 'ignore', windowsHide: false });
  child.unref();
  return { content: [{ type: 'text', text: dir }], structuredContent: { exportDir: dir } };
}

async function appResetProject() {
  const state = loadState();
  Object.assign(state, {
    title: 'Bài giảng mới',
    sourceName: '',
    sourcePath: '',
    sourceText: '',
    scenes: [],
    fullVoicePath: '',
    fullVoiceName: '',
    lastExportMp4: '',
    lastExportShare: {},
    approved: false,
    isDraft: false,
    useTemplateOverride: false,
  });
  saveState(state);
  return {
    content: [{ type: 'text', text: 'project reset' }],
    structuredContent: await uiPayload(state),
  };
}

// ---- Tool Registry ----

const UI_META = { ui: { resourceUri: APP_URI } };
const PANE_META = {
  ui: { resourceUri: APP_URI },
  'com.google.antigravity/ui': {
    entrypoints: [
      { type: 'aux_pane', title: 'Trợ Lý Dựng Video' },
    ],
  },
};
const APP_ONLY_META = { ui: { visibility: ['app'] } };

const TOOLS = [
  {
    name: 'open_studio',
    title: 'Trợ Lý Dựng Video',
    description: 'Mở giao diện khung bên Trợ Lý Dựng Video (v3.0) để tải PPTX/PPT/Word/PDF, chọn mẫu điện ảnh & SVG tự vẽ, thu giọng thật với Máy nhắc chữ và xuất MP4.',
    inputSchema: { type: 'object', properties: {} },
    _meta: PANE_META,
  },
  {
    name: 'read_document',
    description: 'Đọc tài liệu PowerPoint (.pptx/.ppt), Word (.docx/.doc), PDF (.pdf) hoặc văn bản (.txt/.md) thuần Node.js.',
    inputSchema: {
      type: 'object',
      properties: { path: { type: 'string' } },
      required: ['path'],
    },
  },
  {
    name: 'get_project',
    description: 'Đọc dự án đang mở trong Studio (bản nháp các cảnh, lời thoại, nội dung gốc của tài liệu vừa tải lên) để AI biên tập lại thành kịch bản video.',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'list_templates',
    description: 'Xem danh sách 12 mẫu video chuyển động HTML5/CSS3/SVG đa dạng sẵn có (kinetic-shorts, data-story, documentary-dark, timeline-chronicle, split-compare...).',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'save_lesson_package',
    description: 'Lưu gói bài giảng .ttai.json (có thể phối trộn nhiều template khác nhau theo từng cảnh) và đẩy lên Studio.',
    inputSchema: {
      type: 'object',
      properties: {
        package_json: { type: 'string' },
        output_path: { type: 'string' },
      },
      required: ['package_json'],
    },
    _meta: UI_META,
  },
  {
    name: 'update_slide',
    description: 'Cập nhật nhanh tiêu đề, ý chính, lời thoại, template hoặc html_slide cho một cảnh cụ thể.',
    inputSchema: {
      type: 'object',
      properties: {
        slide_number: { type: 'integer' },
        title: { type: 'string' },
        points: { type: 'array', items: { type: 'string' } },
        script: { type: 'string' },
        template: { type: 'string' },
        svg_visual: { type: 'string', description: 'Đoạn mã <svg viewBox="0 0 800 450">...</svg> minh họa động (dùng data-draw="1" và data-step="0..3").' },
        image_path: { type: 'string', description: 'Đường dẫn file ảnh minh họa (.png/.jpg/.webp) cho phân cảnh.' },
        html_slide: { type: 'string' },
        transition: { type: 'string' },
        camera_move: { type: 'string', description: 'Chuyển động máy quay: auto, push_in, pull_out, punch_in, pan_left, pan_right, dutch_tilt, static.' },
        emphasis_mode: { type: 'string', description: 'Kiểu nhấn mạnh: spotlight, punch_zoom, marker_highlight, dim_focus.' },
        image_fit: { type: 'string', description: 'Vị trí ảnh: stage (khung chính) hoặc bg (ảnh nền mờ).' },
      },
      required: ['slide_number'],
    },
    _meta: UI_META,
  },
  {
    name: 'import_real_voice',
    description: 'Đưa file ghi âm giọng thật vào để làm sạch chuẩn phòng thu (-14 LUFS) và tự động cắt/khớp vào toàn bộ cảnh (mode=full) hoặc 1 cảnh riêng (mode=scene).',
    inputSchema: {
      type: 'object',
      properties: {
        audio_path: { type: 'string' },
        mode: { type: 'string', enum: ['full', 'scene'] },
        slide_number: { type: 'integer' },
      },
      required: ['audio_path'],
    },
    _meta: UI_META,
  },
  {
    name: 'list_voices',
    description: 'Kiểm tra trạng thái giọng thật, mẫu giọng clone và cấu hình TTS hiện tại.',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'render_video',
    description: 'Xuất video MP4 chuyển động đa mẫu (puppeteer + ffmpeg-static) từ dự án đang mở trong Studio.',
    inputSchema: {
      type: 'object',
      properties: {
        output_mp4: { type: 'string' },
        provider: { type: 'string', enum: ['vieneu_local', 'vieneu_preset_local', 'voicestudio_local', 'hf_clone', 'vieneu_preset', 'real_voice', 'scene_record', 'edge_free', 'fish', 'elevenlabs', 'minimax', 'gemini_tts', 'openai'] },
        resolution: { type: 'string', enum: ['720p', '1080p'] },
        aspect_ratio: { type: 'string', enum: ['16:9', '9:16', '1:1', '4:5'] },
        render_mode: { type: 'string', enum: ['smart', 'motion', 'fast'] },
        template: { type: 'string' },
        bgm_preset: { type: 'string' },
        subtitle_style: { type: 'string', enum: ['cinema', 'tiktok', 'box', 'none'] },
        scene_numbers: { type: 'string', description: 'Tùy chọn xuất nhanh một số cảnh, ví dụ "1", "1-2", "1,3,5". Bỏ trống để xuất toàn bộ.' },
      },
    },
    _meta: UI_META,
  },
  { name: 'app_get_state', description: 'App-only', inputSchema: { type: 'object', properties: {} }, _meta: APP_ONLY_META },
  { name: 'app_upload_document', description: 'App-only', inputSchema: { type: 'object', properties: { filename: { type: 'string' }, base64_data: { type: 'string' } }, required: ['filename', 'base64_data'] }, _meta: APP_ONLY_META },
  { name: 'app_save_scenes', description: 'App-only', inputSchema: { type: 'object', properties: {}, additionalProperties: true }, _meta: APP_ONLY_META },
  { name: 'app_apply_template', description: 'App-only', inputSchema: { type: 'object', properties: {}, additionalProperties: true }, _meta: APP_ONLY_META },
  { name: 'app_render_template_html', description: 'App-only', inputSchema: { type: 'object', properties: {}, additionalProperties: true }, _meta: APP_ONLY_META },
  { name: 'app_start_mic_record', description: 'App-only', inputSchema: { type: 'object', properties: {}, additionalProperties: true }, _meta: APP_ONLY_META },
  { name: 'app_stop_mic_record', description: 'App-only', inputSchema: { type: 'object', properties: {} }, _meta: APP_ONLY_META },
  { name: 'app_upload_voice', description: 'App-only', inputSchema: { type: 'object', properties: { filename: { type: 'string' }, base64_data: { type: 'string' } }, required: ['filename', 'base64_data'] }, _meta: APP_ONLY_META },
  { name: 'app_upload_full_voice', description: 'App-only', inputSchema: { type: 'object', properties: { filename: { type: 'string' }, base64_data: { type: 'string' } }, required: ['filename', 'base64_data'] }, _meta: APP_ONLY_META },
  { name: 'app_delete_voice_profile', description: 'App-only', inputSchema: { type: 'object', properties: { profile_id: { type: 'string' } }, required: ['profile_id'] }, _meta: APP_ONLY_META },
  { name: 'app_attach_slide_audio', description: 'App-only', inputSchema: { type: 'object', properties: { slide_number: { type: 'integer' } }, required: ['slide_number'], additionalProperties: true }, _meta: APP_ONLY_META },
  { name: 'app_play_voice_sample', description: 'App-only', inputSchema: { type: 'object', properties: {}, additionalProperties: true }, _meta: APP_ONLY_META },
  { name: 'app_clone_voice_online', description: 'App-only', inputSchema: { type: 'object', properties: {}, additionalProperties: true }, _meta: APP_ONLY_META },
  { name: 'app_upload_bgm', description: 'App-only', inputSchema: { type: 'object', properties: { filename: { type: 'string' }, base64_data: { type: 'string' } }, required: ['filename', 'base64_data'] }, _meta: APP_ONLY_META },
  { name: 'app_preview_bgm', description: 'App-only', inputSchema: { type: 'object', properties: {}, additionalProperties: true }, _meta: APP_ONLY_META },
  { name: 'app_attach_scene_image', description: 'App-only', inputSchema: { type: 'object', properties: {}, additionalProperties: true }, _meta: APP_ONLY_META },
  { name: 'app_generate_scene_image', description: 'App-only', inputSchema: { type: 'object', properties: {}, additionalProperties: true }, _meta: APP_ONLY_META },
  { name: 'app_start_preview_audio', description: 'App-only', inputSchema: { type: 'object', properties: {}, additionalProperties: true }, _meta: APP_ONLY_META },
  { name: 'app_preview_status', description: 'App-only', inputSchema: { type: 'object', properties: {} }, _meta: APP_ONLY_META },
  { name: 'app_start_render_video', description: 'App-only', inputSchema: { type: 'object', properties: {}, additionalProperties: true }, _meta: APP_ONLY_META },
  { name: 'app_render_status', description: 'App-only', inputSchema: { type: 'object', properties: {} }, _meta: APP_ONLY_META },
  { name: 'app_cancel_render', description: 'App-only', inputSchema: { type: 'object', properties: {} }, _meta: APP_ONLY_META },
  { name: 'app_get_video_chunk', description: 'App-only', inputSchema: { type: 'object', properties: { offset: { type: 'integer' }, length: { type: 'integer' } } }, _meta: APP_ONLY_META },
  { name: 'app_manage_scene', description: 'App-only', inputSchema: { type: 'object', properties: { action: { type: 'string' }, slide_number: { type: 'integer' }, from_index: { type: 'integer' }, to_index: { type: 'integer' } } }, _meta: APP_ONLY_META },
  { name: 'app_get_scene_audio', description: 'App-only', inputSchema: { type: 'object', properties: { slide_number: { type: 'integer' } } }, _meta: APP_ONLY_META },
  { name: 'app_save_settings', description: 'App-only', inputSchema: { type: 'object', properties: {}, additionalProperties: true }, _meta: APP_ONLY_META },
  { name: 'app_voicestudio_status', description: 'App-only', inputSchema: { type: 'object', properties: { quant: { type: 'string' } } }, _meta: APP_ONLY_META },
  { name: 'app_setup_voicestudio', description: 'App-only', inputSchema: { type: 'object', properties: { quant: { type: 'string' } } }, _meta: APP_ONLY_META },
  { name: 'app_vieneu_status', description: 'App-only', inputSchema: { type: 'object', properties: {} }, _meta: APP_ONLY_META },
  { name: 'app_setup_vieneu', description: 'App-only', inputSchema: { type: 'object', properties: {} }, _meta: APP_ONLY_META },
  { name: 'app_play_preset_demo', description: 'App-only', inputSchema: { type: 'object', properties: { voice: { type: 'string' } } }, _meta: APP_ONLY_META },
  { name: 'app_ai_director', description: 'App-only', inputSchema: { type: 'object', properties: {}, additionalProperties: true }, _meta: APP_ONLY_META },
  { name: 'app_pick_export_dir', description: 'App-only', inputSchema: { type: 'object', properties: {} }, _meta: APP_ONLY_META },
  { name: 'app_open_export_dir', description: 'App-only', inputSchema: { type: 'object', properties: {} }, _meta: APP_ONLY_META },
  { name: 'app_reset_project', description: 'App-only', inputSchema: { type: 'object', properties: {} }, _meta: APP_ONLY_META },
];

const DISPATCH = {
  open_studio: toolOpenStudio,
  read_document: toolReadDocument,
  list_templates: toolListTemplates,
  get_project: toolGetProject,
  save_lesson_package: toolSaveLessonPackage,
  update_slide: toolUpdateSlide,
  import_real_voice: toolImportRealVoice,
  list_voices: toolListVoices,
  render_video: toolRenderVideo,
  app_get_state: appGetState,
  app_upload_document: appUploadDocument,
  app_save_scenes: appSaveScenes,
  app_apply_template: appApplyTemplate,
  app_render_template_html: appRenderTemplateHtml,
  app_start_mic_record: appStartMicRecord,
  app_stop_mic_record: appStopMicRecord,
  app_upload_voice: appUploadVoice,
  app_upload_full_voice: appUploadFullVoice,
  app_delete_voice_profile: appDeleteVoiceProfile,
  app_attach_slide_audio: appAttachSlideAudio,
  app_play_voice_sample: appPlayVoiceSample,
  app_clone_voice_online: appCloneVoiceOnline,
  app_upload_bgm: appUploadBgm,
  app_preview_bgm: appPreviewBgm,
  app_attach_scene_image: appAttachSceneImage,
  app_generate_scene_image: appGenerateSceneImage,
  app_start_preview_audio: appStartPreviewAudio,
  app_preview_status: appPreviewStatus,
  app_start_render_video: appStartRenderVideo,
  app_render_status: appRenderStatus,
  app_cancel_render: appCancelRender,
  app_get_video_chunk: appGetVideoChunk,
  app_manage_scene: appManageScene,
  app_get_scene_audio: appGetSceneAudio,
  app_ai_director: appAiDirector,
  app_save_settings: appSaveSettings,
  app_pick_export_dir: appPickExportDir,
  app_open_export_dir: appOpenExportDir,
  app_reset_project: appResetProject,
  app_voicestudio_status: async (args) => {
    const cfg = loadConfig();
    const st = getVoiceStudioStatus(DATA_DIR, args?.quant || cfg.voicestudioQuant || 'Q4_K_M');
    return { content: [{ type: 'text', text: st.ready ? 'ready' : 'not_ready' }], structuredContent: st };
  },
  app_setup_voicestudio: async (args) => {
    const cfg = loadConfig();
    const q = String(args?.quant || cfg.voicestudioQuant || 'Q4_K_M');
    cfg.voicestudioQuant = q;
    saveConfig(cfg);
    const st = startVoiceStudioInstall(DATA_DIR, q);
    return { content: [{ type: 'text', text: 'installing' }], structuredContent: st };
  },
  app_vieneu_status: async () => {
    const st = getVieneuLocalStatus(DATA_DIR);
    return { content: [{ type: 'text', text: st.ready ? 'ready' : 'not_ready' }], structuredContent: st };
  },
  app_setup_vieneu: async () => {
    const st = startVieneuInstall(DATA_DIR);
    return { content: [{ type: 'text', text: 'installing' }], structuredContent: st };
  },
  app_play_preset_demo: async (args) => {
    const reqVoice = String(args?.voice || '');
    const freePreset = FREE_VOICE_CATALOG.find((v) => v.id === reqVoice || v.name === reqVoice);
    if (freePreset) {
      const mp3Path = path.join(PLUGIN_ROOT, 'server', 'voice-demos', freePreset.demoFile);
      if (fs.existsSync(mp3Path)) {
        return {
          content: [{ type: 'text', text: 'ok' }],
          structuredContent: {
            hasDemo: true,
            id: freePreset.id,
            voice: freePreset.name,
            audioDataUrl: `data:audio/mpeg;base64,${fs.readFileSync(mp3Path).toString('base64')}`,
          },
        };
      }
    }
    const demo = getPresetDemoDataUrl(reqVoice || 'Thiện Minh');
    if (!demo) {
      return { content: [{ type: 'text', text: 'no_demo' }], structuredContent: { hasDemo: false } };
    }
    return { content: [{ type: 'text', text: 'ok' }], structuredContent: demo };
  },
};

function reply(id, result = undefined, error = undefined) {
  const msg = { jsonrpc: '2.0', id };
  if (error !== undefined) msg.error = error;
  else msg.result = result;
  process.stdout.write(`${JSON.stringify(msg)}\n`);
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on('line', async (raw) => {
  const line = raw.trim();
  if (!line) return;
  let req;
  try {
    req = JSON.parse(line);
  } catch {
    return;
  }
  const { id, method, params = {} } = req;
  if (id === undefined || id === null) return;

  try {
    if (method === 'initialize') {
      reply(id, {
        protocolVersion: '2024-11-05',
        capabilities: { tools: {}, resources: {} },
        serverInfo: { name: 'studio', version: '3.0.0' },
        instructions: [
          'Bạn đang kết nối với plugin Trợ Lý Dựng Video (v3.0).',
          '1) TỰ ĐỘNG HIỂU YÊU CẦU TỰ NHIÊN: Khi người dùng nhắc/gắn plugin này và yêu cầu tạo video, biên tập kịch bản, sửa cảnh, vẽ sơ đồ SVG, đọc tài liệu hoặc xuất MP4 bằng ngôn ngữ tự nhiên (không cần gọi tên hàm), hãy tự động dùng các công cụ MCP: gọi get_project() (hoặc read_document()) trước -> tự biên tập nội dung/SVG bằng AI của ứng dụng chat (tận dụng quota gói của người dùng) -> lưu bằng save_lesson_package() hoặc update_slide() -> gọi ngay open_studio() (hoặc render_video() nếu được yêu cầu xuất MP4).',
          '2) KHÓA BẢO VỆ CẤU TRÚC PLUGIN (TUYỆT ĐỐI): Không bao giờ tự ý sửa, xóa, đổi tên hay chỉnh code/thư mục của plugin (server/, ui/, studio.html, skills/, rules/, plugin.json, mcp_config.json, install.mjs, package.json) khi người dùng chỉ yêu cầu làm/sửa nội dung video hoặc kịch bản. Chỉ sửa mã nguồn plugin khi người dùng yêu cầu rõ ràng việc lập trình/sửa plugin.',
          '3) ĐẠO DIỄN AI TOÀN NĂNG NGAY TỪ ĐẦU: Khi người dùng yêu cầu tạo hoặc biên tập video, TỰ ĐỘNG áp dụng trọn bộ kỹ thuật cuốn hút ngay từ đầu mà không bắt họ chọn mẫu: (a) Hook 15s mở đầu vào thẳng nghịch lý/vấn đề, nối mạch bằng "nhưng/vì vậy"; (b) tự do sáng tác htmlSlide HTML5/CSS3 + SVG chuyển động (data-draw="1", data-step="0..3") riêng cho từng cảnh (hoặc dùng image-generator tạo ảnh minh họa cho các cảnh mở đầu/cao trào gắn qua imagePath + broll-cinema/screen-spotlight), tuyệt đối cấm màu tím; (c) phối đa dạng cameraMove (punch_in, push_in, pan_right, pull_out, dutch_tilt), emphasisMode (punch_zoom, spotlight, dim_focus, marker_highlight với ==từ khóa==) và defaultTransition="auto"; (d) giữ nguyên lời thoại người dùng đã chỉnh nếu họ chỉ yêu cầu sửa hình/phong cách; Title 4–7 từ, 2–3 points <= 48 ký tự, lời thoại văn nói tự nhiên không viết tắt/không thẻ [nghỉ] khớp 1–1 với hình. Nếu người dùng yêu cầu phong cách "Toàn Bộ Lịch Sử", dùng visualTheme="paper_dossier" theo skill phong-cach-toan-bo-lich-su.',
        ].join(' '),
      });
    } else if (method === 'tools/list') {
      reply(id, { tools: TOOLS });
    } else if (method === 'resources/list') {
      reply(id, {
        resources: [{
          uri: APP_URI,
          name: 'Trợ Lý Dựng Video',
          description: 'Giao diện khung bên Trợ Lý Dựng Video (Tác giả: Toàn Nguyễn) — soạn bài giảng & xuất video chuyển động đa mẫu',
          mimeType: 'text/html;profile=mcp-app',
          _meta: { ui: { prefersBorder: false } },
        }],
      });
    } else if (method === 'resources/read') {
      if (params.uri !== APP_URI) {
        reply(id, undefined, { code: -32602, message: `Unknown resource: ${params.uri}` });
      } else if (!fs.existsSync(UI_HTML_PATH)) {
        reply(id, undefined, { code: -32603, message: 'Chưa tìm thấy studio.html.' });
      } else {
        reply(id, {
          contents: [{
            uri: APP_URI,
            mimeType: 'text/html;profile=mcp-app',
            text: fs.readFileSync(UI_HTML_PATH, 'utf8'),
            _meta: { ui: { prefersBorder: false } },
          }],
        });
      }
    } else if (method === 'tools/call') {
      const name = params.name || '';
      const fn = DISPATCH[name];
      if (!fn) {
        reply(id, undefined, { code: -32601, message: `Unknown tool: ${name}` });
      } else {
        const result = await fn(params.arguments || {});
        reply(id, result);
      }
    } else if (method === 'ping') {
      reply(id, {});
    } else {
      reply(id, undefined, { code: -32601, message: `Method not found: ${method}` });
    }
  } catch (err) {
    reply(id, {
      content: [{ type: 'text', text: `Lỗi: ${err?.message || err}` }],
      isError: true,
    });
  }
});
