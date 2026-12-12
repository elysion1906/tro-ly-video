import { App } from '@modelcontextprotocol/ext-apps';

const app = new App({ name: 'Trợ Lý Dựng Video', version: '3.0.0' }, {});

const ASPECT_DIMS = {
  '16:9': [1280, 720],
  '9:16': [720, 1280],
  '1:1': [900, 900],
  '4:5': [864, 1080],
};

const ASPECT_LABELS = {
  '16:9': '16:9 Ngang · YouTube',
  '9:16': '9:16 Dọc · TikTok / Shorts',
  '1:1': '1:1 Vuông · Facebook / IG',
  '4:5': '4:5 Dọc vừa · Feed',
};

const PROVIDER_LABELS = {
  vieneu_local: 'Giọng Thật AI 48kHz (Không giới hạn)',
  vieneu_preset_local: 'Phát Thanh Viên Việt 48kHz',
  voicestudio_local: 'VoiceStudio Local (Không giới hạn)',
  hf_clone: 'Tái tạo Giọng Thật AI (48kHz)',
  vieneu_preset: 'Giọng Người Thật 48kHz',
  edge_free: 'Edge AI Tiếng Việt (0đ)',
  real_voice: 'Giọng MiniMax / Ghi âm cả bài',
  scene_record: 'Thu giọng riêng từng phân cảnh',
  fish: 'Fish Audio Clone',
  elevenlabs: 'ElevenLabs Clone',
  minimax: 'MiniMax Speech',
  gemini_tts: '🎭 Giọng Diễn Xuất AI (Gemini 2.5)',
  openai: 'OpenAI / BYOM TTS',
};

const GEMINI_VOICE_LABELS = {
  Orus: 'Orus · Nam Trầm Hùng',
  Charon: 'Charon · Nam Trầm Sâu',
  Fenrir: 'Fenrir · Nam Kịch Tính',
  Puck: 'Puck · Nam Cuốn Hút',
  Aoede: 'Aoede · Nữ Truyền Cảm',
  Kore: 'Kore · Nữ Sắc Nét',
};

const GEMINI_ACCENT_LABELS = {
  north: 'Bắc',
  south: 'Nam',
  central: 'Trung',
};

const DEFAULT_FREE_VOICES = [
  { id: 'review_phim_nam', name: 'Review Phim · Nam Cuốn', gender: 'Nam', category: 'review', tag: 'Nhanh · Kịch tính', edgeVoice: 'vi-VN-NamMinhNeural', speed: 1.16, edgePitch: 14, pitchPct: 3, mastering: 'shorts_hype', paceMode: 'tight' },
  { id: 'review_phim_nu', name: 'Review Phim · Nữ Bắt Tai', gender: 'Nữ', category: 'review', tag: 'Sắc nét · Hấp dẫn', edgeVoice: 'vi-VN-HoaiMyNeural', speed: 1.15, edgePitch: 16, pitchPct: 3, mastering: 'shorts_hype', paceMode: 'tight' },
  { id: 'lich_su_tram', name: 'Lịch Sử · Trầm Hùng', gender: 'Nam', category: 'history', tag: 'Trầm · Điện ảnh', edgeVoice: 'vi-VN-NamMinhNeural', speed: 0.97, edgePitch: -6, pitchPct: 0, mastering: 'cinema_warm', paceMode: 'normal' },
  { id: 'kinh_di_bi_an', name: 'Bí Ẩn / Truyện Đêm', gender: 'Nam', category: 'history', tag: 'Chậm · Rùng rợn', edgeVoice: 'vi-VN-NamMinhNeural', speed: 0.91, edgePitch: -10, pitchPct: -1, mastering: 'asmr_intimate', paceMode: 'normal' },
  { id: 'nam_youtube', name: 'YouTube Essay · Tự Nhiên', gender: 'Nam', category: 'youtube', tag: 'Sáng · Cuốn hút', edgeVoice: 'vi-VN-NamMinhNeural', speed: 1.04, edgePitch: 0, pitchPct: 0, mastering: 'youtube_energy', paceMode: 'snappy' },
  { id: 'nam_mc', name: 'MC Bản Tin · Uy Lực', gender: 'Nam', category: 'youtube', tag: 'Dày · Chuẩn xác', edgeVoice: 'vi-VN-NamMinhNeural', speed: 1.01, edgePitch: -8, pitchPct: -2, mastering: 'radio_mc', paceMode: 'snappy' },
  { id: 'nam_shorts', name: 'Affiliate / Sale · Bùng Nổ', gender: 'Nam', category: 'shorts', tag: 'Mạnh mẽ · Chốt đơn', edgeVoice: 'vi-VN-NamMinhNeural', speed: 1.14, edgePitch: 18, pitchPct: 4, mastering: 'motivational_power', paceMode: 'tight' },
  { id: 'nam_podcast', name: 'Podcast · Ấm Áp', gender: 'Nam', category: 'podcast', tag: 'Gần gũi · Thư giãn', edgeVoice: 'vi-VN-NamMinhNeural', speed: 0.96, edgePitch: -12, pitchPct: -2, mastering: 'podcast_clear', paceMode: 'normal' },
  { id: 'nu_youtube', name: 'Nữ YouTube · Sáng Rõ', gender: 'Nữ', category: 'youtube', tag: 'Tươi · Dễ nghe', edgeVoice: 'vi-VN-HoaiMyNeural', speed: 1.05, edgePitch: 0, pitchPct: 0, mastering: 'youtube_energy', paceMode: 'snappy' },
  { id: 'nu_kechuyen', name: 'Nữ Lịch Sử · Truyền Cảm', gender: 'Nữ', category: 'history', tag: 'Êm ái · Sâu lắng', edgeVoice: 'vi-VN-HoaiMyNeural', speed: 0.96, edgePitch: -5, pitchPct: 0, mastering: 'cinema_warm', paceMode: 'normal' },
  { id: 'nu_shorts', name: 'Nữ Shorts / Review · Nhanh', gender: 'Nữ', category: 'shorts', tag: 'Năng động · Viral', edgeVoice: 'vi-VN-HoaiMyNeural', speed: 1.15, edgePitch: 22, pitchPct: 5, mastering: 'shorts_hype', paceMode: 'tight' },
  { id: 'nu_tamsu', name: 'Nữ Tâm Sự / Giảng Bài', gender: 'Nữ', category: 'podcast', tag: 'Nhẹ nhàng · Rõ chữ', edgeVoice: 'vi-VN-HoaiMyNeural', speed: 0.94, edgePitch: -6, pitchPct: -1, mastering: 'podcast_clear', paceMode: 'normal' },
];

let activeVoiceCat = 'all';
let selectedFreeVoiceId = (() => { try { return localStorage.getItem('tt_free_voice_id') || ''; } catch { return ''; } })();

function getFreeVoicesList() {
  return (Array.isArray(state.freeVoices) && state.freeVoices.length >= 12) ? state.freeVoices : DEFAULT_FREE_VOICES;
}

const BGM_LABELS = {
  documentary_warm: 'Trầm ấm Tài liệu',
  cinematic_history: 'Điện ảnh Lịch sử',
  corporate_luxury: 'Sang trọng Chuyên gia',
  inspiring_ambient: 'Du dương Học thuật',
  tech_pulse: 'Nhịp Khoa học',
  custom: 'Nhạc nền riêng',
  none: 'Không nhạc nền',
};

const RV_COMBOS = {
  youtube_energy: { masteringPreset: 'youtube_energy', speed: 1.08, voicePitch: 1.5, voiceClarity: 1, voiceWarmth: 1, paceMode: 'snappy', trimSilence: true },
  shorts_hype: { masteringPreset: 'shorts_hype', speed: 1.12, voicePitch: 2.5, voiceClarity: 2, voiceWarmth: 0, paceMode: 'tight', trimSilence: true },
  cinema_warm: { masteringPreset: 'cinema_warm', speed: 1.02, voicePitch: -2.0, voiceClarity: 1, voiceWarmth: 2, paceMode: 'normal', trimSilence: false },
  podcast_clear: { masteringPreset: 'podcast_clear', speed: 1.04, voicePitch: 0, voiceClarity: 1, voiceWarmth: 1, paceMode: 'snappy', trimSilence: true },
  natural_human: { masteringPreset: 'natural_human', speed: 1.0, voicePitch: 0, voiceClarity: 0, voiceWarmth: 0, paceMode: 'normal', trimSilence: false },
};

let state = {
  title: 'Bài giảng mới',
  stylePreset: 'documentary-stage',
  aspectRatio: '16:9',
  useTemplateOverride: false,
  resolution: '720p',
  renderMode: 'smart',
  transition: 'fade',
  showSubtitles: true,
  kenBurns: true,
  approved: false,
  isDraft: false,
  sourceName: '',
  scenes: [],
  voiceProfiles: [],
  activeVoiceId: null,
  fullVoiceName: '',
  templates: [],
  config: {},
};

let currentSlideNum = 1;
let canMessage = false;
let micRecording = false;
let micTarget = 'profile';
let micTimer = null;
let micSec = 0;
let previewPollTimer = null;
let renderPollTimer = null;
let vsInstallPollTimer = null;
let vnInstallPollTimer = null;
let lastShareInfo = {};
let animRafId = null;
let animStartTime = performance.now();
let lastRenderedHtml = '';
let saveSceneTimer = null;
let pendingSettingsPromise = Promise.resolve();
let autoPlayAllScenes = false;
let isExporting = false;
let dragFromIdx = -1;
let exportScope = 'all';
let selectedExportScenes = new Set();

function currentVoiceSig() {
  const c = state.config || {};
  const sc = getActiveScene();
  const po = sc?.prosodyOverrides ? JSON.stringify(sc.prosodyOverrides) : '';
  return `${c.provider || 'edge_free'}|${c.geminiVoice || 'Orus'}|${c.geminiStyle || 'history_cinema'}|${c.geminiAccent || 'north'}|${state.activeVoiceId || ''}|${c.vieneuStyle || ''}|${c.freeVoiceId || selectedFreeVoiceId || 'nam_youtube'}|${c.speed ?? 1}|${c.edgePitch ?? 0}|${c.voicePitch ?? 0}|${c.masteringPreset || ''}|${c.paceMode || ''}|${c.bgmPreset || ''}|${c.bgmVolume ?? 42}|${po}`;
}

function isUsingSceneRecording(sc) {
  const prov = state.config?.provider || 'edge_free';
  const lockVoice = state.config?.lockSingleVoice !== false;
  return Boolean(sc?.recordingPath) && (['real_voice', 'scene_record'].includes(prov) || !lockVoice);
}

function invalidateActiveSceneAudio() {
  stopAllPreviewAudio();
  activeSceneAudioUrl = '';
  for (const s of state.scenes || []) {
    delete s._aiPreviewDur;
    delete s._aiPreviewSig;
  }
  const el = $('script-preview-audio');
  if (el) {
    el.removeAttribute('src');
    el.style.display = 'none';
  }
}

async function saveVoiceSettings(patch = {}) {
  invalidateActiveSceneAudio();
  state.config = { ...(state.config || {}), ...patch };
  updateVoiceSummaryBadge();
  renderSceneEditor();
  renderExportSummary();
  const run = pendingSettingsPromise.catch(() => {}).then(() => callTool('app_save_settings', patch));
  pendingSettingsPromise = run.catch(() => {});
  const res = await run;
  if (res?.structuredContent) applyState(res.structuredContent);
  markSetupDirty();
  return res;
}

function switchInspectorTab(tab) {
  document.querySelectorAll('.insp-tab').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.insp === tab);
  });
  document.querySelectorAll('.insp-pane').forEach((pane) => {
    pane.classList.toggle('active', pane.id === `insp-${tab}`);
  });
}

function getActiveVoiceProfileObj() {
  const profiles = state.voiceProfiles || [];
  return profiles.find((p) => p.id === state.activeVoiceId) || profiles[0] || null;
}

function updateVoiceSummaryBadge() {
  const cfg = state.config || {};
  const prov = cfg.provider || 'edge_free';
  let label = PROVIDER_LABELS[prov] || prov;
  if (prov === 'edge_free') {
    const fv = getFreeVoicesList().find((v) => v.id === (cfg.freeVoiceId || selectedFreeVoiceId || 'nam_youtube'));
    if (fv) label = fv.name;
  } else if (prov === 'gemini_tts') {
    const gv = cfg.geminiVoice || 'Orus';
    const ga = GEMINI_ACCENT_LABELS[cfg.geminiAccent || 'north'] || 'Bắc';
    label = `🎭 ${GEMINI_VOICE_LABELS[gv] || gv} · ${ga}`;
  } else if (prov === 'vieneu_local') {
    const vp = getActiveVoiceProfileObj();
    label = vp ? `Giọng bạn: ${vp.name}` : 'Nhân bản giọng bạn';
  }
  if ($('voice-summary-badge')) $('voice-summary-badge').textContent = label;
  if ($('bgm-summary-badge')) $('bgm-summary-badge').textContent = BGM_LABELS[cfg.bgmPreset || 'none'] || 'Nhạc nền';
}

function markSetupDirty() {
  updateVoiceSummaryBadge();
}

const $ = (id) => document.getElementById(id);

function setStatus(msg, busy = false) {
  const bar = $('status-bar');
  if (!bar) return;
  bar.textContent = msg;
  bar.classList.toggle('busy', Boolean(busy));
}

function showAlert(msg, showSettingsBtn = false) {
  const box = $('alert-box');
  if (!box) return;
  if (!msg) {
    box.style.display = 'none';
    return;
  }
  $('alert-text').textContent = msg;
  box.style.display = 'flex';
}

async function callTool(name, args = {}) {
  const res = await app.callServerTool({ name, arguments: args });
  if (res?.isError) {
    const msg = (res.content || []).map((c) => c.text).filter(Boolean).join(' ').replace(/^Lỗi:\s*/i, '');
    throw new Error(msg || 'Lỗi từ server plugin');
  }
  return res;
}

function stopAllPreviewAudio(keepAutoAdvance = false) {
  if (!keepAutoAdvance) autoPlayAllScenes = false;
  if (previewPollTimer) {
    clearInterval(previewPollTimer);
    previewPollTimer = null;
  }
  monitorPlaying = false;
  if (activeSceneAudioEl) {
    try { activeSceneAudioEl.pause(); } catch {}
    activeSceneAudioEl = null;
  }
  ['script-preview-audio', 'setup-audition-audio'].forEach((id) => {
    const el = $(id);
    if (el) {
      try { el.pause(); } catch {}
    }
  });
  if ($('btn-play-pause')) $('btn-play-pause').textContent = '▶ Xem hình';
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const res = String(reader.result || '');
      const idx = res.indexOf(',');
      resolve(idx >= 0 ? res.slice(idx + 1) : res);
    };
    reader.onerror = () => reject(reader.error || new Error('Không đọc được file'));
    reader.readAsDataURL(file);
  });
}

async function playInstantPresetDemo(voiceName) {
  try {
    setStatus(`Đang phát thử giọng mẫu "${voiceName}"…`);
    const res = await callTool('app_play_preset_demo', { voice: voiceName });
    const sc = res?.structuredContent;
    if (sc?.hasDemo && sc.audioDataUrl) {
      const el = $('setup-audition-audio');
      if (el) {
        el.src = sc.audioDataUrl;
        el.style.display = 'block';
        el.play().catch(() => {});
      }
      setStatus(`✓ Đang phát giọng mẫu "${sc.name}" (nghe ngay tức thì)`);
      return true;
    }
  } catch {
    // fallback to live preview if demo not available
  }
  return false;
}

function setExportLock(locked) {
  isExporting = Boolean(locked);
  const shell = $('app-shell');
  if (shell) shell.classList.toggle('is-exporting', isExporting);
  document.querySelectorAll('.step-tab').forEach((btn) => { btn.disabled = isExporting; });
  if ($('btn-refresh')) $('btn-refresh').disabled = isExporting;
  if ($('chat-input')) $('chat-input').disabled = isExporting;
  if ($('btn-chat-send')) $('btn-chat-send').disabled = isExporting;
  const cfgCard = $('export-config-card');
  if (cfgCard) {
    cfgCard.querySelectorAll('button, select, input').forEach((el) => { el.disabled = isExporting; });
  }
  if ($('prog-lock-note')) $('prog-lock-note').style.display = isExporting ? 'flex' : 'none';
}

function switchStep(step) {
  const target = (step === 'setup' || !step) ? 'edit' : step;
  if (isExporting && target !== 'export') return;
  document.querySelectorAll('.step-tab').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.step === target);
  });
  ['edit', 'export'].forEach((s) => {
    const el = $(`step-${s}`);
    if (el) el.classList.toggle('active', s === target);
  });
  if (target === 'edit') {
    const tp = $('teleprompter-panel');
    if (tp) {
      tp.classList.toggle('open', (state.config?.provider || '') === 'scene_record');
    }
    requestAnimationFrame(() => {
      fitStageScale();
      renderCurrentSlideStage();
    });
  }
  if (target === 'export') {
    syncActiveSceneFields();
    renderExportSummary();
  }
}

function getActiveScene() {
  return (state.scenes || []).find((s) => Number(s.number) === Number(currentSlideNum)) || state.scenes?.[0] || null;
}

function fitStageScale() {
  const stage = $('slide-stage');
  const host = $('slide-shadow-host');
  if (!stage || !host || !stage.parentElement) return;
  const [w, h] = ASPECT_DIMS[state.aspectRatio] || ASPECT_DIMS['16:9'];
  const availW = Math.max(160, stage.parentElement.clientWidth - 20);
  const availH = Math.max(120, stage.parentElement.clientHeight - 16);
  const scale = Math.min(availW / w, availH / h);
  stage.style.width = `${Math.round(w * scale)}px`;
  stage.style.height = `${Math.round(h * scale)}px`;
  host.style.width = `${w}px`;
  host.style.height = `${h}px`;
  host.style.transform = `scale(${scale.toFixed(4)})`;
}

let tlPxPerSec = 6;

function renderTimeRuler() {
  const ruler = $('tl-ruler');
  const lanesInner = $('tl-lanes-inner');
  const listEl = $('slide-list');
  if (!ruler || !lanesInner || !listEl) return;
  const scenes = state.scenes || [];
  const totalSec = Math.max(10, scenes.reduce((acc, s) => acc + estimateSceneDuration(s), 0));
  const contentW = Math.max(lanesInner.parentElement?.clientWidth || 600, listEl.scrollWidth + 24);
  lanesInner.style.width = `${contentW}px`;
  const stepSec = tlPxPerSec >= 10 ? 5 : (tlPxPerSec >= 7 ? 10 : 15);
  let html = '';
  let xOffset = 6;
  const blocks = [...listEl.querySelectorAll('.tl-block')];
  if (blocks.length) {
    let accSec = 0;
    let nextMark = 0;
    scenes.forEach((sc, i) => {
      const dur = Math.max(0.5, estimateSceneDuration(sc));
      const bw = blocks[i] ? blocks[i].offsetWidth + 3 : Math.round(Math.max(88, dur * tlPxPerSec)) + 3;
      while (nextMark <= accSec + dur) {
        const frac = Math.max(0, Math.min(1, (nextMark - accSec) / dur));
        const px = Math.round(xOffset + frac * bw);
        const mm = String(Math.floor(nextMark / 60)).padStart(2, '0');
        const ss = String(Math.floor(nextMark % 60)).padStart(2, '0');
        html += `<div class="tl-tick" style="left:${px}px">${mm}:${ss}</div>`;
        nextMark += stepSec;
      }
      xOffset += bw;
      accSec += dur;
    });
  } else {
    for (let s = 0; s <= totalSec; s += stepSec) {
      const px = Math.round(6 + s * tlPxPerSec);
      const mm = String(Math.floor(s / 60)).padStart(2, '0');
      const ss = String(Math.floor(s % 60)).padStart(2, '0');
      html += `<div class="tl-tick" style="left:${px}px">${mm}:${ss}</div>`;
    }
  }
  ruler.innerHTML = html;
}

function updateTimelinePlayhead(tInScene = monitorCurrentTime, sceneDur = monitorDuration) {
  const ph = $('tl-playhead');
  const listEl = $('slide-list');
  if (!ph || !listEl) return;
  const activeBlock = listEl.querySelector('.tl-block.active');
  if (!activeBlock) { ph.style.left = '6px'; return; }
  const frac = Math.max(0, Math.min(1, tInScene / Math.max(0.1, sceneDur)));
  const leftPx = activeBlock.offsetLeft + Math.round(frac * activeBlock.offsetWidth);
  ph.style.left = `${leftPx}px`;
}

let monitorPlaying = false;
let previewAtRest = true;
let monitorDuration = 6.0;
let monitorCurrentTime = 0;
let activeSceneAudioUrl = '';
let activeSceneAudioEl = null;
let activeMonitorCues = [];
let activeMonitorShowSubs = true;
let vuTimer = null;
let selectedClauseIdx = -1;

function splitSceneClausesClient(text) {
  const cleaned = String(text || '').replace(/\[[^\]]+\]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];
  const rawSentences = cleaned.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean);
  const wordCount = (s) => String(s || '').trim().split(/\s+/).filter(Boolean).length;
  const clauses = [];
  for (const sent of rawSentences) {
    const wc = wordCount(sent);
    if (wc < 4 && clauses.length > 0 && !/\?\s*$/.test(sent)) {
      clauses[clauses.length - 1].text = `${clauses[clauses.length - 1].text} ${sent}`;
    } else {
      clauses.push({ text: sent });
    }
  }
  return clauses.filter((c) => c.text && /[A-Za-zÀ-ỹ0-9]/.test(c.text));
}

function updateProsodyBar(sc) {
  const hint = $('tl-po-hint');
  const ctrls = $('tl-po-controls');
  if (!hint || !ctrls) return;
  const clauses = splitSceneClausesClient(sc?.script || '');
  if (selectedClauseIdx < 0 || selectedClauseIdx >= clauses.length) {
    hint.style.display = 'inline';
    ctrls.style.display = 'none';
    return;
  }
  hint.style.display = 'none';
  ctrls.style.display = 'flex';
  const ov = sc?.prosodyOverrides?.[String(selectedClauseIdx)] || {};
  if ($('tl-po-label')) $('tl-po-label').textContent = `Câu #${selectedClauseIdx + 1}/${clauses.length}`;
  if ($('tl-po-tone')) $('tl-po-tone').value = ov.tone || 'auto';
  if ($('tl-po-pause')) $('tl-po-pause').value = ov.pauseSec !== undefined ? String(ov.pauseSec) : 'auto';
}

function renderClauseTrack(sc) {
  if ($('tl-clause-row-label')) {
    const n = String(sc?.number || currentSlideNum || 1).padStart(2, '0');
    $('tl-clause-row-label').textContent = `Câu #${n}`;
  }
  const strip = $('tl-clause-strip');
  if (!strip) return;
  const clauses = splitSceneClausesClient(sc?.script || '');
  if (!clauses.length) {
    selectedClauseIdx = -1;
    strip.innerHTML = '<span class="hint" style="font-size:10px;padding:0 6px">Chưa có lời thoại để chia câu nhấn nhá</span>';
    updateProsodyBar(sc);
    return;
  }
  if (selectedClauseIdx >= clauses.length) selectedClauseIdx = -1;
  const TONE_ICONS = { emphasis: '🔥', deep: '🤫', hype: '⚡', question: '❓', calm: '🌿' };
  const po = sc?.prosodyOverrides || {};
  strip.innerHTML = clauses.map((c, idx) => {
    const ov = po[String(idx)];
    const hasOv = Boolean(ov && ((ov.tone && ov.tone !== 'auto') || (ov.pauseSec !== undefined && ov.pauseSec !== 'auto')));
    const icon = ov?.tone && TONE_ICONS[ov.tone] ? TONE_ICONS[ov.tone] : (/\?$/.test(c.text) ? '❓' : '');
    const pauseBadge = ov?.pauseSec && ov.pauseSec !== 'auto' ? ` ⏸${ov.pauseSec}s` : '';
    const shortTxt = c.text.length > 26 ? `${c.text.slice(0, 26)}…` : c.text;
    const sel = idx === selectedClauseIdx ? 'selected' : '';
    return `<button type="button" class="tl-clause-chip ${hasOv ? 'has-ov' : ''} ${sel}" data-cidx="${idx}" title="${c.text.replace(/"/g, '&quot;')}"><span>#${idx + 1}</span>${icon ? `<span>${icon}</span>` : ''}<span>${shortTxt.replace(/</g, '&lt;')}${pauseBadge}</span></button>`;
  }).join('');

  strip.querySelectorAll('.tl-clause-chip').forEach((btn) => {
    btn.onclick = () => {
      const idx = Number(btn.dataset.cidx);
      selectedClauseIdx = selectedClauseIdx === idx ? -1 : idx;
      renderClauseTrack(sc);
      if (selectedClauseIdx >= 0) {
        const frac = selectedClauseIdx / Math.max(1, clauses.length);
        const t = frac * monitorDuration;
        const shadow = $('slide-shadow-host')?.shadowRoot;
        if (shadow) applyMonitorFrame(shadow, t, monitorDuration);
        if (activeSceneAudioEl) {
          activeSceneAudioEl.currentTime = Math.min(t, activeSceneAudioEl.duration || t);
        }
      }
    };
  });
  updateProsodyBar(sc);
}

function fmtSec(s) {
  const sec = Math.max(0, Number(s || 0));
  const m = Math.floor(sec / 60);
  const r = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

function estimateSceneDuration(sc) {
  if (isUsingSceneRecording(sc) && sc?.audioDuration && Number(sc.audioDuration) > 0.5) {
    return Number(sc.audioDuration);
  }
  if (sc?._aiPreviewDur > 0.5 && sc?._aiPreviewSig === currentVoiceSig()) {
    return Number(sc._aiPreviewDur);
  }
  const words = String(sc?.script || '').split(/\s+/).filter(Boolean).length;
  const spd = Math.max(0.75, Math.min(1.4, Number(state.config?.speed || 1.0)));
  return Math.max(4.5, Math.min(90, Number((words / (2.6 * spd) + 1.0).toFixed(1))));
}

function applyMonitorFrame(shadow, t, dur) {
  if (!shadow || !shadow.host.isConnected) return;
  monitorCurrentTime = t;
  try {
    for (const anim of shadow.getAnimations()) {
      anim.pause();
      anim.currentTime = t * 1000;
    }
  } catch { /* ignore */ }
  const motion = window.__ttMotion;
  if (motion) motion.apply(shadow, t, dur, activeMonitorCues);
  const dock = shadow.getElementById('tt-sub-dock');
  const pill = shadow.getElementById('tt-sub-pill');
  if (dock && pill) {
    if (!activeMonitorShowSubs || !activeMonitorCues.length) {
      dock.style.display = 'none';
    } else {
      const cue = activeMonitorCues.find((c) => t >= c.start && t <= c.end);
      if (!cue) {
        dock.style.display = 'none';
      } else {
        dock.style.display = 'flex';
        if (Array.isArray(cue.words) && cue.words.length) {
          pill.innerHTML = cue.words.map((w) => {
            const cls = t >= w.start && t <= w.end ? 'tt-sub-w active' : (t > w.end ? 'tt-sub-w spoken' : 'tt-sub-w');
            const txt = String(w.text || '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
            return `<span class="${cls}">${txt}</span>`;
          }).join(' ');
        } else {
          pill.textContent = cue.text || '';
        }
      }
    }
  }
  const slider = $('playhead-slider');
  if (slider && !slider.matches(':active')) {
    slider.value = String(Math.round((t / Math.max(0.1, dur)) * 1000));
  }
  const timeEl = $('playhead-time');
  if (timeEl) timeEl.textContent = `${fmtSec(t)} / ${fmtSec(dur)}`;
  updateTimelinePlayhead(t, dur);
  const cStrip = $('tl-clause-strip');
  if (cStrip) {
    const chips = [...cStrip.querySelectorAll('.tl-clause-chip')];
    if (chips.length) {
      const activeIdx = monitorPlaying && dur > 0.2
        ? Math.min(chips.length - 1, Math.floor((t / dur) * chips.length))
        : -1;
      chips.forEach((ch, idx) => ch.classList.toggle('playing', idx === activeIdx));
    }
  }
}

function applyRestingFrame(shadow) {
  if (!shadow || !shadow.host.isConnected) return;
  const restT = Math.min(2.6, monitorDuration * 0.35);
  applyMonitorFrame(shadow, restT, monitorDuration);
  monitorCurrentTime = 0;
  previewAtRest = true;
}

function startShadowAnimationLoop(shadow) {
  if (animRafId) cancelAnimationFrame(animRafId);
  const motion = window.__ttMotion;
  if (motion) motion.prepare(shadow);
  const sc = getActiveScene();
  monitorDuration = estimateSceneDuration(sc);
  animStartTime = performance.now() - monitorCurrentTime * 1000;
  if (!monitorPlaying) {
    if (monitorCurrentTime <= 0.001) {
      applyRestingFrame(shadow);
    } else {
      previewAtRest = false;
      applyMonitorFrame(shadow, monitorCurrentTime, monitorDuration);
    }
  }

  function tick(now) {
    if (!shadow || !shadow.host.isConnected) return;
    if (monitorPlaying) {
      let tt = 0;
      if (activeSceneAudioEl && !activeSceneAudioEl.paused && activeSceneAudioEl.duration) {
        monitorDuration = activeSceneAudioEl.duration;
        tt = activeSceneAudioEl.currentTime;
      } else {
        const raw = ((now - animStartTime) / 1000) % (monitorDuration + 0.8);
        tt = Math.min(raw, monitorDuration);
      }
      applyMonitorFrame(shadow, tt, monitorDuration);
    }
    animRafId = requestAnimationFrame(tick);
  }
  animRafId = requestAnimationFrame(tick);
}

function injectShadowHtml(rawHtml) {
  const host = $('slide-shadow-host');
  if (!host) return;
  const shadow = host.shadowRoot || host.attachShadow({ mode: 'open' });
  const cleaned = String(rawHtml || '')
    .replace(/<script\b[\s\S]*?<\/script>/gi, '')
    .replace(/<!DOCTYPE[^>]*>/i, '');

  const styles = [];
  const stripped = cleaned.replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gi, (_, css) => {
    styles.push(css);
    return '';
  });
  const bodyMatch = stripped.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i);
  const innerBody = bodyMatch ? bodyMatch[1] : stripped;
  const bodyStyleMatch = stripped.match(/<body\b[^>]*style="([^"]*)"/i);
  const inlineBodyCss = bodyStyleMatch ? bodyStyleMatch[1] : '';

  const [stW, stH] = ASPECT_DIMS[state.aspectRatio] || ASPECT_DIMS['16:9'];
  const fixUnits = (css) => String(css || '')
    .replace(/100vw/g, `${stW}px`)
    .replace(/100vh/g, `${stH}px`)
    .replace(/position\s*:\s*fixed/g, 'position:absolute');
  const fixedCss = fixUnits(styles.join('\n')).replace(/:root\b/g, ':host').replace(/\bhtml\s*,\s*body\b/g, '.tt-stage-root').replace(/\bbody\b/g, '.tt-stage-root');
  shadow.innerHTML = `<style>:host{display:block;width:${stW}px;height:${stH}px;overflow:hidden}.tt-stage-root{width:${stW}px;height:${stH}px;position:relative;overflow:hidden;${fixUnits(inlineBodyCss)}}${fixedCss}</style><div class="tt-stage-root">${innerBody}</div>`;
  lastRenderedHtml = rawHtml;
  fitStageScale();
  startShadowAnimationLoop(shadow);
}

let stageRenderSeq = 0;

async function renderCurrentSlideStage(opts = {}) {
  const reloadAudio = opts.reloadAudio !== false;
  const sc = getActiveScene();
  if (!sc) return;
  const mySeq = ++stageRenderSeq;
  const reqAspect = state.aspectRatio || '16:9';
  const activeTpl = state.useTemplateOverride ? state.stylePreset : (sc.template || state.stylePreset || 'documentary-stage');
  if (reloadAudio) {
    stopAllPreviewAudio();
    monitorCurrentTime = 0;
    previewAtRest = true;
    activeSceneAudioUrl = '';
  }
  const forceTpl = Boolean(state.useTemplateOverride) || (Boolean(state.visualTheme) && state.visualTheme !== 'none' && state.visualTheme !== 'creative_free');
  const allowSceneRec = ['real_voice', 'scene_record'].includes(state.config?.provider) || state.config?.lockSingleVoice === false;
  try {
    const [htmlRes, audRes] = await Promise.all([
      callTool('app_render_template_html', { slide_number: sc.number, aspect_ratio: reqAspect, template: activeTpl, visual_theme: state.visualTheme || 'none', force_template: forceTpl, layout_variant: Number(sc.layoutVariant || 0) }),
      (reloadAudio && allowSceneRec && sc.recordingPath) ? callTool('app_get_scene_audio', { slide_number: sc.number }) : Promise.resolve(null),
    ]);
    if (mySeq !== stageRenderSeq) return;
    if (audRes?.structuredContent?.hasAudio) {
      activeSceneAudioUrl = audRes.structuredContent.audioDataUrl;
      sc.audioDuration = audRes.structuredContent.durationSec || sc.audioDuration;
    }
    if (!allowSceneRec && Array.isArray(sc._aiPreviewCues) && sc._aiPreviewCues.length && sc._aiPreviewSig === currentVoiceSig()) {
      activeMonitorCues = sc._aiPreviewCues;
    } else {
      activeMonitorCues = htmlRes?.structuredContent?.cues || [];
    }
    activeMonitorShowSubs = htmlRes?.structuredContent?.showSubtitles !== false;
    if (htmlRes?.structuredContent?.htmlSlide) {
      injectShadowHtml(htmlRes.structuredContent.htmlSlide);
    }
  } catch (err) {
    setStatus(`Lỗi dựng màn hình xem trước: ${err?.message || err}`);
  }
}

function renderTemplatesGrid() {
  const grid = $('tpl-grid');
  if (!grid) return;
  const list = state.templates || [];
  const activeSc = getActiveScene();
  const currentTpl = state.useTemplateOverride ? state.stylePreset : (activeSc?.template || state.stylePreset);
  grid.innerHTML = list.map((tpl) => {
    const [c1, c2, c3] = tpl.colors || ['#0B0D10', '#F97316', '#14B8A6'];
    const active = currentTpl === tpl.id ? 'active' : '';
    return `<button type="button" class="tpl-card ${active}" data-tpl="${tpl.id}">
      <div class="tpl-swatch" style="background:${c1}">
        <span style="font-size:9.5px;font-weight:800;color:${c2};letter-spacing:.7px;text-transform:uppercase">${tpl.tag}</span>
        <div style="display:flex;gap:4px">
          <span style="height:4px;width:28px;border-radius:99px;background:${c2}"></span>
          <span style="height:4px;width:16px;border-radius:99px;background:${c3}"></span>
        </div>
      </div>
      <div class="tpl-meta">
        <div class="tpl-title"><span>${tpl.name}</span></div>
        <div class="tpl-sub">${tpl.desc}</div>
      </div>
    </button>`;
  }).join('');

  grid.querySelectorAll('.tpl-card').forEach((btn) => {
    btn.onclick = async () => {
      const chosenTpl = btn.dataset.tpl;
      state.stylePreset = chosenTpl;
      if (state.useTemplateOverride) {
        renderTemplatesGrid();
        const res = await callTool('app_apply_template', {
          template: chosenTpl,
          aspect_ratio: state.aspectRatio,
          use_template_override: true,
        });
        if (res?.structuredContent) applyState(res.structuredContent);
      } else {
        const sc = getActiveScene();
        if (sc) {
          sc.template = chosenTpl;
          sc.htmlSlide = '';
        }
        renderTemplatesGrid();
        await callTool('app_save_scenes', {
          stylePreset: chosenTpl,
          scenes: state.scenes,
        });
      }
      fitStageScale();
      await renderCurrentSlideStage();
      setStatus(`Đã áp dụng mẫu: ${chosenTpl}`);
    };
  });
}

function updateVoiceBoxesVisibility() {
  const prov = $('voice-provider')?.value || 'edge_free';
  if ($('gemini-voice-box')) $('gemini-voice-box').style.display = prov === 'gemini_tts' ? 'flex' : 'none';
  if ($('edge-voice-row')) $('edge-voice-row').style.display = prov === 'edge_free' ? 'block' : 'none';
  $('real-voice-box').style.display = ['vieneu_local', 'real_voice', 'scene_record'].includes(prov) ? 'flex' : 'none';
  if ($('rv-clone-sample-box')) $('rv-clone-sample-box').style.display = prov === 'vieneu_local' ? 'flex' : 'none';
  if ($('rv-minimax-steps')) $('rv-minimax-steps').style.display = prov === 'real_voice' ? 'flex' : 'none';
  if ($('rv-scene-record-banner')) $('rv-scene-record-banner').style.display = prov === 'scene_record' ? 'flex' : 'none';

  const scenes = state.scenes || [];
  const recordedCount = scenes.filter((s) => s.recordingPath).length;
  if ($('scene-record-status')) {
    $('scene-record-status').textContent = recordedCount > 0
      ? `✓ Đã thu ${recordedCount}/${scenes.length} phân cảnh. Chọn phong cách bên dưới rồi bấm nút "Thu giọng" ở tab Nội dung để thu tiếp hoặc nghe thử!`
      : `Đã thu 0/${scenes.length} phân cảnh. Chọn phong cách hoàn thiện giọng ở bên dưới, rồi bấm nút "Thu giọng" ở tab Nội dung để thu từng cảnh bằng Máy nhắc chữ!`;
  }

  const vp = getActiveVoiceProfileObj();
  if ($('clone-sample-status')) {
    $('clone-sample-status').textContent = vp
      ? `✓ Đang dùng mẫu giọng "${vp.name}" (${vp.durationSec || 0}s) — tự động đọc đúng lời thoại của toàn bộ ${scenes.length} phân cảnh!`
      : 'Chưa có mẫu giọng. Tải lên 1 đoạn giọng 5–30s (hoặc thu mẫu 10s) để máy tự dựng giọng của bạn cho toàn bộ phân cảnh.';
  }

  const banner = $('provider-banner');
  const txt = $('provider-status-text');

  if (prov === 'gemini_tts') {
    const hasKey = Boolean(state.config?.hasGeminiKey);
    banner.style.display = 'flex';
    banner.className = hasKey ? 'info-banner ok' : 'info-banner warn';
    txt.textContent = hasKey
      ? '✓ Giọng Diễn Xuất AI tự động ngắt nhịp, lấy hơi ở dấu "..." và nhấn từ khóa như kênh Toàn Bộ Lịch Sử (vẫn chỉnh thêm từng câu ở thanh A1 được).'
      : 'Dán Google Gemini API Key miễn phí (aistudio.google.com/apikey) ở ô phía trên để kích hoạt Giọng Diễn Xuất AI.';
  } else if (prov === 'edge_free') {
    banner.style.display = 'flex';
    banner.className = 'info-banner ok';
    txt.textContent = '12 phong cách giọng từ 2 giọng gốc Nam Minh & Hoài My (0đ · Nghe thử ngay).';
  } else if (prov === 'vieneu_local') {
    banner.style.display = 'flex';
    banner.className = vp ? 'info-banner ok' : 'info-banner warn';
    txt.textContent = vp
      ? `✓ Đang đồng bộ giọng nhân bản "${vp.name}" (${vp.durationSec || 0}s) đọc kịch bản cho toàn bộ ${scenes.length} cảnh.`
      : 'Hãy tải file mẫu giọng 5–30s để dựng giọng của bạn cho toàn bộ video.';
  } else {
    const matchedCount = scenes.filter((s) => s.recordingPath).length;
    const totalSc = scenes.length;
    banner.style.display = 'flex';
    banner.className = matchedCount > 0 ? 'info-banner ok' : 'info-banner warn';
    txt.textContent = prov === 'scene_record'
      ? (matchedCount > 0
        ? `Chế độ Thu riêng từng cảnh: Đã thu ${matchedCount}/${totalSc} cảnh.`
        : 'Chế độ Thu riêng từng cảnh: Bấm nút "Thu giọng" ở tab Nội dung để thu từng cảnh qua Máy nhắc chữ.')
      : (matchedCount > 0
        ? `Đã làm sạch & khớp giọng cho ${matchedCount}/${totalSc} cảnh.`
        : 'Tải bản đọc cả bài (hoặc thả mẫu ngắn 5–30s vào đây, máy sẽ tự chuyển sang Nhân bản giọng cho bạn!).');
  }
}

function escHtml(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function renderFreeVoiceGrid() {
  const grid = $('edge-voice-grid');
  if (!grid) return;
  const allVoices = getFreeVoicesList();
  const voices = activeVoiceCat === 'all' ? allVoices : allVoices.filter((v) => v.category === activeVoiceCat);
  const activeId = state.config?.freeVoiceId || selectedFreeVoiceId || allVoices[0]?.id || 'nam_youtube';
  const activeObj = allVoices.find((v) => v.id === activeId) || allVoices[0];
  if ($('free-voice-active-badge') && activeObj) {
    $('free-voice-active-badge').textContent = activeObj.name;
  }
  grid.innerHTML = voices.map((v) => {
    const active = v.id === activeId ? 'active' : '';
    return `<div class="demo-chip ${active}" data-fv-id="${v.id}" style="cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:6px">
      <div style="min-width:0;flex:1">
        <div class="demo-chip-name">${escHtml(v.name)}</div>
        <div class="demo-chip-tag">${escHtml(v.gender)} · ${escHtml(v.tag)}</div>
      </div>
      <button type="button" class="btn btn-sm btn-teal fv-play-btn" data-fv-play="${v.id}" title="Nghe thử ngay">▶</button>
    </div>`;
  }).join('');

  const selectFreeVoice = async (v) => {
    if (!v) return;
    selectedFreeVoiceId = v.id;
    try { localStorage.setItem('tt_free_voice_id', v.id); } catch {}
    if ($('voice-provider')) $('voice-provider').value = 'edge_free';
    const patch = {
      provider: 'edge_free',
      freeVoiceId: v.id,
      edgeVoice: v.edgeVoice,
      edgePitch: v.edgePitch,
      voicePitch: v.pitchPct ?? 0,
      masteringPreset: v.mastering,
      paceMode: v.paceMode,
      speed: v.speed,
      voiceClarity: 0,
      voiceWarmth: 0,
    };
    state.config = { ...(state.config || {}), ...patch };
    renderFreeVoiceGrid();
    updateVoiceBoxesVisibility();
    updateVoiceSummaryBadge();
    renderSceneEditor();
    renderExportSummary();
    await saveVoiceSettings(patch);
  };

  grid.querySelectorAll('.demo-chip[data-fv-id]').forEach((chip) => {
    chip.onclick = async (e) => {
      if (e.target.closest('.fv-play-btn')) return;
      const v = allVoices.find((item) => item.id === chip.dataset.fvId);
      if (!v) return;
      await selectFreeVoice(v);
      setStatus(`Đã chọn giọng "${v.name}" cho toàn bộ cảnh ✓`);
    };
  });

  grid.querySelectorAll('.fv-play-btn').forEach((btn) => {
    btn.onclick = async (e) => {
      e.stopPropagation();
      const vid = btn.dataset.fvPlay;
      const v = allVoices.find((item) => item.id === vid);
      try {
        if (v) await selectFreeVoice(v);
        setStatus(`Đã chọn & đang phát thử: ${v?.name || vid}…`, true);
        const res = await callTool('app_play_preset_demo', { voice: vid });
        const d = res?.structuredContent;
        const el = $('setup-audition-audio');
        if (d?.hasDemo && d?.audioDataUrl && el) {
          el.src = d.audioDataUrl;
          el.style.display = 'block';
          el.play().catch(() => {});
          setStatus(`✓ Đã chọn & đang nghe mẫu: ${d.voice || v?.name || vid}`);
        } else if (window.__STUDIO_BUILD_ID && state.serverBuildId !== window.__STUDIO_BUILD_ID) {
          showAlert('Server plugin đang chạy bản cũ nên chưa nạp 12 giọng mẫu mới — hãy Tắt rồi Bật lại plugin trong Plugins (hoặc đóng mở lại Antigravity)!');
          setStatus('Cần bật lại plugin để nạp giọng mới');
        } else if (v) {
          await startAudioPreview(0, 'setup-audition-audio', true, {
            provider: 'edge_free',
            free_voice_id: v.id,
            edge_voice: v.edgeVoice,
            edge_pitch: v.edgePitch,
            voice_pitch: v.pitchPct ?? 0,
            mastering: v.mastering,
            pace_mode: v.paceMode,
            speed: v.speed,
          });
        } else {
          setStatus('Không tìm thấy file nghe thử.');
        }
      } catch (err) {
        showAlert(err.message);
      }
    };
  });
}

function renderSceneEditor() {
  const scenes = state.scenes || [];
  const hasScenes = scenes.length > 0;
  $('empty-edit-card').style.display = hasScenes ? 'none' : 'flex';
  $('editor-wrap').style.display = hasScenes ? 'flex' : 'none';
  if (!hasScenes) return;

  if (!scenes.some((s) => Number(s.number) === Number(currentSlideNum))) {
    currentSlideNum = Number(scenes[0].number);
  }

  const totalDur = scenes.reduce((acc, s) => acc + estimateSceneDuration(s), 0);
  const recCount = scenes.filter((s) => s.recordingPath).length;
  $('timeline-summary').textContent = `Tổng: ${fmtSec(totalDur)} · ${scenes.length} cảnh`;

  $('slide-list').innerHTML = scenes.map((sc, idx) => {
    const n = Number(sc.number);
    const active = n === Number(currentSlideNum) ? 'active' : '';
    const dur = estimateSceneDuration(sc);
    const blockW = Math.round(Math.min(240, Math.max(88, dur * tlPxPerSec)));
    const svgTag = sc.svgVisual ? '<span class="tl-svg-tag">SVG</span>' : '';
    return `<button type="button" class="tl-block ${active}" draggable="true" data-num="${n}" data-idx="${idx}" style="width:${blockW}px;min-width:${blockW}px">
      <div class="tl-top"><span><span class="tl-grip">⋮⋮</span>#${String(n).padStart(2, '0')}</span><span>${dur.toFixed(1)}s ${svgTag}</span></div>
      <div class="tl-title">${String(sc.title || 'Cảnh').replace(/</g, '&lt;')}</div>
      <div class="tl-wav ${isUsingSceneRecording(sc) ? 'has-audio' : ''}"></div>
    </button>`;
  }).join('');

  requestAnimationFrame(() => {
    renderTimeRuler();
    updateTimelinePlayhead(monitorCurrentTime, monitorDuration);
  });

  $('slide-list').querySelector('.tl-block.active')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });

  $('slide-list').querySelectorAll('.tl-block').forEach((btn) => {
    btn.onclick = () => {
      syncActiveSceneFields();
      currentSlideNum = Number(btn.dataset.num);
      selectedClauseIdx = -1;
      renderSceneEditor();
      renderCurrentSlideStage();
    };
    btn.ondragstart = (e) => {
      dragFromIdx = Number(btn.dataset.idx);
      btn.classList.add('dragging');
      if (e.dataTransfer) {
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', String(dragFromIdx));
      }
    };
    btn.ondragover = (e) => {
      if (dragFromIdx < 0) return;
      e.preventDefault();
      const rect = btn.getBoundingClientRect();
      const isRight = (e.clientX - rect.left) > rect.width / 2;
      btn.classList.toggle('drag-over-right', isRight);
      btn.classList.toggle('drag-over-left', !isRight);
    };
    btn.ondragleave = () => {
      btn.classList.remove('drag-over-left', 'drag-over-right');
    };
    btn.ondrop = async (e) => {
      e.preventDefault();
      const wasRight = btn.classList.contains('drag-over-right');
      btn.classList.remove('drag-over-left', 'drag-over-right');
      const targetIdx = Number(btn.dataset.idx);
      if (dragFromIdx < 0 || Number.isNaN(targetIdx) || dragFromIdx === targetIdx) return;
      let toIdx = targetIdx;
      if (dragFromIdx < targetIdx && !wasRight) toIdx = Math.max(0, targetIdx - 1);
      if (dragFromIdx > targetIdx && wasRight) toIdx = Math.min(scenes.length - 1, targetIdx + 1);
      const fromIdx = dragFromIdx;
      dragFromIdx = -1;
      if (fromIdx === toIdx) return;
      syncActiveSceneFields();
      setStatus('Đang sắp xếp lại phân cảnh…', true);
      const res = await callTool('app_manage_scene', { action: 'reorder', from_index: fromIdx, to_index: toIdx });
      currentSlideNum = toIdx + 1;
      if (res?.structuredContent) applyState(res.structuredContent);
      renderCurrentSlideStage();
      setStatus('Đã đổi vị trí phân cảnh ✓');
    };
    btn.ondragend = () => {
      dragFromIdx = -1;
      $('slide-list')?.querySelectorAll('.tl-block').forEach((el) => {
        el.classList.remove('dragging', 'drag-over-left', 'drag-over-right');
      });
    };
  });

  const sc = getActiveScene();
  $('ed-slide-label').textContent = `Phân cảnh ${String(sc.number).padStart(2, '0')}`;
  $('ed-html-badge').textContent = sc.svgVisual ? `${state.aspectRatio} · SVG Động` : (sc.htmlSlide ? `${state.aspectRatio} · Custom` : `${state.aspectRatio} · ${sc.template || state.stylePreset}`);
  $('ed-title').value = sc.title || '';
  $('ed-points').value = (sc.points || []).join('\n');
  $('ed-script').value = sc.script || '';
  $('ed-transition').value = sc.transition || 'default';
  if ($('ed-camera-move')) $('ed-camera-move').value = sc.cameraMove || 'auto';
  if ($('ed-emphasis-mode')) $('ed-emphasis-mode').value = sc.emphasisMode || 'spotlight';
  if ($('ed-image-fit')) $('ed-image-fit').value = sc.imageFit || 'stage';
  renderTemplatesGrid();
  const prov = state.config?.provider || 'edge_free';
  const activeVp = getActiveVoiceProfileObj();
  const fvName = prov === 'edge_free'
    ? (getFreeVoicesList().find((v) => v.id === (state.config?.freeVoiceId || selectedFreeVoiceId || 'nam_youtube'))?.name || 'YouTube Essay · Tự Nhiên')
    : (prov === 'gemini_tts'
      ? `🎭 ${GEMINI_VOICE_LABELS[state.config?.geminiVoice || 'Orus'] || (state.config?.geminiVoice || 'Orus')} · ${GEMINI_ACCENT_LABELS[state.config?.geminiAccent || 'north'] || 'Bắc'}`
      : (prov === 'vieneu_local'
        ? `Giọng của bạn (${activeVp?.name || 'Nhân bản 48kHz'})`
        : (PROVIDER_LABELS[prov] || prov)));
  const useRecHere = isUsingSceneRecording(sc);
  $('ed-rec-info').textContent = useRecHere
    ? `✓ Bản thu riêng (${estimateSceneDuration(sc).toFixed(1)}s)`
    : `✓ Đồng bộ toàn bài: ${fvName}`;
  if ($('btn-play-rec-scene')) $('btn-play-rec-scene').style.display = useRecHere ? 'inline-flex' : 'none';
  if ($('btn-clear-rec-scene')) $('btn-clear-rec-scene').style.display = useRecHere ? 'inline-flex' : 'none';

  const wordsCount = String(sc.script || '').split(/\s+/).filter(Boolean).length;
  if ($('ed-script-stats')) $('ed-script-stats').textContent = `${wordsCount} từ · ~${estimateSceneDuration(sc).toFixed(1)}s`;

  const tpBox = $('tp-script-box');
  if (tpBox) tpBox.textContent = (sc.script || '').trim() || 'Chưa có lời thoại cho cảnh này. Hãy viết lời thoại hoặc bấm AI biên tập.';

  if ($('btn-quick-preview')) {
    $('btn-quick-preview').title = useRecHere
      ? `Phát Cảnh ${sc.number} bằng bản thu giọng thật của cảnh`
      : `Phát Cảnh ${sc.number} đọc theo lời thoại bằng giọng: ${fvName}`;
  }

  const banner = $('review-banner');
  if (state.isDraft) {
    banner.className = 'info-banner warn';
    $('review-text').textContent = 'Kịch bản đang là bản nháp lấy nguyên chữ từ slide. Hãy bấm "AI biên tập toàn bộ" hoặc tự sửa lời thoại từng cảnh, rồi bấm Duyệt.';
    $('btn-ai-rewrite-all').style.display = 'inline-flex';
    $('btn-approve-script').textContent = 'Duyệt kịch bản';
  } else if (!state.approved) {
    banner.className = 'info-banner warn';
    $('review-text').textContent = `Kịch bản đã được biên tập (${scenes.length} cảnh). Xem chuyển động, sửa nếu cần rồi bấm Duyệt để thu giọng.`;
    $('btn-ai-rewrite-all').style.display = 'none';
    $('btn-approve-script').textContent = 'Duyệt kịch bản';
  } else {
    banner.className = 'info-banner ok';
    $('review-text').textContent = `Đã duyệt kịch bản · Giọng thật: ${recCount}/${scenes.length} cảnh. Bấm "Thu giọng cảnh này" và đọc theo lời thoại bên dưới.`;
    $('btn-ai-rewrite-all').style.display = 'none';
    $('btn-approve-script').textContent = 'Bỏ duyệt để sửa';
  }
  $('lbl-rec-scene').textContent = micRecording && micTarget === 'scene' ? $('lbl-rec-scene').textContent : (sc.recordingPath ? 'Thu lại giọng cảnh này' : 'Bắt đầu thu cảnh này');
  if ($('ed-img-status')) {
    const hasImg = Boolean(sc.imagePath || sc.imageDataUrl);
    $('ed-img-status').textContent = hasImg ? `✓ Đã gắn: ${(sc.imagePath || 'ảnh cảnh').split(/[\\/]/).pop()}` : 'Chưa có ảnh';
    if ($('btn-clear-scene-img')) $('btn-clear-scene-img').style.display = hasImg ? 'inline-flex' : 'none';
    if ($('ed-img-thumb')) {
      if (sc.imageDataUrl) {
        $('ed-img-thumb').src = sc.imageDataUrl;
        $('ed-img-thumb').style.display = 'block';
      } else {
        $('ed-img-thumb').style.display = 'none';
      }
    }
  }
  if ($('ai-design-badge')) {
    $('ai-design-badge').textContent = sc.htmlSlide
      ? '✨ Thiết kế tự do (HTML5/SVG)'
      : (sc.svgVisual ? '✨ Có sơ đồ SVG AI' : 'Sẵn sàng để AI sáng tạo');
    $('ai-design-badge').className = (sc.htmlSlide || sc.svgVisual) ? 'badge badge-ok' : 'badge';
  }
  renderClauseTrack(sc);
}

function parseExportRangeText(str, validNums = []) {
  const validSet = new Set(validNums.map((n) => Number(n)));
  const out = new Set();
  for (const part of String(str || '').split(/[,\s;]+/)) {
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
  return out;
}

function renderExportSceneSelector() {
  const scenes = state.scenes || [];
  const validNums = scenes.map((s) => Number(s.number));
  for (const n of [...selectedExportScenes]) {
    if (!validNums.includes(n)) selectedExportScenes.delete(n);
  }
  if (exportScope === 'custom' && selectedExportScenes.size === 0 && validNums.length) {
    selectedExportScenes.add(Number(currentSlideNum || validNums[0]));
  }

  document.querySelectorAll('.exp-scope-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.scope === exportScope);
  });
  if ($('btn-scope-current')) {
    $('btn-scope-current').textContent = `⚡ Chỉ Cảnh #${currentSlideNum || 1}`;
  }
  if ($('exp-custom-scenes-wrap')) {
    $('exp-custom-scenes-wrap').style.display = exportScope === 'custom' ? 'flex' : 'none';
  }

  const chipsEl = $('exp-scene-chips');
  if (chipsEl) {
    chipsEl.innerHTML = scenes.map((s) => {
      const n = Number(s.number);
      const act = selectedExportScenes.has(n) ? 'active' : '';
      const t = String(s.title || `Cảnh ${n}`).replace(/</g, '&lt;');
      return `<button type="button" class="exp-scene-chip ${act}" data-esnum="${n}" title="${t}">#${String(n).padStart(2, '0')} ${t}</button>`;
    }).join('');
    chipsEl.querySelectorAll('.exp-scene-chip').forEach((btn) => {
      btn.onclick = () => {
        const n = Number(btn.dataset.esnum);
        if (selectedExportScenes.has(n)) selectedExportScenes.delete(n);
        else selectedExportScenes.add(n);
        renderExportSceneSelector();
      };
    });
  }

  const rangeEl = $('exp-scene-range');
  if (rangeEl && document.activeElement !== rangeEl) {
    rangeEl.value = [...selectedExportScenes].sort((a, b) => a - b).join(', ');
  }

  let badgeTxt = `${scenes.length} phân cảnh`;
  let btnTxt = `Xuất toàn bộ (${scenes.length} cảnh)`;
  if (exportScope === 'current') {
    badgeTxt = `Xuất nhanh: Cảnh #${currentSlideNum || 1}`;
    btnTxt = `Xuất nhanh Cảnh #${currentSlideNum || 1}`;
  } else if (exportScope === 'custom') {
    const cnt = selectedExportScenes.size;
    badgeTxt = `Đã chọn ${cnt}/${scenes.length} cảnh`;
    btnTxt = cnt > 0 ? `Xuất ${cnt} cảnh đã chọn` : 'Hãy chọn ít nhất 1 cảnh';
  }
  if ($('sum-scenes')) $('sum-scenes').textContent = badgeTxt;
  if ($('btn-export-mp4')) $('btn-export-mp4').textContent = btnTxt;
}

function renderExportSummary() {
  const cfg = state.config || {};
  $('sum-scenes').textContent = `${(state.scenes || []).length} phân cảnh`;
  $('sum-ar').textContent = ASPECT_LABELS[state.aspectRatio] || state.aspectRatio;
  const tplObj = (state.templates || []).find((t) => t.id === state.stylePreset);
  $('sum-tpl').textContent = state.useTemplateOverride ? (tplObj?.name || state.stylePreset) : 'Đa mẫu theo từng cảnh';
  const expProv = cfg.provider || 'edge_free';
  const expFv = expProv === 'edge_free' ? getFreeVoicesList().find((v) => v.id === (cfg.freeVoiceId || selectedFreeVoiceId || 'nam_youtube')) : null;
  const expVp = expProv === 'vieneu_local' ? getActiveVoiceProfileObj() : null;
  const expGem = expProv === 'gemini_tts' ? `🎭 ${GEMINI_VOICE_LABELS[cfg.geminiVoice || 'Orus'] || (cfg.geminiVoice || 'Orus')} · ${GEMINI_ACCENT_LABELS[cfg.geminiAccent || 'north'] || 'Bắc'}` : '';
  $('sum-voice').textContent = expFv ? expFv.name : (expGem || (expVp ? `Giọng của bạn (${expVp.name})` : (PROVIDER_LABELS[expProv] || expProv)));
  $('sum-bgm').textContent = BGM_LABELS[cfg.bgmPreset || 'none'] || cfg.bgmPreset;
  $('exp-res').value = state.resolution || '720p';
  $('exp-mode').value = state.renderMode || cfg.renderMode || 'smart';
  $('exp-tr').value = state.transition || 'auto';
  $('exp-sub-style').value = state.subtitleStyle || cfg.subtitleStyle || 'cinema';
  const expDirEl = $('exp-dir-input');
  if (expDirEl && document.activeElement !== expDirEl) {
    expDirEl.value = cfg.resolvedExportDir || cfg.exportDir || '';
  }
  renderExportSceneSelector();
}

function applyStudioUiTheme(mode, persist = false) {
  const next = mode === 'light' ? 'light' : 'dark';
  document.documentElement.dataset.uiTheme = next;
  const btn = $('btn-ui-theme');
  if (btn) btn.textContent = next === 'light' ? '🌙 Tối' : '☀️ Sáng';
  if (persist) {
    try { localStorage.setItem('tt_ui_theme', next); } catch {}
  }
}

function getSavedStudioUiTheme() {
  try {
    const v = localStorage.getItem('tt_ui_theme');
    return (v === 'light' || v === 'dark') ? v : '';
  } catch {
    return '';
  }
}

function isLightVideoTheme(vt) {
  const s = String(vt || '').toLowerCase();
  return s === 'vox_editorial' || s === 'paper_dossier';
}

function syncVideoToneButtons() {
  const light = isLightVideoTheme(state.visualTheme);
  if ($('btn-video-tone-light')) $('btn-video-tone-light').classList.toggle('active', light);
  if ($('btn-video-tone-dark')) $('btn-video-tone-dark').classList.toggle('active', !light);
}

function applyState(next) {
  state = { ...state, ...next };
  if (state.config?.freeVoiceId) {
    selectedFreeVoiceId = state.config.freeVoiceId;
    try { localStorage.setItem('tt_free_voice_id', selectedFreeVoiceId); } catch {}
  } else if (selectedFreeVoiceId) {
    state.config = { ...(state.config || {}), freeVoiceId: selectedFreeVoiceId };
  }
  const cfg = state.config || {};

  $('hdr-title').textContent = state.title && state.title !== 'Bài giảng mới' ? state.title : 'Trợ Lý Dựng Video';
  $('hdr-meta').textContent = `${state.aspectRatio || '16:9'} · ${(state.scenes || []).length} phân cảnh · Toàn Nguyễn`;
  $('source-badge').textContent = state.sourceName || 'Chưa chọn file';
  if ($('stale-server-banner')) {
    const isStale = Boolean(window.__STUDIO_BUILD_ID && state.serverBuildId && state.serverBuildId !== window.__STUDIO_BUILD_ID)
      || Boolean(window.__STUDIO_BUILD_ID && !state.serverBuildId);
    $('stale-server-banner').style.display = isStale ? 'flex' : 'none';
  }

  document.querySelectorAll('.ar-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.ar === state.aspectRatio);
  });
  $('chk-tpl-override').checked = Boolean(state.useTemplateOverride);
  if ($('visual-theme-select')) $('visual-theme-select').value = state.visualTheme || 'none';
  syncVideoToneButtons();

  renderTemplatesGrid();

  const allowedProviders = ['gemini_tts', 'edge_free', 'vieneu_local', 'real_voice', 'scene_record'];
  $('voice-provider').value = allowedProviders.includes(cfg.provider) ? cfg.provider : 'edge_free';
  if ($('gemini-voice-select')) $('gemini-voice-select').value = cfg.geminiVoice || 'Orus';
  if ($('gemini-style-select')) $('gemini-style-select').value = cfg.geminiStyle || 'history_cinema';
  if ($('gemini-accent-select')) $('gemini-accent-select').value = cfg.geminiAccent || 'north';
  if ($('gemini-key-status')) {
    $('gemini-key-status').textContent = cfg.hasGeminiKey
      ? `✓ Đã kết nối Key (${cfg.maskedGeminiKey || '••••'}) — sẵn sàng diễn xuất`
      : 'Chưa có Key — lấy miễn phí tại aistudio.google.com/apikey';
    $('gemini-key-status').style.color = cfg.hasGeminiKey ? 'var(--teal)' : 'var(--orange)';
  }
  if ($('gemini-key-input') && document.activeElement !== $('gemini-key-input')) {
    $('gemini-key-input').placeholder = cfg.hasGeminiKey
      ? `Đã lưu (${cfg.maskedGeminiKey || '••••'}) — dán Key mới nếu muốn đổi`
      : 'Dán Gemini API Key (aistudio.google.com/apikey)…';
  }
  if ($('vieneu-style-select')) $('vieneu-style-select').value = cfg.vieneuStyle || 'clone_expressive';
  updateVoiceSummaryBadge();
  renderFreeVoiceGrid();
  const curSpd = Number(cfg.speed ?? 1.0);
  if ($('rv-style-select')) {
    let mp = cfg.masteringPreset || 'natural_human';
    if (mp === 'youtube_story' || mp === 'history_narrator') mp = 'youtube_energy';
    if (mp === 'bright_viral') mp = 'shorts_hype';
    $('rv-style-select').value = mp;
  }
  if ($('rv-pace-select')) $('rv-pace-select').value = cfg.paceMode || 'normal';
  if ($('rv-pitch-range')) {
    const vp = Number(cfg.voicePitch ?? 0);
    $('rv-pitch-range').value = String(vp);
    if ($('val-rv-pitch')) $('val-rv-pitch').textContent = `${vp > 0 ? '+' : ''}${vp.toFixed(1)}%`;
  }
  if ($('rv-clarity-select')) $('rv-clarity-select').value = String(cfg.voiceClarity ?? 0);
  if ($('rv-warmth-select')) $('rv-warmth-select').value = String(cfg.voiceWarmth ?? 0);
  if ($('rv-trim-silence')) $('rv-trim-silence').checked = Boolean(cfg.trimSilence);
  document.querySelectorAll('.rv-speed-btn').forEach((b) => {
    const active = Math.abs(Number(b.dataset.rvspd) - curSpd) < 0.02;
    b.classList.toggle('btn-primary', active);
  });
  const curStyleNorm = $('rv-style-select')?.value || 'natural_human';
  document.querySelectorAll('.rv-combo-btn').forEach((b) => {
    const combo = RV_COMBOS[b.dataset.combo];
    const match = Boolean(
      combo
      && curStyleNorm === combo.masteringPreset
      && Math.abs(curSpd - combo.speed) < 0.02
      && Math.abs(Number(cfg.voicePitch ?? 0) - combo.voicePitch) < 0.25
      && Number(cfg.voiceClarity ?? 0) === combo.voiceClarity
      && Number(cfg.voiceWarmth ?? 0) === combo.voiceWarmth
      && (cfg.paceMode || 'normal') === combo.paceMode
    );
    b.classList.toggle('btn-primary', match);
  });
  $('bgm-select').value = cfg.bgmPreset || 'documentary_warm';
  $('bgm-custom-name').textContent = cfg.bgmCustomName ? `File: ${cfg.bgmCustomName}` : 'Chưa có file nhạc riêng';
  const curBgmVol = Math.max(0, Math.min(100, Number(cfg.bgmVolume ?? 42)));
  if ($('bgm-vol-range')) $('bgm-vol-range').value = String(curBgmVol);
  if ($('val-bgm-vol')) $('val-bgm-vol').textContent = `${curBgmVol}%`;
  if ($('tl-bgm-vol')) $('tl-bgm-vol').value = String(curBgmVol);
  if ($('tl-bgm-vol-val')) $('tl-bgm-vol-val').textContent = `${curBgmVol}%`;
  $('full-voice-status').textContent = state.fullVoiceName
    ? `✓ Đã tải & khớp bản đọc cả bài: ${state.fullVoiceName}`
    : 'Chưa tải bản đọc cả bài. (Lưu ý: đây là nơi tải file đã đọc hết kịch bản, không phải file mẫu ngắn 5–10s).';
  if ($('btn-clear-full-voice')) {
    const hasAnyRec = Boolean(state.fullVoiceName) || (state.scenes || []).some((s) => s.recordingPath);
    $('btn-clear-full-voice').style.display = hasAnyRec ? 'inline-flex' : 'none';
  }

  if ($('set-enhance')) $('set-enhance').checked = cfg.studioEnhance !== false;
  if ($('set-lock-single-voice')) $('set-lock-single-voice').checked = cfg.lockSingleVoice !== false;
  if ($('set-sfx-enabled')) $('set-sfx-enabled').checked = cfg.sfxEnabled !== false;
  const expDirInput = $('exp-dir-input');
  if (expDirInput && document.activeElement !== expDirInput) {
    expDirInput.value = cfg.resolvedExportDir || cfg.exportDir || '';
  }

  const micSel = $('mic-device-select');
  if (micSel) {
    const devs = state.micDevices || [];
    const opts = devs.length
      ? devs.map((d) => `<option value="${String(d).replace(/"/g, '&quot;')}">${String(d).replace(/</g, '&lt;')}</option>`).join('')
      : '<option value="">Micro mặc định hệ thống</option>';
    micSel.innerHTML = opts;
    if (cfg.micDevice && devs.includes(cfg.micDevice)) micSel.value = cfg.micDevice;
    else if (devs.length) micSel.value = devs[0];
  }

  updateVoiceBoxesVisibility();
  if (!(state.scenes || []).length) {
    const sh = $('slide-shadow-host')?.shadowRoot;
    if (sh) sh.innerHTML = '';
    activeSceneAudioUrl = '';
    activeMonitorCues = [];
    monitorCurrentTime = 0;
  }
  renderSceneEditor();
  renderExportSummary();
}

function escClientHtml(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function formatClientTblsMark(rawText, withInk = true) {
  const raw = String(rawText || '').trim();
  if (!raw) return '';
  const wrap = (t) => withInk
    ? `<span class="tb-mark"><span class="tb-mark-txt">${t}</span><svg class="tb-ink-line" viewBox="0 0 200 14" preserveAspectRatio="none"><path d="M3 9 Q 100 2, 197 9" fill="none" stroke="#D44B3E" stroke-width="4.2" stroke-linecap="round"/></svg></span>`
    : `<span class="tb-mark">${t}</span>`;
  if (/==[^=\n]+==|\*\*[^*\n]+\*\*/.test(raw)) {
    return escClientHtml(raw).replace(/==([^=\n]+)==|\*\*([^*\n]+)\*\*/g, (_, a, b) => wrap(a || b));
  }
  const words = raw.split(/\s+/).filter(Boolean);
  if (words.length >= 3) {
    return `${escClientHtml(words.slice(0, -2).join(' '))} ${wrap(escClientHtml(words.slice(-2).join(' ')))}`;
  }
  return wrap(escClientHtml(raw));
}

function buildClientTblsMultiCamHtml(sc, idx, total, projectTitle) {
  const num = Number(sc.number || idx + 1);
  const rawPts = (sc.points || []).map((p) => String(p || '').trim()).filter(Boolean);
  const ctxTag = escClientHtml((sc.leftLabel || `CHƯƠNG ${String(num).padStart(2, '0')}` || projectTitle || 'HỒ SƠ').slice(0, 34));
  const endTag = escClientHtml((sc.rightLabel || projectTitle || 'TOÀN BỘ TƯ LIỆU').slice(0, 36));
  const shot0Head = formatClientTblsMark(sc.title || 'SỰ KIỆN TRỌNG TÂM', true);
  const beat0 = rawPts[0] ? escClientHtml(String(rawPts[0]).toUpperCase()) : '';
  const beat1Raw = rawPts[1] || rawPts[0] || sc.title || '';
  const beat2Raw = rawPts[2] || '';
  const prevImgMatch = String(sc.htmlSlide || '').match(/<img[^>]+data-tbls-img="1"[^>]+src="([^"]+)"/i);
  const imgSrc = sc.imageDataUrl || (prevImgMatch ? prevImgMatch[1] : '');
  const customSvg = (sc.svgVisual || '').trim();
  const portrait = ['9:16', '4:5'].includes(state.aspectRatio || '16:9');
  const pad = state.aspectRatio === '9:16' ? '52px 38px 205px 38px' : (portrait ? '44px 44px 160px 44px' : '42px 70px 125px 70px');
  const hSz0 = portrait ? '50px' : '74px';
  const hSz2 = portrait ? '42px' : '58px';

  let shot1Html = '';
  if (imgSrc) {
    shot1Html = `<div class="tb-shot" data-shot="1"><div class="tb-polaroid"><div class="tb-tape" style="top:-12px;left:22px;transform:rotate(-26deg)"></div><div class="tb-tape" style="bottom:-12px;right:22px;transform:rotate(-22deg)"></div><div class="tb-stamp">TƯ LIỆU</div><div class="tb-photo-in"><img class="tb-photo-img" data-tbls-img="1" src="${imgSrc}" /><div class="tb-brk tb-brk-tl"></div><div class="tb-brk tb-brk-br"></div></div></div>${beat1Raw ? `<div class="tb-badge" data-wipe="1" style="margin-top:16px;font-size:15.5px;letter-spacing:2px">${escClientHtml(String(beat1Raw).toUpperCase())}</div>` : ''}</div>`;
  } else if (customSvg) {
    shot1Html = `<div class="tb-shot" data-shot="1"><div class="tb-svg-stage" data-svg-stage="1"><div class="tb-tape" style="top:-12px;left:24px;transform:rotate(-18deg)"></div><div class="tb-tape" style="bottom:-12px;right:24px;transform:rotate(-15deg)"></div><div class="tb-stamp">SƠ ĐỒ</div>${customSvg}</div>${beat1Raw ? `<div class="tb-badge" data-wipe="1" style="margin-top:14px;font-size:15px;letter-spacing:2px">${escClientHtml(String(beat1Raw).toUpperCase())}</div>` : ''}</div>`;
  } else {
    shot1Html = `<div class="tb-shot" data-shot="1"><div class="tb-strip-top">${ctxTag}</div><div class="tb-strip-main"><div class="tb-tape" style="top:-11px;left:18px;transform:rotate(-16deg)"></div><div class="tb-tape" style="bottom:-11px;right:18px;transform:rotate(-14deg)"></div><div class="tb-stamp">TRỌNG TÂM</div><div class="tb-qtxt">${formatClientTblsMark(beat1Raw, true)}</div></div></div>`;
  }
  const shot2Html = beat2Raw ? `<div class="tb-shot" data-shot="2"><div class="tb-kicker">ĐIỂM CHỐT · ${String(num).padStart(2, '0')}</div><div class="tb-h2">${formatClientTblsMark(beat2Raw, true)}</div><div class="tb-badge" data-wipe="1" style="font-size:15.5px;letter-spacing:2.4px">${endTag}</div></div>` : '';

  const paperSvg = `url("data:image/svg+xml;utf8,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='960' height='540' viewBox='0 0 960 540'><defs><linearGradient id='g1' x1='0' y1='0' x2='1' y2='1'><stop offset='0%' stop-color='#FFFFFF' stop-opacity='0.35'/><stop offset='100%' stop-color='#B8BDC4' stop-opacity='0.22'/></linearGradient><linearGradient id='g2' x1='1' y1='0' x2='0' y2='1'><stop offset='0%' stop-color='#FFFFFF' stop-opacity='0.28'/><stop offset='100%' stop-color='#C5C9CF' stop-opacity='0.25'/></linearGradient></defs><polygon points='0,0 310,0 185,195 0,140' fill='url(%23g1)'/><polygon points='310,0 640,0 490,210 185,195' fill='url(%23g2)'/><polygon points='640,0 960,0 960,180 710,235 490,210' fill='url(%23g1)'/><polygon points='0,140 185,195 140,390 0,340' fill='url(%23g2)'/><polygon points='185,195 490,210 420,410 140,390' fill='url(%23g1)'/><polygon points='490,210 710,235 760,420 420,410' fill='url(%23g2)'/><polygon points='710,235 960,180 960,440 760,420' fill='url(%23g1)'/><polygon points='0,340 140,390 290,540 0,540' fill='url(%23g1)'/><polygon points='140,390 420,410 560,540 290,540' fill='url(%23g2)'/><polygon points='420,410 760,420 960,540 560,540' fill='url(%23g1)'/><polygon points='760,420 960,440 960,540' fill='url(%23g2)'/></svg>")}")`;
  const condStack = `'Bahnschrift','Oswald','Arial Narrow','Segoe UI Black','Segoe UI',sans-serif`;

  return `<style>*{box-sizing:border-box;margin:0;padding:0}body{width:100vw;height:100vh;overflow:hidden;position:relative;background-color:#E6E8EB;color:#141517;font-family:${condStack}}.tb-world{position:relative;width:100vw;height:100vh;overflow:hidden;background-color:#E6E8EB;background-image:${paperSvg};background-size:cover;background-position:center;color:#141517;font-family:${condStack}}.tb-grid{position:absolute;inset:-14%;background-image:linear-gradient(to right,rgba(20,21,23,.048) 1px,transparent 1px),linear-gradient(to bottom,rgba(20,21,23,.048) 1px,transparent 1px);background-size:48px 48px;pointer-events:none;z-index:0}.tb-spot-vig{position:absolute;inset:0;background:radial-gradient(ellipse at center,rgba(0,0,0,0) 58%,rgba(20,21,23,.16) 100%);pointer-events:none;z-index:7}.tb-hud{position:absolute;inset:18px 24px;pointer-events:none;z-index:8;display:flex;justify-content:space-between;align-items:flex-start;font-size:11.5px;font-weight:800;letter-spacing:2px;color:rgba(20,21,23,.55);text-transform:uppercase}.tb-rec-dot{display:inline-block;width:8px;height:8px;border-radius:50%;background:#D44B3E;margin-right:6px;vertical-align:middle}.tb-rig{position:relative;width:100%;height:100%;perspective:1150px;transform-style:preserve-3d;z-index:2}.tb-shot{position:absolute;inset:0;padding:${pad};display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:18px;transform-origin:50% 48%;backface-visibility:hidden}.tb-h1{font-family:${condStack};font-size:${hSz0};font-weight:900;line-height:1.08;letter-spacing:-0.015em;text-transform:uppercase;color:#111214;max-width:1100px}.tb-h2{font-family:${condStack};font-size:${hSz2};font-weight:900;line-height:1.12;letter-spacing:-0.01em;text-transform:uppercase;color:#111214;max-width:1040px}.tb-badge{display:inline-block;background:#141517;color:#FFFFFF;font-family:${condStack};font-size:16.5px;font-weight:800;letter-spacing:2.6px;text-transform:uppercase;padding:7px 20px;border-radius:2px;box-shadow:0 8px 18px rgba(0,0,0,.16)}.tb-red-bar{display:inline-block;background:#D44B3E;color:#FFFFFF;font-family:${condStack};font-size:21px;font-weight:800;letter-spacing:1.4px;text-transform:uppercase;padding:8px 24px;border-radius:2px;box-shadow:0 8px 20px rgba(212,75,62,.26)}.tb-kicker{display:inline-block;background:#D44B3E;color:#FFFFFF;font-family:${condStack};font-size:14px;font-weight:900;letter-spacing:2.6px;text-transform:uppercase;padding:5px 16px;border-radius:2px;box-shadow:0 6px 14px rgba(212,75,62,.24)}.tb-mark{position:relative;display:inline-block;padding:0 12px 3px;margin:0 2px;background-image:linear-gradient(90deg,#F5C518,#F5C518);background-repeat:no-repeat;background-position:left center;background-size:100% 100%;border-radius:3px;color:#111214}.tb-mark-txt{position:relative;z-index:1}.tb-ink-line{position:absolute;left:4px;right:4px;bottom:-6px;width:calc(100% - 8px);height:10px;overflow:visible;pointer-events:none;z-index:2}.tb-ink-line path{stroke-dasharray:220;stroke-dashoffset:0}.tb-strip-top{background:#F4EFE6;border:1px solid rgba(20,21,23,.16);padding:10px 26px;font-family:${condStack};font-size:20px;font-weight:800;letter-spacing:2.4px;text-transform:uppercase;color:#141517;box-shadow:0 10px 22px rgba(0,0,0,.12)}.tb-strip-main{position:relative;background:#F4EFE6;border:1px solid rgba(20,21,23,.16);padding:${portrait ? '24px 26px' : '32px 48px'};max-width:960px;transform:rotate(-0.8deg);box-shadow:0 22px 42px rgba(0,0,0,.17),0 4px 12px rgba(0,0,0,.09)}.tb-qtxt{font-family:${condStack};font-size:${portrait ? '34px' : '44px'};font-weight:900;line-height:1.18;text-transform:uppercase;color:#141517}.tb-polaroid{position:relative;background:#FAF8F4;padding:12px 12px 26px 12px;border:1px solid rgba(20,21,23,.16);box-shadow:0 24px 48px rgba(0,0,0,.24);transform:rotate(-1.6deg);width:${portrait ? '84%' : '560px'};height:${portrait ? '280px' : '370px'};overflow:visible}.tb-photo-in{position:relative;width:100%;height:100%;overflow:hidden;background:#18191B}.tb-photo-img{width:100%;height:100%;object-fit:cover;filter:grayscale(100%) contrast(1.18) sepia(.12);transform-origin:50% 45%}.tb-brk{position:absolute;width:24px;height:24px;border:3px solid #D44B3E;pointer-events:none;z-index:3}.tb-brk-tl{top:10px;left:10px;border-right:none;border-bottom:none}.tb-brk-br{bottom:10px;right:10px;border-left:none;border-top:none}.tb-stamp{position:absolute;top:-14px;right:-16px;padding:4px 12px;border:2.5px solid #D44B3E;color:#D44B3E;background:rgba(250,248,244,.92);font-size:13px;font-weight:900;letter-spacing:2.4px;text-transform:uppercase;transform:rotate(9deg);z-index:6}.tb-tape{position:absolute;width:86px;height:24px;background:rgba(204,193,168,.80);border-left:1px dashed rgba(120,110,90,.35);border-right:1px dashed rgba(120,110,90,.35);box-shadow:0 2px 6px rgba(0,0,0,.12);z-index:4}.tb-svg-stage{position:relative;width:${portrait ? '92%' : '720px'};height:${portrait ? '280px' : '380px'};background:#F7F5EE;border:2.5px solid #141517;padding:16px;box-shadow:0 20px 40px rgba(0,0,0,.16);display:flex;align-items:center;justify-content:center}.tb-svg-stage svg{width:100%;height:100%}</style><div class="tb-world" data-auto-tbls="1" data-scene-num="${num}"><div class="tb-grid"></div><div class="tb-hud"><div><span class="tb-rec-dot"></span>HỒ SƠ ${String(num).padStart(2, '0')}/${String(total).padStart(2, '0')}</div><div>${endTag}</div></div><div class="tb-rig"><div class="tb-shot" data-shot="0"><div class="tb-badge">${ctxTag}</div><div class="tb-h1">${shot0Head}</div>${beat0 ? `<div class="tb-red-bar" data-wipe="1">${beat0}</div>` : ''}</div>${shot1Html}${shot2Html}</div><div class="tb-spot-vig"></div></div><script>(function(){function cl(v,a,b){return Math.max(a,Math.min(b,v))}function eo(x){var c=cl(x,0,1);return c>=1?1:1-Math.pow(2,-10*c)}function eio(x){var c=cl(x,0,1);return c<0.5?4*c*c*c:1-Math.pow(-2*c+2,3)/2}window.__runTblsMultiCam=function(t,dur,cues){var w=document.querySelector('.tb-world[data-auto-tbls="1"]');if(!w)return;var d=Math.max(0.5,Number(dur||8));var p=cl(Number(t||0)/d,0,1);var sNum=Number(w.getAttribute('data-scene-num')||1);var dir=(sNum%2===0)?-1:1;var shots=Array.prototype.slice.call(w.querySelectorAll('.tb-shot[data-shot]'));if(!shots.length)return;var n=shots.length;var raw=(Array.isArray(window.__ttStepStarts)&&window.__ttStepStarts.length>=n)?window.__ttStepStarts.slice(0,n):shots.map(function(_,i){return(i*d)/n});var st=[0];for(var k=1;k<n;k++){var ms=st[k-1]+Math.max(0.8,d*0.22);var mx=d-(n-k)*Math.max(0.8,d*0.20);st[k]=cl(Number(raw[k]||(k*d/n)),ms,Math.max(ms,mx))}var g=w.querySelector('.tb-grid');if(g)g.style.transform='translate3d('+(-26*dir*p).toFixed(2)+'px,'+(-16*p).toFixed(2)+'px,0) rotate('+(0.6*dir*p).toFixed(2)+'deg)';var v=w.querySelector('.tb-spot-vig');if(v){var vp=(n>=3&&t>=st[2]-0.15)?eo((t-(st[2]-0.15))/0.45):0;v.style.background='radial-gradient(ellipse at center,rgba(0,0,0,0) '+(58-18*vp).toFixed(0)+'%,rgba(20,21,23,'+(0.16+0.18*vp).toFixed(2)+') 100%)'}shots.forEach(function(el,i){var s=st[i],nx=i<n-1?st[i+1]:d+99,sp=Math.max(0.8,(i<n-1?nx:d)-s),lp=cl((t-s)/sp,0,1);var shIn=i===0?eo(Math.max(0.06,t/0.34)):eo((t-(s-0.05))/0.34);var shOut=(n>1&&i<n-1)?eio((t-(nx-0.14))/0.22):0;var vis=cl(shIn*(1-shOut),0,1);var wb=0,sc=1,tx=0,ty=0,rx=0,ry=0,rz=0;if(i===0){sc=0.95+0.105*eio(lp)+0.04*(1-shIn);ty=14*(1-shIn)-6*lp;tx=-6*dir*lp;rx=3.8*(1-lp)+0.4;rz=-1.1*dir*(1-lp);wb=(1-shIn)*6+shOut*9}else if(i===1){var wp=eo((t-(s-0.05))/0.24);tx=dir*92*(1-wp)-dir*18*lp;ty=-4*lp;sc=1.03+0.10*eio(lp);ry=-4.2*dir*(0.4+0.6*lp);rz=1.8*dir*(1-0.25*lp);rx=1.2;wb=(1-wp)*9+shOut*8}else{var fp=eo((t-(s-0.05))/0.32);sc=1.24-0.21*fp+0.03*lp;ty=-8*(1-fp);rx=-1.8*(1-fp);rz=0.9*dir*(1-fp);wb=(1-fp)*10}el.style.opacity=vis.toFixed(3);el.style.zIndex=vis>0.35?'6':'1';el.style.transform='perspective(1150px) translate3d('+tx.toFixed(2)+'px,'+ty.toFixed(2)+'px,0) scale('+sc.toFixed(4)+') rotateX('+rx.toFixed(2)+'deg) rotateY('+ry.toFixed(2)+'deg) rotateZ('+rz.toFixed(2)+'deg)';el.style.filter=wb>0.18?('blur('+wb.toFixed(2)+'px)'):'none';el.querySelectorAll('.tb-photo-img').forEach(function(img){img.style.transform='scale('+(1.03+0.14*eio(lp)).toFixed(4)+') translateX('+(dir*(-10+20*lp)).toFixed(2)+'px)'});el.querySelectorAll('.tb-stamp').forEach(function(stp){var ssp=eo((t-(s+0.14))/0.26);stp.style.opacity=cl(ssp*1.2,0,1).toFixed(3);stp.style.transform='rotate('+(9*dir).toFixed(1)+'deg) scale('+(1.65-0.65*ssp).toFixed(3)+')'});el.querySelectorAll('.tb-mark').forEach(function(mk){var mp=eo((t-Math.max(0.08,s+0.12))/0.42);mk.style.backgroundSize=(mp*100).toFixed(1)+'% 100%';var ln=mk.querySelector('.tb-ink-line path');if(ln){var ip=eo((t-Math.max(0.18,s+0.26))/0.38);ln.style.strokeDashoffset=(220*(1-ip)).toFixed(1)}});el.querySelectorAll('[data-wipe="1"]').forEach(function(wEl){var wwp=eo((t-Math.max(0.20,s+0.28))/0.38);wEl.style.clipPath='inset(0 '+((1-wwp)*100).toFixed(1)+'% 0 0)';wEl.style.opacity=cl(wwp*1.3,0,1).toFixed(3)})})};function ws(fn){if(typeof fn!=='function'||fn.__tblsWrapped)return fn;var wr=function(t,dur){var r=fn.apply(this,arguments);try{window.__runTblsMultiCam(t,dur,window.__TT_CUES__)}catch(e){}return r};wr.__tblsWrapped=true;return wr}var cs=window.__seekTo;try{Object.defineProperty(window,'__seekTo',{configurable:true,enumerable:true,get:function(){return cs},set:function(fn){cs=ws(fn)}});if(typeof cs==='function')cs=ws(cs)}catch(e){if(typeof window.__seekTo==='function')window.__seekTo=ws(window.__seekTo)}window.__runTblsMultiCam(0.35,10,window.__TT_CUES__||[])})();</script>`;
}

function syncActiveSceneFields() {
  const sc = getActiveScene();
  if (!sc) return null;
  sc.title = $('ed-title').value;
  sc.points = $('ed-points').value.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  sc.script = $('ed-script').value;
  sc.transition = $('ed-transition').value;
  if ($('ed-camera-move')) sc.cameraMove = $('ed-camera-move').value;
  if ($('ed-emphasis-mode')) sc.emphasisMode = $('ed-emphasis-mode').value;
  if ($('ed-image-fit')) sc.imageFit = $('ed-image-fit').value;
  if (sc.template === 'paper-story-sequence' || String(sc.htmlSlide || '').includes('data-auto-tbls="1"')) {
    const idx = Math.max(0, (state.scenes || []).findIndex((x) => Number(x.number) === Number(sc.number)));
    sc.htmlSlide = buildClientTblsMultiCamHtml(sc, idx, (state.scenes || []).length || 1, state.title || '');
  }
  const tpBox = $('tp-script-box');
  if (tpBox) tpBox.textContent = (sc.script || '').trim() || 'Chưa có lời thoại cho cảnh này. Hãy viết lời thoại hoặc bấm AI biên tập.';
  const wordsCount = String(sc.script || '').split(/\s+/).filter(Boolean).length;
  if ($('ed-script-stats')) $('ed-script-stats').textContent = `${wordsCount} từ · ~${estimateSceneDuration(sc).toFixed(1)}s`;
  return sc;
}

function scheduleSaveScenes() {
  syncActiveSceneFields();
  if (saveSceneTimer) clearTimeout(saveSceneTimer);
  saveSceneTimer = setTimeout(async () => {
    if (!getActiveScene()) return;
    await callTool('app_save_scenes', {
      title: state.title,
      aspectRatio: state.aspectRatio,
      stylePreset: state.stylePreset,
      useTemplateOverride: state.useTemplateOverride,
      resolution: state.resolution,
      renderMode: state.renderMode,
      transition: state.transition,
      showSubtitles: state.showSubtitles,
      subtitleStyle: state.subtitleStyle,
      kenBurns: state.kenBurns,
      scenes: state.scenes,
    });
    renderCurrentSlideStage({ reloadAudio: false });
  }, 350);
}


async function advanceOrFinishPlayback() {
  monitorPlaying = false;
  if (autoPlayAllScenes) {
    const scenes = state.scenes || [];
    const idx = scenes.findIndex((s) => Number(s.number) === Number(currentSlideNum));
    if (idx >= 0 && idx < scenes.length - 1) {
      currentSlideNum = Number(scenes[idx + 1].number);
      renderSceneEditor();
      await renderCurrentSlideStage();
      await startAudioPreview(currentSlideNum, 'script-preview-audio', false, { autoAdvance: true });
      return;
    }
    autoPlayAllScenes = false;
  }
  if ($('btn-play-pause')) $('btn-play-pause').textContent = '▶ Xem hình';
  const sh = $('slide-shadow-host')?.shadowRoot;
  if (sh) applyRestingFrame(sh);
}

async function startAudioPreview(slideNumber, audioElId, forceOnline = false, extraOverrides = {}) {
  showAlert('');
  const wantAutoAdvance = Boolean(extraOverrides.autoAdvance);
  stopAllPreviewAudio(true);
  autoPlayAllScenes = wantAutoAdvance;
  setStatus(slideNumber > 0 ? `Đang tạo giọng đọc cho Cảnh ${slideNumber}…` : 'Đang tạo bản nghe thử 48kHz…', true);
  if (slideNumber > 0 && $('btn-play-pause')) $('btn-play-pause').textContent = '❚❚ Dừng';
  await pendingSettingsPromise.catch(() => {});
  if (slideNumber > 0) {
    syncActiveSceneFields();
    if (saveSceneTimer) {
      clearTimeout(saveSceneTimer);
      saveSceneTimer = null;
      await callTool('app_save_scenes', { scenes: state.scenes }).catch(() => {});
    }
  }
  const cfg = state.config || {};
  const prov = extraOverrides.provider || $('voice-provider')?.value || cfg.provider || 'edge_free';
  const fvId = extraOverrides.free_voice_id || cfg.freeVoiceId || selectedFreeVoiceId || 'nam_youtube';
  const activeFv = getFreeVoicesList().find((v) => v.id === fvId);
  const lockVoice = cfg.lockSingleVoice !== false;
  const effForceOnline = forceOnline || (['edge_free', 'gemini_tts'].includes(prov) && lockVoice);
  let res;
  try {
    res = await callTool('app_start_preview_audio', {
      slide_number: slideNumber,
      provider: prov,
      free_voice_id: fvId,
      gemini_voice: extraOverrides.gemini_voice || $('gemini-voice-select')?.value || cfg.geminiVoice || 'Orus',
      gemini_style: extraOverrides.gemini_style || $('gemini-style-select')?.value || cfg.geminiStyle || 'history_cinema',
      gemini_accent: extraOverrides.gemini_accent || $('gemini-accent-select')?.value || cfg.geminiAccent || 'north',
      edge_voice: extraOverrides.edge_voice || cfg.edgeVoice || activeFv?.edgeVoice || 'vi-VN-NamMinhNeural',
      edge_pitch: Number(extraOverrides.edge_pitch ?? cfg.edgePitch ?? activeFv?.edgePitch ?? 0),
      speed: Number(extraOverrides.speed ?? cfg.speed ?? activeFv?.speed ?? 1.0),
      bgm_preset: $('bgm-select')?.value || cfg.bgmPreset || 'none',
      bgm_volume: Number($('bgm-vol-range')?.value ?? cfg.bgmVolume ?? 42),
      mastering: extraOverrides.mastering || cfg.masteringPreset || activeFv?.mastering || 'natural_human',
      pace_mode: extraOverrides.pace_mode || cfg.paceMode || activeFv?.paceMode || 'normal',
      voice_pitch: Number(extraOverrides.voice_pitch ?? cfg.voicePitch ?? activeFv?.pitchPct ?? 0),
      voice_clarity: Number($('rv-clarity-select')?.value ?? cfg.voiceClarity ?? 0),
      voice_warmth: Number($('rv-warmth-select')?.value ?? cfg.voiceWarmth ?? 0),
      force_online: effForceOnline,
    });
  } catch (err) {
    setStatus('Sẵn sàng', false);
    showAlert(err?.message || 'Không thể tạo bản nghe thử', true);
    return;
  }

  const handlePreviewDone = (data) => {
    const el = $(audioElId);
    if (el) {
      el.src = data.audioDataUrl;
      el.style.display = 'block';
    }
    if (slideNumber > 0) {
      activeSceneAudioUrl = data.audioDataUrl;
      if (activeSceneAudioEl) {
        activeSceneAudioEl.pause();
        activeSceneAudioEl = null;
      }
      if (Array.isArray(data.cues) && data.cues.length > 0) {
        activeMonitorCues = data.cues;
      }
      const sc = getActiveScene();
      if (sc && data.durationSec) {
        if (isUsingSceneRecording(sc)) {
          sc.audioDuration = data.durationSec;
        } else {
          sc._aiPreviewDur = data.durationSec;
          sc._aiPreviewSig = currentVoiceSig();
          if (Array.isArray(data.cues) && data.cues.length > 0) {
            sc._aiPreviewCues = data.cues;
          }
        }
        renderSceneEditor();
      }
      monitorDuration = data.durationSec || estimateSceneDuration(sc);
      monitorCurrentTime = 0;
      previewAtRest = false;
      monitorPlaying = true;
      animStartTime = performance.now();
      activeSceneAudioEl = new Audio(activeSceneAudioUrl);
      activeSceneAudioEl.onended = () => {
        advanceOrFinishPlayback();
      };
      activeSceneAudioEl.play().catch(() => {});
      if ($('btn-play-pause')) $('btn-play-pause').textContent = '❚❚ Tạm dừng';
      setStatus(`✓ Đang phát Cảnh ${slideNumber} · ${data.voiceLabel || activeFv?.name || ''} (${monitorDuration.toFixed(1)}s)`);
    } else {
      if (el) el.play().catch(() => {});
      setStatus(data.step || 'Sẵn sàng');
    }
  };

  const snap = res?.structuredContent;
  if (snap?.status === 'done' && snap.audioDataUrl) {
    handlePreviewDone(snap);
    return;
  }

  if (previewPollTimer) clearInterval(previewPollTimer);
  previewPollTimer = setInterval(async () => {
    try {
      const stRes = await callTool('app_preview_status', {});
      const st = stRes?.structuredContent;
      if (!st) return;
      if (st.status === 'done') {
        clearInterval(previewPollTimer);
        previewPollTimer = null;
        handlePreviewDone(st);
      } else if (st.status === 'error') {
        clearInterval(previewPollTimer);
        previewPollTimer = null;
        setStatus('Sẵn sàng', false);
        showAlert(st.error || 'Lỗi tạo bản nghe thử', true);
      } else {
        setStatus(st.step || 'Đang xử lý…', st.status === 'running');
      }
    } catch {
      clearInterval(previewPollTimer);
      previewPollTimer = null;
      setStatus('Sẵn sàng', false);
    }
  }, 700);
}

function setVuActive(active) {
  const box = $('tp-vu-meter');
  if (!box) return;
  if (!box.children.length) {
    box.innerHTML = Array.from({ length: 18 }, () => '<div class="vu-bar"></div>').join('');
  }
  if (vuTimer) { clearInterval(vuTimer); vuTimer = null; }
  if (!active) {
    [...box.children].forEach((b) => { b.style.height = '4px'; });
    return;
  }
  vuTimer = setInterval(() => {
    [...box.children].forEach((b) => {
      b.style.height = `${4 + Math.round(Math.random() * 18)}px`;
    });
  }, 90);
}

async function toggleMicRecord(btnLabelEl, target = 'profile', slideNumber = 0, idleLabel = 'Thu âm Micro') {
  if (micRecording) {
    clearInterval(micTimer);
    setVuActive(false);
    micRecording = false;
    btnLabelEl.textContent = 'Đang làm sạch (-14 LUFS)…';
    setStatus('Đang lọc ồn & chuẩn hóa giọng thu…', true);
    const wasScene = micTarget === 'scene';
    try {
      const res = await callTool('app_stop_mic_record', {});
      if (res?.structuredContent) applyState(res.structuredContent);
      setStatus(wasScene ? `Đã lưu giọng thật phòng thu cho Cảnh ${slideNumber || currentSlideNum}` : 'Đã lưu & chuẩn hóa giọng thu');
      if (wasScene) renderCurrentSlideStage();
    } catch (err) {
      showAlert(err.message);
    } finally {
      btnLabelEl.textContent = idleLabel;
      micTarget = 'profile';
      if ($('tp-timer')) $('tp-timer').textContent = '00:00';
      renderSceneEditor();
    }
    return;
  }

  showAlert('');
  try {
    const dev = $('mic-device-select')?.value || '';
    await callTool('app_start_mic_record', { target, slide_number: slideNumber, device: dev });
    micRecording = true;
    micTarget = target;
    micSec = 0;
    btnLabelEl.textContent = 'Dừng & Làm sạch';
    setVuActive(true);
    setStatus(target === 'scene' ? `Đang thu Cảnh ${slideNumber} — đọc theo Máy nhắc chữ rồi bấm Dừng.` : 'Đang thu âm từ Micro…', true);
    micTimer = setInterval(() => {
      micSec += 1;
      if ($('tp-timer')) $('tp-timer').textContent = fmtSec(micSec);
      const tp = $('tp-script-box');
      if (tp && target === 'scene') {
        tp.scrollTop = Math.min(tp.scrollHeight, micSec * 14);
      }
    }, 1000);
  } catch (err) {
    showAlert(err.message);
  }
}

function updateRenderProgress(snap) {
  if (!snap) return;
  const card = $('export-progress-card');
  if (snap.status === 'running' || snap.status === 'done') {
    card.style.display = 'flex';
    $('prog-step').textContent = snap.step || 'Đang xử lý…';
    $('prog-pct').textContent = `${snap.percent || 0}%`;
    $('prog-fill').style.width = `${snap.percent || 0}%`;
    $('prog-time').textContent = `Thời gian xử lý: ${snap.elapsedSec || 0}s`;
    if ($('btn-cancel-render')) $('btn-cancel-render').style.display = snap.status === 'running' ? 'inline-flex' : 'none';
    if ($('btn-resume-render')) $('btn-resume-render').style.display = 'none';
    const stages = ['slides', 'voice', 'clips', 'merge'];
    const curIdx = stages.indexOf(snap.stage);
    document.querySelectorAll('.stage-chip').forEach((chip) => {
      const idx = stages.indexOf(chip.dataset.stage);
      chip.classList.toggle('done', snap.status === 'done' || (curIdx >= 0 && idx < curIdx));
      chip.classList.toggle('active', snap.status === 'running' && idx === curIdx);
    });
  }
  if (snap.status === 'running') {
    setExportLock(true);
    switchStep('export');
  } else if ((snap.status === 'done' || snap.status === 'idle') && snap.outputMp4) {
    setExportLock(false);
    showExportResult(snap);
  } else if (snap.status === 'error') {
    setExportLock(false);
    if ($('btn-cancel-render')) $('btn-cancel-render').style.display = 'none';
    if ($('btn-resume-render')) $('btn-resume-render').style.display = 'inline-flex';
    if ($('prog-step')) $('prog-step').textContent = snap.step || 'Đã dừng';
    showAlert(snap.error || 'Đã dừng xuất video');
    $('btn-export-mp4').disabled = false;
  }
}

function showExportResult(snap) {
  lastShareInfo = snap;
  $('last-mp4-box').style.display = 'flex';
  const mb = snap.sizeBytes ? `${(snap.sizeBytes / (1024 * 1024)).toFixed(1)} MB` : '';
  $('last-mp4-meta').textContent = `MP4 · ${snap.durationSec || 0}s ${mb ? '· ' + mb : ''}`;
  $('last-mp4-path').textContent = snap.outputMp4 || '';
  if (snap.qrSvg && snap.shareUrl) {
    $('share-qr-svg').innerHTML = snap.qrSvg;
    $('share-url-input').value = snap.shareUrl;
    $('share-qr-box').style.display = 'flex';
  }
}

async function fetchVideoBlob() {
  const chunks = [];
  let offset = 0;
  let filename = 'video.mp4';
  while (true) {
    const res = await callTool('app_get_video_chunk', { offset, length: 1572864 });
    const sc = res?.structuredContent;
    if (!sc?.chunkBase64) break;
    filename = sc.filename || filename;
    const bin = atob(sc.chunkBase64);
    const arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) arr[i] = bin.charCodeAt(i);
    chunks.push(arr);
    if (sc.done) break;
    offset = sc.nextOffset;
  }
  return { blob: new Blob(chunks, { type: 'video/mp4' }), filename };
}

function buildAntigravityDirectorPrompt({ mode = 'from_file_and_prompt', genre = 'auto', sceneCount = 8, aspectRatio = '16:9', instruction = '' }) {
  const ar = (aspectRatio && aspectRatio !== 'auto') ? aspectRatio : (state.aspectRatio || '16:9');
  const genreLine = genre && genre !== 'auto' ? `Thể loại ưu tiên: ${genre}.` : 'Tự nhận diện thể loại phù hợp nhất với nội dung.';
  const reqLine = instruction ? `Yêu cầu thêm của người dùng: ${instruction}.` : '';
  const sourceNote = mode === 'from_prompt'
    ? `Hãy tạo kịch bản Video Essay hoàn chỉnh từ mô tả sau: "${instruction || state.title || 'Chủ đề mới'}".`
    : 'Hãy gọi `get_project` trong Trợ Lý Dựng Video để đọc toàn bộ tài liệu gốc (`sourceText` & các cảnh nháp) đang mở.';

  return `${sourceNote}
Sau đó hãy biên tập thành một Video Essay 3 hồi hoàn chỉnh, dễ hiểu hơn đọc slide, gồm đúng ${sceneCount} phân cảnh (khung hình ${ar}, \`visualTheme: "obsidian_pro"\`, \`subtitleStyle: "cinema"\`). ${genreLine} ${reqLine}

Yêu cầu chất lượng bắt buộc để người dùng chỉ cần chỉnh nhẹ lời đọc:
1. Loại bỏ triệt để trang bìa tên trường/tác giả/website, trang "NỘI DUNG" / mục lục, và tiêu đề lặp đầu slide. Bám sát chính xác kiến thức, ví dụ và số liệu trong tài liệu gốc (không bịa thông tin sai lệch).
2. Trên khung hình tối giản: \`title\` 4–7 từ đắt giá, \`points\` 2–3 ý cô đọng (≤ 48 ký tự/ý).
3. Phối trộn đa dạng mẫu điện ảnh (\`chapter-hook\`, \`svg-flowchart\`, \`documentary-stage\`, \`split-compare\` kèm \`leftLabel\`/\`rightLabel\`, \`data-story\`, \`timeline-chronicle\`, \`quote-cinema\`). Với các cảnh quy trình/khái niệm/cơ chế, hãy tự vẽ \`svgVisual\` (\`<svg viewBox="0 0 800 450" ...>\` dùng \`data-draw="1"\` và \`data-step="0..3"\`, tuyệt đối KHÔNG dùng màu tím/violet) để trực quan hóa bản chất/mối quan hệ/ví dụ thực tế của cảnh đó (KHÔNG lặp lại y nguyên 3 dòng \`points\` chữ bên cạnh).
4. Lời thoại (\`script\`) viết bằng văn nói tiếng Việt truyền cảm theo nhịp kể chuyện *Toàn Bộ Lịch Sử / Vox* (45–75 từ/cảnh): xen kẽ câu ngắn 3–7 từ để nhấn điểm rơi ("Nhưng đó chưa phải tất cả.", "Hãy nhìn vào dữ liệu."), dùng dấu gạch ngang \`—\` hoặc ba chấm \`…\` ở chỗ cần ngừng hồi hộp, đặt câu hỏi tu từ chuyển ý, mỗi câu tối đa ~28 từ; KHÔNG dùng từ viết tắt, KHÔNG chèn thẻ \`[nghỉ]\`.
5. Cuối cùng gọi \`save_lesson_package\` để lưu và gọi ngay \`open_studio\` để hiển thị lên Studio.`;
}

function buildAntigravityScenePrompt({ slideNumber, instruction = '', mode = 'content' }) {
  const num = Number(slideNumber || 1);
  const req = String(instruction || '').trim();
  const focusNote = mode === 'style'
    ? (req || 'Đổi bố cục và vẽ lại sơ đồ svgVisual trực quan, sinh động hơn (không dùng màu tím/violet)')
    : (req || 'Viết lại tiêu đề sắc gọn 4–7 từ, 2–3 ý chính dễ nhớ, lời thoại văn nói truyền cảm nhịp Dài – Ngắn – Điểm rơi (dùng —, …, câu hỏi tu từ, tối đa ~28 từ/câu, không viết tắt và không thẻ [nghỉ]), kèm sơ đồ svgVisual trực quan nếu phù hợp (không dùng màu tím/violet)');
  return `Hãy gọi \`get_project\` trong Trợ Lý Dựng Video, sau đó biên tập lại Cảnh ${num} theo yêu cầu: "${focusNote}".
Cập nhật ngay bằng \`update_slide\` (hoặc \`save_lesson_package\` nếu yêu cầu áp dụng cho toàn bộ các cảnh) rồi gọi ngay \`open_studio\` để hiển thị kết quả lên Studio.`;
}

async function copyTextReliable(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch { /* fallback below */ }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

function buildQuotaProjectPrompt({ mode = 'from_file_and_prompt', genre = 'auto', sceneCount = 8, aspectRatio = 'auto', instruction = '' } = {}) {
  const arText = aspectRatio && aspectRatio !== 'auto' ? aspectRatio : (state.aspectRatio || '16:9');
  const note = String(instruction || '').trim();
  const isTbls = genre === 'toan_bo_lich_su' || (genre === 'auto' && state.visualTheme === 'paper_dossier');
  const isLight = isLightVideoTheme(state.visualTheme) && !isTbls;
  const themeId = isTbls ? 'paper_dossier' : (isLight ? 'vox_editorial' : 'obsidian_pro');
  const toneHint = isLight ? 'nền sáng tương phản cao (#F5F2EB / #FFFFFF, chữ #0F172A)' : 'nền tối điện ảnh tương phản cao (#0B0D12, chữ #F8FAFC)';
  const baseLine = mode === 'from_prompt'
    ? `Hãy dùng Trợ Lý Dựng Video tạo mới trọn bộ Video Essay ${sceneCount} phân cảnh (khung hình ${arText}, visualTheme "${themeId}", subtitleStyle "cinema") theo yêu cầu: "${note}".`
    : (mode === 'restyle_all'
      ? `Hãy gọi get_project trong Trợ Lý Dựng Video để đọc các cảnh hiện tại. Giữ nguyên lời thoại người dùng đã chỉnh nếu có, và TỰ DO SÁNG TÁC lại phần hình ảnh từng cảnh bằng HTML5/CSS3 + SVG chuyển động riêng (htmlSlide / svgVisual, dùng data-step="0..3" và data-draw="1", ${toneHint}, khung hình ${arText}, cấm màu tím) sao cho mỗi cảnh sinh động như motion graphics chuyên nghiệp mà KHÔNG bị gò bó vào mẫu cố định.${note ? ` Yêu cầu thêm: "${note}".` : ''}`
      : `Hãy gọi get_project trong Trợ Lý Dựng Video để đọc toàn bộ tài liệu gốc đang mở, loại bỏ trang bìa/mục lục/tiêu đề lặp và biên tập thành Video Essay ${sceneCount} phân cảnh (khung hình ${arText}, visualTheme "${themeId}", subtitleStyle "cinema")${note ? ` theo định hướng: "${note}"` : ''}.`);
  const styleSpec = isTbls
    ? ' Áp dụng đúng phong cách Toàn Bộ Lịch Sử (https://www.youtube.com/watch?v=5BtBn8F2i88&t=1349s): dùng visualTheme "paper_dossier" và ưu tiên mẫu "paper-story-sequence" (tự động chuyển 3 góc quay 3D đa nhịp: Push-in nghiêng → Whip-pan Dutch-angle → Focus-pull Spotlight). MỖI KHUNG CHỈ 5–10 TỪ ĐẮT GIÁ (75%+ nền giấy nhăn xám trống): title 3–6 từ bọc ==cụm từ== tô vàng #F5C518 + gạch mực đỏ, leftLabel là nhãn đen 2–4 từ, points gồm 3 nhịp ngắn <= 36 ký tự (nhịp 1 thanh đỏ #D44B3E, nhịp 2 dải giấy kem hoặc ảnh Polaroid đen trắng dán băng dính, nhịp 3 câu hỏi/chốt ý); bọc ==từ khóa== ngay trong lời thoại ở câu cần nhấn giọng và dùng dấu "—" để ngắt nhịp hồi hộp; có thể gọi image-generator tạo 2–3 ảnh minh họa tư liệu cho cảnh mở đầu/cao trào (cấm màu tím).'
    : ` Áp dụng trọn bộ Đạo Diễn AI Toàn Năng ngay từ đầu (không bắt người dùng chọn mẫu): (1) Mở đầu Hook 15s vào thẳng nghịch lý/vấn đề (không chào hỏi sáo rỗng), nối mạch bằng "nhưng/vì vậy"; (2) TỰ DO SÁNG TÁC mỗi cảnh bằng htmlSlide HTML5/CSS3 + SVG chuyển động (data-draw="1", data-step="0..3", ${toneHint}, KHÔNG lặp bố cục giữa các cảnh) và có thể gọi image-generator tạo ảnh minh họa điện ảnh cho các cảnh mở đầu/cao trào (gắn qua imagePath với template "broll-cinema" hoặc "screen-spotlight"); (3) Tự phối đa dạng cameraMove ("punch_in"/"push_in"/"pan_right"/"pull_out"/"dutch_tilt"), emphasisMode ("punch_zoom"/"spotlight"/"dim_focus"/"marker_highlight" với ==từ khóa== tô điểm rơi) và defaultTransition "auto"; (4) Title 4–7 từ, mỗi cảnh 2–3 ý <= 48 ký tự, lời thoại văn nói tự nhiên (không viết tắt, không thẻ [nghỉ]) khớp 1–1 với hình (cấm màu tím).`;
  return `${baseLine}${styleSpec} Cuối cùng gọi save_lesson_package và open_studio (không sửa mã nguồn plugin).`;
}

function buildQuotaScenePrompt(slideNum, instruction = '') {
  const note = String(instruction || '').trim();
  const isTbls = state.visualTheme === 'paper_dossier';
  const isLight = isLightVideoTheme(state.visualTheme) && !isTbls;
  const toneHint = isLight ? 'nền sáng tương phản cao (#F5F2EB / #FFFFFF, chữ #0F172A)' : 'nền tối điện ảnh (#0B0D12, chữ #F8FAFC)';
  const tblsHint = isTbls
    ? ' theo phong cách Toàn Bộ Lịch Sử (giấy nhăn xám, dùng ==cụm từ== tô vàng, thanh đỏ #D44B3E)'
    : ` (${toneHint}, có thể tự do sáng tác html_slide HTML5/CSS3 + SVG động dùng data-step="0..3" và data-draw="1" mà không bị giới hạn mẫu)`;
  const ask = note
    ? `thiết kế / chỉnh sửa lại Cảnh ${slideNum}${tblsHint} theo yêu cầu: "${note}" (giữ nguyên tinh thần lời thoại người dùng nếu không yêu cầu đổi lời)`
    : `tự do thiết kế lại Cảnh ${slideNum}${tblsHint} cho sinh động, trực quan vượt trội (title 4–7 từ, 2–3 ý <= 48 ký tự, lời thoại văn nói khớp 1–1 với hình)`;
  return `Hãy gọi get_project trong Trợ Lý Dựng Video, sau đó ${ask} (cấm màu tím trong SVG/CSS, không sửa mã nguồn plugin). Cuối cùng gọi update_slide với slide_number=${slideNum} và gọi open_studio.`;
}

async function sendPromptToChat(text) {
  if (!canMessage) {
    const copied = await copyTextReliable(text);
    const msg = copied
      ? '✅ Đã sao chép lệnh dùng Quota Gói! Bước 1: Dán (Ctrl+V) vào khung chat ChatGPT / Antigravity → Bước 2: Quay lại tab này, cảnh mới sẽ tự động hiện ra (hoặc bấm ↻).'
      : `Hãy sao chép lệnh sau và dán vào khung chat ChatGPT / Antigravity:\n\n${text}`;
    setStatus('✅ Đã sao chép lệnh dùng Quota Gói — dán vào khung chat để AI xử lý');
    showAlert(msg);
    return;
  }
  try {
    await app.sendMessage({ role: 'user', content: [{ type: 'text', text }] });
    setStatus('✨ Đã gửi lệnh sang Khung Chat (dùng Quota Gói) — kết quả sẽ tự cập nhật về Studio…', true);
  } catch (err) {
    showAlert(err.message);
  }
}

async function runAiAction(action, instruction = '', switchToEdit = false) {
  showAlert('');
  const label = action === 'draw_svg'
    ? `Đang vẽ sơ đồ SVG cho Cảnh ${currentSlideNum}…`
    : (action === 'fix_scene' ? `Đang biên tập lại Cảnh ${currentSlideNum}…` : 'AI đang biên tập kịch bản & dựng cảnh ngay trong Studio…');
  setStatus(label, true);
    try {
      const res = await callTool('app_ai_director', {
        action,
        slide_number: currentSlideNum,
        instruction,
      });
      if (res?.structuredContent) {
        applyState(res.structuredContent);
        renderCurrentSlideStage();
        setStatus(res.structuredContent.aiMessage || 'Đã cập nhật xong ✓');
      } else {
        setStatus('Đã cập nhật xong ✓');
      }
      if (switchToEdit) switchStep('edit');
      return res;
    } catch (err) {
      showAlert(err.message || 'Không thể chạy AI biên tập');
      return null;
    }
}

function bindEvents() {
  $('alert-close').onclick = () => {
    showAlert('');
    const bar = $('status-bar');
    if (bar && /^Lỗi/i.test(bar.textContent || '')) setStatus('Sẵn sàng', false);
  };

  document.querySelectorAll('.step-tab').forEach((btn) => {
    btn.onclick = () => switchStep(btn.dataset.step);
  });

  document.querySelectorAll('.insp-tab').forEach((btn) => {
    btn.onclick = () => switchInspectorTab(btn.dataset.insp);
  });
  document.querySelectorAll('.voice-cat-btn').forEach((btn) => {
    btn.onclick = () => {
      activeVoiceCat = btn.dataset.vcat || 'all';
      document.querySelectorAll('.voice-cat-btn').forEach((b) => b.classList.toggle('active', b === btn));
      renderFreeVoiceGrid();
    };
  });
  renderFreeVoiceGrid();
  if ($('tl-voice-strip')) $('tl-voice-strip').onclick = () => switchInspectorTab('voice');
  if ($('tl-bgm-strip')) $('tl-bgm-strip').onclick = () => switchInspectorTab('voice');

  // NLE Splitters (vertical Inspector width & horizontal Timeline height)
  const vSplit = $('v-splitter');
  const insp = $('nle-inspector');
  if (vSplit && insp) {
    vSplit.onmousedown = (e) => {
      e.preventDefault();
      vSplit.classList.add('active');
      const startX = e.clientX;
      const startW = insp.offsetWidth;
      const onMove = (ev) => {
        const nextW = Math.max(230, Math.min(460, startW - (ev.clientX - startX)));
        insp.style.width = `${nextW}px`;
        fitStageScale();
      };
      const onUp = () => {
        vSplit.classList.remove('active');
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
      };
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
    };
  }

  const hSplit = $('h-splitter');
  const tlPane = $('nle-timeline');
  if (hSplit && tlPane) {
    hSplit.onmousedown = (e) => {
      e.preventDefault();
      hSplit.classList.add('active');
      const startY = e.clientY;
      const startH = tlPane.offsetHeight;
      const onMove = (ev) => {
        const nextH = Math.max(148, Math.min(360, startH - (ev.clientY - startY)));
        tlPane.style.height = `${nextH}px`;
        fitStageScale();
      };
      const onUp = () => {
        hSplit.classList.remove('active');
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
      };
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
    };
  }

  if ($('tl-zoom')) {
    $('tl-zoom').oninput = () => {
      tlPxPerSec = Number($('tl-zoom').value || 6);
      renderSceneEditor();
    };
  }

  if ($('tl-ruler')) {
    const scrubRuler = (e) => {
      const listEl = $('slide-list');
      if (!listEl) return;
      const blocks = [...listEl.querySelectorAll('.tl-block')];
      if (!blocks.length) return;
      const laneRect = listEl.getBoundingClientRect();
      const x = e.clientX - laneRect.left + listEl.scrollLeft;
      for (const b of blocks) {
        if (x >= b.offsetLeft && x <= b.offsetLeft + b.offsetWidth + 3) {
          const num = Number(b.dataset.num);
          const frac = Math.max(0, Math.min(1, (x - b.offsetLeft) / Math.max(1, b.offsetWidth)));
          if (num !== currentSlideNum) {
            syncActiveSceneFields();
            currentSlideNum = num;
            renderSceneEditor();
            renderCurrentSlideStage();
          } else {
            previewAtRest = false;
            monitorCurrentTime = frac * monitorDuration;
            animStartTime = performance.now() - monitorCurrentTime * 1000;
            if (activeSceneAudioEl && Number.isFinite(activeSceneAudioEl.duration)) {
              activeSceneAudioEl.currentTime = Math.min(monitorCurrentTime, activeSceneAudioEl.duration);
            }
            const shadow = $('slide-shadow-host')?.shadowRoot;
            if (shadow) applyMonitorFrame(shadow, monitorCurrentTime, monitorDuration);
          }
          break;
        }
      }
    };
    $('tl-ruler').onmousedown = (e) => {
      scrubRuler(e);
      const onMove = (ev) => scrubRuler(ev);
      const onUp = () => {
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
      };
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
    };
  }

  if ($('btn-prev-scene')) {
    $('btn-prev-scene').onclick = () => {
      const scenes = state.scenes || [];
      const idx = scenes.findIndex((s) => Number(s.number) === Number(currentSlideNum));
      if (idx > 0) {
        syncActiveSceneFields();
        currentSlideNum = Number(scenes[idx - 1].number);
        renderSceneEditor();
        renderCurrentSlideStage();
      }
    };
  }
  if ($('btn-next-scene')) {
    $('btn-next-scene').onclick = () => {
      const scenes = state.scenes || [];
      const idx = scenes.findIndex((s) => Number(s.number) === Number(currentSlideNum));
      if (idx >= 0 && idx < scenes.length - 1) {
        syncActiveSceneFields();
        currentSlideNum = Number(scenes[idx + 1].number);
        renderSceneEditor();
        renderCurrentSlideStage();
      }
    };
  }

  const shell = $('app-shell');
  const dropOv = $('drop-overlay');
  let fileDragDepth = 0;
  if (shell && dropOv) {
    shell.addEventListener('dragenter', (e) => {
      if (!e.dataTransfer?.types?.includes('Files')) return;
      e.preventDefault();
      fileDragDepth += 1;
      dropOv.classList.add('active');
    });
    shell.addEventListener('dragover', (e) => {
      if (!e.dataTransfer?.types?.includes('Files')) return;
      e.preventDefault();
    });
    shell.addEventListener('dragleave', (e) => {
      if (!e.dataTransfer?.types?.includes('Files')) return;
      fileDragDepth = Math.max(0, fileDragDepth - 1);
      if (fileDragDepth === 0) dropOv.classList.remove('active');
    });
    shell.addEventListener('drop', async (e) => {
      if (!e.dataTransfer?.files?.length) return;
      e.preventDefault();
      fileDragDepth = 0;
      dropOv.classList.remove('active');
      const file = e.dataTransfer.files[0];
      if (!file) return;
      const ext = (file.name.split('.').pop() || '').toLowerCase();
      try {
        showAlert('');
        const b64 = await fileToBase64(file);
        if (['mp3', 'wav', 'm4a', 'ogg', 'flac', 'aac', 'webm'].includes(ext)) {
          setStatus(`Đang xử lý file giọng "${file.name}"…`, true);
          const res = await callTool('app_upload_full_voice', { filename: file.name, base64_data: b64 });
          const sc = res?.structuredContent;
          if (sc) applyState(sc);
          switchInspectorTab('voice');
          await renderCurrentSlideStage();
          setStatus(sc?.clonedFromSample
            ? `✓ Đã nhận mẫu giọng "${sc.sampleName}" (${sc.sampleDuration}s) — tự dựng giọng của bạn đọc toàn bộ ${(state.scenes || []).length} cảnh!`
            : `Đã nạp & khớp giọng "${file.name}" ✓`);
        } else {
          setStatus(`Đang đọc & dựng cảnh từ "${file.name}"…`, true);
          const res = await callTool('app_upload_document', { filename: file.name, base64_data: b64 });
          await handleDocumentUploaded(file.name, res);
        }
      } catch (err) {
        showAlert(err.message);
      }
    });
  }

  $('btn-refresh').onclick = async () => {
    const res = await callTool('app_get_state', {});
    if (res?.structuredContent) applyState(res.structuredContent);
    await renderCurrentSlideStage();
    setStatus('Đã đồng bộ dữ liệu');
  };

  new ResizeObserver(() => fitStageScale()).observe($('slide-stage').parentElement);

  document.querySelectorAll('.ar-btn').forEach((btn) => {
    btn.onclick = async () => {
      state.aspectRatio = btn.dataset.ar;
      document.querySelectorAll('.ar-btn').forEach((b) => b.classList.toggle('active', b === btn));
      const res = await callTool('app_apply_template', {
        template: state.stylePreset,
        aspect_ratio: state.aspectRatio,
        use_template_override: state.useTemplateOverride,
      });
      if (res?.structuredContent) applyState(res.structuredContent);
      fitStageScale();
      await renderCurrentSlideStage();
      setStatus(`Đã đổi khung hình ${state.aspectRatio}`);
    };
  });

  $('chk-tpl-override').onchange = async () => {
    state.useTemplateOverride = $('chk-tpl-override').checked;
    const res = await callTool('app_apply_template', {
      template: state.stylePreset,
      aspect_ratio: state.aspectRatio,
      use_template_override: state.useTemplateOverride,
    });
    if (res?.structuredContent) applyState(res.structuredContent);
    fitStageScale();
    await renderCurrentSlideStage();
  };

  const handleDocumentUploaded = async (fileName, res) => {
    currentSlideNum = 1;
    if (res?.structuredContent) applyState(res.structuredContent);
    switchStep('edit');
    await renderCurrentSlideStage();
    const scCount = (state.scenes || []).length;
    setStatus(`✓ Đã biên tập ${scCount} phân cảnh từ "${fileName}" ngay trong plugin`);
  };

  $('btn-upload-doc').onclick = () => $('file-doc').click();
  if ($('btn-welcome-upload')) $('btn-welcome-upload').onclick = () => $('btn-upload-doc').click();
  if ($('btn-welcome-create')) $('btn-welcome-create').onclick = () => $('btn-ai-make')?.click();
  $('file-doc').onchange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    showAlert('');
    setStatus(`Đang đọc & dựng cảnh từ "${file.name}"…`, true);
    try {
      const b64 = await fileToBase64(file);
      const res = await callTool('app_upload_document', { filename: file.name, base64_data: b64 });
      await handleDocumentUploaded(file.name, res);
    } catch (err) {
      showAlert(err.message);
    } finally {
      e.target.value = '';
    }
  };

  let creatorMode = 'from_prompt';
  let creatorGenre = 'auto';
  const openCreatorModal = () => {
    const modal = $('creator-modal');
    if (!modal) return;
    creatorMode = (state.sourceName || (state.scenes || []).length > 0) ? 'from_file_and_prompt' : 'from_prompt';
    document.querySelectorAll('.creator-mode-btn').forEach((b) => b.classList.toggle('active', b.dataset.cmode === creatorMode));
    modal.classList.add('open');
    setTimeout(() => $('creator-prompt')?.focus(), 50);
  };
  const closeCreatorModal = () => $('creator-modal')?.classList.remove('open');

  $('btn-ai-make').onclick = openCreatorModal;
  if ($('btn-reset-project')) {
    let resetArmed = false;
    let resetArmTimer = null;
    $('btn-reset-project').onclick = async () => {
      if (!resetArmed) {
        resetArmed = true;
        $('btn-reset-project').textContent = 'Xác nhận xóa?';
        setStatus('Bấm lại "Xác nhận xóa?" trong 4 giây để xóa trắng toàn bộ phân cảnh cũ');
        resetArmTimer = setTimeout(() => {
          resetArmed = false;
          if ($('btn-reset-project')) $('btn-reset-project').textContent = 'Xóa trắng';
        }, 4000);
        return;
      }
      resetArmed = false;
      if (resetArmTimer) clearTimeout(resetArmTimer);
      $('btn-reset-project').textContent = 'Xóa trắng';
      showAlert('');
      stopAllPreviewAudio();
      setStatus('Đang xóa trắng dự án…', true);
      try {
        let res;
        try {
          res = await callTool('app_reset_project', {});
        } catch {
          res = await callTool('app_save_scenes', { title: 'Bài giảng mới', scenes: [], approved: false });
        }
        const sh = $('slide-shadow-host')?.shadowRoot;
        if (sh) sh.innerHTML = '';
        activeSceneAudioUrl = '';
        activeMonitorCues = [];
        monitorCurrentTime = 0;
        currentSlideNum = 1;
        if ($('last-mp4-box')) $('last-mp4-box').style.display = 'none';
        if ($('export-progress-card')) $('export-progress-card').style.display = 'none';
        if ($('script-preview-audio')) {
          $('script-preview-audio').removeAttribute('src');
          $('script-preview-audio').style.display = 'none';
        }
        if (res?.structuredContent) applyState(res.structuredContent);
        else applyState({ title: 'Bài giảng mới', sourceName: '', scenes: [], fullVoiceName: '', approved: false, isDraft: false });
        switchStep('edit');
        setStatus('Đã xóa trắng dự án — sẵn sàng tải file mới ✓');
      } catch (err) {
        setStatus('Sẵn sàng', false);
        showAlert(err?.message || 'Không thể xóa trắng dự án');
      }
    };
  }
  if ($('btn-creator-close')) $('btn-creator-close').onclick = closeCreatorModal;
  if ($('btn-creator-cancel')) $('btn-creator-cancel').onclick = closeCreatorModal;
  if ($('creator-modal')) {
    $('creator-modal').onclick = (e) => { if (e.target === $('creator-modal')) closeCreatorModal(); };
  }
  document.querySelectorAll('.creator-mode-btn').forEach((btn) => {
    btn.onclick = () => {
      creatorMode = btn.dataset.cmode || 'from_prompt';
      document.querySelectorAll('.creator-mode-btn').forEach((b) => b.classList.toggle('active', b === btn));
    };
  });
  document.querySelectorAll('.creator-genre-btn').forEach((btn) => {
    btn.onclick = () => {
      creatorGenre = btn.dataset.cgenre || 'auto';
      document.querySelectorAll('.creator-genre-btn').forEach((b) => b.classList.toggle('active', b === btn));
    };
  });
  if ($('btn-creator-chat-quota')) {
    $('btn-creator-chat-quota').onclick = async () => {
      const instruction = ($('creator-prompt')?.value || '').trim();
      if (creatorMode === 'from_prompt' && !instruction) {
        showAlert('Hãy nhập mô tả nội dung bạn muốn tạo video.');
        return;
      }
      const sceneCount = Number($('creator-scene-count')?.value || 8);
      const aspectRatio = $('creator-aspect')?.value || 'auto';
      closeCreatorModal();
      showAlert('');
      const promptText = buildQuotaProjectPrompt({
        mode: creatorMode,
        genre: creatorGenre,
        sceneCount,
        aspectRatio,
        instruction,
      });
      await sendPromptToChat(promptText);
    };
  }
  if ($('btn-creator-run')) {
    $('btn-creator-run').onclick = async () => {
      const instruction = ($('creator-prompt')?.value || '').trim();
      if (creatorMode === 'from_prompt' && !instruction) {
        showAlert('Hãy nhập mô tả nội dung bạn muốn tạo video.');
        return;
      }
      const sceneCount = Number($('creator-scene-count')?.value || 8);
      const aspectRatio = $('creator-aspect')?.value || 'auto';
      closeCreatorModal();
      showAlert('');

      setStatus('AI đang tạo toàn bộ phân cảnh & giao diện ngay trong plugin…', true);
      try {
        const res = await callTool('app_ai_director', {
          action: 'create_from_prompt',
          create_mode: creatorMode,
          genre: creatorGenre,
          scene_count: sceneCount,
          aspect_ratio: aspectRatio,
          auto_voice: Boolean($('creator-auto-voice')?.checked),
          instruction,
        });
        currentSlideNum = 1;
        if (res?.structuredContent) applyState(res.structuredContent);
        switchStep('edit');
        fitStageScale();
        await renderCurrentSlideStage();
        setStatus(res?.structuredContent?.aiMessage || 'Đã tạo xong toàn bộ Video ✓');
      } catch (err) {
        showAlert(err.message || 'Không thể tạo video');
      }
    };
  }
  $('btn-ai-rewrite-all').onclick = async () => {
    const count = Math.max(6, Math.min(12, (state.scenes || []).length || 8));
    const promptText = buildQuotaProjectPrompt({
      mode: 'from_file_and_prompt',
      genre: 'auto',
      sceneCount: count,
      aspectRatio: state.aspectRatio || '16:9',
      instruction: '',
    });
    await sendPromptToChat(promptText);
  };
  $('btn-approve-script').onclick = async () => {
    syncActiveSceneFields();
    const next = !state.approved;
    const res = await callTool('app_save_scenes', { scenes: state.scenes, approved: next });
    if (res?.structuredContent) applyState({ ...res.structuredContent, isDraft: false });
    setStatus(next ? 'Đã duyệt kịch bản — giờ thu giọng thật từng cảnh' : 'Đã bỏ duyệt, bạn có thể sửa tiếp');
  };
  $('btn-rec-scene').onclick = () => toggleMicRecord($('lbl-rec-scene'), 'scene', currentSlideNum, 'Thu lại giọng cảnh này');

  $('voice-provider').onchange = async () => {
    updateVoiceBoxesVisibility();
    await saveVoiceSettings({ provider: $('voice-provider').value });
    renderCurrentSlideStage();
  };

  if ($('gemini-voice-select')) {
    $('gemini-voice-select').onchange = async () => {
      await saveVoiceSettings({ provider: 'gemini_tts', geminiVoice: $('gemini-voice-select').value });
      setStatus(`Đã chọn giọng diễn xuất: ${$('gemini-voice-select').selectedOptions?.[0]?.textContent || $('gemini-voice-select').value} ✓`);
    };
  }
  if ($('gemini-style-select')) {
    $('gemini-style-select').onchange = async () => {
      await saveVoiceSettings({ provider: 'gemini_tts', geminiStyle: $('gemini-style-select').value });
      setStatus(`Đã đổi đạo diễn giọng đọc: ${$('gemini-style-select').selectedOptions?.[0]?.textContent || $('gemini-style-select').value} ✓`);
    };
  }
  if ($('gemini-accent-select')) {
    $('gemini-accent-select').onchange = async () => {
      await saveVoiceSettings({ provider: 'gemini_tts', geminiAccent: $('gemini-accent-select').value });
      setStatus(`Đã chọn vùng miền: ${$('gemini-accent-select').selectedOptions?.[0]?.textContent || $('gemini-accent-select').value} ✓`);
    };
  }
  const saveGeminiApiKey = async () => {
    const val = ($('gemini-key-input')?.value || '').trim();
    if (!val) {
      showAlert('Hãy dán Google Gemini API Key (từ aistudio.google.com/apikey) vào ô trước khi bấm Lưu.');
      return;
    }
    try {
      setStatus('Đang lưu Gemini API Key…', true);
      await saveVoiceSettings({ geminiKey: val, provider: 'gemini_tts' });
      if ($('gemini-key-input')) $('gemini-key-input').value = '';
      setStatus('✓ Đã lưu Gemini API Key & bật Giọng Diễn Xuất AI!');
    } catch (err) {
      showAlert(err?.message || 'Không lưu được API Key');
    }
  };
  if ($('btn-save-gemini-key')) $('btn-save-gemini-key').onclick = saveGeminiApiKey;
  if ($('gemini-key-input')) {
    $('gemini-key-input').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        saveGeminiApiKey();
      }
    });
  }
  if ($('btn-gemini-audition')) {
    $('btn-gemini-audition').onclick = () => startAudioPreview(0, 'setup-audition-audio', true, {
      provider: 'gemini_tts',
      gemini_voice: $('gemini-voice-select')?.value || state.config?.geminiVoice || 'Orus',
      gemini_style: $('gemini-style-select')?.value || state.config?.geminiStyle || 'history_cinema',
      gemini_accent: $('gemini-accent-select')?.value || state.config?.geminiAccent || 'north',
    });
  }

  if ($('set-enhance')) {
    $('set-enhance').onchange = async () => {
      await saveVoiceSettings({ studioEnhance: $('set-enhance').checked });
    };
  }
  if ($('set-lock-single-voice')) {
    $('set-lock-single-voice').onchange = async () => {
      const locked = $('set-lock-single-voice').checked;
      await saveVoiceSettings({ lockSingleVoice: locked });
      renderCurrentSlideStage();
      setStatus(locked ? 'Đã khóa đồng bộ 1 giọng & nhạc nền cho toàn bộ video ✓' : 'Đã mở cho phép dùng kèm bản thu riêng từng cảnh');
    };
  }
  if ($('btn-ui-theme')) {
    $('btn-ui-theme').onclick = () => {
      const curr = document.documentElement.dataset.uiTheme === 'light' ? 'light' : 'dark';
      const next = curr === 'light' ? 'dark' : 'light';
      applyStudioUiTheme(next, true);
      setStatus(next === 'light' ? 'Đã chuyển giao diện Studio sang Sáng rõ nét' : 'Đã chuyển giao diện Studio sang Tối');
    };
  }
  const applyVideoTone = async (targetTheme) => {
    state.visualTheme = targetTheme;
    if ($('visual-theme-select')) $('visual-theme-select').value = targetTheme;
    syncVideoToneButtons();
    const res = await callTool('app_apply_template', {
      template: state.stylePreset,
      visual_theme: targetTheme,
      aspect_ratio: state.aspectRatio,
      use_template_override: state.useTemplateOverride,
    });
    if (res?.structuredContent) applyState(res.structuredContent);
    fitStageScale();
    await renderCurrentSlideStage();
    setStatus(targetTheme === 'vox_editorial' ? '✓ Đã bật Video Sáng rõ nét (chữ đậm tương phản cao)' : '✓ Đã bật Video Tối điện ảnh');
  };
  if ($('btn-video-tone-light')) $('btn-video-tone-light').onclick = () => applyVideoTone('vox_editorial');
  if ($('btn-video-tone-dark')) $('btn-video-tone-dark').onclick = () => applyVideoTone('obsidian_pro');
  if ($('visual-theme-select')) {
    $('visual-theme-select').onchange = async () => {
      state.visualTheme = $('visual-theme-select').value;
      const res = await callTool('app_apply_template', {
        template: state.stylePreset,
        visual_theme: state.visualTheme,
        aspect_ratio: state.aspectRatio,
        use_template_override: state.useTemplateOverride,
      });
      if (res?.structuredContent) applyState(res.structuredContent);
      fitStageScale();
      await renderCurrentSlideStage();
      setStatus(`Đã đổi không gian hình ảnh: ${$('visual-theme-select').selectedOptions?.[0]?.textContent || state.visualTheme} ✓`);
    };
  }
  if ($('btn-copy-creative-prompt')) {
    $('btn-copy-creative-prompt').onclick = async () => {
      const title = state.title || 'Chủ đề video';
      const prompt = `Hãy gọi get_project trong Trợ Lý Dựng Video để đọc dự án "${title}". Sau đó sáng tác lại toàn bộ phân cảnh bằng HTML5/CSS3 + SVG chuyển động riêng (htmlSlide / svgVisual, dùng data-draw="1" và data-step="0..3", không dùng màu tím, khung hình ${state.aspectRatio || '16:9'}) sao cho mỗi cảnh có minh họa trực quan sáng tạo vượt trội như video motion graphics chuyên nghiệp, rồi lưu bằng save_lesson_package và gọi open_studio.`;
      try {
        await navigator.clipboard.writeText(prompt);
        setStatus('Đã copy lệnh Sáng Tạo Tự Do! Dán vào khung chat AI để AI vẽ riêng từng cảnh ✓');
      } catch {
        showAlert(prompt);
      }
    };
  }
  if ($('btn-copy-full-script')) {
    $('btn-copy-full-script').onclick = async () => {
      const fullText = (state.scenes || []).map((s) => (s.script || '').trim()).filter(Boolean).join('\n\n');
      if (!fullText) { showAlert('Chưa có lời thoại nào để copy.'); return; }
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(fullText);
        } else {
          const ta = document.createElement('textarea');
          ta.value = fullText;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          ta.remove();
        }
        setStatus('Đã copy toàn bộ kịch bản — dán vào MiniMax để tạo giọng đọc ✓');
      } catch {
        showAlert('Không copy tự động được, bạn có thể copy kịch bản ở Tab 02.');
      }
    };
  }
  document.querySelectorAll('.rv-combo-btn').forEach((btn) => {
    btn.onclick = async () => {
      const combo = RV_COMBOS[btn.dataset.combo];
      if (!combo) return;
      await saveVoiceSettings(combo);
      setStatus(`Đã chọn phong cách "${btn.textContent.trim()}" ✓`);
    };
  });
  ['link-minimax-clone', 'link-minimax-tts'].forEach((id) => {
    const link = $(id);
    if (link) {
      link.onclick = async (e) => {
        e.preventDefault();
        const url = link.getAttribute('href');
        if (!url) return;
        try { await app.openLink({ url }); } catch { window.open(url, '_blank', 'noopener,noreferrer'); }
      };
    }
  });
  if ($('rv-style-select')) {
    $('rv-style-select').onchange = async () => {
      await saveVoiceSettings({ masteringPreset: $('rv-style-select').value });
    };
  }
  if ($('rv-pace-select')) {
    $('rv-pace-select').onchange = async () => {
      await saveVoiceSettings({ paceMode: $('rv-pace-select').value });
    };
  }
  if ($('rv-pitch-range')) {
    $('rv-pitch-range').oninput = () => {
      const vp = Number($('rv-pitch-range').value || 0);
      if ($('val-rv-pitch')) $('val-rv-pitch').textContent = `${vp > 0 ? '+' : ''}${vp.toFixed(1)}%`;
    };
    $('rv-pitch-range').onchange = async () => {
      await saveVoiceSettings({ voicePitch: Number($('rv-pitch-range').value || 0) });
    };
  }
  if ($('rv-clarity-select')) {
    $('rv-clarity-select').onchange = async () => {
      await saveVoiceSettings({ voiceClarity: Number($('rv-clarity-select').value || 0) });
    };
  }
  if ($('rv-warmth-select')) {
    $('rv-warmth-select').onchange = async () => {
      await saveVoiceSettings({ voiceWarmth: Number($('rv-warmth-select').value || 0) });
    };
  }
  if ($('rv-trim-silence')) {
    $('rv-trim-silence').onchange = async () => {
      await saveVoiceSettings({ trimSilence: $('rv-trim-silence').checked });
    };
  }
  document.querySelectorAll('.rv-speed-btn').forEach((btn) => {
    btn.onclick = async () => {
      await saveVoiceSettings({ speed: Number(btn.dataset.rvspd || 1.0) });
    };
  });
  $('bgm-select').onchange = async () => {
    await saveVoiceSettings({ bgmPreset: $('bgm-select').value });
  };

  const syncBgmVolume = async (val, commit = false) => {
    const v = Math.max(0, Math.min(100, Number(val ?? 42)));
    if ($('bgm-vol-range')) $('bgm-vol-range').value = String(v);
    if ($('val-bgm-vol')) $('val-bgm-vol').textContent = `${v}%`;
    if ($('tl-bgm-vol')) $('tl-bgm-vol').value = String(v);
    if ($('tl-bgm-vol-val')) $('tl-bgm-vol-val').textContent = `${v}%`;
    if (commit) {
      await saveVoiceSettings({ bgmVolume: v });
    }
  };
  if ($('bgm-vol-range')) {
    $('bgm-vol-range').oninput = () => syncBgmVolume($('bgm-vol-range').value, false);
    $('bgm-vol-range').onchange = () => syncBgmVolume($('bgm-vol-range').value, true);
  }
  if ($('tl-bgm-vol')) {
    $('tl-bgm-vol').oninput = () => syncBgmVolume($('tl-bgm-vol').value, false);
    $('tl-bgm-vol').onchange = () => syncBgmVolume($('tl-bgm-vol').value, true);
  }

  const playBgmPreview = async () => {
    try {
      const preset = $('bgm-select')?.value || state.config?.bgmPreset || 'documentary_warm';
      const vol = Number($('bgm-vol-range')?.value ?? state.config?.bgmVolume ?? 42);
      setStatus('Đang tạo bản nghe thử nhạc nền…', true);
      const res = await callTool('app_preview_bgm', { bgm_preset: preset, bgm_volume: vol });
      const data = res?.structuredContent;
      const aud = $('bgm-only-audio');
      if (data?.audioDataUrl && aud) {
        aud.src = data.audioDataUrl;
        aud.style.display = 'block';
        aud.play().catch(() => {});
        setStatus(`🎵 Đang phát nhạc nền (${BGM_LABELS[preset] || preset} · ${vol}%)`);
      }
    } catch (err) {
      setStatus('Sẵn sàng', false);
      showAlert(err?.message || 'Không phát được nhạc nền');
    }
  };
  if ($('btn-preview-bgm')) $('btn-preview-bgm').onclick = playBgmPreview;
  if ($('btn-tl-bgm-play')) $('btn-tl-bgm-play').onclick = (e) => { e.stopPropagation(); playBgmPreview(); };

  $('btn-upload-bgm').onclick = () => $('file-bgm').click();
  $('file-bgm').onchange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setStatus(`Đang tải nhạc nền "${file.name}"…`, true);
      const b64 = await fileToBase64(file);
      const res = await callTool('app_upload_bgm', { filename: file.name, base64_data: b64 });
      if (res?.structuredContent) applyState(res.structuredContent);
      setStatus('Đã lưu nhạc nền riêng');
    } catch (err) {
      showAlert(err.message);
    } finally {
      e.target.value = '';
    }
  };

  if ($('btn-upload-clone-sample') && $('file-clone-sample')) {
    $('btn-upload-clone-sample').onclick = () => $('file-clone-sample').click();
    $('file-clone-sample').onchange = async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      showAlert('');
      setStatus(`Đang chuẩn hóa mẫu giọng "${file.name}" (48kHz)…`, true);
      try {
        const b64 = await fileToBase64(file);
        invalidateActiveSceneAudio();
        const res = await callTool('app_upload_voice', { filename: file.name, base64_data: b64 });
        if (res?.structuredContent) applyState(res.structuredContent);
        await renderCurrentSlideStage();
        setStatus(`✓ Đã nạp mẫu giọng "${file.name}" — bấm ▶ Phát hoặc 🔊 Nghe cảnh để nghe giọng bạn đọc lời thoại!`);
      } catch (err) {
        showAlert(err.message);
      } finally {
        e.target.value = '';
      }
    };
  }
  if ($('btn-mic-clone-sample')) {
    $('btn-mic-clone-sample').onclick = () => toggleMicRecord($('lbl-mic-clone-sample'), 'profile', 0, '🎤 Thu mẫu 10s');
  }
  if ($('vieneu-style-select')) {
    $('vieneu-style-select').onchange = async () => {
      await saveVoiceSettings({ vieneuStyle: $('vieneu-style-select').value });
      setStatus('Đã đổi chế độ giữ màu giọng nhân bản ✓');
    };
  }
  $('btn-inline-mic').onclick = () => toggleMicRecord($('lbl-inline-mic'), 'full', 0, '🎤 Thu trực tiếp');

  $('btn-inline-full-voice').onclick = () => $('file-full-voice').click();
  if ($('btn-clear-full-voice')) {
    $('btn-clear-full-voice').onclick = async () => {
      try {
        showAlert('');
        invalidateActiveSceneAudio();
        const res = await callTool('app_attach_slide_audio', { slide_number: 0, base64_data: '' });
        if (res?.structuredContent) applyState(res.structuredContent);
        await renderCurrentSlideStage();
        setStatus('Đã xóa bản thu cũ & chuyển về Giọng AI đọc theo kịch bản cho toàn bộ cảnh ✓');
      } catch (err) {
        showAlert(err.message);
      }
    };
  }
  $('file-full-voice').onchange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    showAlert('');
    setStatus(`Đang xử lý file giọng "${file.name}"…`, true);
    try {
      const b64 = await fileToBase64(file);
      invalidateActiveSceneAudio();
      const res = await callTool('app_upload_full_voice', { filename: file.name, base64_data: b64 });
      const sc = res?.structuredContent;
      if (sc) applyState(sc);
      await renderCurrentSlideStage();
      setStatus(sc?.clonedFromSample
        ? `✓ Đã nhận mẫu giọng "${sc.sampleName}" (${sc.sampleDuration}s) — tự dựng giọng của bạn đọc toàn bộ ${(state.scenes || []).length} cảnh!`
        : 'Đã làm sạch & khớp giọng thật toàn bài!');
    } catch (err) {
      showAlert(err.message);
    } finally {
      e.target.value = '';
    }
  };

  $('btn-setup-audition').onclick = () => startAudioPreview(0, 'setup-audition-audio', true);
  $('btn-back-edit').onclick = () => switchStep('edit');

  $('btn-play-pause').onclick = () => {
    const shadow = $('slide-shadow-host')?.shadowRoot;
    if (!shadow) return;
    if (monitorPlaying || previewPollTimer) {
      stopAllPreviewAudio();
    } else if (activeSceneAudioUrl) {
      if (previewAtRest) {
        monitorCurrentTime = 0;
        previewAtRest = false;
      }
      autoPlayAllScenes = true;
      monitorPlaying = true;
      animStartTime = performance.now() - monitorCurrentTime * 1000;
      if (!activeSceneAudioEl) {
        activeSceneAudioEl = new Audio(activeSceneAudioUrl);
        activeSceneAudioEl.onended = () => {
          advanceOrFinishPlayback();
        };
      }
      activeSceneAudioEl.currentTime = Math.min(monitorCurrentTime, activeSceneAudioEl.duration || monitorCurrentTime);
      activeSceneAudioEl.play().catch(() => {});
      $('btn-play-pause').textContent = '❚❚ Tạm dừng';
    } else {
      startAudioPreview(currentSlideNum, 'script-preview-audio', false, { autoAdvance: true });
    }
  };

  $('playhead-slider').oninput = () => {
    const shadow = $('slide-shadow-host')?.shadowRoot;
    if (!shadow) return;
    const t = (Number($('playhead-slider').value) / 1000) * monitorDuration;
    monitorPlaying = false;
    previewAtRest = false;
    $('btn-play-pause').textContent = '▶ Xem hình';
    if (activeSceneAudioEl) {
      activeSceneAudioEl.pause();
      activeSceneAudioEl.currentTime = Math.min(t, activeSceneAudioEl.duration || t);
    }
    applyMonitorFrame(shadow, t, monitorDuration);
  };

  $('btn-toggle-tp').onclick = () => {
    $('teleprompter-panel').classList.toggle('open');
    setVuActive(false);
  };
  $('btn-tp-next').onclick = () => {
    syncActiveSceneFields();
    const scenes = state.scenes || [];
    const idx = scenes.findIndex((s) => Number(s.number) === Number(currentSlideNum));
    if (idx >= 0 && idx < scenes.length - 1) {
      currentSlideNum = Number(scenes[idx + 1].number);
      renderSceneEditor();
      renderCurrentSlideStage();
    }
  };

  if ($('mic-device-select')) {
    $('mic-device-select').onchange = async () => {
      await callTool('app_save_settings', { micDevice: $('mic-device-select').value });
      setStatus(`Đã chọn Micro: ${$('mic-device-select').value || 'Mặc định'}`);
    };
  }

  if ($('btn-play-rec-scene')) {
    $('btn-play-rec-scene').onclick = () => {
      if (!activeSceneAudioUrl) return;
      const shadow = $('slide-shadow-host')?.shadowRoot;
      if (!shadow) return;
      monitorCurrentTime = 0;
      previewAtRest = false;
      monitorPlaying = true;
      animStartTime = performance.now();
      if (!activeSceneAudioEl) {
        activeSceneAudioEl = new Audio(activeSceneAudioUrl);
        activeSceneAudioEl.onended = () => {
          monitorPlaying = false;
          $('btn-play-pause').textContent = '▶ Xem hình';
          const sh = $('slide-shadow-host')?.shadowRoot;
          if (sh) applyRestingFrame(sh);
        };
      }
      activeSceneAudioEl.currentTime = 0;
      activeSceneAudioEl.play().catch(() => {});
      $('btn-play-pause').textContent = '❚❚ Tạm dừng';
    };
  }

  if ($('btn-clear-rec-scene')) {
    $('btn-clear-rec-scene').onclick = async () => {
      try {
        const res = await callTool('app_attach_slide_audio', { slide_number: currentSlideNum, base64_data: '' });
        if (res?.structuredContent) applyState(res.structuredContent);
        renderCurrentSlideStage();
        setStatus(`Đã xóa bản thu giọng của Cảnh ${currentSlideNum}`);
      } catch (err) {
        showAlert(err.message);
      }
    };
  }

  const manageScene = async (action) => {
    syncActiveSceneFields();
    try {
      const res = await callTool('app_manage_scene', { action, slide_number: currentSlideNum });
      if (res?.structuredContent) {
        if (action === 'add' || action === 'duplicate') currentSlideNum += 1;
        else if (action === 'move_left' && currentSlideNum > 1) currentSlideNum -= 1;
        else if (action === 'move_right' && currentSlideNum < (res.structuredContent.scenes || []).length) currentSlideNum += 1;
        applyState(res.structuredContent);
        renderCurrentSlideStage();
        return;
      }
    } catch {
      // Fallback for older server instances: mutate locally and persist via app_save_scenes
      try {
        const scenes = [...(state.scenes || [])];
        const idx = scenes.findIndex((s) => Number(s.number) === Number(currentSlideNum));
        if (action === 'add') {
          const insertAt = idx >= 0 ? idx + 1 : scenes.length;
          scenes.splice(insertAt, 0, { number: insertAt + 1, title: 'Cảnh mới', points: ['Ý chính 1', 'Ý chính 2'], script: '', template: state.stylePreset || 'documentary-stage', transition: 'default', svgVisual: '', htmlSlide: '', imagePath: '', recordingPath: '', audioDuration: 0 });
          currentSlideNum = insertAt + 1;
        } else if (action === 'duplicate' && idx >= 0) {
          scenes.splice(idx + 1, 0, { ...scenes[idx], recordingPath: '', audioDuration: 0 });
          currentSlideNum += 1;
        } else if (action === 'delete' && idx >= 0) {
          if (scenes.length <= 1) return showAlert('Cần giữ lại ít nhất 1 phân cảnh.');
          scenes.splice(idx, 1);
        } else if (action === 'move_left' && idx > 0) {
          const [it] = scenes.splice(idx, 1);
          scenes.splice(idx - 1, 0, it);
          currentSlideNum -= 1;
        } else if (action === 'move_right' && idx >= 0 && idx < scenes.length - 1) {
          const [it] = scenes.splice(idx, 1);
          scenes.splice(idx + 1, 0, it);
          currentSlideNum += 1;
        }
        scenes.forEach((s, i) => { s.number = i + 1; });
        const saved = await callTool('app_save_scenes', { scenes });
        if (saved?.structuredContent) applyState(saved.structuredContent);
        renderCurrentSlideStage();
      } catch (err) {
        showAlert(err.message);
      }
    }
  };
  $('btn-tl-add').onclick = () => manageScene('add');
  $('btn-tl-dup').onclick = () => manageScene('duplicate');
  $('btn-tl-del').onclick = () => manageScene('delete');

  $('btn-quick-preview').onclick = () => startAudioPreview(currentSlideNum, 'script-preview-audio', false);
  $('btn-attach-rec').onclick = () => $('file-slide-rec').click();
  $('file-slide-rec').onchange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setStatus(`Đang gắn giọng thật cho Cảnh ${currentSlideNum}…`, true);
      const b64 = await fileToBase64(file);
      const res = await callTool('app_attach_slide_audio', { slide_number: currentSlideNum, filename: file.name, base64_data: b64 });
      if (res?.structuredContent) applyState(res.structuredContent);
      await renderCurrentSlideStage();
      setStatus(`Đã gắn giọng thật cho Cảnh ${currentSlideNum}`);
    } catch (err) {
      showAlert(err.message);
    } finally {
      e.target.value = '';
    }
  };

  $('btn-ai-fix-slide').onclick = async () => {
    await runAiAction('fix_scene');
    await renderCurrentSlideStage();
  };

  let lastContentInputId = 'ed-title';
  ['ed-title', 'ed-points', 'ed-script'].forEach((id) => {
    $(id).onfocus = () => { lastContentInputId = id; };
    $(id).oninput = () => {
      if (id === 'ed-script') {
        const sc = getActiveScene();
        if (sc) {
          const clauses = splitSceneClausesClient($('ed-script').value);
          if (sc.prosodyOverrides) {
            Object.keys(sc.prosodyOverrides).forEach((k) => {
              if (Number(k) >= clauses.length) delete sc.prosodyOverrides[k];
            });
          }
          clauses.forEach((c, cIdx) => {
            if (/==([^=\n]+)==|\*\*([^*\n]+)\*\*/.test(c.text || '')) {
              sc.prosodyOverrides = sc.prosodyOverrides || {};
              if (!sc.prosodyOverrides[cIdx]?.tone || sc.prosodyOverrides[cIdx]?.tone === 'auto') {
                sc.prosodyOverrides[cIdx] = { ...(sc.prosodyOverrides[cIdx] || {}), tone: 'emphasis' };
              }
            }
          });
          sc.script = $('ed-script').value;
          renderClauseTrack(sc);
        }
      }
      scheduleSaveScenes();
    };
  });
  if ($('btn-mark-emphasis')) {
    $('btn-mark-emphasis').onmousedown = (e) => e.preventDefault();
    $('btn-mark-emphasis').onclick = () => {
      const el = $(lastContentInputId) || $('ed-title');
      if (!el) return;
      const val = String(el.value || '');
      let s = typeof el.selectionStart === 'number' ? el.selectionStart : val.length;
      let e = typeof el.selectionEnd === 'number' ? el.selectionEnd : val.length;
      if (s === e) {
        const words = val.trim().split(/\s+/);
        if (!words.length || !words[0]) return;
        const tail = words.slice(-Math.min(2, words.length)).join(' ');
        s = val.lastIndexOf(tail);
        e = s + tail.length;
      }
      const sel = val.slice(s, e).trim();
      if (!sel) return;
      const toggled = (/^==[\s\S]+==$/.test(sel)) ? sel.slice(2, -2) : `==${sel}==`;
      el.value = val.slice(0, s) + toggled + val.slice(e);
      el.focus();
      el.setSelectionRange(s, s + toggled.length);
      if (typeof el.oninput === 'function') el.oninput();
      setStatus(/^==/.test(toggled) ? '✓ Đã bọc nhấn ==...== (tự tô vàng trên hình & nhấn giọng)' : 'Đã bỏ bọc nhấn');
    };
  }
  if ($('btn-insert-pause')) {
    $('btn-insert-pause').onmousedown = (e) => e.preventDefault();
    $('btn-insert-pause').onclick = () => {
      const el = $('ed-script');
      if (!el) return;
      const val = String(el.value || '');
      const s = typeof el.selectionStart === 'number' ? el.selectionStart : val.length;
      const e = typeof el.selectionEnd === 'number' ? el.selectionEnd : val.length;
      const ins = ' — ';
      el.value = val.slice(0, s) + ins + val.slice(e);
      el.focus();
      el.setSelectionRange(s + ins.length, s + ins.length);
      if (typeof el.oninput === 'function') el.oninput();
      setStatus('✓ Đã chèn dấu ngắt nghỉ (—) vào lời thoại');
    };
  }
  $('ed-transition').onchange = scheduleSaveScenes;
  const onVisualDirectChange = async () => {
    scheduleSaveScenes();
    await renderCurrentSlideStage({ reloadAudio: false });
  };
  if ($('ed-camera-move')) $('ed-camera-move').onchange = onVisualDirectChange;
  if ($('ed-emphasis-mode')) $('ed-emphasis-mode').onchange = onVisualDirectChange;
  if ($('ed-image-fit')) $('ed-image-fit').onchange = onVisualDirectChange;
  if ($('set-sfx-enabled')) {
    $('set-sfx-enabled').onchange = async () => {
      const en = $('set-sfx-enabled').checked;
      await saveVoiceSettings({ sfxEnabled: en });
      setStatus(en ? '✓ Đã bật âm thanh chuyển cảnh Whoosh SFX' : 'Đã tắt âm thanh chuyển cảnh Whoosh SFX');
    };
  }

  const updateClauseOverride = async (patch) => {
    const sc = getActiveScene();
    if (!sc || selectedClauseIdx < 0) return;
    sc.prosodyOverrides = sc.prosodyOverrides || {};
    const k = String(selectedClauseIdx);
    const cur = { ...(sc.prosodyOverrides[k] || {}), ...patch };
    if ((!cur.tone || cur.tone === 'auto') && (!cur.pauseSec || cur.pauseSec === 'auto')) {
      delete sc.prosodyOverrides[k];
    } else {
      sc.prosodyOverrides[k] = cur;
    }
    delete sc._aiPreviewCues;
    delete sc._aiPreviewText;
    renderClauseTrack(sc);
    await callTool('app_save_scenes', { scenes: state.scenes });
    setStatus(`Đã cập nhật nhấn nhá cho Câu #${selectedClauseIdx + 1} — bấm 🔊 Nghe để kiểm tra`);
  };
  if ($('tl-po-tone')) $('tl-po-tone').onchange = () => updateClauseOverride({ tone: $('tl-po-tone').value });
  if ($('tl-po-pause')) $('tl-po-pause').onchange = () => updateClauseOverride({ pauseSec: $('tl-po-pause').value === 'auto' ? 'auto' : Number($('tl-po-pause').value) });
  if ($('btn-po-reset')) {
    $('btn-po-reset').onclick = async () => {
      const sc = getActiveScene();
      if (!sc || selectedClauseIdx < 0) return;
      if (sc.prosodyOverrides) delete sc.prosodyOverrides[String(selectedClauseIdx)];
      delete sc._aiPreviewCues;
      delete sc._aiPreviewText;
      renderClauseTrack(sc);
      await callTool('app_save_scenes', { scenes: state.scenes });
      setStatus(`Đã đặt lại Câu #${selectedClauseIdx + 1} về chế độ AI tự động`);
    };
  }
  if ($('btn-po-preview')) {
    $('btn-po-preview').onclick = () => startAudioPreview(currentSlideNum, 'script-preview-audio', true);
  }

  if ($('btn-upload-scene-img') && $('file-scene-img')) {
    $('btn-upload-scene-img').onclick = () => $('file-scene-img').click();
    $('file-scene-img').onchange = async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        setStatus(`Đang gắn ảnh "${file.name}" cho Cảnh ${currentSlideNum}…`, true);
        const b64 = await fileToBase64(file);
        const res = await callTool('app_attach_scene_image', { slide_number: currentSlideNum, filename: file.name, base64_data: b64 });
        if (res?.structuredContent) applyState(res.structuredContent);
        await renderCurrentSlideStage({ reloadAudio: false });
        setStatus(`✓ Đã gắn ảnh minh họa cho Cảnh ${currentSlideNum}`);
      } catch (err) {
        showAlert(err?.message || 'Không gắn được ảnh');
      } finally {
        e.target.value = '';
      }
    };
  }
  if ($('btn-clear-scene-img')) {
    $('btn-clear-scene-img').onclick = async () => {
      const res = await callTool('app_attach_scene_image', { slide_number: currentSlideNum, action: 'clear' });
      if (res?.structuredContent) applyState(res.structuredContent);
      await renderCurrentSlideStage({ reloadAudio: false });
      setStatus(`Đã xóa ảnh của Cảnh ${currentSlideNum}`);
    };
  }
  if ($('btn-ai-gen-img')) {
    $('btn-ai-gen-img').onclick = async () => {
      try {
        setStatus(`AI đang tạo hình minh họa cho Cảnh ${currentSlideNum} ngay trong plugin…`, true);
        const res = await callTool('app_generate_scene_image', { mode: 'single', slide_number: currentSlideNum });
        if (res?.structuredContent) applyState(res.structuredContent);
        await renderCurrentSlideStage({ reloadAudio: false });
        setStatus(res?.structuredContent?.aiMessage || `✓ Đã tạo minh họa cho Cảnh ${currentSlideNum}`);
      } catch (err) {
        setStatus('Sẵn sàng', false);
        showAlert(err?.message || 'Không tạo được minh họa cảnh');
      }
    };
  }
  if ($('btn-ai-gen-all-imgs')) {
    $('btn-ai-gen-all-imgs').onclick = async () => {
      try {
        setStatus('AI đang tạo minh họa cho toàn bộ phân cảnh ngay trong plugin…', true);
        const res = await callTool('app_generate_scene_image', { mode: 'all' });
        if (res?.structuredContent) applyState(res.structuredContent);
        await renderCurrentSlideStage({ reloadAudio: false });
        setStatus(res?.structuredContent?.aiMessage || '✓ Đã tạo minh họa cho toàn bộ cảnh');
      } catch (err) {
        setStatus('Sẵn sàng', false);
        showAlert(err?.message || 'Không tạo được minh họa');
      }
    };
  }
  if ($('btn-preset-cinema-pro')) {
    $('btn-preset-cinema-pro').onclick = async () => {
      setStatus('Đang bật Đạo Diễn Điện Ảnh Pro (Zoom máy + Chuyển cảnh mượt + Whoosh SFX)…', true);
      const proTpls = ['broll-cinema', 'screen-spotlight', 'strike-replace', 'versus-bars', 'metric-gauge', 'step-roadmap', 'documentary-stage'];
      const proCams = ['push_in', 'punch_in', 'pan_right', 'pull_out', 'dutch_tilt', 'pan_left'];
      const proEmph = ['spotlight', 'punch_zoom', 'marker_highlight', 'dim_focus'];
      state.scenes = (state.scenes || []).map((sc, idx) => ({
        ...sc,
        template: (sc.imagePath || sc.imageDataUrl) && idx % 2 === 0 ? 'broll-cinema' : proTpls[idx % proTpls.length],
        cameraMove: proCams[idx % proCams.length],
        emphasisMode: proEmph[idx % proEmph.length],
        transition: 'default',
      }));
      const keepTheme = isLightVideoTheme(state.visualTheme) ? state.visualTheme : 'obsidian_pro';
      state.visualTheme = keepTheme;
      state.useTemplateOverride = false;
      state.transition = 'auto';
      state.subtitleStyle = 'cinema';
      state.showSubtitles = true;
      await saveVoiceSettings({ sfxEnabled: true });
      await callTool('app_save_scenes', {
        scenes: state.scenes,
        visualTheme: keepTheme,
        useTemplateOverride: false,
        transition: 'auto',
        subtitleStyle: 'cinema',
        showSubtitles: true,
      });
      renderSceneEditor();
      await renderCurrentSlideStage();
      setStatus('✓ Đã bật Đạo Diễn Điện Ảnh Pro! Mọi cảnh đã có chuyển động máy quay & Whoosh SFX');
    };
  }
  if ($('btn-preset-ytpro')) {
    $('btn-preset-ytpro').onclick = async () => {
      setStatus('Đang bật Chuẩn YouTube Giữ Chân (5 Shot động + Chuyển mượt)…', true);
      const ytCycle = ['strike-replace', 'step-roadmap', 'versus-bars', 'metric-gauge', 'chat-mockup', 'documentary-stage'];
      state.scenes = (state.scenes || []).map((sc, idx) => ({
        ...sc,
        template: ytCycle[idx % ytCycle.length],
      }));
      const keepTheme = isLightVideoTheme(state.visualTheme) ? state.visualTheme : 'obsidian_pro';
      state.visualTheme = keepTheme;
      state.useTemplateOverride = false;
      state.subtitleStyle = 'cinema';
      state.showSubtitles = true;
      await callTool('app_save_scenes', {
        scenes: state.scenes,
        visualTheme: keepTheme,
        useTemplateOverride: false,
        subtitleStyle: 'cinema',
        showSubtitles: true,
      });
      renderSceneEditor();
      await renderCurrentSlideStage();
      setStatus('✓ Đã bật Chuẩn YouTube Giữ Chân! Bấm Biên tập bằng Quota Gói để AI viết Hook & nội dung chuẩn');
    };
  }
  if ($('btn-preset-tbls')) {
    $('btn-preset-tbls').onclick = async () => {
      const useGeminiActing = Boolean(state.config?.hasGeminiKey);
      setStatus('Đang bật Chuẩn Toàn Bộ Lịch Sử (Giấy nhăn · Dạ quang vàng · Thanh đỏ · Giọng trầm)…', true);
      await saveVoiceSettings(useGeminiActing ? {
        provider: 'gemini_tts',
        geminiVoice: 'Orus',
        geminiStyle: 'history_cinema',
        masteringPreset: 'cinema_warm',
        paceMode: 'normal',
        speed: 1.0,
        bgmPreset: 'cinematic_history',
        bgmVolume: 42,
        subtitleStyle: 'cinema',
      } : {
        provider: 'edge_free',
        freeVoiceId: 'lich_su_tram',
        bgmPreset: 'cinematic_history',
        bgmVolume: 42,
        subtitleStyle: 'cinema',
      });
      state.scenes = (state.scenes || []).map((sc, idx) => {
        if (sc.svgVisual) return { ...sc, template: 'paper-monochrome-map' };
        if (sc.imagePath || sc.imageDataUrl) return { ...sc, template: idx % 2 === 0 ? 'paper-story-sequence' : 'paper-archival-photo' };
        return { ...sc, template: 'paper-story-sequence' };
      });
      state.visualTheme = 'paper_dossier';
      state.useTemplateOverride = false;
      state.subtitleStyle = 'cinema';
      state.showSubtitles = true;
      await callTool('app_save_scenes', {
        scenes: state.scenes,
        visualTheme: 'paper_dossier',
        useTemplateOverride: false,
        subtitleStyle: 'cinema',
        showSubtitles: true,
      });
      renderSceneEditor();
      await renderCurrentSlideStage();
      setStatus('✓ Đã bật Chuẩn Toàn Bộ Lịch Sử! Bấm 💬 Biên tập bằng Quota Gói để AI viết lại đúng văn phong nếu cần');
    };
  }
  if ($('btn-preset-documentary')) {
    $('btn-preset-documentary').onclick = async () => {
      const useGeminiActing = Boolean(state.config?.hasGeminiKey);
      setStatus(useGeminiActing
        ? 'Đang bật Chuẩn Phim Tài Liệu (Giọng Diễn Xuất AI Orus + Nhạc Điện Ảnh 45% + Hiệu ứng)…'
        : 'Đang bật Chuẩn Phim Tài Liệu (Giọng Lịch Sử Trầm Hùng + Nhạc Điện Ảnh 45% + Hiệu ứng)…', true);
      await saveVoiceSettings(useGeminiActing ? {
        provider: 'gemini_tts',
        geminiVoice: 'Orus',
        geminiStyle: 'history_cinema',
        masteringPreset: 'cinema_warm',
        paceMode: 'normal',
        speed: 1.0,
        bgmPreset: 'cinematic_history',
        bgmVolume: 45,
        subtitleStyle: 'cinema',
      } : {
        provider: 'edge_free',
        freeVoiceId: 'lich_su_tram',
        bgmPreset: 'cinematic_history',
        bgmVolume: 45,
        subtitleStyle: 'cinema',
      });
      state.visualTheme = 'cinema_history';
      state.subtitleStyle = 'cinema';
      state.showSubtitles = true;
      await callTool('app_save_scenes', {
        visualTheme: 'cinema_history',
        subtitleStyle: 'cinema',
        showSubtitles: true,
      });
      await renderCurrentSlideStage();
      setStatus('✓ Đã bật Chuẩn Phim Tài Liệu! Bấm 🔊 Nghe cảnh hoặc ▶ Phát để thưởng thức');
    };
  }

  const regenActiveSceneLayout = async () => {
    const sc = getActiveScene();
    if (!sc) return;
    const chosenTpl = sc.template || state.stylePreset || 'documentary-stage';
    sc.template = chosenTpl;
    sc.htmlSlide = '';
    renderTemplatesGrid();
    await callTool('app_save_scenes', { scenes: state.scenes });
    await runAiAction('regen_scene_style', chosenTpl);
  };
  if ($('btn-regen-scene-style')) $('btn-regen-scene-style').onclick = regenActiveSceneLayout;

  if ($('btn-apply-style-all')) {
    $('btn-apply-style-all').onclick = async () => {
      const tpl = state.stylePreset || getActiveScene()?.template || 'documentary-stage';
      state.stylePreset = tpl;
      state.useTemplateOverride = true;
      if ($('chk-tpl-override')) $('chk-tpl-override').checked = true;
      setStatus(`Đang áp dụng mẫu "${tpl}" cho toàn bộ cảnh…`, true);
      const res = await callTool('app_apply_template', {
        template: tpl,
        aspect_ratio: state.aspectRatio,
        use_template_override: true,
      });
      if (res?.structuredContent) applyState(res.structuredContent);
      fitStageScale();
      await renderCurrentSlideStage();
      setStatus(`Đã áp dụng mẫu "${tpl}" cho toàn bộ phân cảnh ✓`);
    };
  }

  if ($('btn-ai-auto-style')) {
    $('btn-ai-auto-style').onclick = async () => {
      await runAiAction('auto_style', 'AI tự phối mẫu giao diện & sơ đồ SVG phù hợp theo nội dung từng phân cảnh');
      await renderCurrentSlideStage();
    };
  }

  if ($('exp-res')) {
    $('exp-res').onchange = async () => {
      state.resolution = $('exp-res').value;
      await callTool('app_save_scenes', { resolution: state.resolution });
    };
  }
  if ($('exp-mode')) {
    $('exp-mode').onchange = async () => {
      state.renderMode = $('exp-mode').value;
      await callTool('app_save_scenes', { renderMode: state.renderMode });
      await callTool('app_save_settings', { renderMode: state.renderMode });
    };
  }
  if ($('exp-tr')) {
    $('exp-tr').onchange = async () => {
      state.transition = $('exp-tr').value;
      await callTool('app_save_scenes', { transition: state.transition });
    };
  }
  if ($('exp-sub-style')) {
    $('exp-sub-style').onchange = async () => {
      state.subtitleStyle = $('exp-sub-style').value;
      state.showSubtitles = state.subtitleStyle !== 'none';
      await callTool('app_save_scenes', { subtitleStyle: state.subtitleStyle, showSubtitles: state.showSubtitles });
      await callTool('app_save_settings', { subtitleStyle: state.subtitleStyle });
    };
  }
  if ($('btn-pick-exp-dir')) {
    $('btn-pick-exp-dir').onclick = async () => {
      try {
        setStatus('Đang mở hộp thoại chọn thư mục…', true);
        const res = await callTool('app_pick_export_dir', {});
        const sc = res?.structuredContent;
        if (sc) applyState(sc);
        if (sc?.cancelled) {
          setStatus('Đã giữ nguyên thư mục hiện tại');
        } else {
          setStatus(`Đã đổi thư mục xuất: ${sc?.config?.resolvedExportDir || ''} ✓`);
        }
      } catch (err) {
        setStatus('Sẵn sàng', false);
        showAlert(err?.message || 'Không thể mở hộp thoại chọn thư mục');
      }
    };
  }
  const saveCustomExportDir = async () => {
    const val = ($('exp-dir-input')?.value || '').trim();
    try {
      const res = await callTool('app_save_settings', { exportDir: val });
      if (res?.structuredContent) applyState(res.structuredContent);
      setStatus(`Đã lưu thư mục xuất: ${res?.structuredContent?.config?.resolvedExportDir || val} ✓`);
    } catch (err) {
      showAlert(err?.message || 'Đường dẫn thư mục không hợp lệ');
    }
  };
  if ($('btn-save-exp-dir')) $('btn-save-exp-dir').onclick = saveCustomExportDir;
  if ($('exp-dir-input')) {
    $('exp-dir-input').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        saveCustomExportDir();
      }
    });
  }
  if ($('btn-open-exp-dir')) {
    $('btn-open-exp-dir').onclick = async () => {
      try {
        await callTool('app_open_export_dir', {});
        setStatus('Đã mở thư mục lưu video');
      } catch (err) {
        showAlert(err?.message || 'Không thể mở thư mục');
      }
    };
  }
  if ($('btn-reset-exp-dir')) {
    $('btn-reset-exp-dir').onclick = async () => {
      try {
        const res = await callTool('app_save_settings', { exportDir: '' });
        if (res?.structuredContent) applyState(res.structuredContent);
        setStatus('Đã đặt lại thư mục mặc định ✓');
      } catch (err) {
        showAlert(err?.message || 'Không thể đặt lại thư mục');
      }
    };
  }

  document.querySelectorAll('.exp-scope-btn').forEach((btn) => {
    btn.onclick = () => {
      exportScope = btn.dataset.scope || 'all';
      renderExportSceneSelector();
    };
  });
  if ($('btn-exp-sel-all')) {
    $('btn-exp-sel-all').onclick = () => {
      selectedExportScenes = new Set((state.scenes || []).map((s) => Number(s.number)));
      renderExportSceneSelector();
    };
  }
  if ($('btn-exp-sel-first2')) {
    $('btn-exp-sel-first2').onclick = () => {
      selectedExportScenes = new Set((state.scenes || []).slice(0, 2).map((s) => Number(s.number)));
      renderExportSceneSelector();
    };
  }
  if ($('btn-exp-sel-clear')) {
    $('btn-exp-sel-clear').onclick = () => {
      selectedExportScenes.clear();
      renderExportSceneSelector();
    };
  }
  if ($('exp-scene-range')) {
    $('exp-scene-range').oninput = () => {
      const validNums = (state.scenes || []).map((s) => Number(s.number));
      selectedExportScenes = parseExportRangeText($('exp-scene-range').value, validNums);
      renderExportSceneSelector();
    };
  }

  const startOrResumeExport = async () => {
    showAlert('');
    syncActiveSceneFields();
    if (exportScope === 'custom' && selectedExportScenes.size === 0) {
      showAlert('Hãy chọn ít nhất 1 phân cảnh để xuất thử.');
      return;
    }
    setExportLock(true);
    $('last-mp4-box').style.display = 'none';
    if ($('btn-resume-render')) $('btn-resume-render').style.display = 'none';
    try {
      await pendingSettingsPromise.catch(() => {});
      await callTool('app_save_scenes', {
        scenes: state.scenes,
        resolution: $('exp-res').value,
        renderMode: $('exp-mode').value,
        subtitleStyle: $('exp-sub-style').value,
        showSubtitles: $('exp-sub-style').value !== 'none',
        kenBurns: true,
        transition: $('exp-tr').value,
      });
      const res = await callTool('app_start_render_video', {
        provider: $('voice-provider')?.value || state.config?.provider || 'edge_free',
        free_voice_id: state.config?.freeVoiceId || selectedFreeVoiceId || 'nam_youtube',
        gemini_voice: $('gemini-voice-select')?.value || state.config?.geminiVoice || 'Orus',
        gemini_style: $('gemini-style-select')?.value || state.config?.geminiStyle || 'history_cinema',
        gemini_accent: $('gemini-accent-select')?.value || state.config?.geminiAccent || 'north',
        bgm_preset: $('bgm-select')?.value || state.config?.bgmPreset || 'none',
        bgm_volume: Number($('bgm-vol-range')?.value ?? state.config?.bgmVolume ?? 42),
        sfx_enabled: Boolean($('set-sfx-enabled')?.checked ?? state.config?.sfxEnabled),
        resolution: $('exp-res').value,
        render_mode: $('exp-mode').value,
        aspect_ratio: state.aspectRatio,
        export_dir: ($('exp-dir-input')?.value || '').trim(),
        export_scope: exportScope,
        active_slide: currentSlideNum,
        scene_numbers: exportScope === 'custom' ? [...selectedExportScenes].sort((a, b) => a - b) : undefined,
      });
      updateRenderProgress(res?.structuredContent);
      if (renderPollTimer) clearInterval(renderPollTimer);
      renderPollTimer = setInterval(async () => {
        try {
          const stRes = await callTool('app_render_status', {});
          const snap = stRes?.structuredContent;
          updateRenderProgress(snap);
          if (!snap || snap.status === 'done' || snap.status === 'error') {
            clearInterval(renderPollTimer);
            setExportLock(false);
          }
        } catch {
          clearInterval(renderPollTimer);
          setExportLock(false);
        }
      }, 1000);
    } catch (err) {
      setExportLock(false);
      showAlert(err.message || 'Không thể bắt đầu xuất video');
    }
  };
  $('btn-export-mp4').onclick = startOrResumeExport;
  if ($('btn-resume-render')) $('btn-resume-render').onclick = startOrResumeExport;

  if ($('btn-cancel-render')) {
    $('btn-cancel-render').onclick = async () => {
      $('btn-cancel-render').disabled = true;
      await callTool('app_cancel_render', {});
      $('btn-cancel-render').disabled = false;
    };
  }

  $('btn-watch-video').onclick = async () => {
    try {
      setStatus('Đang nạp video…', true);
      const { blob } = await fetchVideoBlob();
      const vid = $('result-video');
      vid.src = URL.createObjectURL(blob);
      vid.style.display = 'block';
      vid.play().catch(() => {});
      setStatus('Sẵn sàng');
    } catch (err) {
      showAlert(err.message);
    }
  };

  $('btn-download-video').onclick = async () => {
    try {
      setStatus('Đang tải video xuống…', true);
      const { blob, filename } = await fetchVideoBlob();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setStatus('Đã tải xuống MP4');
    } catch (err) {
      showAlert(err.message);
    }
  };

  $('btn-open-share-link').onclick = async () => {
    const url = lastShareInfo.localUrl || lastShareInfo.shareUrl;
    if (url) {
      try { await app.openLink({ url }); } catch { window.open(url, '_blank'); }
    }
  };

  $('btn-copy-share').onclick = async () => {
    const url = $('share-url-input').value;
    if (url) {
      try {
        await navigator.clipboard.writeText(url);
        setStatus('Đã sao chép liên kết chia sẻ');
      } catch {
        $('share-url-input').select();
      }
    }
  };

  if ($('btn-style-ai-send') && $('style-ai-input')) {
    $('btn-style-ai-send').onclick = async () => {
      const val = $('style-ai-input').value.trim();
      if (val) {
        $('style-ai-input').value = '';
        await runAiAction('custom_style_cmd', val);
        await renderCurrentSlideStage();
      }
    };
    $('style-ai-input').addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        $('btn-style-ai-send').click();
      }
    });
  }

  if ($('btn-ai-design-scene')) {
    $('btn-ai-design-scene').onclick = async () => {
      const val = ($('ai-design-input')?.value || '').trim();
      if ($('ai-design-input')) $('ai-design-input').value = '';
      await sendPromptToChat(buildQuotaScenePrompt(currentSlideNum, val));
    };
  }
  if ($('btn-ai-design-all')) {
    $('btn-ai-design-all').onclick = async () => {
      const val = ($('ai-design-input')?.value || '').trim();
      if ($('ai-design-input')) $('ai-design-input').value = '';
      const count = Math.max(4, (state.scenes || []).length || 8);
      await sendPromptToChat(buildQuotaProjectPrompt({
        mode: 'restyle_all',
        sceneCount: count,
        aspectRatio: state.aspectRatio || '16:9',
        instruction: val,
      }));
    };
  }
  if ($('ai-design-input')) {
    $('ai-design-input').addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        $('btn-ai-design-scene')?.click();
      }
    });
  }
  if ($('btn-chat-quota-scene')) {
    $('btn-chat-quota-scene').onclick = async () => {
      const val = $('chat-input').value.trim();
      $('chat-input').value = '';
      await sendPromptToChat(buildQuotaScenePrompt(currentSlideNum, val));
    };
  }
  $('btn-chat-send').onclick = async () => {
    const val = $('chat-input').value.trim();
    if (val) {
      $('chat-input').value = '';
      await runAiAction('custom_cmd', val);
      await renderCurrentSlideStage();
    }
  };
  $('chat-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if ($('btn-chat-quota-scene')) $('btn-chat-quota-scene').click();
      else $('btn-chat-send').click();
    }
  });

  window.addEventListener('keydown', (e) => {
    const tag = document.activeElement?.tagName;
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;
    if (!$('step-edit')?.classList.contains('active')) return;
    if (e.code === 'Space') {
      e.preventDefault();
      $('btn-play-pause')?.click();
    } else if (e.altKey && e.code === 'ArrowRight') {
      e.preventDefault();
      $('btn-tp-next')?.click();
    } else if (e.altKey && e.code === 'ArrowLeft') {
      e.preventDefault();
      const scenes = state.scenes || [];
      const idx = scenes.findIndex((s) => Number(s.number) === Number(currentSlideNum));
      if (idx > 0) {
        syncActiveSceneFields();
        currentSlideNum = Number(scenes[idx - 1].number);
        renderSceneEditor();
        renderCurrentSlideStage();
      }
    }
  });
}

app.ontoolinput = () => setStatus('AI đang cập nhật dự án…', true);
app.ontoolresult = (result) => {
  if (result?.structuredContent?.scenes) {
    applyState(result.structuredContent);
    if (state.scenes.length > 0 && !state.isDraft) {
      switchStep('edit');
    } else if (state.scenes.length > 0) {
      renderCurrentSlideStage();
    }
    setStatus('Đã đồng bộ dữ liệu mới từ AI');
  }
};
app.onhostcontextchanged = (ctx) => {
  if (!getSavedStudioUiTheme() && ctx?.theme) {
    applyStudioUiTheme(ctx.theme === 'light' ? 'light' : 'dark', false);
  }
};

applyStudioUiTheme(getSavedStudioUiTheme() || 'dark', false);
try { bindEvents(); } catch (err) { console.error('bindEvents error:', err); }

try {
  await app.connect();
  const ctx = app.getHostContext();
  if (!getSavedStudioUiTheme() && ctx?.theme) {
    applyStudioUiTheme(ctx.theme === 'light' ? 'light' : 'dark', false);
  }
  canMessage = Boolean(app.getHostCapabilities()?.message);
  if ($('chat-dock')) $('chat-dock').style.display = 'flex';

  let lastFocusSyncAt = 0;
  window.addEventListener('focus', async () => {
    const now = Date.now();
    if (now - lastFocusSyncAt < 2000 || isExporting || isRecording || document.hidden) return;
    lastFocusSyncAt = now;
    try {
      const prevSig = JSON.stringify({ t: state.title || '', s: state.scenes || [] });
      const fresh = (await callTool('app_get_state', {}))?.structuredContent;
      if (!fresh) return;
      const nextSig = JSON.stringify({ t: fresh.title || '', s: fresh.scenes || [] });
      if (nextSig !== prevSig) {
        applyState(fresh);
        await renderCurrentSlideStage();
        setStatus('Đã tự động đồng bộ kết quả mới từ Khung Chat ✓');
      }
    } catch { /* ignore */ }
  });

  const stRes = await callTool('app_get_state', {});
  if (stRes?.structuredContent) applyState(stRes.structuredContent);
  if ((state.scenes || []).length > 0) {
    fitStageScale();
    renderCurrentSlideStage();
  }

  const rRes = await callTool('app_render_status', {});
  if (rRes?.structuredContent) {
    updateRenderProgress(rRes.structuredContent);
    if (rRes.structuredContent.status === 'running') {
      switchStep('export');
      $('btn-export-mp4').disabled = true;
      renderPollTimer = setInterval(async () => {
        const s = (await callTool('app_render_status', {}))?.structuredContent;
        updateRenderProgress(s);
        if (!s || s.status !== 'running') {
          clearInterval(renderPollTimer);
          $('btn-export-mp4').disabled = false;
        }
      }, 1000);
    }
  }
  setStatus('Sẵn sàng');
} catch (err) {
  setStatus(`Chế độ độc lập: ${err?.message || err}`);
}
