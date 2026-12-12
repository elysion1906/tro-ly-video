import esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MOTION_CORE_JS } from '../server/templates.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PLUGIN_ROOT = path.resolve(__dirname, '..');
const BUILD_ID = new Date().toISOString().replace(/[-:TZ.]/g, '').slice(0, 14);
fs.writeFileSync(path.join(PLUGIN_ROOT, 'server', 'build-meta.json'), JSON.stringify({ buildId: BUILD_ID }, null, 2), 'utf8');

const bundled = await esbuild.build({
  entryPoints: [path.join(__dirname, 'src', 'app.js')],
  bundle: true,
  format: 'esm',
  minify: true,
  write: false,
});

const jsCode = bundled.outputFiles[0].text;

const html = `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Trợ Lý Dựng Video</title>
<style>
  :root {
    --bg: #0a0b0e;
    --panel: #101217;
    --card: #14171e;
    --surface: #1a1e27;
    --surface-hover: #202531;
    --input-bg: #0d1017;
    --input-focus: #0b0e14;
    --input-border: #262d3d;
    --ink: #f1f5f9;
    --ink-soft: #cbd5e1;
    --muted: #8b95a7;
    --border: #232834;
    --border-strong: #343c4e;
    --orange: #f97316;
    --orange-hover: #ea580c;
    --orange-soft: rgba(249, 115, 22, 0.14);
    --orange-ink: #fdba74;
    --teal: #14b8a6;
    --teal-soft: rgba(20, 184, 166, 0.14);
    --teal-ink: #5eead4;
    --danger: #ef4444;
    --danger-soft: rgba(239, 68, 68, 0.14);
    --danger-ink: #fca5a5;
    --warn-soft: rgba(245, 158, 11, 0.12);
    --warn-ink: #fde68a;
    --stage-bg: #050608;
    --transport-bg: #0f1219;
    --tabs-bg: #0c0e14;
    --tl-bg: #0b0d12;
    --tl-head: #10131a;
    --tl-lane: #080a0e;
    --tl-ruler: #0e1118;
    --tl-tick: #262d3d;
    --tl-block: #131722;
    --tl-block-active: #1b1715;
    --modal-head: #0c0e14;
    --scroll-track: #0b0d10;
    --scroll-thumb: #2a3242;
    --scroll-thumb-hover: #3b465c;
    --welcome-bg: linear-gradient(160deg, #131722 0%, #0d1017 100%);
    --welcome-shadow: 0 20px 50px rgba(0, 0, 0, 0.45);
    --chat-dock-bg: rgba(249, 115, 22, 0.06);
    --chat-dock-border: rgba(249, 115, 22, 0.35);
    --bgm-ink: #fcd34d;
    --bgm-bg: repeating-linear-gradient(90deg, rgba(245,158,11,0.15) 0 2px, rgba(245,158,11,0.05) 2px 6px);
    --bgm-border: rgba(245,158,11,0.32);
    --tp-bg: #07090d;
    --tp-screen: #0d1117;
  }
  html[data-ui-theme="light"] {
    --bg: #eef2f6;
    --panel: #ffffff;
    --card: #ffffff;
    --surface: #f1f5f9;
    --surface-hover: #e2e8f0;
    --input-bg: #ffffff;
    --input-focus: #ffffff;
    --input-border: #cbd5e1;
    --ink: #0f172a;
    --ink-soft: #1e293b;
    --muted: #475569;
    --border: #cbd5e1;
    --border-strong: #94a3b8;
    --orange: #ea580c;
    --orange-hover: #c2410c;
    --orange-soft: #fff7ed;
    --orange-ink: #c2410c;
    --teal: #0f766e;
    --teal-soft: #f0fdfa;
    --teal-ink: #0f766e;
    --danger: #dc2626;
    --danger-soft: #fef2f2;
    --danger-ink: #b91c1c;
    --warn-soft: #fffbeb;
    --warn-ink: #92400e;
    --stage-bg: #dde3ec;
    --transport-bg: #f8fafc;
    --tabs-bg: #f1f5f9;
    --tl-bg: #f8fafc;
    --tl-head: #f1f5f9;
    --tl-lane: #eef2f6;
    --tl-ruler: #e2e8f0;
    --tl-tick: #cbd5e1;
    --tl-block: #ffffff;
    --tl-block-active: #fff7ed;
    --modal-head: #f8fafc;
    --scroll-track: #e2e8f0;
    --scroll-thumb: #94a3b8;
    --scroll-thumb-hover: #64748b;
    --welcome-bg: linear-gradient(160deg, #ffffff 0%, #f8fafc 100%);
    --welcome-shadow: 0 14px 36px rgba(15, 23, 42, 0.10);
    --chat-dock-bg: #fff7ed;
    --chat-dock-border: #fdba74;
    --bgm-ink: #92400e;
    --bgm-bg: repeating-linear-gradient(90deg, rgba(217,119,6,0.14) 0 2px, rgba(217,119,6,0.05) 2px 6px);
    --bgm-border: #f59e0b;
    --tp-bg: #f8fafc;
    --tp-screen: #ffffff;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  ::-webkit-scrollbar { width: 6px; height: 6px; }
  ::-webkit-scrollbar-track { background: var(--scroll-track); }
  ::-webkit-scrollbar-thumb { background: var(--scroll-thumb); border-radius: 99px; }
  ::-webkit-scrollbar-thumb:hover { background: var(--scroll-thumb-hover); }
  html, body { height: 100%; background: var(--bg); color: var(--ink); font-family: 'Inter', 'Segoe UI', system-ui, sans-serif; font-size: 12.5px; line-height: 1.45; overflow: hidden; }
  svg.ico { width: 14px; height: 14px; stroke: currentColor; stroke-width: 1.8; fill: none; stroke-linecap: round; stroke-linejoin: round; flex-shrink: 0; }
  .app-shell { display: flex; flex-direction: column; height: 100%; max-height: 100vh; width: 100%; overflow: hidden; }

  .topbar { min-height: 40px; height: auto; padding: 4px 10px; background: var(--panel); border-bottom: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; gap: 6px; flex-wrap: wrap; flex-shrink: 0; }
  .brand { display: flex; align-items: center; gap: 8px; min-width: 0; }
  .brand-mark { width: 24px; height: 24px; border-radius: 6px; background: var(--orange); color: #fff; font-weight: 800; font-size: 10.5px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .brand-text { min-width: 0; }
  .hdr-title { font-size: 12px; font-weight: 700; color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 180px; }
  .hdr-meta { font-size: 10px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .top-actions { display: flex; align-items: center; gap: 5px; flex-shrink: 0; flex-wrap: wrap; }
  @media (max-width: 860px) {
    #source-badge, .hdr-meta { display: none !important; }
    .hdr-title { max-width: 120px; }
  }
  .mode-switch { display: inline-flex; background: var(--bg); border: 1px solid var(--border); border-radius: 7px; padding: 2px; gap: 2px; }
  .step-tab { border: none; background: transparent; color: var(--muted); padding: 4px 10px; border-radius: 5px; font-size: 11px; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 5px; white-space: nowrap; }
  .step-tab.active { background: var(--surface); color: var(--ink); }
  .step-tab[data-step="export"].active, .step-tab[data-step="export"]:hover { background: var(--orange); color: #fff; }
  .step-num { font-size: 9.5px; font-weight: 800; opacity: 0.75; }

  .alert-bar { margin: 6px 10px 0 10px; padding: 6px 10px; border-radius: 6px; background: var(--danger-soft); border: 1px solid rgba(220,38,38,0.42); color: var(--danger-ink); display: none; align-items: center; justify-content: space-between; gap: 8px; font-size: 11.5px; flex-shrink: 0; }
  .viewport { flex: 1; min-height: 0; overflow: hidden; padding: 0; display: flex; flex-direction: column; }
  .view-pane { display: none; flex: 1; min-height: 0; flex-direction: column; }
  .view-pane.active { display: flex; }
  .step-pane { display: none; flex: 1; min-height: 0; flex-direction: column; overflow: hidden; }
  .step-pane.active { display: flex; }
  #step-export { overflow-y: auto; padding: 14px; gap: 10px; max-width: 720px; width: 100%; margin: 0 auto; }

  .card { background: var(--card); border: 1px solid var(--border); border-radius: 10px; padding: 12px; display: flex; flex-direction: column; gap: 9px; }
  .card-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
  .card-title { font-size: 12px; font-weight: 700; color: var(--ink); }
  .hint { font-size: 11.5px; color: var(--muted); line-height: 1.45; }
  .row { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
  .row-between { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; }
  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }

  .btn { height: 32px; padding: 0 11px; border-radius: 7px; border: 1px solid var(--border); background: var(--surface); color: var(--ink); font-weight: 600; font-size: 12px; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 6px; white-space: nowrap; }
  .btn:hover { border-color: var(--border-strong); background: var(--surface-hover); }
  .btn:disabled { opacity: 0.45; cursor: default; }
  .btn-primary { background: var(--orange); border-color: var(--orange); color: #fff; }
  .btn-primary:hover { background: var(--orange-hover); border-color: var(--orange-hover); }
  .btn-teal { background: var(--teal-soft); border-color: rgba(20,184,166,0.45); color: var(--teal-ink); }
  .btn-danger { background: var(--danger-soft); border-color: rgba(220,38,38,0.45); color: var(--danger-ink); }
  .btn-sm { height: 27px; padding: 0 8px; font-size: 11px; border-radius: 6px; }
  .btn-lg { height: 38px; padding: 0 16px; font-size: 13px; border-radius: 8px; }
  .icon-btn { width: 30px; height: 30px; padding: 0; }
  .vtone-btn.active { background: var(--orange-soft); border-color: var(--orange); color: var(--orange-ink); font-weight: 700; }

  label { font-size: 11px; font-weight: 600; color: var(--muted); display: block; margin-bottom: 4px; }
  input[type="text"], input[type="password"], select, textarea { width: 100%; background: var(--input-bg); color: var(--ink); border: 1px solid var(--input-border); border-radius: 8px; padding: 8px 10px; font-family: inherit; font-size: 12px; outline: none; transition: border-color .15s, box-shadow .15s; }
  input:focus, select:focus, textarea:focus { border-color: var(--orange); background: var(--input-focus); box-shadow: 0 0 0 2px rgba(249, 115, 22, 0.16); }
  textarea { resize: none; min-height: 76px; line-height: 1.55; }
  .badge { padding: 2px 8px; border-radius: 999px; font-size: 10.5px; font-weight: 600; border: 1px solid var(--border); background: var(--surface); color: var(--muted); }
  .badge-ok { background: var(--teal-soft); border-color: rgba(20,184,166,0.4); color: var(--teal-ink); }
  .badge-orange { background: var(--orange-soft); border-color: rgba(249,115,22,0.4); color: var(--orange-ink); }

  .ar-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
  .ar-pill-group { display: inline-flex; align-items: center; gap: 3px; background: var(--bg); border: 1px solid var(--border); border-radius: 7px; padding: 2px; }
  .ar-btn { padding: 4px 8px; border-radius: 5px; border: 1px solid transparent; background: transparent; color: var(--muted); cursor: pointer; display: inline-flex; align-items: center; gap: 5px; font-size: 11px; font-weight: 700; }
  .ar-btn:hover { color: var(--ink); }
  .ar-btn.active { border-color: rgba(249,115,22,0.5); background: var(--orange-soft); color: var(--ink); }
  .ar-rect { border: 1.5px solid currentColor; border-radius: 2px; display: block; flex-shrink: 0; }
  .ar-name { font-size: 11px; font-weight: 700; }
  .ar-desc { font-size: 9.5px; color: var(--muted); }

  .nle-workspace { flex: 1; min-height: 0; display: flex; flex-direction: column; overflow: hidden; }
  .nle-upper { flex: 1; min-height: 0; display: flex; overflow: hidden; }
  .nle-player { flex: 1; min-width: 240px; display: flex; flex-direction: column; background: var(--stage-bg); overflow: hidden; }
  .nle-transport { min-height: 36px; height: auto; padding: 4px 8px; background: var(--transport-bg); border-top: 1px solid var(--border); display: flex; align-items: center; gap: 5px; flex-wrap: wrap; flex-shrink: 0; }
  .nle-transport input[type="range"] { flex: 1; min-width: 48px; accent-color: var(--orange); cursor: pointer; }
  .nle-v-splitter { width: 4px; background: var(--border); cursor: col-resize; flex-shrink: 0; transition: background .15s; }
  .nle-v-splitter:hover, .nle-v-splitter.active { background: var(--orange); }
  .nle-h-splitter { height: 5px; background: var(--border); cursor: row-resize; flex-shrink: 0; transition: background .15s; }
  .nle-h-splitter:hover, .nle-h-splitter.active { background: var(--orange); }

  .nle-inspector { width: 310px; min-width: 230px; max-width: 460px; background: var(--panel); display: flex; flex-direction: column; overflow: hidden; flex-shrink: 0; }
  .insp-tabs { height: 34px; display: grid; grid-template-columns: repeat(3, 1fr); background: var(--tabs-bg); border-bottom: 1px solid var(--border); padding: 3px; gap: 3px; flex-shrink: 0; }
  .insp-tab { border: none; background: transparent; color: var(--muted); padding: 0 4px; border-radius: 5px; font-size: 11px; font-weight: 700; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 4px; white-space: nowrap; }
  .insp-tab:hover { color: var(--ink); }
  .insp-tab.active { background: var(--panel); color: var(--ink); box-shadow: inset 0 -2px 0 var(--orange); }
  .insp-scroll { flex: 1; min-height: 0; overflow-y: auto; }
  .insp-pane { display: none; flex-direction: column; gap: 9px; padding: 10px 12px; }
  .insp-pane.active { display: flex; }

  .nle-timeline { height: 136px; min-height: 118px; max-height: 360px; background: var(--tl-bg); display: flex; flex-direction: column; flex-shrink: 0; overflow: hidden; }
  .tl-toolbar { height: 30px; padding: 0 10px; background: var(--tl-head); border-bottom: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-shrink: 0; }
  .tl-zoom-wrap { display: flex; align-items: center; gap: 5px; font-size: 10.5px; color: var(--muted); }
  .tl-zoom-wrap input { width: 68px; accent-color: var(--orange); cursor: pointer; }
  .tl-body { flex: 1; min-height: 0; display: flex; flex-direction: column; overflow: hidden; }
  .tl-scene-row { display: flex; flex: 1; min-height: 76px; overflow: hidden; border-bottom: 1px solid var(--border); }
  .tl-sub-row { display: flex; align-items: stretch; flex-shrink: 0; background: var(--tl-lane); border-bottom: 1px solid var(--border); }
  .tl-sub-row:last-child { border-bottom: none; }
  .tl-headers { width: 68px; background: var(--tl-head); border-right: 1px solid var(--border); display: flex; flex-direction: column; flex-shrink: 0; user-select: none; }
  .tl-h-cell { width: 68px; flex-shrink: 0; background: var(--tl-head); border-right: 1px solid var(--border); display: flex; align-items: center; justify-content: center; gap: 3px; font-size: 9.5px; font-weight: 800; color: var(--muted); user-select: none; }
  .tl-headers .tl-h-cell { width: 100%; border-right: none; border-bottom: 1px solid var(--border); }
  .tl-h-ruler { height: 20px; font-family: Consolas, monospace; font-size: 9px; border-bottom: 1px solid var(--border); }
  .tl-h-v1 { flex: 1; color: var(--orange-ink); border-bottom: none !important; }
  .tl-h-a1 { height: 34px; color: var(--teal-ink); }
  .tl-h-a2 { height: 30px; color: var(--bgm-ink); }

  .tl-lanes { flex: 1; overflow-x: auto; overflow-y: hidden; position: relative; background: var(--tl-lane); }
  .tl-lanes-inner { position: relative; min-width: 100%; height: 100%; display: flex; flex-direction: column; }
  .tl-ruler { height: 20px; background: var(--tl-ruler); border-bottom: 1px solid var(--border); position: relative; cursor: ew-resize; flex-shrink: 0; }
  .tl-tick { position: absolute; top: 0; bottom: 0; border-left: 1px solid var(--tl-tick); font-family: Consolas, monospace; font-size: 9px; color: var(--muted); padding-left: 3px; line-height: 18px; pointer-events: none; user-select: none; }
  .tl-playhead { position: absolute; top: 0; bottom: 0; left: 6px; width: 2px; background: var(--orange); z-index: 20; pointer-events: none; }
  .tl-playhead::before { content: ''; position: absolute; top: 0; left: -4px; border-left: 5px solid transparent; border-right: 5px solid transparent; border-top: 6px solid var(--orange); }
  .tl-lane-v1 { flex: 1; min-height: 54px; display: flex; align-items: center; }
  .tl-lane-a1 { flex: 1; min-width: 0; height: 34px; padding: 4px 8px; display: flex; align-items: center; }
  .tl-lane-a2 { flex: 1; min-width: 0; height: 30px; padding: 3px 8px; display: flex; align-items: center; }
  .tl-audio-strip { width: 100%; height: 100%; display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 0 9px; border-radius: 5px; font-size: 10.5px; font-weight: 600; cursor: pointer; border: 1px solid var(--border); min-width: 0; }
  .tl-audio-strip.voice { background: repeating-linear-gradient(90deg, rgba(20,184,166,0.16) 0 2px, rgba(20,184,166,0.06) 2px 5px); border-color: rgba(20,184,166,0.35); color: var(--teal-ink); }
  .tl-audio-strip.bgm { background: var(--bgm-bg); border-color: var(--bgm-border); color: var(--bgm-ink); }
  .tl-audio-strip span:last-child { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .tl-clause-strip { display: flex; align-items: center; gap: 4px; width: 100%; height: 100%; overflow-x: auto; overflow-y: hidden; scrollbar-width: thin; padding: 1px 0; }
  .tl-clause-chip { display: inline-flex; align-items: center; gap: 4px; height: 24px; padding: 0 8px; border-radius: 5px; border: 1px solid rgba(20,184,166,0.32); background: rgba(20,184,166,0.09); color: #cbd5e1; font-size: 10px; font-weight: 600; cursor: pointer; white-space: nowrap; flex-shrink: 0; transition: all .12s; }
  .tl-clause-chip:hover { border-color: #14b8a6; background: rgba(20,184,166,0.18); color: #fff; }
  .tl-clause-chip.has-ov { border-color: rgba(249,115,22,0.72); background: rgba(249,115,22,0.16); color: #fed7aa; }
  .tl-clause-chip.selected { border-color: #f97316; box-shadow: 0 0 0 1.5px rgba(249,115,22,0.55); background: rgba(249,115,22,0.24); color: #fff; }
  .tl-clause-chip.playing { border-color: #fbbf24; background: rgba(251,191,36,0.22); color: #fef3c7; }
  .tl-prosody-bar { display: flex; align-items: center; gap: 5px; min-width: 0; flex: 1; justify-content: center; flex-wrap: nowrap; overflow: hidden; }
  .tl-prosody-bar select { height: 22px; padding: 0 5px; font-size: 10px; width: auto; max-width: 122px; }
  .tl-bgm-controls { display: inline-flex; align-items: center; gap: 5px; flex-shrink: 0; }
  .tl-bgm-controls input[type="range"] { width: 62px; accent-color: #f59e0b; cursor: pointer; }

  .drop-overlay { position: fixed; inset: 0; z-index: 9999; background: rgba(11,13,16,0.86); border: 2px dashed var(--orange); display: none; align-items: center; justify-content: center; padding: 24px; text-align: center; pointer-events: none; }
  .drop-overlay.active { display: flex; }
  .drop-overlay span { background: var(--card); border: 1px solid var(--orange); color: var(--ink); padding: 14px 20px; border-radius: 10px; font-size: 13px; font-weight: 700; }

  .modal-backdrop { position: fixed; inset: 0; z-index: 9500; background: rgba(6,8,12,0.82); backdrop-filter: blur(4px); display: none; align-items: center; justify-content: center; padding: 14px; }
  .modal-backdrop.open { display: flex; }
  .modal-box { width: 100%; max-width: 560px; max-height: 90vh; background: var(--panel); border: 1px solid var(--border-strong); border-radius: 12px; display: flex; flex-direction: column; overflow: hidden; box-shadow: 0 24px 60px rgba(0,0,0,0.65); }
  .modal-head { padding: 11px 14px; border-bottom: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; background: var(--modal-head); }
  .modal-body { padding: 12px 14px; overflow-y: auto; display: flex; flex-direction: column; gap: 11px; }
  .modal-foot { padding: 10px 14px; border-top: 1px solid var(--border); display: flex; justify-content: flex-end; gap: 8px; background: var(--modal-head); }
  .creator-mode-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
  .creator-mode-btn, .creator-genre-btn { border: 1px solid var(--border); background: var(--bg); color: var(--muted); border-radius: 7px; padding: 7px 8px; font-size: 11px; font-weight: 700; cursor: pointer; text-align: center; }
  .creator-mode-btn:hover, .creator-genre-btn:hover { color: var(--ink); border-color: var(--border-strong); }
  .creator-mode-btn.active { background: var(--orange-soft); border-color: var(--orange); color: var(--ink); }
  .creator-genre-grid { display: flex; flex-wrap: wrap; gap: 5px; }
  .creator-genre-btn { padding: 5px 10px; border-radius: 999px; font-size: 10.5px; }
  .creator-genre-btn.active { background: var(--teal-soft); border-color: var(--teal); color: var(--teal-ink); }

  @media (max-width: 620px) {
    .nle-upper { flex-direction: column; }
    .nle-v-splitter { display: none; }
    .nle-inspector { width: 100% !important; max-width: none; height: 46%; border-top: 1px solid var(--border); }
    .hdr-title { max-width: 110px; }
  }

  .tpl-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 7px; max-height: 290px; overflow-y: auto; padding-right: 2px; }
  .tpl-card { border-radius: 8px; border: 1px solid var(--border); background: var(--bg); overflow: hidden; cursor: pointer; display: flex; flex-direction: column; text-align: left; }
  .tpl-card.active { border-color: var(--orange); box-shadow: 0 0 0 1px var(--orange); }
  .tpl-swatch { height: 42px; width: 100%; padding: 6px 9px; display: flex; flex-direction: column; justify-content: space-between; border-bottom: 1px solid rgba(255,255,255,0.05); }
  .tpl-meta { padding: 6px 9px; display: flex; flex-direction: column; gap: 2px; }
  .tpl-title { font-size: 11.5px; font-weight: 700; color: var(--ink); }
  .tpl-sub { font-size: 10px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

  .scene-strip { display: flex; gap: 3px; align-items: stretch; height: 48px; padding: 0 6px; }
  .tl-block { min-width: 88px; height: 48px; padding: 4px 7px; border-radius: 5px; border: 1px solid var(--border); border-top: 3px solid var(--teal); background: var(--tl-block); color: var(--muted); cursor: grab; display: flex; flex-direction: column; justify-content: space-between; flex-shrink: 0; text-align: left; position: relative; transition: border-color .12s, opacity .12s; }
  .tl-block:active { cursor: grabbing; }
  .tl-block:hover { border-color: var(--border-strong); color: var(--ink); }
  .tl-block.active { background: var(--tl-block-active); border-color: var(--orange); border-top-color: var(--orange); color: var(--ink); box-shadow: 0 0 0 1px rgba(249,115,22,0.3); }
  .tl-block.dragging { opacity: 0.42; }
  .tl-block.drag-over-left { box-shadow: -3px 0 0 var(--orange); }
  .tl-block.drag-over-right { box-shadow: 3px 0 0 var(--orange); }
  .tl-grip { color: var(--muted); font-size: 9px; letter-spacing: -1px; margin-right: 2px; opacity: 0.65; }
  .tl-top { display: flex; justify-content: space-between; align-items: center; gap: 4px; font-size: 10px; font-weight: 800; font-family: Consolas, monospace; }
  .tl-title { font-size: 10.5px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--ink); }
  .tl-wav { height: 3px; border-radius: 99px; background: var(--border); overflow: hidden; }
  .tl-wav.has-audio { background: linear-gradient(90deg, #14b8a6, #22c55e); }
  .tl-svg-tag { font-size: 8.5px; font-weight: 800; padding: 0 3px; border-radius: 3px; background: var(--orange-soft); color: var(--orange-ink); }
  .teleprompter { background: var(--tp-bg); border-top: 1px solid rgba(249,115,22,0.45); padding: 8px 10px; display: none; flex-direction: column; gap: 7px; max-height: 165px; overflow-y: auto; flex-shrink: 0; }
  .teleprompter.open { display: flex; }
  .tp-screen { max-height: 92px; overflow-y: auto; padding: 8px 10px; background: var(--tp-screen); border-radius: 6px; border-left: 3px solid var(--orange); font-size: 14px; font-weight: 600; line-height: 1.5; color: var(--ink); scroll-behavior: smooth; }
  .vu-meter { display: flex; align-items: flex-end; gap: 3px; height: 20px; flex: 1; }
  .vu-bar { flex: 1; height: 4px; border-radius: 2px; background: var(--teal); transition: height 0.08s linear; opacity: 0.75; }

  .stage-frame { flex: 1; min-height: 0; width: 100%; display: flex; align-items: center; justify-content: center; background: var(--stage-bg); padding: 10px; position: relative; overflow: hidden; }
  .slide-stage { position: relative; overflow: hidden; border-radius: 6px; background: #0b0d10; box-shadow: 0 10px 28px rgba(0,0,0,0.32); border: 1px solid var(--border); }
  .shadow-host { transform-origin: top left; position: absolute; top: 0; left: 0; pointer-events: none; }

  .audition-bar { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; background: var(--bg); border: 1px solid var(--border); border-radius: 8px; padding: 6px 8px; }
  .info-banner { padding: 8px 10px; border-radius: 7px; font-size: 11.5px; line-height: 1.45; display: flex; align-items: center; justify-content: space-between; gap: 8px; }
  .info-banner.ok { background: var(--teal-soft); border: 1px solid rgba(20,184,166,0.35); color: var(--teal-ink); }
  .info-banner.warn { background: var(--warn-soft); border: 1px solid rgba(245,158,11,0.42); color: var(--warn-ink); }

  .vp-row { display: flex; justify-content: space-between; align-items: center; padding: 8px 10px; border-radius: 7px; border: 1px solid var(--border); background: var(--bg); cursor: pointer; gap: 8px; margin-top: 4px; }
  .vp-row.active { border-color: var(--teal); background: rgba(20,184,166,0.07); }
  .vn-card { display: flex; justify-content: space-between; align-items: center; gap: 8px; padding: 8px 10px; border-radius: 8px; border: 1px solid var(--border); background: var(--panel); cursor: pointer; }
  .vn-card.active { border-color: var(--teal); background: rgba(20,184,166,0.09); }
  .vn-card-title { font-size: 11.5px; font-weight: 700; color: var(--ink); }
  .vn-card-desc { font-size: 10.5px; color: var(--muted); margin-top: 1px; }
  .demo-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 5px; }
  .voice-cat-bar { display: flex; gap: 4px; flex-wrap: wrap; margin-bottom: 6px; }
  .voice-cat-btn { border: 1px solid var(--border); background: var(--bg); color: var(--muted); border-radius: 999px; padding: 3px 8px; font-size: 10px; font-weight: 700; cursor: pointer; }
  .voice-cat-btn:hover { color: var(--ink); border-color: var(--border-strong); }
  .voice-cat-btn.active { background: var(--orange-soft); border-color: var(--orange); color: var(--ink); }
  .demo-chip { display: flex; align-items: center; justify-content: space-between; gap: 6px; padding: 5px 7px; border-radius: 7px; border: 1px solid var(--border); background: var(--bg); cursor: pointer; }
  .demo-chip:hover { border-color: var(--border-strong); }
  .demo-chip.active { border-color: var(--teal); background: rgba(20,184,166,0.10); }
  .demo-chip-name { font-size: 11px; font-weight: 700; color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .demo-chip-tag { font-size: 9.5px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .vp-title { font-size: 12px; font-weight: 600; color: var(--ink); }
  .vp-diag { font-size: 10.5px; color: var(--muted); margin-top: 1px; }

  .spec-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px; }
  .spec-cell { background: var(--bg); border: 1px solid var(--border); border-radius: 7px; padding: 7px 10px; }
  .spec-k { font-size: 10px; font-weight: 600; color: var(--muted); text-transform: uppercase; }
  .spec-v { font-size: 12px; font-weight: 700; color: var(--ink); margin-top: 2px; }
  .prog-track { width: 100%; height: 6px; background: var(--bg); border-radius: 999px; overflow: hidden; }
  .prog-fill { height: 100%; width: 0%; background: var(--orange); transition: width 0.3s ease; }
  .stage-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 5px; }
  .stage-chip { text-align: center; padding: 5px 4px; border-radius: 6px; font-size: 10.5px; font-weight: 600; background: var(--bg); color: var(--muted); border: 1px solid var(--border); }
  .stage-chip.active { border-color: var(--orange); color: var(--orange); background: var(--orange-soft); }
  .stage-chip.done { border-color: rgba(20,184,166,0.45); color: var(--teal-ink); background: var(--teal-soft); }
  .qr-panel { display: none; gap: 12px; align-items: center; background: var(--bg); border: 1px solid var(--border); border-radius: 8px; padding: 10px; flex-wrap: wrap; }
  .qr-box { width: 108px; height: 108px; border-radius: 6px; overflow: hidden; background: #14171c; flex-shrink: 0; }
  .qr-box svg { width: 100%; height: 100%; display: block; }

  details.adv-group { background: var(--card); border: 1px solid var(--border); border-radius: 10px; padding: 10px 12px; }
  details.adv-group summary { font-size: 12px; font-weight: 700; color: var(--ink); cursor: pointer; list-style: none; display: flex; justify-content: space-between; align-items: center; }
  details.adv-group[open] summary { margin-bottom: 10px; padding-bottom: 8px; border-bottom: 1px solid var(--border); }

  .ai-dock { background: var(--panel); border-top: 1px solid var(--border); padding: 8px 14px; display: flex; flex-direction: column; gap: 6px; flex-shrink: 0; }
  .prompt-pills { display: flex; gap: 5px; overflow-x: auto; }
  .prompt-pill { padding: 3px 9px; border-radius: 6px; border: 1px solid var(--border); background: var(--card); color: var(--muted); font-size: 11px; cursor: pointer; white-space: nowrap; }
  .foot-status { height: 24px; padding: 0 14px; background: var(--bg); border-top: 1px solid var(--border); display: flex; align-items: center; font-size: 11px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; flex-shrink: 0; }
  .foot-status.busy { color: var(--orange); font-weight: 600; }
  .chk { display: inline-flex; align-items: center; gap: 6px; font-size: 11.5px; color: var(--ink); cursor: pointer; font-weight: 500; }
  .range-row { display: flex; align-items: center; gap: 8px; }
  .range-row input { flex: 1; }
  .range-val { font-size: 11px; font-weight: 700; color: var(--orange); min-width: 38px; text-align: right; }
  .app-shell.is-exporting .stepper,
  .app-shell.is-exporting .top-actions,
  .app-shell.is-exporting #chat-dock,
  .app-shell.is-exporting #export-config-card {
    pointer-events: none;
    opacity: 0.42;
    user-select: none;
  }
  .app-shell.is-exporting #export-progress-card {
    border-color: rgba(249, 115, 22, 0.55);
    box-shadow: 0 0 0 1px rgba(249, 115, 22, 0.25);
  }
  #btn-toggle-chat { display: none; }
  .exp-scope-bar { display: flex; gap: 6px; flex-wrap: wrap; }
  .exp-scope-btn.active { border-color: var(--orange); background: var(--orange-soft); color: var(--orange-ink); font-weight: 700; }
  .exp-chip-grid { display: flex; flex-wrap: wrap; gap: 5px; max-height: 118px; overflow-y: auto; padding: 6px; border: 1px solid var(--border); border-radius: 7px; background: var(--bg); }
  .exp-scene-chip { display: inline-flex; align-items: center; gap: 4px; padding: 4px 8px; border-radius: 6px; border: 1px solid var(--border); background: var(--card); color: var(--muted); font-size: 11px; cursor: pointer; max-width: 190px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .exp-scene-chip:hover { border-color: var(--border-strong); color: var(--ink); }
  .exp-scene-chip.active { border-color: var(--orange); background: var(--orange-soft); color: var(--orange-ink); font-weight: 700; }

  .welcome-card { max-width: 560px; margin: auto; background: var(--welcome-bg); border: 1px solid var(--border-strong); border-radius: 14px; padding: 26px 24px; display: flex; flex-direction: column; gap: 16px; box-shadow: var(--welcome-shadow); }
  .welcome-title { font-size: 17px; font-weight: 800; color: var(--ink); letter-spacing: -0.2px; }
  .welcome-sub { font-size: 12px; color: var(--muted); line-height: 1.5; margin-top: -10px; }
  .welcome-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .welcome-tile { text-align: left; padding: 14px; border-radius: 10px; border: 1px solid var(--border-strong); background: var(--surface); color: var(--ink); cursor: pointer; display: flex; flex-direction: column; gap: 5px; transition: border-color .15s, transform .15s, background .15s; }
  .welcome-tile:hover { border-color: var(--orange); background: var(--surface-hover); transform: translateY(-1px); }
  .welcome-tile.teal:hover { border-color: var(--teal); }
  .welcome-tile strong { font-size: 13px; font-weight: 700; color: var(--ink); }
  .welcome-tile span { font-size: 11px; color: var(--muted); line-height: 1.4; }
  .step-guide-bar { display: flex; align-items: center; justify-content: space-between; gap: 6px; padding-top: 10px; border-top: 1px solid var(--border); font-size: 11px; color: var(--muted); }
  .step-pill { display: inline-flex; align-items: center; gap: 5px; font-weight: 600; color: var(--ink-soft); }
  .step-num-dot { width: 18px; height: 18px; border-radius: 999px; background: var(--orange-soft); border: 1px solid rgba(249,115,22,0.45); color: var(--orange-ink); font-size: 10px; font-weight: 800; display: inline-flex; align-items: center; justify-content: center; }

  .preset-cards { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; }
  .preset-card { text-align: left; padding: 9px 10px; border-radius: 8px; border: 1px solid var(--border-strong); background: var(--surface); color: var(--ink); cursor: pointer; display: flex; flex-direction: column; gap: 2px; transition: border-color .15s, background .15s; }
  .preset-card:hover { border-color: var(--orange); background: var(--surface-hover); }
  .preset-card strong { font-size: 11.5px; font-weight: 700; color: var(--ink); }
  .preset-card span { font-size: 10px; color: var(--muted); line-height: 1.3; }
  .section-box { background: var(--bg); border: 1px solid var(--border); border-radius: 8px; padding: 9px 10px; display: flex; flex-direction: column; gap: 7px; }
  details.adv-group { background: var(--bg); border: 1px solid var(--border); border-radius: 8px; padding: 8px 10px; }
  details.adv-group summary { font-size: 11px; font-weight: 700; color: var(--muted); cursor: pointer; list-style: none; display: flex; justify-content: space-between; align-items: center; }
  details.adv-group summary::-webkit-details-marker { display: none; }
  details.adv-group summary:hover { color: var(--ink); }
  details.adv-group[open] summary { color: var(--ink); margin-bottom: 8px; padding-bottom: 6px; border-bottom: 1px solid var(--border); }

  @media (max-width: 560px) {
    .ar-grid, .tpl-grid, .grid-2, .spec-grid, .stage-grid, .welcome-grid, .preset-cards { grid-template-columns: 1fr; }
    #btn-toggle-chat { display: inline-flex; }
    .ai-dock.mobile-hidden { display: none !important; }
  }
</style>
</head>
<body>
<div class="app-shell" id="app-shell">
  <header class="topbar">
    <div class="brand">
      <div class="brand-mark">VD</div>
      <div class="brand-text">
        <div class="hdr-title" id="hdr-title">Trợ Lý Dựng Video</div>
        <div class="hdr-meta" id="hdr-meta">16:9 · 0 phân cảnh · Toàn Nguyễn</div>
      </div>
      <span class="badge" id="source-badge" style="max-width:110px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">Chưa chọn file</span>
    </div>
    <div class="top-actions">
      <input type="file" id="file-doc" accept=".pptx,.ppt,.docx,.doc,.pdf,.txt,.md,.json" hidden />
      <button type="button" class="btn btn-sm" id="btn-upload-doc" title="Tải tài liệu PowerPoint, Word hoặc PDF">📄 Tải file</button>
      <button type="button" class="btn btn-sm btn-teal" id="btn-ai-make" title="Tạo Video mới từ ý tưởng hoặc tài liệu">✨ Tạo Video</button>
      <div class="mode-switch" id="studio-stepper">
        <button type="button" class="step-tab active" data-step="edit">1. Dựng phim</button>
        <button type="button" class="step-tab" data-step="export">2. Xuất MP4</button>
      </div>
      <button type="button" class="btn btn-sm" id="btn-ui-theme" title="Chuyển giao diện Studio giữa Sáng và Tối">☀️ Sáng</button>
      <button type="button" class="btn btn-sm icon-btn" id="btn-refresh" title="Đồng bộ dữ liệu mới từ Khung Chat">↻</button>
      <button type="button" class="btn btn-sm icon-btn btn-danger" id="btn-reset-project" title="Xóa trắng toàn bộ để tạo dự án mới">🗑</button>
    </div>
  </header>

  <div class="alert-bar" id="alert-box">
    <span id="alert-text"></span>
    <div class="row" style="flex-shrink:0">
      <button type="button" class="btn btn-sm icon-btn" id="alert-close">✕</button>
    </div>
  </div>
  <div id="stale-server-banner" class="info-banner warn" style="display:none;margin:6px 10px 0 10px;padding:6px 10px;font-size:11px;flex-shrink:0">
    <span>⚠️ Server plugin đang chạy bản cũ — Hãy <strong>Tắt rồi Bật lại plugin trong mục Plugins</strong> (hoặc <strong>đóng mở lại Antigravity</strong>) để nạp bản mới nhất.</span>
  </div>

  <main class="viewport">
    <div id="view-studio" class="view-pane active">
      <!-- STEP 01: DESKTOP PRO NLE WORKSPACE -->
      <section id="step-edit" class="step-pane active">
        <div id="empty-edit-card" style="display:none;flex:1;padding:20px;align-items:center;justify-content:center">
          <div class="welcome-card">
            <div class="welcome-title">Bắt đầu tạo Video trong 3 bước</div>
            <div class="welcome-sub">Chọn tài liệu có sẵn hoặc gõ ý tưởng ngắn — AI dùng Quota Gói viết kịch bản &amp; dựng cảnh, bạn chỉ việc xem trước và xuất MP4.</div>
            <div class="welcome-grid">
              <button type="button" class="welcome-tile" id="btn-welcome-upload">
                <strong>📄 Tải tài liệu sẵn có</strong>
                <span>Chọn hoặc kéo thả file PowerPoint (.pptx/.ppt), Word (.docx), PDF.</span>
              </button>
              <button type="button" class="welcome-tile teal" id="btn-welcome-create">
                <strong>✨ Tạo mới từ ý tưởng</strong>
                <span>Chọn phong cách Toàn Bộ Lịch Sử, Video Essay, Shorts 9:16…</span>
              </button>
            </div>
            <div class="step-guide-bar">
              <span class="step-pill"><span class="step-num-dot">1</span> Chọn file / ý tưởng</span>
              <span>→</span>
              <span class="step-pill"><span class="step-num-dot">2</span> AI dựng cảnh &amp; giọng đọc</span>
              <span>→</span>
              <span class="step-pill"><span class="step-num-dot">3</span> Xem &amp; Xuất MP4</span>
            </div>
          </div>
        </div>

        <div class="nle-workspace" id="editor-wrap">
          <div id="review-banner" class="info-banner warn" style="border-radius:0;padding:5px 12px;font-size:11px;flex-shrink:0">
            <span id="review-text">Kịch bản đang là bản nháp. Hãy biên tập rồi bấm Duyệt.</span>
            <div class="row" style="flex-shrink:0">
              <button type="button" class="btn btn-sm btn-primary" id="btn-ai-rewrite-all" title="Tạo lệnh gửi Khung Chat để dùng Quota Gói ChatGPT/Antigravity biên tập toàn bộ rồi trả kết quả về Studio"><svg class="ico" viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>Biên tập bằng Quota Gói</button>
              <button type="button" class="btn btn-sm btn-teal" id="btn-approve-script">Duyệt kịch bản</button>
            </div>
          </div>

          <!-- UPPER SPLIT: PLAYER LEFT + INSPECTOR RIGHT -->
          <div class="nle-upper">
            <div class="nle-player">
              <div class="stage-frame">
                <span class="badge badge-orange" id="ed-html-badge" style="position:absolute;top:8px;right:8px;z-index:5;opacity:0.9">16:9</span>
                <div id="slide-stage" class="slide-stage"><div id="slide-shadow-host" class="shadow-host"></div></div>
              </div>
              <div class="nle-transport">
                <button type="button" class="btn btn-sm icon-btn" id="btn-prev-scene" title="Cảnh trước">⏮</button>
                <button type="button" class="btn btn-sm btn-primary" id="btn-play-pause" title="Xem trước chuyển động hình của cảnh này">▶ Xem hình</button>
                <button type="button" class="btn btn-sm icon-btn" id="btn-next-scene" title="Cảnh tiếp">⏭</button>
                <span id="playhead-time" style="font-size:10.5px;font-family:Consolas,monospace;color:var(--muted);min-width:78px;font-variant-numeric:tabular-nums">00:00 / 00:05</span>
                <input type="range" id="playhead-slider" min="0" max="1000" value="0" />
                <button type="button" class="btn btn-sm btn-teal" id="btn-quick-preview" title="Phát cảnh này kèm giọng đọc đang chọn">🔊 Nghe có tiếng</button>
              </div>
              <audio id="script-preview-audio" controls style="width:100%;height:30px;display:none;flex-shrink:0"></audio>

              <div class="teleprompter" id="teleprompter-panel">
                <div class="row-between">
                  <span style="font-size:10.5px;font-weight:800;color:var(--orange)">MÁY NHẮC CHỮ PHÒNG THU (-14 LUFS)</span>
                  <div class="row" style="gap:6px">
                    <select id="mic-device-select" style="max-width:170px;height:24px;padding:0 6px;font-size:10.5px"></select>
                    <span id="tp-timer" style="font-size:11px;font-family:Consolas,monospace;font-weight:700;color:var(--teal)">00:00</span>
                  </div>
                </div>
                <div class="tp-screen" id="tp-script-box"></div>
                <div class="row" style="align-items:center">
                  <div class="vu-meter" id="tp-vu-meter"></div>
                  <button type="button" class="btn btn-sm btn-danger" id="btn-rec-scene"><span id="lbl-rec-scene">Bắt đầu thu cảnh này</span></button>
                  <button type="button" class="btn btn-sm btn-teal" id="btn-play-rec-scene" style="display:none">▶ Nghe bản thu</button>
                  <button type="button" class="btn btn-sm" id="btn-clear-rec-scene" style="display:none" title="Xóa giọng cảnh này">✕</button>
                  <button type="button" class="btn btn-sm" id="btn-tp-next">Cảnh tiếp →</button>
                </div>
              </div>
            </div>

            <div class="nle-v-splitter" id="v-splitter" title="Kéo để chỉnh độ rộng bảng thuộc tính"></div>

            <!-- DOCKED RIGHT INSPECTOR -->
            <aside class="nle-inspector" id="nle-inspector">
              <div class="insp-tabs">
                <button type="button" class="insp-tab active" data-insp="scene"><svg class="ico" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9h10M7 13h6"/></svg>Nội dung</button>
                <button type="button" class="insp-tab" data-insp="style"><svg class="ico" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>Phong cách</button>
                <button type="button" class="insp-tab" data-insp="voice"><svg class="ico" viewBox="0 0 24 24"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/></svg>Giọng &amp; Nhạc</button>
              </div>
              <div class="insp-scroll">

              <!-- TAB 1: NỘI DUNG -->
              <div class="insp-pane active" id="insp-scene">
                <div style="display:flex;flex-direction:column;gap:5px;padding:7px 9px;border-radius:8px;border:1px solid var(--border);background:var(--surface-2)">
                  <div class="row" style="gap:6px;align-items:center">
                    <button type="button" class="btn btn-sm" id="btn-mark-emphasis" title="Bôi đen chữ ở Tiêu đề, Ý chính hoặc Lời thoại rồi bấm để bọc ==...==" style="border-color:rgba(245,197,24,.55);color:#F59E0B">🖍️ Tô &amp; Nhấn ==...==</button>
                    <button type="button" class="btn btn-sm" id="btn-insert-pause" title="Chèn dấu ngắt nghỉ (—) vào vị trí con trỏ trong Lời thoại">⏸ Ngắt nghỉ (—)</button>
                  </div>
                  <div class="hint" style="font-size:10px;line-height:1.35">Bọc <code>==từ khóa==</code> để quét dạ quang vàng + gạch mực đỏ trên hình &amp; tự nhấn giọng đọc.</div>
                </div>
                <div>
                  <label id="ed-slide-label">Phân cảnh 01 — Tiêu đề trên hình</label>
                  <input type="text" id="ed-title" spellcheck="false" placeholder="Tiêu đề ngắn gọn (4–7 từ)" />
                </div>
                <div>
                  <label>Ý chính hiển thị trên hình (mỗi dòng 1 ý)</label>
                  <textarea id="ed-points" spellcheck="false" style="height:82px;min-height:82px" placeholder="VD: Con số hoặc ý chốt ngắn gọn"></textarea>
                </div>
                <div>
                  <div class="row-between" style="margin-bottom:4px">
                    <label style="margin:0">Lời thoại đọc</label>
                    <span class="hint" id="ed-script-stats" style="font-size:10.5px">0 từ · ~5s</span>
                  </div>
                  <textarea id="ed-script" spellcheck="false" style="height:118px;min-height:118px" placeholder="Viết lời thoại tự nhiên như đang kể chuyện…"></textarea>
                </div>
                <div class="section-box">
                  <div class="row-between">
                    <label style="margin:0">Hình minh họa cảnh (Thay hình 1 chạm)</label>
                    <span class="hint" id="ed-img-status" style="font-size:10px">Chưa có ảnh</span>
                  </div>
                  <div class="row" style="gap:6px;align-items:center;flex-wrap:nowrap">
                    <img id="ed-img-thumb" src="" alt="" style="display:none;width:44px;height:30px;object-fit:cover;border-radius:5px;border:1px solid var(--border);flex-shrink:0" />
                    <input type="file" id="file-scene-img" accept="image/*,.png,.jpg,.jpeg,.webp" hidden />
                    <button type="button" class="btn btn-sm" id="btn-upload-scene-img">🖼️ Thay hình</button>
                    <button type="button" class="btn btn-sm btn-teal" id="btn-ai-gen-img" title="Nhờ AI tạo ảnh minh họa điện ảnh cho cảnh này">🎨 AI Sinh Ảnh</button>
                    <button type="button" class="btn btn-sm btn-danger" id="btn-clear-scene-img" style="display:none">✕</button>
                  </div>
                  <select id="ed-image-fit" style="height:26px;padding:0 8px;font-size:10.5px" title="Vị trí hiển thị ảnh trong cảnh">
                    <option value="stage">Hiển thị làm hình chính (B-Roll / Khung minh họa)</option>
                    <option value="bg">Phủ làm ảnh nền mờ toàn cảnh</option>
                  </select>
                </div>
                <div class="ai-dock" id="chat-dock" style="border-radius:8px;border:1px solid var(--chat-dock-border);padding:9px;background:var(--chat-dock-bg)">
                  <label style="margin:0 0 5px 0;color:var(--orange-ink)">Nhờ AI sửa cảnh này (Dùng Quota Gói)</label>
                  <div class="row" style="flex-wrap:nowrap;gap:6px">
                    <input type="text" id="chat-input" spellcheck="false" placeholder="Nhập yêu cầu sửa cảnh…" style="flex:1" />
                    <button type="button" class="btn btn-sm btn-primary" id="btn-chat-quota-scene" title="Gửi lệnh sang Khung Chat để dùng Quota Gói"><svg class="ico" viewBox="0 0 24 24"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/></svg>Gửi AI</button>
                  </div>
                </div>
                <details class="adv-group">
                  <summary><span>Thu giọng cảnh, Chuyển cảnh &amp; Nâng cao</span><span class="hint" style="font-size:10px">Mở rộng</span></summary>
                  <div style="display:flex;flex-direction:column;gap:8px">
                    <div class="row" style="gap:5px">
                      <input type="file" id="file-slide-rec" accept="audio/*,.wav,.mp3,.m4a,.ogg,.flac" hidden />
                      <button type="button" class="btn btn-sm" id="btn-toggle-tp">🎤 Thu giọng cảnh</button>
                      <button type="button" class="btn btn-sm" id="btn-attach-rec">📁 Tải file ghi âm</button>
                      <span class="hint" id="ed-rec-info" style="font-size:10px"></span>
                    </div>
                    <div>
                      <label>Hiệu ứng chuyển sang cảnh sau</label>
                      <select id="ed-transition" style="height:28px;padding:0 8px;font-size:11px">
                        <option value="default">Chuyển cảnh mặc định</option>
                        <option value="fade">Hòa tan mượt (Fade)</option>
                        <option value="fadeblack">Mờ qua đen điện ảnh</option>
                        <option value="zoomin">Zoom vào mượt (Zoom In)</option>
                        <option value="smoothleft">Trượt ngang trái (Smooth Left)</option>
                        <option value="smoothright">Trượt ngang phải (Smooth Right)</option>
                        <option value="smoothup">Trượt lên mượt (Smooth Up)</option>
                        <option value="smoothdown">Trượt xuống mượt (Smooth Down)</option>
                        <option value="dissolve">Hạt tan (Dissolve)</option>
                        <option value="circleopen">Mở vòng tròn (Iris Open)</option>
                        <option value="wipeleft">Quét ngang trái (Wipe Left)</option>
                        <option value="wiperight">Quét ngang phải (Wipe Right)</option>
                        <option value="radial">Xoay tia điện ảnh (Radial)</option>
                        <option value="horzopen">Mở rèm ngang (Horz Open)</option>
                      </select>
                    </div>
                    <div class="row" style="gap:5px;padding-top:4px;border-top:1px solid var(--border)">
                      <button type="button" class="btn btn-sm" id="btn-ai-fix-slide" title="Viết lại nhanh bằng API Key rời hoặc bộ dựng cục bộ">Viết lại nhanh (API rời)</button>
                      <button type="button" class="btn btn-sm" id="btn-chat-send" title="Chạy lệnh ở ô trên bằng API Key rời">⚡ Chạy API Key</button>
                    </div>
                  </div>
                </details>
              </div>

              <!-- TAB 2: VOICE & BGM -->
              <div class="insp-pane" id="insp-voice">
                <div>
                  <label>Chế độ giọng đọc</label>
                  <select id="voice-provider">
                    <option value="gemini_tts">🎭 Giọng Diễn Xuất AI · Chuẩn Phim Tài Liệu (Gemini 2.5 · Tự ngắt nhấn)</option>
                    <option value="edge_free">⚡ Giọng AI Miễn Phí (12 giọng · 0đ)</option>
                    <option value="vieneu_local">🧬 Nhân bản Giọng Của Tôi (Từ mẫu 5–30s · Đọc cả bài)</option>
                    <option value="real_voice">🎙️ Bản thu đã đọc sẵn cả bài (Tự chia cảnh)</option>
                    <option value="scene_record">🎤 Thu giọng riêng từng phân cảnh</option>
                  </select>
                </div>

                <div id="gemini-voice-box" style="background:var(--bg);border:1px solid rgba(245,158,11,0.45);border-radius:8px;padding:10px;display:none;flex-direction:column;gap:8px">
                  <div class="row-between">
                    <div style="font-size:11.5px;font-weight:700;color:var(--orange)">🎭 Giọng Diễn Xuất AI (Tự động ngắt nhịp, lấy hơi &amp; nhấn nhá)</div>
                    <button type="button" class="btn btn-sm btn-teal" id="btn-gemini-audition" title="Nghe thử chất giọng diễn xuất này">▶ Nghe mẫu</button>
                  </div>
                  <div class="grid-2">
                    <div>
                      <label>Chất giọng diễn viên</label>
                      <select id="gemini-voice-select">
                        <option value="Orus">Orus · Nam Trầm Hùng (Chuẩn Toàn Bộ Lịch Sử)</option>
                        <option value="Charon">Charon · Nam Trầm Sâu Điện Ảnh</option>
                        <option value="Fenrir">Fenrir · Nam Kịch Tính &amp; Bí Ẩn</option>
                        <option value="Puck">Puck · Nam Sáng &amp; Cuốn Hút (YouTube)</option>
                        <option value="Aoede">Aoede · Nữ Truyền Cảm Kể Chuyện</option>
                        <option value="Kore">Kore · Nữ Sắc Nét Tài Liệu</option>
                      </select>
                    </div>
                    <div>
                      <label>Đạo diễn diễn xuất tự động</label>
                      <select id="gemini-style-select">
                        <option value="history_cinema">🎬 Toàn Bộ Lịch Sử · Trầm hùng &amp; Ngắt kịch tính</option>
                        <option value="vox_essay">🧠 Vox Video Essay · Sâu sắc &amp; Điềm tĩnh</option>
                        <option value="youtube_energy">🔥 YouTube · Hào hứng &amp; Nhấn từ khóa</option>
                        <option value="podcast_real">🎧 Podcast · Tâm sự gần gũi đời thường</option>
                        <option value="teacher_warm">📚 Giảng bài · Truyền cảm &amp; Rõ ý</option>
                        <option value="shorts_viral">⚡ Review Phim / Shorts · Nhanh &amp; Gay cấn</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label>Giọng vùng miền (Bắc · Nam · Trung)</label>
                    <select id="gemini-accent-select">
                      <option value="north">🧭 Miền Bắc · Chuẩn Hà Nội (Tròn vành rõ chữ)</option>
                      <option value="south">🌴 Miền Nam · Sài Gòn (Ấm áp · Tự nhiên)</option>
                      <option value="central">🌊 Miền Trung · Dịu nhẹ (Truyền cảm · Dễ nghe)</option>
                    </select>
                  </div>
                  <div style="display:flex;flex-direction:column;gap:4px;padding-top:4px;border-top:1px solid var(--border)">
                    <div class="row-between">
                      <label style="margin:0">Google Gemini API Key</label>
                      <span class="hint" id="gemini-key-status" style="font-size:10.5px;color:var(--teal)">Chưa nhập Key</span>
                    </div>
                    <div class="row" style="gap:5px;flex-wrap:nowrap">
                      <input type="password" id="gemini-key-input" placeholder="Dán Gemini API Key (aistudio.google.com/apikey)…" style="flex:1" />
                      <button type="button" class="btn btn-sm btn-primary" id="btn-save-gemini-key">Lưu Key</button>
                    </div>
                  </div>
                </div>

                <div id="real-voice-box" style="background:var(--bg);border:1px solid rgba(20,184,166,0.45);border-radius:8px;padding:10px;display:none;flex-direction:column;gap:9px">
                  <div id="rv-clone-sample-box" style="display:none;flex-direction:column;gap:8px">
                    <div style="font-size:11.5px;font-weight:700;color:var(--teal)">🧬 Nhân bản Giọng Của Bạn (Đọc đúng kịch bản cho toàn bộ cảnh)</div>
                    <div class="row" style="gap:6px">
                      <input type="file" id="file-clone-sample" accept="audio/*,.wav,.mp3,.m4a,.ogg,.flac" hidden />
                      <button type="button" class="btn btn-sm btn-teal" id="btn-upload-clone-sample">📁 Chọn mẫu giọng (5–30s)</button>
                      <button type="button" class="btn btn-sm btn-danger" id="btn-mic-clone-sample"><span id="lbl-mic-clone-sample">🎤 Thu mẫu 10s</span></button>
                    </div>
                    <div>
                      <label>Chế độ giữ màu giọng</label>
                      <select id="vieneu-style-select">
                        <option value="clone_expressive">Giọng bạn 100% · Tự nhiên truyền cảm (Khuyên dùng)</option>
                        <option value="clone_faithful">Giọng bạn 100% · Giữ sát nhịp bản thu gốc</option>
                        <option value="clone_energetic">Giọng bạn · Năng lượng YouTube nhanh gọn</option>
                        <option value="clone_blend">Phối mượt giọng bạn + Phát thanh viên</option>
                      </select>
                    </div>
                    <div class="hint" id="clone-sample-status">Chưa có mẫu giọng. Chỉ cần tải 1 đoạn giọng 5–30s (như file 9s của bạn) — máy tự dựng giọng đó đọc hết lời thoại cả bài!</div>
                  </div>
                  <div id="rv-minimax-steps" style="display:flex;flex-direction:column;gap:8px">
                    <div style="display:flex;flex-direction:column;gap:6px;padding-bottom:8px;border-bottom:1px solid var(--border)">
                      <div style="font-size:11.5px;font-weight:700;color:var(--ink)">1. Xuất file đọc toàn bộ kịch bản (MiniMax)</div>
                      <div class="row" style="gap:6px">
                        <button type="button" class="btn btn-sm btn-teal" id="btn-copy-full-script">📋 Copy kịch bản</button>
                        <a class="btn btn-sm btn-primary" href="https://www.minimax.io/audio/voices-cloning" target="_blank" rel="noopener noreferrer" id="link-minimax-clone" style="text-decoration:none">① Clone mẫu ↗</a>
                        <a class="btn btn-sm btn-primary" href="https://www.minimax.io/audio/text-to-speech" target="_blank" rel="noopener noreferrer" id="link-minimax-tts" style="text-decoration:none">② Dán &amp; Xuất cả bài ↗</a>
                      </div>
                    </div>
                    <div style="display:flex;flex-direction:column;gap:6px;padding-bottom:8px;border-bottom:1px solid var(--border)">
                      <div style="font-size:11.5px;font-weight:700;color:var(--ink)">2. Tải bản thu đã đọc cả bài vào Studio</div>
                      <div class="row" style="gap:6px">
                        <input type="file" id="file-full-voice" accept="audio/*,.wav,.mp3,.m4a,.ogg,.flac" hidden />
                        <button type="button" class="btn btn-sm btn-teal" id="btn-inline-full-voice">📁 Tải bản đọc cả bài</button>
                        <button type="button" class="btn btn-sm btn-danger" id="btn-inline-mic"><span id="lbl-inline-mic">🎤 Thu trực tiếp</span></button>
                        <button type="button" class="btn btn-sm" id="btn-clear-full-voice" style="display:none" title="Xóa bản thu đã tải để quay lại dùng Giọng AI đọc lời thoại">🗑️ Xóa bản thu</button>
                      </div>
                      <div class="hint" id="full-voice-status">Chưa tải bản đọc cả bài. (Lưu ý: đây là nơi tải file đã đọc hết kịch bản, không phải file mẫu ngắn 5–10s).</div>
                    </div>
                  </div>
                  <div id="rv-scene-record-banner" style="display:none;background:rgba(245,158,11,0.08);border:1px solid rgba(245,158,11,0.35);border-radius:6px;padding:9px;flex-direction:column;gap:4px">
                    <div style="font-size:11.5px;font-weight:700;color:var(--orange)">🎤 Thu giọng riêng từng phân cảnh</div>
                    <div class="hint" id="scene-record-status">Đã thu 0/0 phân cảnh.</div>
                  </div>
                </div>

                <div id="provider-banner" class="info-banner ok" style="display:none">
                  <span id="provider-status-text">Sẵn sàng</span>
                </div>

                <div id="edge-voice-row">
                  <div class="row-between" style="margin-bottom:6px">
                    <label style="margin:0">Chọn giọng AI (chạm thẻ hoặc bấm ▶ để chọn &amp; nghe mẫu)</label>
                    <span class="badge badge-ok" id="free-voice-active-badge">YouTube Essay · Tự Nhiên</span>
                  </div>
                  <div class="voice-cat-bar" id="voice-cat-bar">
                    <button type="button" class="voice-cat-btn active" data-vcat="all">Tất cả (12)</button>
                    <button type="button" class="voice-cat-btn" data-vcat="review">Review Phim</button>
                    <button type="button" class="voice-cat-btn" data-vcat="history">Lịch Sử · Bí Ẩn</button>
                    <button type="button" class="voice-cat-btn" data-vcat="shorts">Shorts · Sale</button>
                    <button type="button" class="voice-cat-btn" data-vcat="youtube">YouTube · MC</button>
                    <button type="button" class="voice-cat-btn" data-vcat="podcast">Podcast</button>
                  </div>
                  <div class="demo-grid" id="edge-voice-grid"></div>
                </div>

                <div id="voice-style-tune-box" style="display:flex;flex-direction:column;gap:8px;background:var(--bg);border:1px solid var(--border);border-radius:8px;padding:10px">
                  <div style="font-size:11.5px;font-weight:700;color:var(--ink)">Phong cách âm thanh &amp; Tốc độ đọc (áp dụng toàn video)</div>
                  <div class="row" style="gap:5px">
                    <button type="button" class="btn btn-sm rv-combo-btn" data-combo="youtube_energy">🔥 YouTube</button>
                    <button type="button" class="btn btn-sm rv-combo-btn" data-combo="shorts_hype">⚡ Shorts</button>
                    <button type="button" class="btn btn-sm rv-combo-btn" data-combo="cinema_warm">🎬 Điện ảnh</button>
                    <button type="button" class="btn btn-sm rv-combo-btn" data-combo="podcast_clear">🎧 Podcast</button>
                    <button type="button" class="btn btn-sm rv-combo-btn" data-combo="natural_human">🌿 Nguyên bản</button>
                  </div>
                  <details class="adv-group" id="rv-fine-tune">
                    <summary><span>Tùy chỉnh chi tiết (Tốc độ, Tông giọng…)</span><span class="hint" style="font-size:10.5px">Mở rộng</span></summary>
                    <div style="display:flex;flex-direction:column;gap:8px">
                      <div class="grid-2">
                        <div>
                          <label>Phong cách âm thanh</label>
                          <select id="rv-style-select">
                            <option value="youtube_energy">🔥 YouTube Năng lượng</option>
                            <option value="shorts_hype">⚡ Shorts / TikTok</option>
                            <option value="cinema_warm">🎬 Lịch Sử Điện ảnh</option>
                            <option value="radio_mc">🎙️ Phát thanh / MC</option>
                            <option value="motivational_power">🚀 Truyền cảm hứng</option>
                            <option value="podcast_clear">🎧 Podcast Phòng thu</option>
                            <option value="asmr_intimate">🌙 Thì thầm Kể chuyện</option>
                            <option value="natural_human">🌿 Nguyên bản Tự nhiên</option>
                          </select>
                        </div>
                        <div>
                          <label>Nhịp cắt khoảng lặng</label>
                          <select id="rv-pace-select">
                            <option value="normal">Tự nhiên</option>
                            <option value="snappy">Gọn nhịp (&gt; 0.34s)</option>
                            <option value="tight">Dồn dập (&gt; 0.22s)</option>
                          </select>
                        </div>
                      </div>
                      <div>
                        <label>Tốc độ đọc</label>
                        <div class="row" style="gap:5px">
                          <button type="button" class="btn btn-sm rv-speed-btn" data-rvspd="0.95">0.95×</button>
                          <button type="button" class="btn btn-sm rv-speed-btn" data-rvspd="1">1.0×</button>
                          <button type="button" class="btn btn-sm rv-speed-btn" data-rvspd="1.05">1.05×</button>
                          <button type="button" class="btn btn-sm rv-speed-btn" data-rvspd="1.08">1.08×</button>
                          <button type="button" class="btn btn-sm rv-speed-btn" data-rvspd="1.12">1.12×</button>
                          <button type="button" class="btn btn-sm rv-speed-btn" data-rvspd="1.15">1.15×</button>
                        </div>
                      </div>
                      <div>
                        <label>Tông giọng</label>
                        <div class="range-row"><input type="range" id="rv-pitch-range" min="-4" max="4" step="0.5" value="0" /><span class="range-val" id="val-rv-pitch">0.0%</span></div>
                      </div>
                      <div class="grid-2">
                        <div>
                          <label>Độ sáng sắc nét</label>
                          <select id="rv-clarity-select">
                            <option value="0">Chuẩn</option>
                            <option value="1">Sáng rõ</option>
                            <option value="2">Siêu sắc nét</option>
                          </select>
                        </div>
                        <div>
                          <label>Độ dày ấm</label>
                          <select id="rv-warmth-select">
                            <option value="0">Chuẩn</option>
                            <option value="1">Ấm áp vừa</option>
                            <option value="2">Trầm dày</option>
                          </select>
                        </div>
                      </div>
                      <label class="chk"><input type="checkbox" id="rv-trim-silence" /> Cắt khoảng lặng dài ở đầu/cuối</label>
                    </div>
                  </details>
                </div>

                <div>
                  <label>Nhạc nền tự hạ âm khi nói</label>
                  <select id="bgm-select">
                    <option value="documentary_warm">Trầm ấm Tài liệu điện ảnh</option>
                    <option value="cinematic_history">Điện ảnh Lịch sử</option>
                    <option value="corporate_luxury">Sang trọng Chuyên gia</option>
                    <option value="inspiring_ambient">Du dương Học thuật</option>
                    <option value="tech_pulse">Nhịp Khoa học hiện đại</option>
                    <option value="custom">Nhạc nền của tôi</option>
                    <option value="none">Không dùng nhạc nền</option>
                  </select>
                  <div style="margin-top:8px">
                    <div class="row-between" style="margin-bottom:3px">
                      <label style="margin:0">Âm lượng nhạc nền</label>
                      <button type="button" class="btn btn-sm btn-teal" id="btn-preview-bgm" style="height:22px;padding:0 8px;font-size:10px">🎵 Nghe nhạc</button>
                    </div>
                    <div class="range-row"><input type="range" id="bgm-vol-range" min="0" max="100" step="2" value="42" /><span class="range-val" id="val-bgm-vol">42%</span></div>
                    <audio id="bgm-only-audio" controls style="width:100%;height:30px;display:none;margin-top:4px"></audio>
                    <label class="chk" style="margin-top:6px"><input type="checkbox" id="set-sfx-enabled" /> 🔊 Âm thanh chuyển cảnh điện ảnh (Whoosh SFX)</label>
                  </div>
                </div>

                <div class="row-between">
                  <button type="button" class="btn btn-sm btn-teal" id="btn-setup-audition" style="width:100%">▶ Nghe thử giọng đang chọn + nhạc nền</button>
                </div>
                <audio id="setup-audition-audio" controls style="width:100%;height:34px;display:none"></audio>

                <details class="adv-group">
                  <summary><span>Tinh chỉnh âm thanh &amp; nhạc riêng</span><span class="hint" style="font-size:10px">Mở rộng</span></summary>
                  <div style="display:flex;flex-direction:column;gap:8px">
                    <div class="row">
                      <input type="file" id="file-bgm" accept="audio/*,.mp3,.wav,.m4a,.ogg,.flac" hidden />
                      <button type="button" class="btn btn-sm" id="btn-upload-bgm">📁 Tải nhạc riêng</button>
                      <span id="bgm-custom-name" class="hint" style="font-size:10.5px">Chưa có file nhạc riêng</span>
                    </div>
                    <label class="chk"><input type="checkbox" id="set-enhance" checked /> Bật lọc ồn &amp; chuẩn hóa âm lượng phòng thu</label>
                    <label class="chk"><input type="checkbox" id="set-lock-single-voice" checked /> 🔒 Đồng bộ 1 giọng &amp; nhạc nền cho cả bài</label>
                  </div>
                </details>
              </div>

              <!-- TAB 2: PHONG CÁCH -->
              <div class="insp-pane" id="insp-style">
                <div>
                  <label>Tông nền Video (Sáng rõ nét / Tối điện ảnh)</label>
                  <div class="row" style="gap:6px">
                    <button type="button" class="btn btn-sm vtone-btn" id="btn-video-tone-light" data-vtone="light" style="flex:1">☀️ Video Sáng</button>
                    <button type="button" class="btn btn-sm vtone-btn" id="btn-video-tone-dark" data-vtone="dark" style="flex:1">🌙 Video Tối</button>
                  </div>
                </div>
                <div>
                  <label>Khung hình Video</label>
                  <div class="ar-pill-group" style="width:100%;justify-content:space-between" title="Khung hình Video">
                    <button type="button" class="ar-btn active" data-ar="16:9" style="flex:1;justify-content:center">16:9 Ngang</button>
                    <button type="button" class="ar-btn" data-ar="9:16" style="flex:1;justify-content:center">9:16 Dọc</button>
                    <button type="button" class="ar-btn" data-ar="1:1" style="flex:1;justify-content:center">1:1</button>
                    <button type="button" class="ar-btn" data-ar="4:5" style="flex:1;justify-content:center">4:5</button>
                  </div>
                </div>
                <div class="section-box" style="border-color:var(--chat-dock-border);background:var(--chat-dock-bg)">
                  <div class="row-between">
                    <label style="margin:0;color:var(--orange-ink)">✨ Đạo Diễn AI Toàn Năng (Quota Gói)</label>
                    <span class="badge" id="ai-design-badge" style="font-size:9.5px">Tự động 100%</span>
                  </div>
                  <div class="hint" style="font-size:10.5px">AI tự đọc dữ liệu, tự vẽ hình &amp; sơ đồ động, tự chọn góc quay, zoom nhấn, chuyển cảnh mượt và Whoosh SFX.</div>
                  <button type="button" class="btn btn-sm btn-primary" id="btn-ai-design-all" style="width:100%" title="AI tự thiết kế trọn bộ hình ảnh, minh họa, góc máy & chuyển động cuốn hút cho cả bài">✨ AI Tự Dựng Trọn Bộ Video Cuốn Hút</button>
                  <textarea id="ai-design-input" spellcheck="false" style="height:58px;min-height:58px" placeholder="Cần chỉnh gì riêng cho cảnh này? VD: thêm biểu đồ so sánh, zoom cận cảnh, đổi phong cách lịch sử…"></textarea>
                  <button type="button" class="btn btn-sm btn-teal" id="btn-ai-design-scene" style="width:100%" title="Gửi yêu cầu sang Khung Chat để AI sửa riêng cảnh đang chọn">💬 AI sửa riêng cảnh này</button>
                </div>
                <details class="adv-group">
                  <summary><span>Tùy chỉnh thủ công (Góc máy, Nhấn mạnh, Mẫu sẵn…)</span><span class="hint" style="font-size:10px">Mở rộng</span></summary>
                  <div style="display:flex;flex-direction:column;gap:8px">
                    <div class="grid-2">
                      <div>
                        <label>Góc máy quay (Cảnh này)</label>
                        <select id="ed-camera-move" style="height:28px;padding:0 8px;font-size:11px">
                          <option value="auto">Tự động phối theo cảnh</option>
                          <option value="push_in">Đẩy vào chậm (Push-In)</option>
                          <option value="pull_out">Lùi ra mở rộng (Pull-Out)</option>
                          <option value="punch_in">Phóng nhấn điểm rơi (Punch-In)</option>
                          <option value="pan_left">Lia máy sang trái (Pan Left)</option>
                          <option value="pan_right">Lia máy sang phải (Pan Right)</option>
                          <option value="dutch_tilt">Nghiêng góc kịch tính (Tilt)</option>
                          <option value="static">Đứng yên (Static)</option>
                        </select>
                      </div>
                      <div>
                        <label>Kiểu nhấn mạnh</label>
                        <select id="ed-emphasis-mode" style="height:28px;padding:0 8px;font-size:11px">
                          <option value="spotlight">Tô sáng thẻ đang đọc</option>
                          <option value="punch_zoom">Phóng to thẻ điểm rơi</option>
                          <option value="marker_highlight">Bút dạ quang (==từ khóa==)</option>
                          <option value="dim_focus">Làm mờ phần còn lại</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label>Phong cách cài sẵn nhanh (Tùy chọn)</label>
                      <div class="preset-cards">
                        <button type="button" class="preset-card" id="btn-preset-tbls"><strong>📰 Toàn Bộ Lịch Sử</strong><span>Giấy nhăn · Vàng · Đỏ</span></button>
                        <button type="button" class="preset-card" id="btn-preset-documentary"><strong>🎬 Phim Tài Liệu Tối</strong><span>Obsidian · Hổ phách</span></button>
                        <button type="button" class="preset-card" id="btn-preset-ytpro"><strong>🚀 YouTube Giữ Chân</strong><span>5 Shot động</span></button>
                        <button type="button" class="preset-card" id="btn-preset-cinema-pro"><strong>🎥 Đạo Diễn Pro</strong><span>Zoom · Whoosh SFX</span></button>
                      </div>
                    </div>
                    <div>
                      <label>Mẫu bố cục dựng sẵn (Tùy chọn)</label>
                      <div class="tpl-grid" id="tpl-grid"></div>
                    </div>
                    <div>
                      <label>Bộ màu &amp; Không gian toàn video</label>
                      <select id="visual-theme-select">
                        <option value="none">Tự do theo từng mẫu (Đa sắc)</option>
                        <option value="paper_dossier">📰 Toàn Bộ Lịch Sử (Giấy nhăn · Vàng · Đỏ)</option>
                        <option value="vox_editorial">NotebookLM / Vox Sáng Tinh Tế (Kem ấm)</option>
                        <option value="obsidian_pro">Tài Liệu Tối Hiện Đại (Obsidian)</option>
                        <option value="cinema_history">Lịch Sử Điện Ảnh Trầm Ấm</option>
                        <option value="creative_free">Sáng Tạo Tự Do (Ưu tiên HTML/SVG riêng)</option>
                      </select>
                    </div>
                    <div class="row" style="gap:5px">
                      <button type="button" class="btn btn-sm" id="btn-regen-scene-style">Đổi biến thể</button>
                      <button type="button" class="btn btn-sm btn-teal" id="btn-apply-style-all">Áp dụng mọi cảnh</button>
                      <button type="button" class="btn btn-sm btn-primary" id="btn-ai-auto-style">AI tự phối</button>
                    </div>
                    <label class="chk" style="margin:0"><input type="checkbox" id="chk-tpl-override" /> Đồng bộ 1 mẫu cho mọi cảnh</label>
                    <div class="row" style="gap:5px">
                      <button type="button" class="btn btn-sm btn-teal" id="btn-copy-creative-prompt">📋 Copy lệnh AI sáng tạo</button>
                      <button type="button" class="btn btn-sm" id="btn-ai-gen-all-imgs">🎨 AI Sinh ảnh mọi cảnh</button>
                    </div>
                    <div class="row" style="flex-wrap:nowrap;gap:5px">
                      <input type="text" id="style-ai-input" spellcheck="false" placeholder="VD: vẽ sơ đồ SVG, dọc 9:16…" style="flex:1" />
                      <button type="button" class="btn btn-sm btn-primary" id="btn-style-ai-send">Tạo</button>
                    </div>
                  </div>
                </details>
              </div>
              </div><!-- /.insp-scroll -->
            </aside>
          </div><!-- /.nle-upper -->

          <div class="nle-h-splitter" id="h-splitter" title="Kéo để chỉnh chiều cao Timeline"></div>

          <!-- FULL-WIDTH BOTTOM MULTI-TRACK TIMELINE -->
          <div class="nle-timeline" id="nle-timeline">
            <div class="tl-toolbar">
              <div class="row" style="gap:4px">
                <button type="button" class="btn btn-sm" id="btn-tl-add" title="Thêm cảnh">+ Thêm</button>
                <button type="button" class="btn btn-sm" id="btn-tl-dup" title="Nhân bản cảnh">Nhân bản</button>
                <button type="button" class="btn btn-sm btn-danger" id="btn-tl-del" title="Xóa cảnh">Xóa</button>
              </div>
              <div class="row" style="gap:8px;min-width:0;flex:1;justify-content:center">
                <span class="hint" id="timeline-summary" style="font-weight:700;color:var(--ink);font-size:10.5px;flex-shrink:0">Tổng: 00:00 · 0 cảnh</span>
                <div class="tl-prosody-bar" id="tl-prosody-bar" style="display:none">
                  <span class="hint" id="tl-po-hint" style="font-size:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">💡 Bấm từng câu bên dưới để chỉnh Nhấn giọng &amp; Ngắt nghỉ cho cảnh đang chọn</span>
                  <div id="tl-po-controls" style="display:none;align-items:center;gap:4px">
                    <span id="tl-po-label" style="font-size:10px;font-weight:800;color:var(--orange);white-space:nowrap">Câu #1</span>
                    <select id="tl-po-tone" title="Chọn sắc thái đọc cho câu này">
                      <option value="auto">🤖 AI tự động</option>
                      <option value="emphasis">🔥 Nhấn mạnh</option>
                      <option value="deep">🤫 Trầm sâu</option>
                      <option value="hype">⚡ Cao trào</option>
                      <option value="question">❓ Lên giọng</option>
                      <option value="calm">🌿 Đều nhịp</option>
                    </select>
                    <select id="tl-po-pause" title="Thời gian ngừng sau câu này">
                      <option value="auto">Nghỉ tự động</option>
                      <option value="0.15">Ngắn 0.15s</option>
                      <option value="0.38">Vừa 0.38s</option>
                      <option value="0.65">Ngắt sâu 0.65s</option>
                      <option value="0.95">Điểm rơi 0.95s</option>
                    </select>
                    <button type="button" class="btn btn-sm" id="btn-po-reset" style="height:22px;padding:0 6px;font-size:10px" title="Đặt lại câu này về tự động">↺</button>
                    <button type="button" class="btn btn-sm btn-teal" id="btn-po-preview" style="height:22px;padding:0 7px;font-size:10px" title="Nghe thử ngay sau khi chỉnh">🔊 Nghe</button>
                  </div>
                </div>
              </div>
              <div class="tl-zoom-wrap">
                <span>Zoom</span>
                <input type="range" id="tl-zoom" min="4" max="14" step="1" value="6" />
              </div>
            </div>
            <div class="tl-body">
              <div class="tl-scene-row">
                <div class="tl-headers">
                  <div class="tl-h-cell tl-h-ruler">MỐC</div>
                  <div class="tl-h-cell tl-h-v1">Cảnh</div>
                </div>
                <div class="tl-lanes" id="tl-lanes">
                  <div class="tl-lanes-inner" id="tl-lanes-inner">
                    <div class="tl-ruler" id="tl-ruler" title="Bấm để nhảy tới vị trí thời gian"></div>
                    <div class="tl-playhead" id="tl-playhead"></div>
                    <div class="tl-lane-v1"><div class="scene-strip" id="slide-list"></div></div>
                  </div>
                </div>
              </div>
              <div class="tl-sub-row" style="display:none">
                <div class="tl-h-cell tl-h-a1" id="tl-clause-row-label" title="Các câu nói của cảnh đang chọn">Câu #01</div>
                <div class="tl-lane-a1">
                  <div class="tl-clause-strip" id="tl-clause-strip" title="Bấm vào từng câu để tùy chỉnh nhấn giọng &amp; ngắt nghỉ">
                    <span class="hint" style="font-size:10px;padding:0 6px">Chưa có lời thoại để chia câu nhấn nhá</span>
                  </div>
                </div>
              </div>
              <div class="tl-sub-row">
                <div class="tl-h-cell tl-h-a2" title="Âm lượng nhạc nền toàn bài">Nhạc</div>
                <div class="tl-lane-a2">
                  <div class="tl-audio-strip bgm" id="tl-bgm-strip" title="Bấm để mở cài đặt nhạc nền">
                    <span style="white-space:nowrap">Nhạc nền: <strong id="bgm-summary-badge">Trầm ấm</strong></span>
                    <div class="tl-bgm-controls" id="tl-bgm-controls">
                      <input type="range" id="tl-bgm-vol" min="0" max="100" step="2" value="42" title="Chỉnh âm lượng nhạc nền" />
                      <span id="tl-bgm-vol-val" style="font-size:10px;font-family:Consolas,monospace;min-width:28px;text-align:right">42%</span>
                      <button type="button" class="btn btn-sm" id="btn-tl-bgm-play" style="height:20px;padding:0 6px;font-size:10px" title="Nghe thử nhạc nền ngay">🎵 Nghe</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- STEP 03 -->
      <section id="step-export" class="step-pane">
        <div class="card" id="export-config-card">
          <div class="card-head">
            <span class="card-title">Thông số xuất bản Video MP4</span>
            <span class="badge badge-ok" id="sum-scenes">0 phân cảnh</span>
          </div>
          <div class="spec-grid">
            <div class="spec-cell"><div class="spec-k">Khung hình</div><div class="spec-v" id="sum-ar">16:9 Ngang</div></div>
            <div class="spec-cell"><div class="spec-k">Mẫu thiết kế</div><div class="spec-v" id="sum-tpl">Đa mẫu</div></div>
            <div class="spec-cell"><div class="spec-k">Giọng đọc</div><div class="spec-v" id="sum-voice">Edge AI</div></div>
            <div class="spec-cell"><div class="spec-k">Nhạc nền</div><div class="spec-v" id="sum-bgm">Trầm ấm</div></div>
          </div>
          <div id="exp-scope-box" style="display:flex;flex-direction:column;gap:7px;padding:9px;border:1px solid var(--border);border-radius:8px;background:var(--panel)">
            <label style="margin:0">Phạm vi xuất video (Xuất toàn bộ hoặc xuất thử nhanh)</label>
            <div class="exp-scope-bar" id="exp-scope-bar">
              <button type="button" class="btn btn-sm exp-scope-btn active" data-scope="all">🎬 Toàn bộ video</button>
              <button type="button" class="btn btn-sm exp-scope-btn" data-scope="current" id="btn-scope-current">⚡ Chỉ Cảnh #1</button>
              <button type="button" class="btn btn-sm exp-scope-btn" data-scope="custom">🎯 Chọn cảnh tùy ý</button>
            </div>
            <div id="exp-custom-scenes-wrap" style="display:none;flex-direction:column;gap:6px">
              <div class="row" style="gap:5px">
                <button type="button" class="btn btn-sm" id="btn-exp-sel-all">Chọn hết</button>
                <button type="button" class="btn btn-sm" id="btn-exp-sel-first2">2 cảnh đầu</button>
                <button type="button" class="btn btn-sm" id="btn-exp-sel-clear">Bỏ chọn</button>
                <input type="text" id="exp-scene-range" spellcheck="false" placeholder="VD: 1, 3-5" style="flex:1;min-width:95px;font-size:11px" title="Nhập số cảnh hoặc khoảng cảnh, ví dụ: 1, 3-5" />
              </div>
              <div class="exp-chip-grid" id="exp-scene-chips"></div>
            </div>
          </div>
          <div>
            <label>Độ phân giải</label>
            <select id="exp-res">
              <option value="720p">HD 720p (Nhanh · Nhẹ)</option>
              <option value="1080p">Full HD 1080p (Sắc nét)</option>
            </select>
          </div>
          <details class="adv-group">
            <summary><span>Tùy chỉnh nâng cao (Chế độ Render, Phụ đề, Thư mục lưu)</span><span class="hint" style="font-size:10px">Mặc định đã tối ưu</span></summary>
            <div style="display:flex;flex-direction:column;gap:9px">
              <div class="grid-2">
                <div>
                  <label>Chế độ Render</label>
                  <select id="exp-mode">
                    <option value="smart">Chuyển động Thông minh (Khuyên dùng · Khớp lời nói)</option>
                    <option value="fast">Siêu tốc Máy yếu (Ảnh tĩnh nháp nhanh)</option>
                    <option value="motion">Cinema 24fps Tối đa (Mượt nhất)</option>
                  </select>
                </div>
                <div>
                  <label>Kiểu phụ đề</label>
                  <select id="exp-sub-style">
                    <option value="cinema">Điện ảnh tối giản</option>
                    <option value="tiktok">TikTok Pop nổi bật</option>
                    <option value="box">Hộp nền tối</option>
                    <option value="none">Tắt phụ đề</option>
                  </select>
                </div>
              </div>
              <div>
                <label>Chuyển cảnh chung</label>
                <select id="exp-tr">
                  <option value="auto">Tự động phối chuyển cảnh điện ảnh (Khuyên dùng)</option>
                  <option value="fade">Hòa tan mượt (Fade)</option>
                  <option value="fadeblack">Mờ qua đen điện ảnh</option>
                  <option value="zoomin">Zoom vào mượt (Zoom In)</option>
                  <option value="smoothleft">Trượt ngang trái</option>
                  <option value="smoothright">Trượt ngang phải</option>
                  <option value="smoothup">Trượt lên mượt</option>
                  <option value="smoothdown">Trượt xuống mượt</option>
                  <option value="dissolve">Hạt tan (Dissolve)</option>
                  <option value="circleopen">Mở vòng tròn</option>
                  <option value="wipeleft">Quét ngang trái</option>
                  <option value="wiperight">Quét ngang phải</option>
                  <option value="radial">Xoay tia điện ảnh</option>
                  <option value="horzopen">Mở rèm ngang</option>
                  <option value="dipblack">Mờ nhanh qua đen</option>
                  <option value="none">Cắt thẳng (Nhanh nhất)</option>
                </select>
              </div>
              <div>
                <label>Thư mục lưu file MP4 xuất ra</label>
                <div class="row" style="flex-wrap:nowrap;gap:5px">
                  <input type="text" id="exp-dir-input" spellcheck="false" placeholder="Đường dẫn thư mục lưu video MP4…" style="flex:1;font-size:11px;font-family:Consolas,monospace" />
                  <button type="button" class="btn btn-sm btn-teal" id="btn-pick-exp-dir" title="Mở hộp thoại chọn thư mục lưu">📂 Chọn…</button>
                  <button type="button" class="btn btn-sm" id="btn-save-exp-dir">Lưu</button>
                  <button type="button" class="btn btn-sm" id="btn-open-exp-dir">Mở</button>
                  <button type="button" class="btn btn-sm" id="btn-reset-exp-dir">Mặc định</button>
                </div>
              </div>
            </div>
          </details>
          <div class="row-between" style="margin-top:4px">
            <button type="button" class="btn" id="btn-back-edit">← Quay lại chỉnh</button>
            <button type="button" class="btn btn-primary btn-lg" id="btn-export-mp4" style="flex:1;max-width:260px">Xuất Video MP4</button>
          </div>
        </div>

        <div class="card" id="export-progress-card" style="display:none">
          <div class="card-head">
            <span class="card-title" id="prog-step">Đang khởi tạo…</span>
            <div class="row" style="gap:6px">
              <button type="button" class="btn btn-sm btn-danger" id="btn-cancel-render" style="display:none">✕ Dừng xuất</button>
              <button type="button" class="btn btn-sm btn-primary" id="btn-resume-render" style="display:none">▶ Tiếp tục xuất</button>
              <span class="badge badge-orange" id="prog-pct">0%</span>
            </div>
          </div>
          <div id="prog-lock-note" class="info-banner warn" style="display:none;font-size:11px;padding:6px 9px">🔒 Đang xuất MP4 — Các thao tác khác tạm khóa để đảm bảo ổn định. Bạn chỉ có thể bấm <strong>Dừng xuất</strong>.</div>
          <div class="prog-track"><div class="prog-fill" id="prog-fill"></div></div>
          <div class="stage-grid">
            <div class="stage-chip" data-stage="slides">01 Dựng hình</div>
            <div class="stage-chip" data-stage="voice">02 Giọng &amp; Nhạc</div>
            <div class="stage-chip" data-stage="clips">03 Chuyển động</div>
            <div class="stage-chip" data-stage="merge">04 Đóng gói</div>
          </div>
          <div class="hint" id="prog-time">Thời gian xử lý: 0.0s</div>
        </div>

        <div class="card" id="last-mp4-box" style="display:none">
          <div class="card-head">
            <span class="card-title">Video thành phẩm</span>
            <span class="badge badge-ok" id="last-mp4-meta">MP4</span>
          </div>
          <video id="result-video" controls playsinline style="width:100%;border-radius:8px;background:#000;display:none;max-height:260px"></video>
          <div class="row">
            <button type="button" class="btn btn-primary" id="btn-watch-video">Xem trực tiếp</button>
            <button type="button" class="btn btn-teal" id="btn-download-video">Tải xuống MP4</button>
            <button type="button" class="btn" id="btn-open-share-link">Mở trang di động</button>
          </div>
          <div id="share-qr-box" class="qr-panel">
            <div class="qr-box" id="share-qr-svg"></div>
            <div style="flex:1;min-width:160px;display:flex;flex-direction:column;gap:6px">
              <div style="font-size:11.5px;font-weight:600">Quét mã QR bằng điện thoại cùng mạng Wi-Fi để xem hoặc tải về</div>
              <div class="row">
                <input type="text" id="share-url-input" readonly style="flex:1;font-size:11px" />
                <button type="button" class="btn btn-sm" id="btn-copy-share">Sao chép</button>
              </div>
            </div>
          </div>
          <div id="last-mp4-path" class="hint" style="font-size:10.5px;word-break:break-all"></div>
        </div>
      </section>
    </div>
  </main>

  <footer class="foot-status" id="status-bar">Sẵn sàng</footer>
  <div class="drop-overlay" id="drop-overlay"><span>Thả file PPT / Word / PDF hoặc file giọng đọc (.mp3 / .wav) vào đây</span></div>

  <div class="modal-backdrop" id="creator-modal">
    <div class="modal-box">
      <div class="modal-head">
        <span style="font-size:12.5px;font-weight:800;color:var(--ink)">✨ Tạo Video AI đa năng (Lịch sử, Giới thiệu, Review, Shorts…)</span>
        <button type="button" class="btn btn-sm icon-btn" id="btn-creator-close">✕</button>
      </div>
      <div class="modal-body">
        <div class="info-banner" style="font-size:11px;padding:7px 10px;border-color:rgba(20,184,166,0.45);background:rgba(20,184,166,0.09);color:#ccfbf1">
          💡 <strong>Khuyên dùng Quota Gói:</strong> Bấm <strong>"💬 Gửi Khung Chat (Quota Gói)"</strong> để ChatGPT / Antigravity tự viết kịch bản &amp; vẽ sơ đồ bằng gói bạn đang có, rồi tự trả kết quả về giao diện cảnh Studio.
        </div>
        <div>
          <label>1. Cách tạo</label>
          <div class="creator-mode-row">
            <button type="button" class="creator-mode-btn active" data-cmode="from_prompt">Tạo mới từ mô tả</button>
            <button type="button" class="creator-mode-btn" data-cmode="from_file_and_prompt">Dựa vào file + mô tả</button>
            <button type="button" class="creator-mode-btn" data-cmode="restyle_all">Chỉ đổi mẫu giao diện</button>
          </div>
        </div>
        <div>
          <label>2. Thể loại &amp; Phong cách</label>
          <div class="creator-genre-grid">
            <button type="button" class="creator-genre-btn active" data-cgenre="auto">Tự nhận diện</button>
            <button type="button" class="creator-genre-btn" data-cgenre="youtube_pro">🚀 YouTube Giữ Chân</button>
            <button type="button" class="creator-genre-btn" data-cgenre="toan_bo_lich_su">📰 Toàn Bộ Lịch Sử</button>
            <button type="button" class="creator-genre-btn" data-cgenre="history">Lịch Sử</button>
            <button type="button" class="creator-genre-btn" data-cgenre="promo">Giới Thiệu / Brand</button>
            <button type="button" class="creator-genre-btn" data-cgenre="review">Review Phim</button>
            <button type="button" class="creator-genre-btn" data-cgenre="essay">Video Essay (Vox)</button>
            <button type="button" class="creator-genre-btn" data-cgenre="shorts">TikTok / Shorts 9:16</button>
            <button type="button" class="creator-genre-btn" data-cgenre="tech">Công Nghệ / Pixel</button>
          </div>
        </div>
        <div>
          <label>3. Mô tả nội dung &amp; yêu cầu của bạn</label>
          <textarea id="creator-prompt" spellcheck="false" style="min-height:92px" placeholder="VD: Làm video lịch sử trận Bạch Đằng năm 938 hào hùng... hoặc: Giới thiệu quán cà phê rang xay thủ công, nhấn mạnh 3 ưu điểm..."></textarea>
        </div>
        <div class="grid-2">
          <div>
            <label>Số phân cảnh</label>
            <select id="creator-scene-count">
              <option value="8">8 phân cảnh (Chuẩn)</option>
              <option value="5">5 phân cảnh (Ngắn gọn)</option>
              <option value="6">6 phân cảnh</option>
              <option value="10">10 phân cảnh (Chi tiết)</option>
              <option value="12">12 phân cảnh (Dài)</option>
            </select>
          </div>
          <div>
            <label>Khung hình</label>
            <select id="creator-aspect">
              <option value="auto">Tự động theo thể loại</option>
              <option value="16:9">16:9 Ngang (YouTube)</option>
              <option value="9:16">9:16 Dọc (TikTok / Shorts)</option>
              <option value="1:1">1:1 Vuông (Facebook / IG)</option>
            </select>
          </div>
        </div>
        <label class="chk"><input type="checkbox" id="creator-auto-voice" checked /> Tự chọn giọng đọc &amp; nhạc nền hợp thể loại</label>
        <label class="chk" style="display:none"><input type="checkbox" id="creator-use-chat-ai" /> ✨ Tự động biên tập chuyên sâu &amp; vẽ sơ đồ SVG ngay trong plugin</label>
      </div>
      <div class="modal-foot">
        <button type="button" class="btn btn-sm" id="btn-creator-cancel">Đóng</button>
        <button type="button" class="btn btn-sm" id="btn-creator-run" title="Chạy trực tiếp trong Studio bằng Gemini API Key rời hoặc bộ dựng cục bộ">⚡ Tạo nhanh (API Key)</button>
        <button type="button" class="btn btn-sm btn-primary" id="btn-creator-chat-quota" title="Tạo lệnh gửi sang Khung Chat để dùng trọn Quota Gói ChatGPT / Antigravity"><svg class="ico" viewBox="0 0 24 24"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/></svg>Gửi Khung Chat (Quota Gói)</button>
      </div>
    </div>
  </div>
</div>
<script>window.__STUDIO_BUILD_ID = "${BUILD_ID}";</script>
<script>${MOTION_CORE_JS}</script>
<script type="module">${jsCode}</script>
</body>
</html>`;

const outPath = path.join(PLUGIN_ROOT, 'studio.html');
fs.writeFileSync(outPath, html, 'utf8');
console.log(`BUILT_STUDIO_HTML_BYTES=${Buffer.byteLength(html, 'utf8')}`);
