import { cleanSpokenText } from './audio-engine.mjs';

const ABBREV_MAP = [
  [/\bNCKH\b/gi, 'nghiên cứu khoa học'],
  [/\bNC\b/g, 'nghiên cứu'],
  [/\bBC\b/g, 'báo cáo'],
  [/\bSV\b/g, 'sinh viên'],
  [/\bDN\b/g, 'doanh nghiệp'],
  [/\bVN\b/g, 'Việt Nam'],
  [/\bGDP\b/gi, 'tổng sản phẩm quốc nội'],
  [/\bCPI\b/gi, 'chỉ số giá tiêu dùng'],
  [/\bFPI\b/gi, 'vốn đầu tư gián tiếp nước ngoài'],
  [/\bSERVQUAL\b/gi, 'mô hình chất lượng dịch vụ'],
  [/\bVaR\b/g, 'giá trị có rủi ro'],
  [/\bUSD\/VND\b/gi, 'tỷ giá đô la Mỹ'],
  [/\bĐH\b/g, 'đại học'],
  [/\bCN\b/g, 'chi nhánh'],
];

function expandAbbreviations(text) {
  let out = String(text || '');
  for (const [re, rep] of ABBREV_MAP) {
    out = out.replace(re, rep);
  }
  return cleanSpokenText(out);
}

function escXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function cleanScriptProse(text) {
  let out = String(text || '')
    .normalize('NFC')
    .replace(/\b(?:https?:\/\/|www\.)\S+/gi, ' ')
    .replace(/\([A-Za-z0-9\s,&./?-]{3,}\)\??/g, ' ')
    .replace(/\b\d+\.\d+\.?\s+/g, ' ')
    .replace(/[•▪◦●►]/g, ' ')
    .replace(/(?:^|\n)\s*[-–—]\s+/g, '. ')
    .replace(/\s+[–—-]\s+/g, ', ')
    .replace(/[;:]+(?=\s*[.!?])/g, '')
    .replace(/\.\s*\./g, '.')
    .replace(/:\s*\./g, ': ')
    .replace(/\s+([,.!?;:])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
  if (out && !/[.!?…]$/.test(out)) out += '.';
  return out;
}

function trimAtBoundary(text, maxChars = 460) {
  const s = String(text || '').trim();
  if (s.length <= maxChars) return s;
  const sub = s.slice(0, maxChars);
  const lastPunct = Math.max(sub.lastIndexOf('.'), sub.lastIndexOf('!'), sub.lastIndexOf('?'));
  if (lastPunct >= Math.floor(maxChars * 0.55)) {
    return sub.slice(0, lastPunct + 1).trim();
  }
  const lastSpace = sub.lastIndexOf(' ');
  const cut = (lastSpace > 40 ? sub.slice(0, lastSpace) : sub).replace(/[,;:\-–—]+$/, '').trim();
  return cut ? (/[.!?…]$/.test(cut) ? cut : `${cut}.`) : s.slice(0, maxChars);
}

function shortLabel(str, maxLen = 24) {
  const s = String(str || '').normalize('NFC').replace(/^[-•–\d.)\s]+/, '').trim();
  if (s.length <= maxLen) return s;
  const sub = s.slice(0, maxLen - 1);
  const sp = sub.lastIndexOf(' ');
  return `${(sp > 8 ? sub.slice(0, sp) : sub).trim()}…`;
}

export function renderSemanticDiagramSvg(diagram, fallbackScene = {}, index = 0) {
  const type = String(diagram?.type || '').toLowerCase();
  const rawNodes = Array.isArray(diagram?.nodes) ? diagram.nodes : [];
  const cleanNodes = rawNodes
    .map((n) => ({
      label: shortLabel(typeof n === 'string' ? n : (n?.label || n?.title || ''), 20),
      sub: shortLabel(typeof n === 'string' ? '' : (n?.sub || n?.desc || ''), 26),
    }))
    .filter((n) => n.label);
  const ptsNodes = (fallbackScene?.points || []).map((p) => ({ label: shortLabel(p, 20), sub: '' })).filter((n) => n.label);
  const nodes = (cleanNodes.length ? cleanNodes : (ptsNodes.length ? ptsNodes : [
    { label: 'Ý cốt lõi 1', sub: '' },
    { label: 'Ý cốt lõi 2', sub: '' },
    { label: 'Ý cốt lõi 3', sub: '' },
  ])).slice(0, 7);
  const centerTitle = shortLabel(diagram?.center || fallbackScene?.title || `Phân cảnh ${index + 1}`, 18);
  const colors = ['#f59e0b', '#38bdf8', '#10b981', '#f97316', '#38bdf8', '#10b981', '#f59e0b'];

  if ((type === 'roadmap' || type === 'flow') && nodes.length >= 5) {
    const topNodes = nodes.slice(0, 4);
    const botNodes = nodes.slice(4);
    const topBoxes = topNodes.map((nd, i) => {
      const x = 25 + i * 190;
      const c = colors[i % colors.length];
      return `<g data-step="${Math.min(3, Math.floor(i / 2))}" data-cue="${escXml(`${nd.label} ${nd.sub}`)}"><rect x="${x}" y="85" width="166" height="92" rx="12" fill="#131822" stroke="${c}" stroke-width="2.4" data-draw="1"/><text x="${x + 83}" y="114" text-anchor="middle" fill="${c}" font-size="11.5" font-weight="800">BƯỚC 0${i + 1}</text><text x="${x + 83}" y="139" text-anchor="middle" fill="#f8fafc" font-size="14" font-weight="700">${escXml(nd.label)}</text>${nd.sub ? `<text x="${x + 83}" y="160" text-anchor="middle" fill="#94a3b8" font-size="11.5">${escXml(nd.sub)}</text>` : ''}</g>`;
    }).join('');
    const botStart = 400 - (botNodes.length * 190) / 2 + 12;
    const botBoxes = botNodes.map((nd, i) => {
      const x = botStart + i * 190;
      const num = 5 + i;
      const c = colors[(4 + i) % colors.length];
      return `<g data-step="${Math.min(3, 2 + Math.floor(i / 2))}" data-cue="${escXml(`${nd.label} ${nd.sub}`)}"><rect x="${x}" y="275" width="166" height="92" rx="12" fill="#131822" stroke="${c}" stroke-width="2.4" data-draw="1"/><text x="${x + 83}" y="304" text-anchor="middle" fill="${c}" font-size="11.5" font-weight="800">BƯỚC 0${num}</text><text x="${x + 83}" y="329" text-anchor="middle" fill="#f8fafc" font-size="14" font-weight="700">${escXml(nd.label)}</text>${nd.sub ? `<text x="${x + 83}" y="350" text-anchor="middle" fill="#94a3b8" font-size="11.5">${escXml(nd.sub)}</text>` : ''}</g>`;
    }).join('');
    const topEndX = 25 + (topNodes.length - 1) * 190 + 83;
    const botEndX = botStart + (botNodes.length - 1) * 190 + 83;
    return `<svg viewBox="0 0 800 450" xmlns="http://www.w3.org/2000/svg"><path d="M 108 131 L ${topEndX} 131" stroke="#f59e0b" stroke-width="3" fill="none" data-draw="1"/><path d="M ${topEndX} 177 L ${topEndX} 230 L ${botStart + 83} 230 L ${botStart + 83} 275" stroke="#38bdf8" stroke-width="3" stroke-dasharray="6 5" fill="none" data-draw="1"/><path d="M ${botStart + 83} 321 L ${botEndX} 321" stroke="#10b981" stroke-width="3" fill="none" data-draw="1"/>${topBoxes}${botBoxes}</svg>`;
  }

  if (type === 'hub') {
    const satCount = Math.min(6, nodes.length);
    const coords = satCount <= 4
      ? [[185, 108], [615, 108], [185, 342], [615, 342]]
      : [[155, 95], [645, 95], [130, 225], [670, 225], [155, 355], [645, 355]];
    const sats = nodes.slice(0, satCount).map((nd, i) => {
      const [sx, sy] = coords[i];
      const c = colors[i % colors.length];
      return `<g data-step="${Math.min(3, Math.floor(i / 2) + 1)}" data-cue="${escXml(`${nd.label} ${nd.sub}`)}"><line x1="400" y1="225" x2="${sx}" y2="${sy}" stroke="${c}" stroke-width="2.4" data-draw="1"/><rect x="${sx - 108}" y="${sy - 32}" width="216" height="64" rx="12" fill="#131822" stroke="${c}" stroke-width="2.2" data-draw="1"/><text x="${sx}" y="${nd.sub ? sy - 4 : sy + 5}" text-anchor="middle" fill="#f8fafc" font-size="14.5" font-weight="700">${escXml(nd.label)}</text>${nd.sub ? `<text x="${sx}" y="${sy + 18}" text-anchor="middle" fill="#94a3b8" font-size="11.5">${escXml(nd.sub)}</text>` : ''}</g>`;
    }).join('');
    return `<svg viewBox="0 0 800 450" xmlns="http://www.w3.org/2000/svg"><g data-step="0" data-cue="${escXml(centerTitle)}"><circle cx="400" cy="225" r="76" fill="#131822" stroke="#f59e0b" stroke-width="3" data-draw="1"/><text x="400" y="231" text-anchor="middle" fill="#fde68a" font-size="15" font-weight="800">${escXml(centerTitle)}</text></g>${sats}</svg>`;
  }

  if (type === 'stairs' || type === 'pyramid') {
    const items = nodes.slice(0, 3);
    const steps = items.map((nd, i) => {
      const x = 60 + i * 225;
      const y = 278 - i * 102;
      const c = ['#10b981', '#38bdf8', '#f59e0b'][i % 3];
      return `<g data-step="${i}" data-cue="${escXml(`${nd.label} ${nd.sub}`)}"><rect x="${x}" y="${y}" width="232" height="100" rx="14" fill="#131822" stroke="${c}" stroke-width="2.5" data-draw="1"/><text x="${x + 116}" y="${y + 34}" text-anchor="middle" fill="${c}" font-size="11.5" font-weight="800">TẦNG 0${i + 1}</text><text x="${x + 116}" y="${y + 60}" text-anchor="middle" fill="#f8fafc" font-size="15" font-weight="700">${escXml(nd.label)}</text>${nd.sub ? `<text x="${x + 116}" y="${y + 82}" text-anchor="middle" fill="#94a3b8" font-size="11.5">${escXml(nd.sub)}</text>` : ''}</g>`;
    }).join('');
    return `<svg viewBox="0 0 800 450" xmlns="http://www.w3.org/2000/svg"><path d="M 110 355 L 690 105" stroke="#f97316" stroke-width="3" stroke-dasharray="7 5" fill="none" data-draw="1"/>${steps}</svg>`;
  }

  if (type === 'triangle' || type === 'pillars') {
    const items = nodes.slice(0, 3);
    const coords = [[400, 82], [175, 348], [625, 348]];
    const boxes = items.map((nd, i) => {
      const [cx, cy] = coords[i];
      const c = colors[i % colors.length];
      return `<g data-step="${i}" data-cue="${escXml(`${nd.label} ${nd.sub}`)}"><rect x="${cx - 125}" y="${cy - 38}" width="250" height="76" rx="14" fill="#131822" stroke="${c}" stroke-width="2.5" data-draw="1"/><text x="${cx}" y="${cy - 8}" text-anchor="middle" fill="${c}" font-size="11.5" font-weight="800">TRỤ CỘT 0${i + 1}</text><text x="${cx}" y="${cy + 17}" text-anchor="middle" fill="#f8fafc" font-size="15" font-weight="700">${escXml(nd.label)}</text></g>`;
    }).join('');
    return `<svg viewBox="0 0 800 450" xmlns="http://www.w3.org/2000/svg"><polygon points="400,95 160,345 640,345" fill="none" stroke="#f59e0b" stroke-width="3" stroke-linejoin="round" data-draw="1"/>${boxes}<g data-step="3" data-cue="${escXml(centerTitle)}"><circle cx="400" cy="242" r="54" fill="#131822" stroke="#f97316" stroke-width="2.5" data-draw="1"/><text x="400" y="247" text-anchor="middle" fill="#fde68a" font-size="13.5" font-weight="800">${escXml(shortLabel(centerTitle, 14))}</text></g></svg>`;
  }

  if (type === 'bars') {
    const bars = nodes.slice(0, 4).map((nd, i) => {
      const y = 74 + i * 88;
      const w = 520 - i * 65;
      const c = colors[i % colors.length];
      return `<g data-step="${i}" data-cue="${escXml(`${nd.label} ${nd.sub}`)}"><rect x="90" y="${y}" width="620" height="60" rx="12" fill="rgba(19,24,34,0.75)" stroke="rgba(255,255,255,0.12)" stroke-width="1.5" data-draw="1"/><rect x="90" y="${y}" width="${w}" height="60" rx="12" fill="${c}" fill-opacity="0.24" stroke="${c}" stroke-width="2.2" data-draw="1"/><text x="114" y="${y + 28}" fill="#f8fafc" font-size="15.5" font-weight="700">${escXml(nd.label)}</text>${nd.sub ? `<text x="114" y="${y + 47}" fill="#cbd5e1" font-size="12">${escXml(nd.sub)}</text>` : ''}</g>`;
    }).join('');
    return `<svg viewBox="0 0 800 450" xmlns="http://www.w3.org/2000/svg">${bars}</svg>`;
  }

  // Default / 3-4 step horizontal or 2x2 flow
  const flowItems = nodes.slice(0, 4);
  const fCoords = flowItems.length <= 2
    ? [[210, 225], [590, 225]]
    : (flowItems.length === 3 ? [[150, 225], [400, 225], [650, 225]] : [[195, 130], [605, 130], [605, 325], [195, 325]]);
  const edges = [];
  for (let i = 0; i < fCoords.length - 1; i += 1) {
    const [x1, y1] = fCoords[i];
    const [x2, y2] = fCoords[i + 1];
    edges.push(`<path d="M ${x1} ${y1} L ${x2} ${y2}" stroke="${colors[i]}" stroke-width="3" stroke-linecap="round" fill="none" data-draw="1"/>`);
  }
  const boxes = flowItems.map((nd, i) => {
    const [cx, cy] = fCoords[i];
    const c = colors[i % colors.length];
    return `<g data-step="${i}" data-cue="${escXml(`${nd.label} ${nd.sub}`)}"><rect x="${cx - 108}" y="${cy - 48}" width="216" height="96" rx="14" fill="#131822" stroke="${c}" stroke-width="2.5" data-draw="1"/><circle cx="${cx - 76}" cy="${cy - 18}" r="13" fill="${c}" data-no-draw="1"/><text x="${cx - 76}" y="${cy - 13}" text-anchor="middle" fill="#0b0d12" font-size="12" font-weight="900">0${i + 1}</text><text x="${cx}" y="${nd.sub ? cy + 12 : cy + 20}" text-anchor="middle" fill="#f8fafc" font-size="14.5" font-weight="700">${escXml(nd.label)}</text>${nd.sub ? `<text x="${cx}" y="${cy + 34}" text-anchor="middle" fill="#94a3b8" font-size="11.5">${escXml(nd.sub)}</text>` : ''}</g>`;
  });
  return `<svg viewBox="0 0 800 450" xmlns="http://www.w3.org/2000/svg">${edges.join('')}${boxes.join('')}</svg>`;
}

export function generateLocalAnimatedSvg(scene, index = 0) {
  if (scene?.diagram && Array.isArray(scene.diagram.nodes) && scene.diagram.nodes.length) {
    return renderSemanticDiagramSvg(scene.diagram, scene, index);
  }
  const title = shortLabel(scene?.title || `Phân cảnh ${index + 1}`, 30);
  const rawPts = (scene?.points || []).map((p) => shortLabel(p, 26)).filter(Boolean);
  const pts = rawPts.length ? rawPts.slice(0, 4) : ['Ý cốt lõi 1', 'Ý cốt lõi 2', 'Ý cốt lõi 3'];
  const variant = Math.abs(Number(index || 0)) % 4;

  if (variant === 0) {
    const coords = pts.length <= 2
      ? [[210, 225], [590, 225]]
      : (pts.length === 3 ? [[150, 225], [400, 225], [650, 225]] : [[195, 130], [605, 130], [605, 325], [195, 325]]);
    const colors = ['#f59e0b', '#38bdf8', '#10b981', '#f97316'];
    const edges = [];
    for (let i = 0; i < coords.length - 1; i += 1) {
      const [x1, y1] = coords[i];
      const [x2, y2] = coords[i + 1];
      edges.push(`<path d="M ${x1} ${y1} L ${x2} ${y2}" stroke="${colors[i]}" stroke-width="3" stroke-linecap="round" fill="none" data-draw="1"/>`);
    }
    const nodes = pts.map((p, i) => {
      const [cx, cy] = coords[i];
      const c = colors[i % colors.length];
      const words = String(p || '').split(/\s+/).filter(Boolean);
      const mid = Math.ceil(words.length / 2);
      const l1 = shortLabel(words.slice(0, mid).join(' '), 18);
      const l2 = words.length > 2 ? shortLabel(words.slice(mid).join(' '), 18) : '';
      const txtEl = l2
        ? `<text x="${cx}" y="${cy + 8}" text-anchor="middle" fill="#f8fafc" font-size="14.5" font-weight="700"><tspan x="${cx}" dy="0">${escXml(l1)}</tspan><tspan x="${cx}" dy="19">${escXml(l2)}</tspan></text>`
        : `<text x="${cx}" y="${cy + 20}" text-anchor="middle" fill="#f8fafc" font-size="15" font-weight="700">${escXml(shortLabel(p, 19))}</text>`;
      return `<g data-step="${i}"><rect x="${cx - 108}" y="${cy - 48}" width="216" height="96" rx="14" fill="#131822" stroke="${c}" stroke-width="2.5" data-draw="1"/><circle cx="${cx - 76}" cy="${cy - 18}" r="13" fill="${c}" data-no-draw="1"/><text x="${cx - 76}" y="${cy - 13}" text-anchor="middle" fill="#0b0d12" font-size="12" font-weight="900">0${i + 1}</text>${txtEl}</g>`;
    });
    return `<svg viewBox="0 0 800 450" xmlns="http://www.w3.org/2000/svg">${edges.join('')}${nodes.join('')}</svg>`;
  }

  if (variant === 1) {
    const colors = ['#f59e0b', '#38bdf8', '#10b981'];
    const tiers = pts.slice(0, 3).map((p, i) => {
      const inset = i * 70;
      const y = 65 + i * 118;
      const c = colors[i % colors.length];
      return `<g data-step="${i}"><polygon points="${90 + inset},${y} ${710 - inset},${y} ${655 - inset},${y + 88} ${145 + inset},${y + 88}" fill="rgba(19,24,34,0.88)" stroke="${c}" stroke-width="2.6" data-draw="1"/><text x="400" y="${y + 34}" text-anchor="middle" fill="${c}" font-size="12" font-weight="800">TẦNG 0${i + 1}</text><text x="400" y="${y + 62}" text-anchor="middle" fill="#f8fafc" font-size="17" font-weight="700">${escXml(p)}</text></g>`;
    });
    return `<svg viewBox="0 0 800 450" xmlns="http://www.w3.org/2000/svg">${tiers.join('')}<g data-step="3"><path d="M 400 153 L 400 183 M 400 271 L 400 301" stroke="#f97316" stroke-width="3" fill="none" data-draw="1"/></g></svg>`;
  }

  if (variant === 2) {
    const colors = ['#38bdf8', '#10b981', '#f97316'];
    const satCoords = [[400, 74], [190, 366], [610, 366]];
    const sats = pts.slice(0, 3).map((p, i) => {
      const [sx, sy] = satCoords[i];
      const c = colors[i % colors.length];
      return `<g data-step="${i + 1}"><line x1="400" y1="225" x2="${sx}" y2="${sy}" stroke="${c}" stroke-width="2.8" data-draw="1"/><rect x="${sx - 125}" y="${sy - 32}" width="250" height="64" rx="14" fill="#131822" stroke="${c}" stroke-width="2.4" data-draw="1"/><text x="${sx}" y="${sy + 6}" text-anchor="middle" fill="#f8fafc" font-size="16" font-weight="700">${escXml(p)}</text></g>`;
    });
    return `<svg viewBox="0 0 800 450" xmlns="http://www.w3.org/2000/svg"><g data-step="0"><circle cx="400" cy="225" r="76" fill="#131822" stroke="#f59e0b" stroke-width="3" data-draw="1"/><text x="400" y="231" text-anchor="middle" fill="#fde68a" font-size="15" font-weight="800">${escXml(shortLabel(title, 18))}</text></g>${sats.join('')}</svg>`;
  }

  // Variant 3: Horizontal Progress Bars / Comparison Chart
  const barColors = ['#10b981', '#38bdf8', '#f59e0b', '#f97316'];
  const bars = pts.slice(0, 4).map((p, i) => {
    const y = 78 + i * 88;
    const w = 520 - i * 70;
    const c = barColors[i % barColors.length];
    return `<g data-step="${i}"><rect x="90" y="${y}" width="620" height="58" rx="12" fill="rgba(19,24,34,0.75)" stroke="rgba(255,255,255,0.12)" stroke-width="1.5" data-draw="1"/><rect x="90" y="${y}" width="${w}" height="58" rx="12" fill="${c}" fill-opacity="0.24" stroke="${c}" stroke-width="2.2" data-draw="1"/><text x="114" y="${y + 35}" fill="#f8fafc" font-size="16" font-weight="700">${escXml(p)}</text></g>`;
  });
  return `<svg viewBox="0 0 800 450" xmlns="http://www.w3.org/2000/svg">${bars.join('')}</svg>`;
}

function parseJsonLoose(rawText) {
  const cleaned = String(rawText || '')
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  if (!cleaned) return null;
  try {
    return JSON.parse(cleaned);
  } catch {
    const first = cleaned.indexOf('{');
    const last = cleaned.lastIndexOf('}');
    if (first >= 0 && last > first) {
      return JSON.parse(cleaned.slice(first, last + 1));
    }
    throw new Error('Invalid JSON from LLM');
  }
}

async function callGeminiJson(apiKey, prompt) {
  const key = String(apiKey || '').trim();
  if (!key || !key.startsWith('AIza')) return null;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(key)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.5,
        responseMimeType: 'application/json',
      },
    }),
    signal: AbortSignal.timeout(45000),
  });
  if (!res.ok) return null;
  const data = await res.json().catch(() => null);
  const txt = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  if (!txt) return null;
  return parseJsonLoose(txt);
}

async function callOpenAiCompatibleJson(cfg, prompt) {
  const groqKey = String(cfg?.groqKey || process.env.GROQ_API_KEY || '').trim();
  const openaiKey = String(cfg?.openaiKey || '').trim();
  const useGroq = Boolean(groqKey);
  const apiKey = useGroq ? groqKey : openaiKey;
  if (!apiKey) return null;

  const url = useGroq
    ? 'https://api.groq.com/openai/v1/chat/completions'
    : `${String(cfg?.openaiBaseUrl || 'https://api.openai.com/v1').trim().replace(/\/+$/, '')}/chat/completions`;
  const model = useGroq ? 'llama-3.3-70b-versatile' : 'gpt-4o-mini';

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      temperature: 0.5,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: 'Bạn là Đạo diễn Video Essay tiếng Việt. Luôn trả về duy nhất JSON hợp lệ.' },
        { role: 'user', content: prompt },
      ],
    }),
    signal: AbortSignal.timeout(45000),
  });
  if (!res.ok) return null;
  const data = await res.json().catch(() => null);
  const txt = data?.choices?.[0]?.message?.content || '';
  if (!txt) return null;
  return parseJsonLoose(txt);
}

async function callAnyLlmJson(cfg, prompt) {
  const gemKey = String(cfg?.geminiKey || process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '').trim();
  if (gemKey && gemKey.startsWith('AIza')) {
    try {
      const gem = await callGeminiJson(gemKey, prompt);
      if (gem) return gem;
    } catch { /* fall through */ }
  }
  try {
    return await callOpenAiCompatibleJson(cfg, prompt);
  } catch {
    return null;
  }
}

const DIVERSE_TEMPLATES = [
  'chapter-hook',
  'svg-flowchart',
  'documentary-stage',
  'illustrated-paper',
  'timeline-chronicle',
  'split-compare',
  'data-story',
  'spatial-flow',
  'tech-blueprint',
  'quote-cinema',
];

function pickSmartTemplate(scene, idx, total) {
  const text = `${scene?.title || ''} ${(scene?.points || []).join(' ')} ${scene?.script || ''}`.toLowerCase();
  if (idx === 0) return /review|phim|điện ảnh|nhân vật|bộ phim/.test(text) ? 'movie-review-cinema' : 'chapter-hook';
  if (total > 1 && idx === total - 1) return 'quote-cinema';
  if (/review|phim|điện ảnh|nhân vật|kịch tính|rạp/.test(text)) return 'movie-review-cinema';
  if (/bán hàng|sale|ưu đãi|affiliate|chốt đơn|giảm giá|mua ngay/.test(text)) return 'affiliate-promo';
  if (/không gian|3d|spatial|kiến trúc|mô phỏng/.test(text)) return 'spatial-flow';
  if (/pixel|game|retro|arcade|level|điểm số/.test(text)) return 'pixel-arcade';
  if (/quy trình|bước|sơ đồ|chuỗi|giai đoạn|luồng/.test(text)) return 'svg-flowchart';
  if (/số liệu|%|thống kê|dữ liệu|tăng trưởng|tỷ lệ|doanh thu/.test(text)) return 'data-story';
  if (/lịch sử|năm |thế kỷ|thời kỳ|cột mốc|triều đại/.test(text)) return 'timeline-chronicle';
  if (/so sánh|khác biệt|trước|sau|ưu điểm|nhược điểm|đối chiếu/.test(text)) return 'split-compare';
  if (/công nghệ|hệ thống|kỹ thuật|ai|mạng|phần mềm/.test(text)) return 'tech-blueprint';
  const fallbackPool = ['documentary-stage', 'illustrated-paper', 'spatial-flow', 'data-story', 'timeline-chronicle', 'split-compare'];
  return fallbackPool[idx % fallbackPool.length];
}

function isBoilerplateSlide(s) {
  const t = String(s?.title || '').trim();
  const pts = (s?.points || []).filter((p) => String(p || '').trim().length > 0);
  const scr = String(s?.script || '').replace(/\b(?:https?:\/\/|www\.)\S+/gi, '').trim();
  if (/^(nội dung(\s*\d+)?|mục lục|agenda|outline|contents?|tài liệu tham khảo|thank you|cảm ơn|kết thúc)$/i.test(t) && scr.length < 180) {
    return true;
  }
  if (/university|college|@|\.edu\.vn|www\./i.test(pts.join(' ')) && scr.length < 220) {
    return true;
  }
  if (t.length < 15 && pts.length === 0 && scr.length < 30) return true;
  return false;
}

function cleanPointLabel(p) {
  const s = String(p || '')
    .normalize('NFC')
    .replace(/^\d+(?:\.\d+)*[.)\s]+/, '')
    .replace(/^(?:bước|chương|phần)\s*\d+\s*[:.-]?\s*/i, '')
    .replace(/[:;]+$/, '')
    .trim();
  return shortLabel(expandAbbreviations(s), 48);
}

function localRewriteProject(state, requestedCount = 0) {
  const srcScenes = Array.isArray(state.scenes) ? state.scenes : [];
  const nonEmpty = srcScenes.filter((s) => (s.title || '').trim() || (s.script || '').trim() || (s.points || []).length);
  const contentOnly = nonEmpty.filter((s) => !isBoilerplateSlide(s));
  const usable = contentOnly.length >= 4 ? contentOnly : nonEmpty;
  const rawBase = usable.length ? usable : [{ number: 1, title: state.title || 'Chủ đề chính', points: ['Điểm nhấn cốt lõi'], script: state.sourceText?.slice(0, 400) || '' }];

  const titleCounts = new Map();
  for (const s of rawBase) {
    const tLow = String(s.title || '').normalize('NFC').trim().toLowerCase();
    if (tLow) titleCounts.set(tLow, (titleCounts.get(tLow) || 0) + 1);
  }
  const repThreshold = Math.max(3, Math.floor(rawBase.length * 0.3));
  const repeatedTitles = new Set([...titleCounts.entries()].filter(([, cnt]) => cnt >= repThreshold).map(([k]) => k));

  const base = rawBase.map((s) => {
    const tNorm = String(s.title || '').normalize('NFC').trim();
    const tLow = tNorm.toLowerCase();
    const pts = (s.points || []).map((p) => String(p || '').normalize('NFC').trim()).filter(Boolean);
    let nextTitle = tNorm;
    let nextPts = pts;
    let nextScript = String(s.script || '').normalize('NFC');
    if (repeatedTitles.has(tLow) && pts.length > 0) {
      nextTitle = pts[0];
      nextPts = pts.slice(1);
      if (nextScript.toLowerCase().startsWith(tLow)) {
        nextScript = nextScript.slice(tNorm.length).replace(/^[.\s:;–-]+/, '').trim();
      }
    }
    return { ...s, title: nextTitle, points: nextPts, script: nextScript };
  });

  const targetCount = requestedCount > 0 ? requestedCount : (base.length > 12 ? 10 : base.length);
  let grouped = base;
  if (base.length > targetCount) {
    grouped = [];
    for (let i = 0; i < targetCount; i += 1) {
      const startIdx = Math.floor((i * base.length) / targetCount);
      const endIdx = Math.floor(((i + 1) * base.length) / targetCount);
      const slice = base.slice(startIdx, Math.max(startIdx + 1, endIdx));
      const pts = slice.flatMap((x) => x.points || []).map(cleanPointLabel).filter(Boolean).slice(0, 3);
      const script = slice.map((x) => x.script || x.title || '').filter(Boolean).join('. ');
      grouped.push({
        title: shortLabel(slice[0].title || `Phần ${grouped.length + 1}`, 56),
        points: pts.length ? pts : [shortLabel(slice[0].title || 'Nội dung trọng tâm', 48)],
        script: trimAtBoundary(cleanScriptProse(expandAbbreviations(script)), 440),
      });
    }
  }

  return grouped.map((s, idx) => {
    const isFirst = idx === 0;
    const isLast = idx === grouped.length - 1 && grouped.length > 1;
    const tpl = isFirst
      ? 'chapter-hook'
      : (isLast ? 'quote-cinema' : DIVERSE_TEMPLATES[(idx % (DIVERSE_TEMPLATES.length - 2)) + 1]);
    const cleanPts = (s.points || []).map(cleanPointLabel).filter(Boolean).slice(0, tpl === 'split-compare' ? 4 : 3);
    let rawScript = cleanScriptProse(expandAbbreviations(s.script || `${s.title}. ${cleanPts.join('. ')}.`));
    if (isFirst && !/^(chào|hãy|có bao giờ|trong|nhiều người)/i.test(rawScript)) {
      rawScript = `Trong bài hôm nay, chúng ta sẽ cùng nắm trọn những điểm cốt lõi nhất. ${rawScript}`;
    } else if (isLast && !/^(cuối cùng|tóm lại|kết lại|như vậy)/i.test(rawScript)) {
      rawScript = `Cuối cùng, hãy cùng nhìn lại thông điệp quan trọng nhất: ${rawScript.charAt(0).toLowerCase()}${rawScript.slice(1)}`;
    }
    rawScript = trimAtBoundary(rawScript, 440);
    const needSvg = ['svg-flowchart', 'documentary-stage'].includes(tpl) && !s.svgVisual;
    return {
      ...s,
      number: idx + 1,
      title: shortLabel(expandAbbreviations(s.title || `Phân cảnh ${idx + 1}`), 62),
      points: cleanPts.length ? cleanPts : ['Nội dung trọng tâm'],
      script: rawScript,
      template: tpl,
      svgVisual: s.svgVisual || (needSvg ? generateLocalAnimatedSvg({ title: s.title, points: cleanPts }, idx) : ''),
    };
  });
}

const GENRE_PROFILES = {
  youtube_pro: {
    label: 'YouTube Giữ Chân (HyperFrames + Edit Kit)',
    templates: ['strike-replace', 'step-roadmap', 'versus-bars', 'metric-gauge', 'chat-mockup', 'documentary-stage', 'quote-cinema'],
    recommendedVoiceId: 'nam_youtube',
    recommendedBgm: 'documentary_warm',
    defaultAspect: '16:9',
    acts: [
      { title: 'Đừng Làm Theo Cách Cũ', pts: ['Cách làm cũ tốn công nhưng rời rạc', 'Đi từ câu hỏi đúng sẽ nhanh gấp bội', 'Bí quyết nằm ở quy trình 3 bước'], scriptPrefix: 'Đa số mọi người thường làm ngược ngay từ đầu… nhưng thực tế hoàn toàn khác.' },
      { title: 'Lộ Trình Thực Thi', pts: ['Xác định mục tiêu', 'Chọn công cụ đúng', 'Kiểm tra kết quả'], scriptPrefix: 'Vì vậy, bạn chỉ cần đi đúng ba chặng sau.' },
      { title: 'So Sánh Hiệu Quả Thực Tế', pts: ['Cách cũ mất 120 phút thủ công', 'Cách mới chỉ mất 15 phút tự động', 'Tiết kiệm gần 8 lần thời gian'], scriptPrefix: 'Hãy nhìn vào sự chênh lệch thực tế này.' },
      { title: 'Điểm Chốt Trọng Tâm', pts: ['Giữ nhịp gọn mỗi 30 giây', 'Ưu tiên hình ảnh thay cho chữ dài', 'Bắt đầu thử ngay hôm nay'], scriptPrefix: 'Và điều quan trọng nhất bạn cần nhớ là hành động ngay trên dự án đầu tiên.' },
    ],
  },
  toan_bo_lich_su: {
    label: 'Toàn Bộ Lịch Sử (Giấy nhăn · Vàng · Đỏ)',
    templates: ['paper-stat-callout', 'paper-monochrome-map', 'paper-quote-strip', 'paper-archival-photo'],
    recommendedVoiceId: 'lich_su_tram',
    recommendedBgm: 'cinematic_history',
    defaultAspect: '16:9',
    acts: [
      { title: 'Điểm Khởi Đầu Bất Ngờ', pts: ['Con số hoặc mốc thời gian gây chú ý', 'Bối cảnh lịch sử cô đọng'], scriptPrefix: 'Mọi chuyện bắt đầu từ một quyết định tưởng như nhỏ bé, nhưng lại thay đổi cả cục diện.' },
      { title: 'Bản Đồ Cục Diện', pts: ['Tương quan hai phe đối đầu', 'Bước ngoặt địa lý then chốt'], scriptPrefix: 'Hãy nhìn lên bản đồ để thấy rõ thế trận bị chia cắt ngay từ những ngày đầu tiên.' },
      { title: 'Lời Nói Trong Tâm Bão', pts: ['Trích dẫn đắt giá của nhân vật', 'Sức ép thực tế ngoài mặt trận'], scriptPrefix: 'Giữa thời khắc căng thẳng nhất, chính người trong cuộc đã thốt lên một câu nói đi vào lịch sử.' },
      { title: 'Cái Giá Phải Trả', pts: ['Con số thiệt hại biết nói', 'Dấu ấn còn mãi đến hôm nay'], scriptPrefix: 'Khi nhìn lại toàn bộ con số cuối cùng, ta mới thấy hết sức nặng thật sự của biến cố ấy.' },
    ],
  },
  history: {
    label: 'Lịch Sử / Kể Chuyện',
    templates: ['chapter-hook', 'illustrated-paper', 'timeline-chronicle', 'documentary-stage', 'svg-flowchart', 'split-compare', 'quote-cinema'],
    recommendedVoiceId: 'lich_su_tram',
    recommendedBgm: 'cinematic_history',
    defaultAspect: '16:9',
    acts: [
      { title: 'Bối cảnh khởi nguồn', pts: ['Thời điểm lịch sử then chốt', 'Bức tranh toàn cảnh trước biến cố'], scriptPrefix: 'Câu chuyện bắt đầu vào một thời khắc đầy biến động, khi mọi thứ tưởng chừng như đã an bài.' },
      { title: 'Nhân vật & Khát vọng', pts: ['Bước ngoặt của người đứng đầu', 'Áp lực từ bốn phía'], scriptPrefix: 'Giữa muôn vàn thử thách, một quyết định táo bạo đã được đưa ra và thay đổi hoàn toàn cục diện.' },
      { title: 'Diễn biến bước ngoặt', pts: ['Chiến lược xoay chuyển thế cờ', 'Khoảnh khắc quyết định thắng bại'], scriptPrefix: 'Khi thời cơ chín muồi, từng bước tính toán chuẩn xác bắt đầu phát huy sức mạnh bất ngờ.' },
      { title: 'Đối chiếu lực lượng', pts: ['Tương quan hai phe đối đầu', 'Lợi thế chiến lược tạo khác biệt'], scriptPrefix: 'Nhìn lại tương quan khi ấy, ít ai ngờ rằng yếu tố tưởng nhỏ bé lại trở thành chìa khóa then chốt.' },
      { title: 'Cao trào lịch sử', pts: ['Bước ngoặt không thể đảo ngược', 'Dấu ấn vang dội nhiều thế kỷ'], scriptPrefix: 'Và rồi khoảnh khắc lịch sử ấy đã khắc sâu vào ký ức dân tộc như một bản hùng ca bất diệt.' },
      { title: 'Giá trị đọng lại', pts: ['Bài học vượt thời gian', 'Di sản còn mãi đến hôm nay'], scriptPrefix: 'Hàng trăm năm trôi qua, câu chuyện ấy vẫn nhắc chúng ta về giá trị của bản lĩnh và tầm nhìn.' },
    ],
  },
  promo: {
    label: 'Giới Thiệu / Thương Hiệu',
    templates: ['chapter-hook', 'spatial-flow', 'affiliate-promo', 'data-story', 'split-compare', 'product-showcase', 'quote-cinema'],
    recommendedVoiceId: 'nam_mc',
    recommendedBgm: 'corporate_luxury',
    defaultAspect: '16:9',
    acts: [
      { title: 'Vấn đề khách hàng gặp phải', pts: ['Nỗi đau phổ biến mỗi ngày', 'Giải pháp cũ tốn thời gian'], scriptPrefix: 'Bạn có đang mất quá nhiều thời gian cho những công việc lặp đi lặp lại mà kết quả lại chưa như ý?' },
      { title: 'Giải pháp đột phá', pts: ['Thiết kế tinh gọn, dễ dùng ngay', 'Tối ưu trải nghiệm từ phút đầu'], scriptPrefix: 'Đó chính là lý do giải pháp này ra đời, giúp bạn giải quyết trọn vẹn bài toán chỉ trong vài thao tác.' },
      { title: '3 Điểm khác biệt cốt lõi', pts: ['Chất lượng kiểm chứng thực tế', 'Tiết kiệm chi phí & công sức'], scriptPrefix: 'Điểm làm nên sự khác biệt nằm ở sự chỉn chu trong từng chi tiết và hiệu quả nhìn thấy ngay.' },
      { title: 'Con số biết nói', pts: ['Tăng tốc độ gấp nhiều lần', 'Hài lòng từ hàng nghìn người dùng'], scriptPrefix: 'Những con số thực tế đã chứng minh mức độ tin cậy và tốc độ vượt trội mà sản phẩm mang lại.' },
      { title: 'So sánh trước & sau', pts: ['Trước: rời rạc, mất công', 'Sau: đồng bộ, chuyên nghiệp'], scriptPrefix: 'Sự thay đổi rõ rệt nhất chính là cảm giác nhẹ nhàng và chủ động hơn hẳn ngay từ lần đầu sử dụng.' },
      { title: 'Lời mời trải nghiệm', pts: ['Bắt đầu ngay hôm nay', 'Ưu đãi dành riêng cho bạn'], scriptPrefix: 'Đừng chờ đợi thêm nữa, hãy trải nghiệm ngay hôm nay để tự mình cảm nhận sự khác biệt.' },
    ],
  },
  review: {
    label: 'Review Phim / Phân Tích',
    templates: ['movie-review-cinema', 'chapter-hook', 'split-compare', 'documentary-stage', 'timeline-chronicle', 'quote-cinema'],
    recommendedVoiceId: 'review_phim_nam',
    recommendedBgm: 'documentary_warm',
    defaultAspect: '16:9',
    acts: [
      { title: 'Mở màn gây tò mò', pts: ['Cảnh mở đầu đầy ẩn ý', 'Câu hỏi lớn kéo người xem'], scriptPrefix: 'Ngay từ những giây đầu tiên, tác phẩm đã đặt người xem vào một tình huống không thể rời mắt.' },
      { title: 'Thiết lập nhân vật', pts: ['Quá khứ bí ẩn chưa lộ diện', 'Động cơ thực sự phía sau'], scriptPrefix: 'Đằng sau vẻ ngoài bình lặng của nhân vật chính là cả một câu chuyện quá khứ đầy vết xước.' },
      { title: 'Cú lật kèo bất ngờ', pts: ['Chi tiết nhỏ hóa ra manh mối lớn', 'Thay đổi toàn bộ góc nhìn'], scriptPrefix: 'Khoan đã! Chi tiết tưởng như vô tình ở đầu phim hóa ra lại là mảnh ghép lật ngược tất cả.' },
      { title: 'Xung đột lên đỉnh điểm', pts: ['Lựa chọn sinh tử đầy giằng xé', 'Nhịp phim dồn dập nghẹt thở'], scriptPrefix: 'Khi mọi bí mật bị phơi bày, nhân vật buộc phải đối mặt với lựa chọn khó khăn nhất cuộc đời.' },
      { title: 'Thông điệp đằng sau', pts: ['Ý nghĩa ẩn dụ tinh tế', 'Vì sao tác phẩm đáng xem lại'], scriptPrefix: 'Khép lại bộ phim không chỉ là cảm xúc vỡ òa, mà còn là dư âm khiến ta suy ngẫm rất lâu.' },
    ],
  },
  shorts: {
    label: 'TikTok / Shorts 9:16',
    templates: ['kinetic-shorts', 'affiliate-promo', 'data-story', 'movie-review-cinema', 'quote-cinema'],
    recommendedVoiceId: 'nu_shorts',
    recommendedBgm: 'tech_pulse',
    defaultAspect: '9:16',
    acts: [
      { title: 'Dừng lại 3 giây!', pts: ['Sự thật ít ai nói cho bạn biết', 'Đừng bỏ qua mẹo này'], scriptPrefix: 'Khoan đã! Bạn có biết chỉ một thay đổi nhỏ này có thể tạo ra khác biệt gấp đôi không?' },
      { title: 'Sai lầm thường gặp', pts: ['Cách làm cũ khiến bạn mất thời gian', 'Hiệu quả thấp dù làm rất nhiều'], scriptPrefix: 'Phần lớn mọi người đều mắc phải cùng một sai lầm ngay từ bước đầu tiên mà không hề hay biết.' },
      { title: 'Bí quyết áp dụng ngay', pts: ['Gọn nhẹ chỉ trong 3 bước', 'Ai cũng làm được ngay lập tức'], scriptPrefix: 'Thay vào đó, hãy thử áp dụng ngay cách làm cực kỳ đơn giản nhưng hiệu quả bất ngờ này.' },
      { title: 'Kết quả thực tế', pts: ['Nhanh hơn rõ rệt', 'Lưu lại dùng khi cần'], scriptPrefix: 'Hãy lưu lại video này để áp dụng ngay và xem kết quả thay đổi ngoạn mục ra sao nhé!' },
    ],
  },
  tech: {
    label: 'Công Nghệ / 3D / Pixel',
    templates: ['spatial-flow', 'tech-blueprint', 'svg-flowchart', 'pixel-arcade', 'data-story', 'quote-cinema'],
    recommendedVoiceId: 'nam_youtube',
    recommendedBgm: 'tech_pulse',
    defaultAspect: '16:9',
    acts: [
      { title: 'Kỷ nguyên công nghệ mới', pts: ['Xu hướng đang thay đổi cuộc chơi', 'Tốc độ phát triển vượt bậc'], scriptPrefix: 'Chúng ta đang chứng kiến một bước nhảy vọt làm thay đổi hoàn toàn cách con người làm việc và sáng tạo.' },
      { title: 'Kiến trúc & Cơ chế hoạt động', pts: ['Luồng xử lý thông minh', 'Tự động hóa từng mắt xích'], scriptPrefix: 'Bên trong hệ thống này là một kiến trúc tinh gọn giúp xử lý hàng loạt tác vụ phức tạp chỉ trong tích tắc.' },
      { title: 'Ứng dụng thực tiễn', pts: ['Triển khai nhanh trong thực tế', 'Tối ưu hiệu suất vượt trội'], scriptPrefix: 'Từ ý tưởng ban đầu cho đến sản phẩm hoàn chỉnh, mọi khâu giờ đây được kết nối mượt mà hơn bao giờ hết.' },
      { title: 'Tương lai phía trước', pts: ['Cơ hội cho người đi đầu', 'Bắt nhịp ngay hôm nay'], scriptPrefix: 'Những người nắm bắt công nghệ sớm sẽ luôn là những người dẫn đầu trong làn sóng chuyển đổi tiếp theo.' },
    ],
  },
  essay: {
    label: 'Video Essay (Vox)',
    templates: ['chapter-hook', 'documentary-stage', 'svg-flowchart', 'data-story', 'timeline-chronicle', 'split-compare', 'quote-cinema'],
    recommendedVoiceId: 'nam_youtube',
    recommendedBgm: 'documentary_warm',
    defaultAspect: '16:9',
    acts: [
      { title: 'Câu hỏi mở màn', pts: ['Điều tưởng quen thuộc lại ẩn chứa bí mật', 'Góc nhìn mới ít ai để ý'], scriptPrefix: 'Có bao giờ bạn dừng lại tự hỏi vì sao một điều tưởng chừng hiển nhiên lại vận hành theo cách như vậy?' },
      { title: 'Bóc tách bản chất', pts: ['Ba yếu tố cốt lõi phía sau', 'Chuỗi nhân quả liên kết chặt chẽ'], scriptPrefix: 'Để hiểu rõ câu chuyện này, chúng ta cần lùi lại một bước và nhìn vào cấu trúc vận hành bên dưới.' },
      { title: 'Bằng chứng & Góc nhìn', pts: ['Dữ liệu thực tế minh họa rõ nét', 'So sánh hai chiều đa diện'], scriptPrefix: 'Khi đặt các dữ kiện cạnh nhau, bức tranh toàn cảnh bỗng trở nên sáng tỏ đến bất ngờ.' },
      { title: 'Thông điệp đọng lại', pts: ['Thay đổi cách nhìn nhận vấn đề', 'Bước đi tiếp theo dành cho bạn'], scriptPrefix: 'Cuối cùng, điều giá trị nhất không nằm ở câu trả lời có sẵn, mà ở cách chúng ta đặt câu hỏi đúng.' },
    ],
  },
};

function detectGenre(text = '', explicitGenre = '') {
  const g = String(explicitGenre || '').toLowerCase().trim();
  if (g && GENRE_PROFILES[g]) return g;
  const low = String(text || '').toLowerCase();
  if (/lịch sử|triều đại|trận |chiến thắng|vua |anh hùng|thế kỷ|cổ đại/.test(low)) return 'history';
  if (/giới thiệu|sản phẩm|thương hiệu|dịch vụ|công ty|bán hàng|ưu đãi|affiliate|quán |shop/.test(low)) return 'promo';
  if (/review|phim|điện ảnh|nhân vật|kịch bản phim|tóm tắt phim/.test(low)) return 'review';
  if (/tiktok|shorts|reels|9:16|viral/.test(low)) return 'shorts';
  if (/công nghệ|3d|spatial|pixel|game|ai |phần mềm|hệ thống|kỹ thuật/.test(low)) return 'tech';
  return 'essay';
}

function buildScenesFromPrompt(rawPrompt, genreKey, requestedCount = 8) {
  const profile = GENRE_PROFILES[genreKey] || GENRE_PROFILES.essay;
  const count = Math.max(4, Math.min(12, Number(requestedCount || 8)));
  const cleanPrompt = expandAbbreviations(String(rawPrompt || '').trim());
  const rawLines = cleanPrompt
    .split(/[\r\n;]+|(?:\s*[-•]\s+)/)
    .map((l) => l.replace(/^\d+[.)]\s*/, '').trim())
    .filter((l) => l.length >= 4);

  const mainTopic = shortLabel(rawLines[0] || cleanPrompt || profile.label, 58);
  const customClauses = rawLines.length > 1
    ? rawLines.slice(1)
    : cleanPrompt.split(/[,.;]/).map((s) => s.trim()).filter((s) => s.length >= 6);

  const scenes = [];
  for (let i = 0; i < count; i += 1) {
    const isFirst = i === 0;
    const isLast = i === count - 1;
    const pool = profile.templates;
    const tpl = isFirst
      ? pool[0]
      : (isLast ? pool[pool.length - 1] : pool[1 + ((i - 1) % Math.max(1, pool.length - 2))]);
    const act = profile.acts[Math.min(profile.acts.length - 1, Math.floor((i / Math.max(1, count - 1)) * (profile.acts.length - 1)))];
    const clause = customClauses[i] || customClauses[i % Math.max(1, customClauses.length)] || '';

    const title = isFirst
      ? mainTopic
      : shortLabel(clause || act.title, 54);
    const pts = [
      clause ? shortLabel(clause, 52) : act.pts[0],
      act.pts[1] || `Điểm nhấn ${mainTopic}`,
    ].filter(Boolean).slice(0, 3);
    const script = isFirst
      ? `${act.scriptPrefix} Hôm nay, chúng ta sẽ cùng khám phá trọn vẹn câu chuyện về ${mainTopic}.`
      : (clause
        ? `${act.scriptPrefix} Cụ thể hơn, ${clause.charAt(0).toLowerCase()}${clause.slice(1)}.`
        : `${act.scriptPrefix} Đây là một mắt xích quan trọng khi tìm hiểu về ${mainTopic}.`);

    const needSvg = ['svg-flowchart', 'documentary-stage'].includes(tpl);
    scenes.push({
      number: i + 1,
      title,
      points: pts,
      script: expandAbbreviations(script),
      template: tpl,
      layoutVariant: i % 4,
      transition: 'default',
      svgVisual: needSvg ? generateLocalAnimatedSvg({ title, points: pts }, i) : '',
      htmlSlide: '',
      imagePath: '',
      recordingPath: '',
      audioDuration: 0,
    });
  }
  return { title: mainTopic, scenes };
}

function buildDirectorPrompt({ title = '', targetCount = 8, genreLabel = 'Video Essay (Vox)', aspectRatio = '16:9', templates = DIVERSE_TEMPLATES, instruction = '', rawContext = '' }) {
  const ctxBlock = rawContext ? `\nTài liệu nguồn (${title || 'Bài giảng'}):\n${rawContext}` : '';
  const reqLine = instruction ? `\nYêu cầu thêm từ người dùng: ${instruction}` : '';
  return `Bạn là Đạo diễn Video Essay & Thiết kế Chuyển động (phong cách Vox / Kurzgesagt / Lịch Sử Ngoại Truyện).
KHÔNG làm slide PowerPoint! Hãy hiểu sâu bản chất tài liệu nguồn rồi biên tập thành đúng ${targetCount} phân cảnh Video Essay 3 hồi (${genreLabel}, khung hình ${aspectRatio}) sao cho người xem hiểu nhanh gấp 5 lần và dễ nhớ hơn hẳn việc đọc slide.${reqLine}

QUY TẮC BẮT BUỘC:
1. BỎ QUA HOÀN TOÀN rác slide: bỏ qua slide bìa/mục lục ("NỘI DUNG", "MỤC LỤC"), tên tác giả, tên trường, URL/website, email, tiêu đề lặp đầu trang và ghi chú tiếng Anh trong ngoặc.
2. BÁM SÁT NỘI DUNG & VÍ DỤ THẬT: giữ chính xác các bước, mô hình, khái niệm và ví dụ thực tế trong tài liệu gốc; gộp các slide rời rạc thành mạch kể chuyện logic (Hồi 1: Hook gợi tò mò + bản đồ tổng quan → Hồi 2: Giải thích rõ từng bước/khái niệm kèm ví dụ cụ thể → Hồi 3: Thông điệp kết đọng lại).
3. TÁCH BẠCH THỊ GIÁC & LỜI THOẠI (KHÔNG lặp lại chữ):
   - "title": Tiêu đề tiếng Việt tự nhiên, sắc bén (4–8 từ, viết hoa chữ cái đầu, KHÔNG viết HOA TOÀN BỘ).
   - "points": 2–3 ý thật gọn (≤ 46 ký tự/ý) tóm tắt ý nghĩa/ứng dụng.
   - "diagram": Với các cảnh giải thích quy trình/khái niệm/tiêu chí/cấu trúc (đặc biệt \`svg-flowchart\`, \`documentary-stage\`), BẮT BUỘC tạo object \`diagram\` trực quan minh họa mối quan hệ (KHÔNG chép lại \`points\`):
     {"type":"roadmap|hub|stairs|triangle|bars","center":"2-3 từ","nodes":[{"label":"2-4 từ","sub":"3-5 từ"}]}
     (roadmap: 3-7 bước nối nhau; hub: tâm ở giữa + 4-6 nhánh vệ tinh; stairs: 3 tầng tiến cấp; triangle: 3 trụ cột/điều kiện; bars: 3-4 thanh so sánh).
   - Với cảnh \`split-compare\`: thêm \`"leftLabel"\` và \`"rightLabel"\` ngắn gọn cùng 4 \`points\` (2 trái, 2 phải).
4. LỜI THOẠI (\`script\`): Văn nói tiếng Việt tự nhiên, truyền cảm, có câu dẫn chuyển cảnh mượt mà (50–75 từ/cảnh). TUYỆT ĐỐI KHÔNG dùng từ viết tắt (viết đầy đủ nghiên cứu khoa học, sinh viên, tổng sản phẩm quốc nội, chỉ số giá tiêu dùng, vốn đầu tư gián tiếp nước ngoài...), KHÔNG chèn thẻ [nghỉ], KHÔNG ký tự gạch đầu dòng.
5. Phối trộn đa dạng \`template\` từ: ${templates.join(', ')}.
6. ĐỒNG ĐIỆU LỜI NÓI – HÌNH ẢNH (Voice–Visual Beat Sync): Thứ tự xuất hiện trong \`script\` BẮT BUỘC khớp đúng trình tự 1–1 từ trên xuống dưới của \`points[0..2]\` và \`diagram.nodes\`. Mỗi ý/node phải dùng chung 1–2 từ khóa neo cốt lõi với câu tương ứng trong \`script\` để engine tự động tô sáng đúng thẻ và đúng từ khóa ngay khoảnh khắc giọng đọc nhắc tới.

Trả về DUY NHẤT JSON hợp lệ:
{"title":"Tiêu đề video cuốn hút","scenes":[{"number":1,"template":"chapter-hook","title":"...","points":["...","..."],"leftLabel":"","rightLabel":"","diagram":{"type":"roadmap","center":"...","nodes":[{"label":"...","sub":"..."}]},"script":"..."}]}${ctxBlock}`;
}

function mapCloudScenes(rawScenes, defaultPool = DIVERSE_TEMPLATES) {
  return rawScenes.map((s, idx) => {
    const tpl = String(s.template || defaultPool[idx % defaultPool.length]);
    const pts = Array.isArray(s.points) ? s.points.slice(0, 4).map((p) => cleanPointLabel(p) || String(p).trim()).filter(Boolean) : [];
    const needSvg = ['svg-flowchart', 'documentary-stage'].includes(tpl);
    let svgVisual = '';
    if (s.svgVisual && String(s.svgVisual).includes('<svg')) {
      svgVisual = String(s.svgVisual).replace(/#[0-9a-f]{6}/gi, (c) => (/^#(7c3aed|8b5cf6|a855f7|9333ea|6d28d9|c084fc)$/i.test(c) ? '#f59e0b' : c));
    } else if (s.diagram && Array.isArray(s.diagram.nodes) && s.diagram.nodes.length) {
      svgVisual = renderSemanticDiagramSvg(s.diagram, { title: s.title, points: pts }, idx);
    } else if (needSvg) {
      svgVisual = generateLocalAnimatedSvg({ title: s.title, points: pts }, idx);
    }
    return {
      number: idx + 1,
      title: shortLabel(expandAbbreviations(String(s.title || `Cảnh ${idx + 1}`).trim()), 64),
      points: pts.length ? pts : ['Nội dung trọng tâm'],
      script: cleanScriptProse(expandAbbreviations(s.script || '')),
      template: tpl,
      leftLabel: s.leftLabel ? String(s.leftLabel).trim() : '',
      rightLabel: s.rightLabel ? String(s.rightLabel).trim() : '',
      layoutVariant: idx % 4,
      transition: 'default',
      svgVisual,
      htmlSlide: '',
      imagePath: '',
      recordingPath: '',
      audioDuration: 0,
    };
  });
}

export async function runInPluginAiDirector({ action, state, cfg, slideNumber = 1, instruction = '', createMode = '', genre = '', sceneCount = 0, aspectRatio = '' }) {
  const apiKey = (cfg?.geminiKey || process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '').trim();
  const scenes = Array.isArray(state.scenes) ? state.scenes : [];
  const activeIdx = Math.max(0, scenes.findIndex((s) => Number(s.number) === Number(slideNumber)));
  const activeScene = scenes[activeIdx] || scenes[0] || null;

  if (action === 'create_from_prompt') {
    const mode = String(createMode || (state.scenes?.length && !instruction.trim() ? 'from_file_and_prompt' : 'from_prompt'));
    const genreKey = detectGenre(`${instruction} ${state.title || ''}`, genre);
    const profile = GENRE_PROFILES[genreKey] || GENRE_PROFILES.essay;
    const targetAspect = (aspectRatio && aspectRatio !== 'auto')
      ? aspectRatio
      : (state.aspectRatio && mode !== 'from_prompt' ? state.aspectRatio : profile.defaultAspect);
    const targetCount = Math.max(4, Math.min(12, Number(sceneCount || (scenes.length >= 4 && mode !== 'from_prompt' ? scenes.length : 8))));

    if (mode === 'restyle_all' && scenes.length > 0) {
      const pool = profile.templates;
      const next = scenes.map((s, idx) => {
        const isFirst = idx === 0;
        const isLast = idx === scenes.length - 1 && scenes.length > 1;
        const tpl = isFirst ? pool[0] : (isLast ? pool[pool.length - 1] : pool[1 + ((idx - 1) % Math.max(1, pool.length - 2))]);
        const nextVar = (Number(s.layoutVariant || 0) + 1) % 4;
        const needSvg = ['svg-flowchart', 'documentary-stage'].includes(tpl);
        return {
          ...s,
          template: tpl,
          layoutVariant: nextVar,
          htmlSlide: '',
          svgVisual: (needSvg || s.svgVisual) ? generateLocalAnimatedSvg(s, idx + nextVar) : '',
        };
      });
      return {
        mode: 'project',
        aspectRatio: targetAspect,
        subtitleStyle: targetAspect === '9:16' ? 'tiktok' : (state.subtitleStyle || 'cinema'),
        useTemplateOverride: false,
        recommendedVoiceId: profile.recommendedVoiceId,
        recommendedBgm: profile.recommendedBgm,
        usedCloud: false,
        message: `Đã đổi toàn bộ ${next.length} cảnh sang phong cách ${profile.label} ✓`,
        scenes: next,
      };
    }

    let cloudPkg = null;
    try {
      const fileCtx = mode === 'from_file_and_prompt'
        ? String(state.sourceText || scenes.map((s) => `${s.title}: ${s.script || (s.points || []).join('; ')}`).join('\n')).slice(0, 14000)
        : '';
      const prompt = buildDirectorPrompt({
        title: state.title || '',
        targetCount,
        genreLabel: profile.label,
        aspectRatio: targetAspect,
        templates: profile.templates,
        instruction: instruction || 'Biên tập thành Video Essay cuốn hút 3 hồi, dễ hiểu hơn đọc slide',
        rawContext: fileCtx,
      });
      cloudPkg = await callAnyLlmJson(cfg, prompt);
    } catch { /* local fallback below */ }

    if (Array.isArray(cloudPkg?.scenes) && cloudPkg.scenes.length >= 3) {
      const built = mapCloudScenes(cloudPkg.scenes, profile.templates);
      return {
        mode: 'project',
        title: cloudPkg.title || state.title || 'Video mới',
        aspectRatio: targetAspect,
        visualTheme: genreKey === 'toan_bo_lich_su' ? 'paper_dossier' : (genreKey === 'history' ? 'cinema_history' : 'obsidian_pro'),
        subtitleStyle: targetAspect === '9:16' ? 'tiktok' : 'cinema',
        useTemplateOverride: false,
        recommendedVoiceId: profile.recommendedVoiceId,
        recommendedBgm: profile.recommendedBgm,
        usedCloud: true,
        message: `AI đã tạo ${built.length} cảnh thể loại ${profile.label} ✓`,
        scenes: built,
      };
    }

    if (mode === 'from_file_and_prompt' && scenes.length > 0) {
      const baseScenes = localRewriteProject(state, targetCount);
      const pool = profile.templates;
      const hookNote = instruction.trim() ? expandAbbreviations(instruction.trim()) : '';
      const built = baseScenes.slice(0, targetCount).map((s, idx) => {
        const isFirst = idx === 0;
        const isLast = idx === Math.min(baseScenes.length, targetCount) - 1 && baseScenes.length > 1;
        const tpl = isFirst ? pool[0] : (isLast ? pool[pool.length - 1] : pool[1 + ((idx - 1) % Math.max(1, pool.length - 2))]);
        const needSvg = ['svg-flowchart', 'documentary-stage'].includes(tpl);
        return {
          ...s,
          number: idx + 1,
          template: tpl,
          layoutVariant: idx % 4,
          script: isFirst && hookNote ? `${hookNote}. ${s.script}` : s.script,
          htmlSlide: '',
          svgVisual: needSvg ? generateLocalAnimatedSvg(s, idx) : '',
        };
      });
      return {
        mode: 'project',
        title: state.title || shortLabel(instruction, 50) || 'Video mới',
        aspectRatio: targetAspect,
        visualTheme: genreKey === 'toan_bo_lich_su' ? 'paper_dossier' : (genreKey === 'history' ? 'cinema_history' : 'obsidian_pro'),
        subtitleStyle: targetAspect === '9:16' ? 'tiktok' : 'cinema',
        useTemplateOverride: false,
        recommendedVoiceId: profile.recommendedVoiceId,
        recommendedBgm: profile.recommendedBgm,
        usedCloud: false,
        message: `Đã dựng ${built.length} cảnh từ tài liệu + mô tả (${profile.label}) ✓`,
        scenes: built,
      };
    }

    const builtPrompt = buildScenesFromPrompt(instruction || state.title || profile.label, genreKey, targetCount);
    return {
      mode: 'project',
      title: builtPrompt.title,
      aspectRatio: targetAspect,
      visualTheme: genreKey === 'toan_bo_lich_su' ? 'paper_dossier' : (genreKey === 'history' ? 'cinema_history' : 'obsidian_pro'),
      subtitleStyle: targetAspect === '9:16' ? 'tiktok' : 'cinema',
      useTemplateOverride: false,
      recommendedVoiceId: profile.recommendedVoiceId,
      recommendedBgm: profile.recommendedBgm,
      usedCloud: false,
      message: `Đã tạo ${builtPrompt.scenes.length} cảnh mới (${profile.label}) ✓`,
      scenes: builtPrompt.scenes,
    };
  }

  if (action === 'draw_svg' && activeScene) {
    let svg = '';
    try {
      const prompt = `Thiết kế 1 sơ đồ SVG chuyển động tối giản phong cách Vox cho phân cảnh tiếng Việt sau.
Tiêu đề: ${activeScene.title}
Ý chính: ${(activeScene.points || []).join(' | ')}
Lời thoại: ${activeScene.script || ''}
Trả về JSON: {"svgVisual":"<svg viewBox=\\"0 0 800 450\\" xmlns=\\"http://www.w3.org/2000/svg\\">...</svg>"}
Yêu cầu: dùng data-draw="1" trên đường nét, data-step="0".."3" trên nhóm <g>, nền thẻ tối #131822, màu hổ phách #f59e0b / xanh #38bdf8 / ngọc #10b981 / cam #f97316, TUYỆT ĐỐI KHÔNG dùng màu tím/violet.`;
      const res = await callAnyLlmJson(cfg, prompt);
      if (res?.svgVisual && String(res.svgVisual).includes('<svg')) {
        svg = String(res.svgVisual).replace(/#[0-9a-f]{6}/gi, (c) => (/^#(7c3aed|8b5cf6|a855f7|9333ea|6d28d9|c084fc)$/i.test(c) ? '#f59e0b' : c));
      }
    } catch { /* fallback below */ }
    if (!svg) svg = generateLocalAnimatedSvg(activeScene, activeIdx);
    activeScene.svgVisual = svg;
    if (!['svg-flowchart', 'documentary-stage'].includes(activeScene.template)) {
      activeScene.template = 'svg-flowchart';
    }
    return { mode: 'scene', usedCloud: Boolean(apiKey && apiKey.startsWith('AIza')), message: `Đã vẽ sơ đồ SVG chuyển động cho Cảnh ${activeScene.number} ✓`, scenes };
  }

  if (action === 'fix_scene' && activeScene) {
    let updated = null;
    try {
      const prompt = `Bạn là Đạo diễn Video Essay tiếng Việt (Vox / Lịch Sử Ngoại Truyện). Hãy viết lại 1 phân cảnh sau cho cuốn hút, dễ đọc bằng giọng thật (văn nói tự nhiên, KHÔNG viết tắt, KHÔNG thẻ [nghỉ]).
Tiêu đề hiện tại: ${activeScene.title}
Ý chính: ${(activeScene.points || []).join(' | ')}
Lời thoại: ${activeScene.script || ''}
Yêu cầu thêm: ${instruction || 'Làm tiêu đề sắc bén, rút gọn còn 2-3 ý trên màn hình, lời thoại mạch lạc truyền cảm.'}
Trả về JSON: {"title":"...","points":["...","..."],"script":"...","template":"chapter-hook|svg-flowchart|documentary-stage|illustrated-paper|data-story|timeline-chronicle|split-compare|quote-cinema"}`;
      updated = await callAnyLlmJson(cfg, prompt);
    } catch { /* fallback below */ }

    if (updated?.script) {
      activeScene.title = String(updated.title || activeScene.title).trim();
      if (Array.isArray(updated.points) && updated.points.length) {
        activeScene.points = updated.points.slice(0, 4).map((p) => String(p).trim()).filter(Boolean);
      }
      activeScene.script = expandAbbreviations(updated.script);
      if (updated.template) activeScene.template = String(updated.template);
      return { mode: 'scene', usedCloud: true, message: `AI đã biên tập lại Cảnh ${activeScene.number} ✓`, scenes };
    }

    activeScene.title = shortLabel(expandAbbreviations(activeScene.title), 60);
    activeScene.points = (activeScene.points || []).map((p) => shortLabel(expandAbbreviations(p), 52)).filter(Boolean).slice(0, 3);
    activeScene.script = expandAbbreviations(activeScene.script || `${activeScene.title}. ${(activeScene.points || []).join('. ')}.`);
    return { mode: 'scene', usedCloud: false, message: `Đã chuẩn hóa lại Cảnh ${activeScene.number} (gọn ý, bỏ từ viết tắt) ✓`, scenes };
  }

  if (action === 'regen_scene_style' && activeScene) {
    const nextVariant = (Number(activeScene.layoutVariant || 0) + 1) % 4;
    activeScene.layoutVariant = nextVariant;
    activeScene.htmlSlide = '';
    if (instruction && /^[a-z0-9-]+$/i.test(instruction.trim())) {
      activeScene.template = instruction.trim();
    }
    if (['svg-flowchart', 'documentary-stage'].includes(activeScene.template) || activeScene.svgVisual) {
      activeScene.svgVisual = generateLocalAnimatedSvg(activeScene, activeIdx + nextVariant);
    }
    return {
      mode: 'scene',
      usedCloud: false,
      message: `Đã tạo lại giao diện Cảnh ${activeScene.number} (Biến thể ${nextVariant + 1}/4) ✓`,
      scenes,
    };
  }

  if (action === 'auto_style') {
    const next = scenes.map((s, idx) => {
      const tpl = pickSmartTemplate(s, idx, scenes.length);
      const nextVar = (Number(s.layoutVariant || 0) + 1) % 4;
      const needSvg = ['svg-flowchart', 'documentary-stage'].includes(tpl);
      return {
        ...s,
        template: tpl,
        layoutVariant: nextVar,
        htmlSlide: '',
        svgVisual: (needSvg || s.svgVisual) ? generateLocalAnimatedSvg(s, idx + nextVar) : '',
      };
    });
    return {
      mode: 'project',
      useTemplateOverride: false,
      usedCloud: false,
      message: `AI đã tự phối lại giao diện phù hợp cho ${next.length} phân cảnh theo nội dung ✓`,
      scenes: next,
    };
  }

  if (action === 'custom_style_cmd') {
    const low = String(instruction || '').toLowerCase();
    const applyAll = /toàn bộ|tất cả|mọi cảnh|cả bài/.test(low);
    const wantSvg = /svg|sơ đồ|biểu đồ|vẽ/.test(low);
    const aspectRatio = /9:16|dọc|shorts|tiktok|reels/.test(low)
      ? '9:16'
      : (/1:1|vuông/.test(low) ? '1:1' : (/16:9|ngang/.test(low) ? '16:9' : undefined));

    const matchTemplate = () => {
      if (/review|phim|điện ảnh/.test(low)) return 'movie-review-cinema';
      if (/bán hàng|sale|affiliate|chốt đơn|ưu đãi/.test(low)) return 'affiliate-promo';
      if (/3d|spatial|không gian|kiến trúc/.test(low)) return 'spatial-flow';
      if (/pixel|game|retro|arcade/.test(low)) return 'pixel-arcade';
      if (/sơ đồ|quy trình|flowchart/.test(low)) return 'svg-flowchart';
      if (/giấy|cổ điển|lịch sử.*giấy|truyền thống/.test(low)) return 'illustrated-paper';
      if (/số liệu|biểu đồ|data|thống kê/.test(low)) return 'data-story';
      if (/trục thời gian|timeline|cột mốc/.test(low)) return 'timeline-chronicle';
      if (/so sánh|đối chiếu|trước sau/.test(low)) return 'split-compare';
      if (/trích dẫn|quote|kết bài/.test(low)) return 'quote-cinema';
      if (/kỹ thuật|blueprint|công nghệ/.test(low)) return 'tech-blueprint';
      if (/podcast|sóng âm/.test(low)) return 'podcast-wave';
      if (/kinetic|chữ động|shorts|tiktok/.test(low)) return 'kinetic-shorts';
      if (/mở màn|hook|chương/.test(low)) return 'chapter-hook';
      if (/ảnh|slide|showcase/.test(low)) return 'product-showcase';
      if (/tài liệu|vox|documentary/.test(low)) return 'documentary-stage';
      return '';
    };
    const chosenTpl = matchTemplate();

    const next = scenes.map((s, idx) => {
      if (!applyAll && Number(s.number) !== Number(slideNumber)) return s;
      const tpl = chosenTpl || s.template || 'documentary-stage';
      const nextVar = (Number(s.layoutVariant || 0) + 1) % 4;
      const needSvg = wantSvg || ['svg-flowchart', 'documentary-stage'].includes(tpl);
      return {
        ...s,
        template: tpl,
        layoutVariant: nextVar,
        htmlSlide: '',
        svgVisual: needSvg ? generateLocalAnimatedSvg(s, idx + nextVar) : (s.svgVisual || ''),
      };
    });

    return {
      mode: applyAll ? 'project' : 'scene',
      useTemplateOverride: false,
      aspectRatio,
      usedCloud: false,
      message: applyAll
        ? `AI đã cập nhật giao diện toàn bộ ${next.length} cảnh theo yêu cầu ✓`
        : `AI đã cập nhật giao diện Cảnh ${slideNumber} theo yêu cầu ✓`,
      scenes: next,
    };
  }

  if (action === 'custom_cmd') {
    const low = String(instruction || '').toLowerCase();
    if (/9:16|shorts|tiktok|reels/.test(low)) {
      const next = scenes.map((s, i) => ({
        ...s,
        template: i === 0 ? 'kinetic-shorts' : (i === scenes.length - 1 ? 'quote-cinema' : (i % 2 === 1 ? 'kinetic-shorts' : 'data-story')),
      }));
      return {
        mode: 'project',
        aspectRatio: '9:16',
        subtitleStyle: 'tiktok',
        useTemplateOverride: false,
        usedCloud: false,
        message: 'Đã chuyển sang định dạng 9:16 Shorts/TikTok + phụ đề nổi bật ✓',
        scenes: next,
      };
    }
    if (/svg|sơ đồ|biểu đồ/.test(low) && activeScene) {
      return runInPluginAiDirector({ action: 'draw_svg', state, cfg, slideNumber, instruction });
    }
    if (/đa mẫu|phối mẫu|nhiều mẫu/.test(low)) {
      const next = scenes.map((s, i) => ({
        ...s,
        template: i === 0 ? 'chapter-hook' : (i === scenes.length - 1 ? 'quote-cinema' : DIVERSE_TEMPLATES[(i % (DIVERSE_TEMPLATES.length - 2)) + 1]),
      }));
      return { mode: 'project', useTemplateOverride: false, usedCloud: false, message: 'Đã phối trộn đa dạng mẫu điện ảnh cho toàn bộ phân cảnh ✓', scenes: next };
    }
    if (activeScene) {
      return runInPluginAiDirector({ action: 'fix_scene', state, cfg, slideNumber, instruction });
    }
  }

  let cloudPkg = null;
  const targetCount = Math.max(4, Math.min(11, Number(sceneCount || 8)));
  try {
    const rawContext = String(state.sourceText || scenes.map((s) => `${s.title}: ${s.script || (s.points || []).join('; ')}`).join('\n')).slice(0, 14000);
    const prompt = buildDirectorPrompt({
      title: state.title || 'Bài giảng',
      targetCount,
      genreLabel: 'Video Essay (Vox)',
      aspectRatio: state.aspectRatio || '16:9',
      templates: DIVERSE_TEMPLATES,
      instruction,
      rawContext,
    });
    cloudPkg = await callAnyLlmJson(cfg, prompt);
  } catch { /* fallback below */ }

  if (Array.isArray(cloudPkg?.scenes) && cloudPkg.scenes.length >= 3) {
    const built = mapCloudScenes(cloudPkg.scenes, DIVERSE_TEMPLATES);
    return {
      mode: 'project',
      title: cloudPkg.title || state.title,
      visualTheme: 'obsidian_pro',
      useTemplateOverride: false,
      usedCloud: true,
      message: `AI đã biên tập xong ${built.length} phân cảnh 3 hồi + sơ đồ SVG ✓`,
      scenes: built,
    };
  }

  const localScenes = localRewriteProject(state, sceneCount);
  return {
    mode: 'project',
    visualTheme: 'obsidian_pro',
    useTemplateOverride: false,
    usedCloud: false,
    message: `Đã biên tập gọn ${localScenes.length} phân cảnh 3 hồi, bỏ từ viết tắt & phối đa mẫu ✓`,
    scenes: localScenes,
  };
}
