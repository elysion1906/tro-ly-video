import fs from 'node:fs';
import path from 'node:path';

const SERIF_STACK = "'Palatino Linotype','Book Antiqua','Cambria','Times New Roman',serif";
const CONDENSED_STACK = "'Bahnschrift','Oswald','Arial Narrow','Segoe UI Black','Segoe UI',sans-serif";
const PAPER_CRUMPLE_SVG_URI = `url("data:image/svg+xml;utf8,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='960' height='540' viewBox='0 0 960 540'><defs><linearGradient id='g1' x1='0' y1='0' x2='1' y2='1'><stop offset='0%' stop-color='#FFFFFF' stop-opacity='0.35'/><stop offset='100%' stop-color='#B8BDC4' stop-opacity='0.22'/></linearGradient><linearGradient id='g2' x1='1' y1='0' x2='0' y2='1'><stop offset='0%' stop-color='#FFFFFF' stop-opacity='0.28'/><stop offset='100%' stop-color='#C5C9CF' stop-opacity='0.25'/></linearGradient></defs><polygon points='0,0 310,0 185,195 0,140' fill='url(%23g1)'/><polygon points='310,0 640,0 490,210 185,195' fill='url(%23g2)'/><polygon points='640,0 960,0 960,180 710,235 490,210' fill='url(%23g1)'/><polygon points='0,140 185,195 140,390 0,340' fill='url(%23g2)'/><polygon points='185,195 490,210 420,410 140,390' fill='url(%23g1)'/><polygon points='490,210 710,235 760,420 420,410' fill='url(%23g2)'/><polygon points='710,235 960,180 960,440 760,420' fill='url(%23g1)'/><polygon points='0,340 140,390 290,540 0,540' fill='url(%23g1)'/><polygon points='140,390 420,410 560,540 290,540' fill='url(%23g2)'/><polygon points='420,410 760,420 960,540 560,540' fill='url(%23g1)'/><polygon points='760,420 960,440 960,540' fill='url(%23g2)'/></svg>")}")`;

export const ASPECT_RATIOS = {
  '16:9': { label: '16:9 Ngang · YouTube / Bài giảng', '720p': [1280, 720], '1080p': [1920, 1080], preview: [1280, 720], isPortrait: false },
  '9:16': { label: '9:16 Dọc · TikTok / Shorts / Reels', '720p': [720, 1280], '1080p': [1080, 1920], preview: [720, 1280], isPortrait: true },
  '1:1': { label: '1:1 Vuông · Facebook / Instagram', '720p': [720, 720], '1080p': [1080, 1080], preview: [900, 900], isPortrait: true },
  '4:5': { label: '4:5 Dọc vừa · Feed Di động', '720p': [864, 1080], '1080p': [1080, 1350], preview: [864, 1080], isPortrait: true },
};

export const VISUAL_THEMES = [
  { id: 'obsidian_pro', name: 'Tài Liệu Tối Hiện Đại (Đồng nhất)', desc: 'Nền tối Obsidian sâu, cam & ngọc dịu mắt — mượt mà suốt video.' },
  { id: 'vox_editorial', name: 'NotebookLM / Vox Sáng Tinh Tế', desc: 'Giấy kem ấm #F5F1E8, chữ mực đậm, tương phản cao chuẩn tạp chí.' },
  { id: 'cinema_history', name: 'Lịch Sử Điện Ảnh Trầm Ấm', desc: 'Tông nâu vàng lưu trữ cổ điển, ánh sáng rạp chiếu phim.' },
  { id: 'paper_dossier', name: 'Toàn Bộ Lịch Sử (Giấy nhăn · Vàng · Đỏ)', desc: 'Phong cách tài liệu giấy nhăn xám, chữ in hoa đậm, bút dạ quang vàng #F5C518, thanh đỏ #D44B3E và ảnh dán băng dính.' },
  { id: 'creative_free', name: 'Sáng Tạo Tự Do (HTML/SVG riêng)', desc: 'Ưu tiên giữ nguyên thiết kế riêng do AI Chat sáng tác.' },
  { id: 'none', name: 'Tự do theo từng mẫu (Đa sắc)', desc: 'Mỗi mẫu giữ bảng màu riêng biệt.' },
];

export const TEMPLATE_CATALOG = [
  { id: 'chapter-hook', name: 'Mở Màn Điện Ảnh', tag: 'Hook · Vox / Essay', desc: 'Tiêu đề serif lớn, số chương chìm parallax và đường chân trời phát sáng.', colors: ['#0B0D12', '#F97316', '#FDE68A'] },
  { id: 'svg-flowchart', name: 'Sơ Đồ Quy Trình Tự Vẽ', tag: 'Quy trình · Sơ đồ SVG', desc: 'Tự vẽ mũi tên & các nút quy trình SVG nối tiếp nhau theo lời đọc.', colors: ['#09111A', '#38BDF8', '#F97316'] },
  { id: 'documentary-stage', name: 'Sân Khấu Tài Liệu', tag: 'Kể chuyện · Đồ họa SVG', desc: 'Bố cục chia 60/40 kiểu Vox: đồ họa SVG tự vẽ bên trái + ý đắt bên phải.', colors: ['#0B0D10', '#F97316', '#14B8A6'] },
  { id: 'illustrated-paper', name: 'Giấy Cổ Điển', tag: 'Lịch sử · Ấm áp', desc: 'Nền giấy lưu trữ vân hạt, chữ serif cổ điển, khung mực và dấu triện đỏ.', colors: ['#F4EFE4', '#B91C1C', '#1C1917'] },
  { id: 'data-story', name: 'Biểu Đồ Dữ Liệu Vox', tag: 'Số liệu · Infographic', desc: 'Thanh biểu đồ SVG tự vẽ + bộ đếm số liệu lớn trực quan.', colors: ['#071318', '#0EA5E9', '#10B981'] },
  { id: 'timeline-chronicle', name: 'Trục Thời Gian Lịch Sử', tag: 'Tiến trình · Cột mốc', desc: 'Trục thời gian vẽ tiến tới từng mốc sự kiện phát sáng theo nhịp nói.', colors: ['#0F172A', '#F59E0B', '#38BDF8'] },
  { id: 'split-compare', name: 'Đối Chiếu Điện Ảnh', tag: 'So sánh · Trước / Sau', desc: 'Chia đôi 2 cực đối lập với vách ngăn sáng trượt động ở giữa.', colors: ['#0D1117', '#14B8A6', '#F97316'] },
  { id: 'quote-cinema', name: 'Trích Dẫn & Kết Bài', tag: 'Thông điệp · Sâu lắng', desc: 'Khung điện ảnh tập trung tuyệt đối vào một câu đắt giá.', colors: ['#0A0A0C', '#F97316', '#E2E8F0'] },
  { id: 'tech-blueprint', name: 'Bản Vẽ Kỹ Thuật', tag: 'Công nghệ · Hệ thống', desc: 'Lưới blueprint kỹ thuật, sóng sin vector và nút kết nối xanh lam.', colors: ['#06111C', '#0EA5E9', '#10B981'] },
  { id: 'podcast-wave', name: 'Phòng Thu Sóng Âm', tag: 'Podcast · Triết lý', desc: 'Không gian trầm ấm với 40 cột sóng âm chuyển động theo giọng.', colors: ['#120F0D', '#D97706', '#F5F5F4'] },
  { id: 'product-showcase', name: 'Trình Diễn Hình / Slide', tag: 'Minh họa · Ảnh gốc', desc: 'Khung trưng bày ảnh nhúng từ slide kèm chú thích điện ảnh.', colors: ['#0B121E', '#38BDF8', '#22C55E'] },
  { id: 'kinetic-shorts', name: 'Kinetic Typography 9:16', tag: 'Shorts · TikTok / Reels', desc: 'Chữ động bật nhịp mạnh mẽ từng từ, giữ chân 3 giây đầu.', colors: ['#090D16', '#FACC15', '#FB7185'] },
  { id: 'movie-review-cinema', name: 'Review Phim Điện Ảnh', tag: 'Review · Phim / Kịch tính', desc: 'Khung 2.39:1 rạp chiếu phim, chữ đỏ-vàng giật tít & điểm nhấn kịch tính.', colors: ['#090607', '#DC2626', '#F59E0B'] },
  { id: 'affiliate-promo', name: 'Bán Hàng / Affiliate', tag: 'Sale · Chốt đơn nhanh', desc: 'Thẻ nổi bật ưu đãi, mũi tên chỉ điểm & nhịp chuyển nhanh kiểu Trạm AI.', colors: ['#0B0D10', '#F97316', '#10B981'] },
  { id: 'spatial-flow', name: 'Không Gian 3D (Spatial Flow)', tag: '3D · Công nghệ / Kiến trúc', desc: 'Lưới phối cảnh 3D chiều sâu, thẻ kính nổi & ánh sáng cyan hiện đại.', colors: ['#061018', '#06B6D4', '#14B8A6'] },
  { id: 'pixel-arcade', name: 'Phong Cách Pixel Retro', tag: 'Pixel · Game / Sáng tạo', desc: 'Khung viền pixel cổ điển sắc nét, thanh điểm số & nhịp retro cuốn hút.', colors: ['#0A110E', '#22C55E', '#F59E0B'] },
  { id: 'paper-story-sequence', name: 'Chuỗi Cảnh Toàn Bộ Lịch Sử', tag: 'Toàn Bộ Lịch Sử · Đa nhịp', desc: 'Tự chuyển 2–3 khung tối giản nối tiếp trong 1 cảnh (Chữ lớn tô vàng → Dải giấy cắt / Ảnh dán băng dính → Chốt câu hỏi) trên nền giấy nhăn 3D.', colors: ['#E6E8EB', '#F5C518', '#D44B3E'] },
  { id: 'paper-stat-callout', name: 'Thẻ Số Liệu Bút Dạ Quang', tag: 'Toàn Bộ Lịch Sử · Số liệu', desc: 'Giấy nhăn xám, tiêu đề lớn tô bút dạ quang vàng #F5C518, thanh đỏ chạy ngang & thẻ ngữ cảnh đen.', colors: ['#E3E5E7', '#F5C518', '#D44B3E'] },
  { id: 'paper-quote-strip', name: 'Dải Giấy Trích Dẫn', tag: 'Toàn Bộ Lịch Sử · Trích dẫn', desc: 'Dải giấy kem cắt dán nghiêng nhẹ có bóng đổ, nhấn cụm từ vàng trên nền giấy xám.', colors: ['#E3E5E7', '#F4EFE6', '#141517'] },
  { id: 'paper-archival-photo', name: 'Ảnh Tư Liệu Dán Băng Dính', tag: 'Toàn Bộ Lịch Sử · Tư liệu', desc: 'Ảnh đen trắng viền Polaroid dán băng dính be hai góc kết hợp tiêu đề dạ quang vàng & thanh đỏ.', colors: ['#E3E5E7', '#141517', '#C8BEA8'] },
  { id: 'paper-monochrome-map', name: 'Bản Đồ Giấy Tương Phản Cao', tag: 'Toàn Bộ Lịch Sử · Bản đồ', desc: 'Bản đồ/sơ đồ mực đen – đỏ – vàng sắc nét trên nền giấy tài liệu kèm nhãn đen phía trên.', colors: ['#ECEEEF', '#141517', '#D44B3E'] },
  { id: 'strike-replace', name: 'Gạch Bỏ & Sự Thật Mới', tag: 'Hook · Đối lập tư duy', desc: 'Gạch ngang niềm tin cũ bằng nét đỏ động và bật nổi sự thật mới sắc nét.', colors: ['#0B0F17', '#EF4444', '#F59E0B'] },
  { id: 'versus-bars', name: 'Cột So Sánh Tương Quan', tag: 'Số liệu · So sánh 2 cột', desc: 'Hai thanh dữ liệu đối chiếu trực quan tăng tiến theo nhịp lời nói.', colors: ['#081018', '#14B8A6', '#F97316'] },
  { id: 'metric-gauge', name: 'Đồng Hồ Đo Chỉ Số', tag: 'Đánh giá · Điểm rơi', desc: 'Kim đồng hồ bán nguyệt quét mượt vào vùng trọng tâm theo câu chốt.', colors: ['#0A1018', '#F59E0B', '#14B8A6'] },
  { id: 'chat-mockup', name: 'Mô Phỏng Khung Chat AI', tag: 'Hướng dẫn · Demo AI', desc: 'Cửa sổ hội thoại hiện đại hiển thị câu lệnh và kết quả từng nhịp.', colors: ['#0B101B', '#38BDF8', '#14B8A6'] },
  { id: 'step-roadmap', name: 'Lộ Trình Các Chặng', tag: 'Tiến trình · Roadmap', desc: 'Đường nối nét đứt vẽ tiến tới từng chặng kèm dấu tick hoàn thành.', colors: ['#0B111A', '#F97316', '#10B981'] },
  { id: 'broll-cinema', name: 'Cảnh Quay B-Roll Điện Ảnh', tag: 'Điện ảnh · Thay hình 1 chạm', desc: 'Ảnh/minh họa phủ tràn khung hình với chuyển động máy quay Ken Burns mượt, dải điện ảnh & điểm nhấn gọn.', colors: ['#0A0D12', '#F97316', '#FDE68A'] },
  { id: 'screen-spotlight', name: 'Khung Minh Họa & Zoom Điểm Nhấn', tag: 'Demo · Màn hình / Tư liệu', desc: 'Khung hiển thị ảnh/màn hình chuyên nghiệp kèm hộp viền tự động phóng nhấn điểm cốt lõi theo lời thoại.', colors: ['#0B111C', '#14B8A6', '#F97316'] },
];

const TEMPLATE_ALIASES = {
  'documentary-dark': 'documentary-stage',
  'editorial-light': 'illustrated-paper',
};

export function resolveDimensions(aspectRatio = '16:9', resolution = '720p') {
  const spec = ASPECT_RATIOS[aspectRatio] || ASPECT_RATIOS['16:9'];
  return resolution === '1080p' ? spec['1080p'] : spec['720p'];
}

function esc(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function imageToDataUrl(imagePath) {
  if (!imagePath || !fs.existsSync(imagePath)) return '';
  try {
    const ext = path.extname(imagePath).toLowerCase().replace('.', '') || 'png';
    const mime = ext === 'jpg' ? 'image/jpeg' : `image/${ext}`;
    const b64 = fs.readFileSync(imagePath).toString('base64');
    return `data:${mime};base64,${b64}`;
  } catch {
    return '';
  }
}

// Deterministic Cinema Motion Core v4 (Voice-Driven Spotlight + Keyword Highlight) shared by MP4 renderer and Side-Pane Monitor
export const MOTION_CORE_JS = `
(function(){
  var POINT_SEL = '.card,.item,.node,.bar-row,.q-item,.ed-card,.kpi,.col .pt,.tl-item,.co,.chip,[data-step],[data-shot]';
  var STOPWORDS = {
    va:1,cua:1,la:1,cac:1,mot:1,nhung:1,trong:1,cho:1,voi:1,de:1,duoc:1,nay:1,do:1,khi:1,nhu:1,
    tai:1,tu:1,den:1,ve:1,hay:1,se:1,da:1,dang:1,co:1,khong:1,bi:1,ma:1,thi:1,boi:1,vi:1,nen:1,
    sau:1,truoc:1,buoc:1,canh:1,phan:1,y:1,ban:1,chung:1,ta:1,hon:1,rat:1,lai:1,cung:1,chi:1,nhieu:1,moi:1,nguoi:1
  };
  function clamp(v){ return v < 0 ? 0 : (v > 1 ? 1 : v); }
  function easeOut(v){ return 1 - Math.pow(1 - clamp(v), 3); }
  function expoOut(v){ v = clamp(v); return v === 1 ? 1 : 1 - Math.pow(2, -10 * v); }
  function easeInOut(v){ v = clamp(v); return v < 0.5 ? 2*v*v : 1 - Math.pow(-2*v + 2, 2) / 2; }
  function normVi(s){
    try {
      return String(s || '')
        .normalize('NFD')
        .replace(/[\\u0300-\\u036f]/g, '')
        .replace(/[đĐ]/g, 'd')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, ' ')
        .trim();
    } catch {
      return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    }
  }
  function extractKeywords(s){
    var parts = normVi(s).split(/\\s+/);
    var seen = {};
    var out = [];
    for (var i = 0; i < parts.length; i++) {
      var tk = parts[i];
      if (tk && tk.length >= 2 && !STOPWORDS[tk] && !seen[tk]) {
        seen[tk] = 1;
        out.push(tk);
      }
    }
    return out;
  }
  function isSvgNode(el){
    return Boolean(el && el.namespaceURI && el.namespaceURI.indexOf('svg') >= 0);
  }
  function wrapHtmlWords(el){
    if (!el || isSvgNode(el)) return;
    if (el.querySelector && el.querySelector('.tt-w')) return;
    var doc = el.ownerDocument || document;
    var skipTags = { SVG:1, SCRIPT:1, STYLE:1 };
    function walk(node){
      if (!node) return;
      if (node.nodeType === 1) {
        if (skipTags[node.tagName] || isSvgNode(node)) return;
        if (node.hasAttribute && (node.hasAttribute('data-count-to') || node.hasAttribute('data-no-wrap'))) return;
        if (node.classList && (node.classList.contains('num') || node.classList.contains('badge') || node.classList.contains('idx') || node.classList.contains('kicker') || node.classList.contains('tt-w'))) return;
        var children = [];
        for (var i = 0; i < node.childNodes.length; i++) children.push(node.childNodes[i]);
        for (var j = 0; j < children.length; j++) walk(children[j]);
      } else if (node.nodeType === 3) {
        var txt = node.nodeValue || '';
        if (!txt.trim()) return;
        var parts = txt.split(/(\\s+)/);
        var frag = doc.createDocumentFragment();
        for (var p = 0; p < parts.length; p++) {
          var part = parts[p];
          if (!part) continue;
          if (/^\\s+$/.test(part)) {
            frag.appendChild(doc.createTextNode(part));
          } else {
            var sp = doc.createElement('span');
            sp.className = 'tt-w';
            var nk = normVi(part);
            if (nk && !STOPWORDS[nk] && nk.length >= 2) sp.setAttribute('data-norm', nk);
            sp.textContent = part;
            frag.appendChild(sp);
          }
        }
        if (node.parentNode) node.parentNode.replaceChild(frag, node);
      }
    }
    walk(el);
  }
  function prepare(root){
    var items = root.querySelectorAll(POINT_SEL);
    items.forEach(function(el, i){
      if (!el.hasAttribute('data-tt-reveal')) {
        var shotAttr = el.getAttribute('data-shot');
        var stepAttr = el.getAttribute('data-step');
        el.setAttribute('data-tt-reveal', shotAttr !== null ? shotAttr : (stepAttr !== null ? stepAttr : String(i)));
      }
      el.style.animation = 'none';
      el.style.opacity = '0';
      var fill = el.querySelector('.bar-fill');
      if (fill) { fill.style.animation = 'none'; fill.style.transformOrigin = 'left'; fill.style.transform = 'scaleX(0)'; }
    });
    var drawEls = root.querySelectorAll('[data-draw],[data-svg-stage] path,[data-svg-stage] line,[data-svg-stage] polyline,[data-svg-stage] circle,[data-svg-stage] rect');
    drawEls.forEach(function(el, i){
      if (el.getAttribute('data-no-draw') === '1') return;
      try {
        if (typeof el.getTotalLength === 'function') {
          var len = el.getTotalLength();
          if (len > 0 && isFinite(len)) {
            el.setAttribute('data-tt-len', len.toFixed(1));
            el.setAttribute('data-tt-didx', String(i));
            var stepOwner = el.closest ? el.closest('[data-tt-reveal],[data-step]') : null;
            if (stepOwner) {
              var ps = stepOwner.getAttribute('data-tt-reveal');
              if (ps === null) ps = stepOwner.getAttribute('data-step');
              if (ps !== null) el.setAttribute('data-tt-pstep', ps);
            }
            el.style.strokeDasharray = len.toFixed(1);
            el.style.strokeDashoffset = len.toFixed(1);
          }
        }
      } catch {}
    });
    root.__ttSyncCache = null;
    return items.length;
  }
  function flattenSpokenWords(cues){
    var flat = [];
    if (!Array.isArray(cues)) return flat;
    for (var i = 0; i < cues.length; i++) {
      var c = cues[i];
      if (!c) continue;
      if (Array.isArray(c.words) && c.words.length) {
        for (var j = 0; j < c.words.length; j++) {
          var w = c.words[j];
          var tok = normVi(w && w.text);
          if (tok) flat.push({ tok: tok, start: Number(w.start || 0), end: Number(w.end || w.start || 0) });
        }
      } else if (c.text) {
        var toks = normVi(c.text).split(/\\s+/);
        var cs = Number(c.start || 0);
        var ce = Math.max(cs + 0.1, Number(c.end || cs + 0.5));
        var valid = [];
        for (var k = 0; k < toks.length; k++) if (toks[k]) valid.push(toks[k]);
        for (var m = 0; m < valid.length; m++) {
          var ws = cs + ((ce - cs) * m) / Math.max(1, valid.length);
          var we = cs + ((ce - cs) * (m + 1)) / Math.max(1, valid.length);
          flat.push({ tok: valid[m], start: ws, end: we });
        }
      }
    }
    return flat;
  }
  function computeStepTimings(root, items, maxIdx, cues, d){
    var count = maxIdx + 1;
    var cacheKey = maxIdx + '|' + d.toFixed(2) + '|' + (cues ? cues.length : 0) + '|' + (cues && cues[0] ? (cues[0].text || '') : '');
    if (root.__ttSyncCache && root.__ttSyncCache.key === cacheKey) {
      return root.__ttSyncCache.starts;
    }
    var stepTexts = [];
    for (var k = 0; k <= maxIdx; k++) stepTexts[k] = '';
    items.forEach(function(el){
      var idx = Math.max(0, Math.min(maxIdx, Number(el.getAttribute('data-tt-reveal') || 0)));
      var cueHint = el.getAttribute('data-cue') || '';
      var bodyTxt = el.textContent || '';
      stepTexts[idx] += ' ' + cueHint + ' ' + bodyTxt;
    });

    var flat = flattenSpokenWords(cues);
    var starts = [0];
    var cursor = 0;
    var activeStep = d / Math.max(1, count);

    for (var s = 1; s <= maxIdx; s++) {
      var kws = extractKeywords(stepTexts[s]);
      var kwMap = {};
      for (var q = 0; q < kws.length; q++) kwMap[kws[q]] = 1;
      var bestScore = 0;
      var bestIdx = -1;
      var remainSteps = Math.max(0, maxIdx - s);
      var minStart = Math.max(starts[s - 1] + 0.45, 0.4);
      var maxStart = Math.max(minStart, d - 0.75 - remainSteps * Math.max(0.9, d * 0.16));

      if (flat.length && kws.length) {
        for (var wi = cursor; wi < flat.length; wi++) {
          if (flat[wi].start < minStart) continue;
          if (flat[wi].start > maxStart) break;
          var score = 0;
          var hitMap = {};
          var firstHitIdx = -1;
          var winEnd = Math.min(flat.length, wi + 10);
          for (var wj = wi; wj < winEnd; wj++) {
            var tk = flat[wj].tok;
            if (kwMap[tk] && !hitMap[tk]) {
              hitMap[tk] = 1;
              if (firstHitIdx < 0) firstHitIdx = wj;
              score += 1;
              if (wj + 1 < winEnd && kwMap[flat[wj + 1].tok] && flat[wj + 1].tok !== tk) {
                score += 2;
              }
            }
          }
          if (score > bestScore && firstHitIdx >= 0) {
            bestScore = score;
            bestIdx = firstHitIdx;
          }
        }
      }

      var expectedT = s * activeStep;
      if (bestIdx >= 0 && (bestScore >= 2 || (bestScore === 1 && Math.abs(flat[bestIdx].start - expectedT) <= d * 0.28))) {
        var matchedT = Math.max(minStart, Math.min(maxStart, flat[bestIdx].start));
        starts[s] = Number(matchedT.toFixed(3));
        cursor = bestIdx + 1;
      } else {
        var fb = (Array.isArray(cues) && cues.length >= 2 && count >= 2)
          ? Number(cues[Math.min(cues.length - 1, Math.floor((s * cues.length) / count))]?.start ?? (s * activeStep))
          : (s * activeStep);
        starts[s] = Number(Math.max(minStart, Math.min(maxStart, fb)).toFixed(3));
      }
    }

    root.__ttSyncCache = { key: cacheKey, starts: starts, flat: flat };
    return starts;
  }
  function collectActiveSpokenSet(flat, t){
    var set = {};
    if (!flat || !flat.length) return set;
    var lo = t - 0.38;
    var hi = t + 0.14;
    for (var i = 0; i < flat.length; i++) {
      var w = flat[i];
      if (w.end >= lo && w.start <= hi && w.tok && !STOPWORDS[w.tok] && w.tok.length >= 2) {
        set[w.tok] = 1;
      }
    }
    return set;
  }
  function apply(root, t, dur, cuesOpt){
    var d = Math.max(0.5, Number(dur || 5));
    var cues = Array.isArray(cuesOpt) ? cuesOpt : (typeof window !== 'undefined' && Array.isArray(window.__TT_CUES__) ? window.__TT_CUES__ : []);
    var p = clamp(t / d);
    var items = root.querySelectorAll('[data-tt-reveal]');
    var maxIdx = 0;
    items.forEach(function(el){ maxIdx = Math.max(maxIdx, Number(el.getAttribute('data-tt-reveal') || 0)); });
    var count = maxIdx + 1;
    var stepStarts = items.length ? computeStepTimings(root, items, maxIdx, cues, d) : [0];
    if (typeof window !== 'undefined') window.__ttStepStarts = stepStarts.slice();

    var cam = root.querySelector('.tt-cam');
    var sceneIdx = Number((cam && cam.getAttribute('data-scene-idx')) || 0);
    if (cam) {
      var camMove = (cam.getAttribute('data-cam-move') || 'auto').toLowerCase();
      var autoMoves = ['push_in', 'punch_in', 'pan_right', 'pull_out', 'pan_left', 'dutch_tilt'];
      if (camMove === 'auto') camMove = autoMoves[Math.abs(sceneIdx) % autoMoves.length];
      var s = 1, dx = 0, dy = 0, rot = 0;
      if (camMove === 'static') {
        s = 1; dx = 0; dy = 0; rot = 0;
      } else if (camMove === 'pull_out') {
        var ep = easeInOut(p);
        s = 1.092 - 0.092 * ep;
        dx = 8 * (1 - ep);
        dy = 4 * (1 - ep);
      } else if (camMove === 'pan_left') {
        s = 1.065;
        dx = 22 - 44 * easeInOut(p);
        dy = -3 * p;
      } else if (camMove === 'pan_right') {
        s = 1.065;
        dx = -22 + 44 * easeInOut(p);
        dy = -3 * p;
      } else if (camMove === 'dutch_tilt') {
        var dp = easeInOut(p);
        s = 1.055 + 0.03 * dp;
        dx = -10 * p;
        dy = -4 * p;
        rot = -0.9 + 1.5 * dp;
      } else if (camMove === 'punch_in') {
        var punchT = stepStarts.length > 1 ? Number(stepStarts[1] || d * 0.35) : d * 0.35;
        var pin = expoOut((t - (punchT - 0.05)) / 0.34);
        var pout = stepStarts.length > 2 ? easeInOut((t - (Number(stepStarts[2] || d * 0.72) - 0.05)) / 0.42) : 0;
        s = 1 + 0.025 * p + 0.095 * clamp(pin) - 0.035 * clamp(pout);
        dx = -6 * clamp(pin);
        dy = -10 * clamp(pin);
      } else {
        // push_in default
        s = 1 + 0.092 * easeInOut(p);
        dx = -8 * p;
        dy = -4 * p;
      }
      cam.style.transform = 'scale(' + s.toFixed(4) + ') translate(' + dx.toFixed(2) + 'px,' + dy.toFixed(2) + 'px)' + (rot ? (' rotate(' + rot.toFixed(2) + 'deg)') : '');
      cam.style.opacity = Math.max(0.92, Math.min(1, 0.92 + (t / 0.2) * 0.08)).toFixed(3);
    }
    root.querySelectorAll('.tt-kb-img').forEach(function(img){
      var kbScale = 1 + 0.13 * easeInOut(p);
      var kbDir = (sceneIdx % 2 === 0) ? 1 : -1;
      var kbX = kbDir * (-16 + 32 * easeInOut(p));
      var kbY = -10 * p;
      img.style.transform = 'scale(' + kbScale.toFixed(4) + ') translate(' + kbX.toFixed(2) + 'px,' + kbY.toFixed(2) + 'px)';
    });
    var glow = root.querySelector('.tt-glow');
    if (glow) {
      var gx = 8 + 44 * p + 6 * Math.sin(t * 0.7);
      var gy = 4 + 14 * Math.sin(t * 0.45);
      glow.style.transform = 'translate(' + gx.toFixed(2) + '%,' + gy.toFixed(2) + '%)';
    }
    var wm = root.querySelector('.tt-watermark');
    if (wm) {
      wm.style.transform = 'translateX(' + (-18 * p).toFixed(2) + 'px)';
    }
    root.querySelectorAll('.tt-mask-reveal').forEach(function(el){
      var e = expoOut(Math.max(0.05, t / 0.38));
      var blurPx = (6 * (1 - e)).toFixed(2);
      el.style.filter = e < 0.99 ? ('blur(' + blurPx + 'px)') : 'none';
      el.style.opacity = clamp(e * 1.15).toFixed(3);
      el.querySelectorAll('.tt-mark').forEach(function(mk){
        var mp = expoOut((t - 0.12) / 0.32);
        mk.style.opacity = clamp(0.35 + 0.65 * mp).toFixed(3);
      });
    });
    var emphMode = (root.body && root.body.getAttribute('data-emphasis')) || 'spotlight';
    var flatWords = (root.__ttSyncCache && root.__ttSyncCache.flat) || flattenSpokenWords(cues);

    var drawEls = root.querySelectorAll('[data-tt-len]');
    var dn = drawEls.length;
    if (dn) {
      drawEls.forEach(function(el, i){
        var len = Number(el.getAttribute('data-tt-len') || 0);
        var pstepAttr = el.getAttribute('data-tt-pstep');
        var start = 0;
        var span = Math.max(0.45, Math.min(0.95, d * 0.16));
        if (pstepAttr !== null) {
          var ps = Math.max(0, Math.min(maxIdx, Number(pstepAttr || 0)));
          start = ps <= 0 ? 0.12 : Math.max(0.15, Number(stepStarts[ps] || 0) - 0.22);
        } else {
          var drawSpan = Math.max(1.2, Number(stepStarts[maxIdx] || d * 0.45));
          start = Math.min(drawSpan, i * Math.min(0.22, drawSpan / Math.max(1, dn)));
        }
        var e = easeOut((t - start) / span);
        el.style.strokeDashoffset = (len * (1 - e)).toFixed(1);
      });
    }

    if (items.length) {
      items.forEach(function(el){
        var i = Math.max(0, Math.min(maxIdx, Number(el.getAttribute('data-tt-reveal') || 0)));
        var st = Number(stepStarts[i] || 0);
        var nx = i < maxIdx ? Number(stepStarts[i + 1] || d) : d + 99;
        var isSvg = isSvgNode(el);
        var enterP = count > 1 ? expoOut((t - (st - 0.08)) / 0.54) : expoOut((t - 0.10) / 0.46);
        var exitP = (count > 1 && i < maxIdx) ? easeInOut((t - (nx - 0.08)) / 0.48) : 0;
        var hl = count > 1 ? clamp(enterP * (1 - exitP)) : enterP;
        var isUpcoming = count > 1 && enterP < 0.02;
        var isDone = count > 1 && i < maxIdx && exitP >= 0.98;
        var active = hl >= 0.45;

        var isShot = el.hasAttribute('data-shot');
        var isPaperCard = el.getAttribute('data-paper-card') === '1';
        if (isShot) {
          var shIn = i === 0 ? expoOut(Math.max(0.04, t / 0.34)) : expoOut((t - (st - 0.04)) / 0.36);
          var shOut = (count > 1 && i < maxIdx) ? easeInOut((t - (nx - 0.16)) / 0.24) : 0;
          var shVis = clamp(shIn * (1 - shOut));
          var shBlur = ((1 - shIn) * 8 + shOut * 8).toFixed(2);
          var shScale = (1 + 0.032 * (1 - shIn) - 0.022 * shOut).toFixed(4);
          el.style.opacity = shVis.toFixed(3);
          el.style.transform = 'scale(' + shScale + ')';
          el.style.filter = Number(shBlur) > 0.15 ? ('blur(' + shBlur + 'px)') : 'none';
          el.style.zIndex = shVis > 0.4 ? '6' : '1';
          el.querySelectorAll('.tb-mark').forEach(function(mk){
            var mp = expoOut((t - Math.max(0.08, st + 0.10)) / 0.44);
            mk.style.backgroundSize = (mp * 100).toFixed(1) + '% 100%';
          });
          el.querySelectorAll('[data-wipe="1"]').forEach(function(wEl){
            var wp = expoOut((t - Math.max(0.22, st + 0.28)) / 0.40);
            wEl.style.clipPath = 'inset(0 ' + ((1 - wp) * 100).toFixed(1) + '% 0 0)';
            wEl.style.opacity = clamp(wp * 1.3).toFixed(3);
          });
        } else if (isPaperCard) {
          var pOp = count > 1 ? clamp(enterP) : easeOut((t - 0.08) / 0.35);
          var pTy = 12 * (1 - pOp);
          el.style.opacity = pOp.toFixed(3);
          el.style.transform = 'translateY(' + pTy.toFixed(2) + 'px)';
          el.style.zIndex = active ? '5' : '';
          if (el.getAttribute('data-wipe') === '1') {
            el.style.clipPath = 'inset(0 ' + ((1 - pOp) * 100).toFixed(1) + '% 0 0)';
          }
          el.querySelectorAll('.tb-mark').forEach(function(mk){
            var mp = easeOut((t - Math.max(0, st - 0.02)) / 0.45);
            mk.style.backgroundSize = (mp * 100).toFixed(1) + '% 100%';
          });
        } else {
          var isLight = Boolean(root.body && root.body.classList && root.body.classList.contains('tt-light-theme'));
          var isDimFocus = emphMode === 'dim_focus';
          var isPunchZoom = emphMode === 'punch_zoom';
          var baseUpOp = isDimFocus ? (isLight ? 0.38 : 0.20) : (isLight ? (isSvg ? 0.48 : 0.64) : (isSvg ? 0.24 : 0.34));
          var baseDoneOp = isDimFocus ? (isLight ? 0.48 : 0.34) : (isLight ? (isSvg ? 0.86 : 0.84) : (isSvg ? 0.72 : 0.62));
          var op = baseUpOp + (1 - baseUpOp) * enterP - (1 - baseDoneOp) * exitP;
          var lift = isPunchZoom ? 4.2 : 2.0;
          var ty = isSvg ? 0 : (8 * (1 - enterP) - lift * hl);
          var scBoost = isSvg ? 0.032 : (isPunchZoom ? 0.052 : 0.022);
          var sc = (0.980 + (1 - 0.980) * enterP) + scBoost * hl - 0.008 * exitP;

          el.style.opacity = clamp(op).toFixed(3);
          el.style.transform = isSvg
            ? ('scale(' + sc.toFixed(4) + ')')
            : ('translateY(' + ty.toFixed(2) + 'px) scale(' + sc.toFixed(4) + ')');
          el.style.zIndex = active ? '5' : '';
          el.querySelectorAll('.tt-mark').forEach(function(mk){
            var mp = expoOut((t - Math.max(0, st - 0.04)) / 0.32);
            mk.style.opacity = clamp(0.45 + 0.55 * mp).toFixed(3);
          });

          if (isSvg) {
            var sat = isLight ? 1 : (0.68 + 0.32 * hl);
            var dsA = ((isLight ? 0.52 : 0.72) * hl).toFixed(3);
            var dsR = (13 * hl).toFixed(1);
            var dsRgb = isLight ? '234,88,12' : '251,191,36';
            el.style.filter = hl > 0.02
              ? ('saturate(' + sat.toFixed(2) + ') drop-shadow(0 0 ' + dsR + 'px rgba(' + dsRgb + ',' + dsA + '))')
              : (isLight ? '' : ('saturate(' + sat.toFixed(2) + ')'));
          } else {
            var cardEl = el.classList && el.classList.contains('tl-item') ? (el.querySelector('.tl-card') || el) : el;
            if (hl > 0.02) {
              if (isLight) {
                var lRingA = (0.85 * hl).toFixed(3);
                var lShadA = (0.14 * hl).toFixed(3);
                cardEl.style.borderColor = 'rgba(234,88,12,' + Math.min(1, 0.5 + 0.5 * hl).toFixed(3) + ')';
                cardEl.style.boxShadow = '0 0 0 2px rgba(234,88,12,' + lRingA + '),0 ' + (10 * hl).toFixed(1) + 'px ' + (24 * hl).toFixed(1) + 'px rgba(15,23,42,' + lShadA + ')';
                cardEl.style.backgroundImage = '';
              } else {
                var ringA = (0.82 * hl).toFixed(3);
                var glowA = (0.24 * hl).toFixed(3);
                var bgA = (0.12 * hl).toFixed(3);
                var bgB = (0.045 * hl).toFixed(3);
                cardEl.style.borderColor = 'rgba(251,191,36,' + Math.min(1, 0.35 + 0.65 * hl).toFixed(3) + ')';
                cardEl.style.boxShadow = '0 0 0 2px rgba(251,191,36,' + ringA + '),0 0 ' + (24 * hl).toFixed(1) + 'px rgba(245,158,11,' + glowA + '),0 ' + (14 * hl).toFixed(1) + 'px ' + (30 * hl).toFixed(1) + 'px rgba(0,0,0,' + (0.36 * hl).toFixed(3) + ')';
                cardEl.style.backgroundImage = 'linear-gradient(120deg,rgba(245,158,11,' + bgA + ') 0%,rgba(56,189,248,' + bgB + ') 100%)';
              }
            } else {
              cardEl.style.borderColor = '';
              cardEl.style.boxShadow = '';
              cardEl.style.backgroundImage = '';
            }
            el.style.filter = (!isLight && count > 1 && hl < 0.98) ? ('saturate(' + (0.64 + 0.36 * hl).toFixed(2) + ')') : '';
          }
        }

        el.classList.toggle('tt-active', active);
        el.classList.toggle('tt-dim', !active && count > 1);
        el.classList.toggle('tt-upcoming', isUpcoming);
        el.classList.toggle('tt-done', isDone);

        var fill = el.querySelector('.bar-fill');
        if (fill) fill.style.transform = 'scaleX(' + expoOut((t - Math.max(0.12, st - 0.06)) / 0.68).toFixed(3) + ')';
      });
    }
    root.querySelectorAll('[data-needle]').forEach(function(el){
      var targetAng = Number(el.getAttribute('data-angle') || 54);
      var trig = stepStarts.length > 1 ? Number(stepStarts[1] || d * 0.35) : 0.4;
      var np = expoOut((t - Math.max(0.15, trig - 0.12)) / 0.85);
      var ang = -72 + (targetAng + 72) * np;
      el.style.transform = 'rotate(' + ang.toFixed(2) + 'deg)';
    });
    root.querySelectorAll('[data-strike]').forEach(function(el){
      var sp = expoOut((t - 0.35) / 0.45);
      el.style.clipPath = 'inset(0 ' + ((1 - sp) * 100).toFixed(1) + '% 0 0)';
    });
    root.querySelectorAll('[data-wave-bar]').forEach(function(el, idx){
      var amp = 0.42 + 0.58 * Math.abs(Math.sin(t * 4.4 + idx * 0.52));
      el.style.transform = 'scaleY(' + amp.toFixed(3) + ')';
    });
    root.querySelectorAll('.tt-kb-img').forEach(function(el){
      var ks = 1 + 0.085 * easeInOut(p);
      var kx = -14 * p;
      var ky = -6 * p;
      el.style.transform = 'scale(' + ks.toFixed(4) + ') translate(' + kx.toFixed(2) + 'px,' + ky.toFixed(2) + 'px)';
    });
    root.querySelectorAll('[data-mote]').forEach(function(el){
      var idx = Number(el.getAttribute('data-mote') || 0);
      var mdx = Math.sin(t * (0.45 + idx * 0.08) + idx * 1.3) * 14;
      var mdy = -t * (7 + idx * 2) + Math.cos(t * 0.5 + idx) * 8;
      var mop = 0.18 + 0.24 * (0.5 + 0.5 * Math.sin(t * 1.1 + idx * 0.9));
      el.style.transform = 'translate(' + mdx.toFixed(1) + 'px,' + (mdy % 48).toFixed(1) + 'px)';
      el.style.opacity = mop.toFixed(3);
    });
    root.querySelectorAll('[data-count-to]').forEach(function(el){
      var target = Number(el.getAttribute('data-count-to') || 100);
      var suffix = el.getAttribute('data-suffix') || '';
      var row = el.closest('[data-tt-reveal]');
      var idx = row ? Math.max(0, Math.min(maxIdx, Number(row.getAttribute('data-tt-reveal') || 0))) : 0;
      var base = Math.max(0.15, Number(stepStarts[idx] || 0));
      var val = Math.round(target * easeOut((t - base) / Math.max(0.75, d * 0.28)));
      el.textContent = val + suffix;
    });
    var bar = root.querySelector('#tt-progress-fill');
    if (bar) bar.style.width = (p * 100).toFixed(2) + '%';
  }
  window.__ttMotion = { prepare: prepare, apply: apply };
})();
`;

function buildSubtitleCss(subtitleStyle = 'cinema', isPortrait = false) {
  const st = String(subtitleStyle || 'cinema').toLowerCase();
  const bottom = isPortrait ? '82px' : '24px';
  const fontSz = isPortrait ? '25px' : '24px';
  if (st === 'tiktok') {
    return `
.tt-sub-dock{position:absolute;left:24px;right:24px;bottom:${isPortrait ? '130px' : '34px'};z-index:9999;display:flex;justify-content:center;pointer-events:none}
.tt-sub-pill{padding:6px 14px;max-width:94%;text-align:center;font-family:'Segoe UI',system-ui,sans-serif;font-size:${isPortrait ? '30px' : '28px'};font-weight:900;line-height:1.28;color:#FFFFFF;text-shadow:0 3px 0 #000,-2px -2px 0 #000,2px -2px 0 #000,-2px 2px 0 #000,2px 2px 0 #000,0 8px 18px rgba(0,0,0,.75)}
.tt-sub-w{display:inline-block;margin:0 4px}
.tt-sub-w.spoken{color:#F8FAFC}
.tt-sub-w.active{color:#FACC15;transform:scale(1.1)}
`;
  }
  if (st === 'box') {
    return `
.tt-sub-dock{position:absolute;left:${isPortrait ? '24px' : '64px'};right:${isPortrait ? '24px' : '64px'};bottom:${bottom};z-index:9999;display:flex;justify-content:center;pointer-events:none}
.tt-sub-pill{background:rgba(9,12,18,0.86);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,0.16);border-radius:12px;padding:10px 20px;max-width:92%;text-align:center;font-family:'Segoe UI',system-ui,sans-serif;font-size:${fontSz};font-weight:700;line-height:1.38;color:#E2E8F0;box-shadow:0 10px 28px rgba(0,0,0,0.45)}
.tt-sub-w{display:inline-block;margin:0 3px}
.tt-sub-w.spoken{color:#FFFFFF}
.tt-sub-w.active{color:#FBBF24;transform:scale(1.06)}
`;
  }
  // Default: cinema minimal (no bulky box, soft bottom gradient scrim)
  return `
.tt-sub-scrim{position:absolute;left:0;right:0;bottom:0;height:${isPortrait ? '220px' : '150px'};background:linear-gradient(180deg,rgba(0,0,0,0) 0%,rgba(8,10,15,.84) 100%);pointer-events:none;z-index:9990}
.tt-sub-dock{position:absolute;left:${isPortrait ? '26px' : '84px'};right:${isPortrait ? '26px' : '84px'};bottom:${bottom};z-index:9999;display:flex;justify-content:center;pointer-events:none}
.tt-sub-pill{padding:4px 12px;max-width:92%;text-align:center;font-family:'Segoe UI',system-ui,sans-serif;font-size:${fontSz};font-weight:700;line-height:1.42;color:rgba(241,245,249,.82);text-shadow:0 2px 10px rgba(0,0,0,.9),0 1px 3px rgba(0,0,0,.95);letter-spacing:.15px}
.tt-sub-w{display:inline-block;margin:0 3px}
.tt-sub-w.spoken{color:#FFFFFF}
.tt-sub-w.active{color:#FBBF24}
body.tt-light-theme .tt-sub-scrim{display:none!important}
body.tt-light-theme .tt-sub-pill{background:rgba(15,23,42,0.92)!important;color:#E2E8F0!important;padding:7px 20px!important;border-radius:10px!important;text-shadow:none!important;box-shadow:0 8px 24px rgba(15,23,42,0.22)!important}
body.tt-light-theme .tt-sub-w.spoken{color:#FFFFFF!important}
body.tt-light-theme .tt-sub-w.active{color:#FACC15!important}
body.tb-paper .tt-sub-pill{background:rgba(24,25,28,0.88)!important;color:#F8FAFC!important;padding:6px 15px!important;border-radius:4px!important;font-size:${isPortrait ? '22px' : '21px'}!important;box-shadow:0 4px 14px rgba(0,0,0,0.18)!important}
`;
}

function buildTimelineRuntime(cues = [], showSubtitles = true, isPortrait = false, subtitleStyle = 'cinema') {
  const enabled = showSubtitles && String(subtitleStyle || 'cinema').toLowerCase() !== 'none';
  const cuesJson = JSON.stringify(cues || []);
  const subCss = buildSubtitleCss(subtitleStyle, isPortrait);
  const scrimHtml = String(subtitleStyle || 'cinema').toLowerCase() === 'cinema' && enabled
    ? '<div class="tt-sub-scrim"></div>'
    : '';
  return `<style id="tt-runtime-css">${subCss}</style>
${scrimHtml}
<div class="tt-sub-dock" id="tt-sub-dock" style="display:none"><div class="tt-sub-pill" id="tt-sub-pill"></div></div>
<script>${MOTION_CORE_JS}</script>
<script>
(function(){
  if (window.__ttMotion) window.__ttMotion.prepare(document);
  const CUES = ${cuesJson};
  window.__TT_CUES__ = CUES;
  const SHOW_SUBS = ${enabled ? 'true' : 'false'};
  const root = document.documentElement;
  function renderSub(t, cueOverride) {
    const dock = document.getElementById('tt-sub-dock');
    const pill = document.getElementById('tt-sub-pill');
    if (!dock || !pill || !SHOW_SUBS) { if (dock) dock.style.display = 'none'; return; }
    const cue = cueOverride || CUES.find(c => t >= c.start && t <= c.end);
    if (!cue) { dock.style.display = 'none'; return; }
    dock.style.display = 'flex';
    if (Array.isArray(cue.words) && cue.words.length) {
      pill.innerHTML = cue.words.map(w => {
        const cls = t >= w.start && t <= w.end ? 'tt-sub-w active' : (t > w.end ? 'tt-sub-w spoken' : 'tt-sub-w');
        const txt = String(w.text || '').replace(/&/g,'&amp;').replace(/</g,'&lt;');
        return '<span class="' + cls + '">' + txt + '</span>';
      }).join(' ');
    } else {
      pill.textContent = cue.text || '';
    }
  }
  window.__seekTo = function(t, dur, cueOverride) {
    const d = Math.max(0.1, Number(dur || 5));
    const p = Math.max(0, Math.min(1, Number(t || 0) / d));
    root.style.setProperty('--t', Number(t || 0).toFixed(3));
    root.style.setProperty('--dur', d.toFixed(3));
    root.style.setProperty('--p', p.toFixed(4));
    try {
      for (const anim of document.getAnimations()) {
        anim.pause();
        anim.currentTime = Number(t || 0) * 1000;
      }
    } catch {}
    if (window.__ttMotion) window.__ttMotion.apply(document, Number(t || 0), d, CUES);
    renderSub(Number(t || 0), cueOverride);
  };
  window.__restartPreview = function() {
    window.__ttPreviewStart = performance.now();
  };
  if (!window.__RENDER_MODE__) {
    window.__ttPreviewStart = performance.now();
    const loopDur = CUES.length ? Math.max(4, CUES[CUES.length - 1].end + 0.5) : 5.0;
    function tick(now) {
      if (window.__RENDER_MODE__) return;
      const elapsed = ((now - (window.__ttPreviewStart || now)) / 1000) % loopDur;
      window.__seekTo(elapsed, loopDur);
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
})();
</script>`;
}

function buildAutoFlowchartSvg(pts, portrait = false, isLight = false) {
  const items = (pts.length ? pts : ['Bước 1', 'Bước 2', 'Bước 3']).slice(0, 4);
  const nodeFill = isLight ? '#FFFFFF' : 'rgba(15,23,42,.92)';
  const nodeStroke0 = isLight ? '#EA580C' : '#F97316';
  const nodeStrokeN = isLight ? '#0F766E' : '#38BDF8';
  const lineStroke = isLight ? '#0F766E' : '#38BDF8';
  const arrowStroke = isLight ? '#C2410C' : '#F97316';
  const textMain = isLight ? '#0F172A' : '#F8FAFC';
  const textSub = isLight ? '#334155' : '#CBD5E1';
  if (portrait) {
    const nodes = items.map((p, i) => {
      const y = 45 + i * 110;
      const arrow = i < items.length - 1
        ? `<line x1="80" y1="${y + 44}" x2="80" y2="${y + 72}" stroke="${lineStroke}" stroke-width="3" stroke-linecap="round" data-draw="1"/>`
        : '';
      return `${arrow}<g data-step="${i}">
        <rect x="36" y="${y}" width="540" height="72" rx="14" fill="${nodeFill}" stroke="${nodeStroke0}" stroke-width="2.2" data-draw="1"/>
        <circle cx="80" cy="${y + 36}" r="18" fill="${nodeStroke0}" data-no-draw="1"/>
        <text x="80" y="${y + 42}" text-anchor="middle" fill="#fff" font-size="16" font-weight="800" font-family="Segoe UI,sans-serif">${i + 1}</text>
        <text x="116" y="${y + 42}" fill="${textMain}" font-size="19" font-weight="700" font-family="Segoe UI,sans-serif">${p.slice(0, 38)}</text>
      </g>`;
    }).join('');
    return `<svg data-svg-stage="1" viewBox="0 0 620 490" style="width:100%;height:100%">${nodes}</svg>`;
  }

  const coords = items.length <= 2
    ? [[180, 190], [640, 190]]
    : items.length === 3
      ? [[140, 180], [450, 180], [760, 180]]
      : [[140, 110], [450, 110], [760, 110], [450, 295]];

  const lines = [];
  for (let i = 0; i < items.length - 1; i += 1) {
    const [x1, y1] = coords[i];
    const [x2, y2] = coords[i + 1];
    const mx = (x1 + x2) / 2;
    const d = y1 === y2 ? `M ${x1 + 95} ${y1} L ${x2 - 95} ${y2}` : `M ${x1} ${y1 + 52} C ${x1} ${y1 + 120}, ${x2} ${y2 - 120}, ${x2} ${y2 - 52}`;
    lines.push(`<path d="${d}" fill="none" stroke="${lineStroke}" stroke-width="3.2" stroke-linecap="round" data-draw="1"/>`);
    if (y1 === y2) {
      lines.push(`<path d="M ${mx + 8} ${y1 - 7} L ${mx + 20} ${y1} L ${mx + 8} ${y1 + 7}" fill="none" stroke="${arrowStroke}" stroke-width="3" stroke-linecap="round" data-draw="1"/>`);
    }
  }

  const nodes = items.map((p, i) => {
    const [cx, cy] = coords[i];
    const words = p.split(/\s+/);
    const l1 = words.slice(0, Math.ceil(words.length / 2)).join(' ').slice(0, 22);
    const l2 = words.slice(Math.ceil(words.length / 2)).join(' ').slice(0, 22);
    return `<g data-step="${i}">
      <rect x="${cx - 110}" y="${cy - 52}" width="220" height="104" rx="16" fill="${nodeFill}" stroke="${i === 0 ? nodeStroke0 : nodeStrokeN}" stroke-width="2.2" data-draw="1"/>
      <circle cx="${cx - 76}" cy="${cy - 22}" r="15" fill="${nodeStroke0}" data-no-draw="1"/>
      <text x="${cx - 76}" y="${cy - 17}" text-anchor="middle" fill="#fff" font-size="13" font-weight="800" font-family="Segoe UI,sans-serif">0${i + 1}</text>
      <text x="${cx}" y="${l2 ? cy + 8 : cy + 16}" text-anchor="middle" fill="${textMain}" font-size="16" font-weight="700" font-family="Segoe UI,sans-serif">${l1}</text>
      ${l2 ? `<text x="${cx}" y="${cy + 30}" text-anchor="middle" fill="${textSub}" font-size="15" font-weight="600" font-family="Segoe UI,sans-serif">${l2}</text>` : ''}
    </g>`;
  }).join('');

  return `<svg data-svg-stage="1" viewBox="0 0 900 400" style="width:100%;height:100%">${lines.join('')}${nodes}</svg>`;
}

function buildDefaultSymbolicSvg(num, isLight = false) {
  const txtCol = isLight ? '#0F172A' : '#F8FAFC';
  const ringBg = isLight ? 'rgba(234,88,12,.14)' : 'rgba(249,115,22,.16)';
  const outerStroke = isLight ? 'rgba(234,88,12,.45)' : 'rgba(249,115,22,.35)';
  const innerStroke = isLight ? '#0F766E' : '#14B8A6';
  const waveStroke = isLight ? '#EA580C' : '#F97316';
  return `<svg data-svg-stage="1" viewBox="0 0 520 380" style="width:100%;height:100%">
    <circle cx="260" cy="190" r="136" fill="none" stroke="${outerStroke}" stroke-width="2.5" data-draw="1"/>
    <circle cx="260" cy="190" r="96" fill="none" stroke="${innerStroke}" stroke-width="2.8" data-draw="1"/>
    <path d="M 110 190 Q 185 95, 260 190 T 410 190" fill="none" stroke="${waveStroke}" stroke-width="3.5" stroke-linecap="round" data-draw="1"/>
    <circle cx="260" cy="190" r="38" fill="${ringBg}" stroke="${waveStroke}" stroke-width="2.8" data-draw="1"/>
    <text x="260" y="201" text-anchor="middle" fill="${txtCol}" font-size="30" font-weight="800" font-family="${SERIF_STACK}">${String(num).padStart(2, '0')}</text>
  </svg>`;
}

function sanitizeSvg(rawSvg) {
  const s = String(rawSvg || '').trim();
  if (!s.toLowerCase().includes('<svg')) return '';
  return s.replace(/<script\b[\s\S]*?<\/script>/gi, '');
}

function formatInlineMarks(rawText) {
  const s = esc(rawText);
  if (!/==[^=\n]+==|\*\*[^*\n]+\*\*/.test(s)) return s;
  return s.replace(/==([^=\n]+)==|\*\*([^*\n]+)\*\*/g, (_, a, b) => `<span class="tt-mark">${a || b}</span>`);
}

function wrapTbMark(txt, withInk = false) {
  if (!withInk) return `<span class="tb-mark">${txt}</span>`;
  return `<span class="tb-mark"><span class="tb-mark-txt">${txt}</span><svg class="tb-ink-line" viewBox="0 0 200 14" preserveAspectRatio="none"><path d="M3 9 Q 100 2, 197 9" fill="none" stroke="#D44B3E" stroke-width="4.2" stroke-linecap="round"/></svg></span>`;
}

function formatMarkerHeadline(rawText, withInk = false) {
  const raw = String(rawText || '').trim();
  if (!raw) return '';
  if (/==[^=\n]+==|\*\*[^*\n]+\*\*/.test(raw)) {
    return esc(raw).replace(/==([^=\n]+)==|\*\*([^*\n]+)\*\*/g, (_, a, b) => wrapTbMark(a || b, withInk));
  }
  const numMatch = raw.match(/(~?\d+(?:[.,]\d+)?(?:\s*(?:%|tấn|triệu|tỷ|nghìn|năm|tháng|ngày|bước|tiêu chí|quốc gia))?)/i);
  if (numMatch) {
    const target = numMatch[1];
    const idx = raw.indexOf(target);
    return `${esc(raw.slice(0, idx))}${wrapTbMark(esc(target), withInk)}${esc(raw.slice(idx + target.length))}`;
  }
  const words = raw.split(/\s+/).filter(Boolean);
  if (words.length >= 3) {
    const head = words.slice(0, -2).join(' ');
    const tail = words.slice(-2).join(' ');
    return `${esc(head)} ${wrapTbMark(esc(tail), withInk)}`;
  }
  return wrapTbMark(esc(raw), withInk);
}

const PAPER_CANVAS_CSS = `
body.tb-paper{background-color:#E6E8EB;background-image:${PAPER_CRUMPLE_SVG_URI};background-size:cover;background-position:center;color:#141517;font-family:${CONDENSED_STACK}}
.tb-paper .tt-watermark{color:rgba(20,21,23,.035)}
.tb-paper .tt-glow{display:none}
.tb-paper .tt-vignette{background:radial-gradient(ellipse at center,rgba(0,0,0,0) 64%,rgba(20,21,23,.14) 100%)}
.tb-badge{display:inline-block;background:#141517;color:#FFFFFF;font-family:${CONDENSED_STACK};font-size:17px;font-weight:800;letter-spacing:2.8px;text-transform:uppercase;padding:7px 20px;border-radius:2px;box-shadow:0 6px 16px rgba(0,0,0,.14)}
.tb-red-bar{display:inline-block;background:#D44B3E;color:#FFFFFF;font-family:${CONDENSED_STACK};font-size:22px;font-weight:800;letter-spacing:1.4px;text-transform:uppercase;padding:8px 24px;border-radius:2px;box-shadow:0 6px 16px rgba(212,75,62,.24)}
.tb-mark{display:inline-block;padding:0 12px;margin:0 2px;background-image:linear-gradient(90deg,#F5C518,#F5C518);background-repeat:no-repeat;background-position:left center;background-size:100% 100%;border-radius:3px;color:#111214;box-decoration-break:clone;-webkit-box-decoration-break:clone}
.tb-tape{position:absolute;width:86px;height:24px;background:rgba(204,193,168,.80);border-left:1px dashed rgba(120,110,90,.35);border-right:1px dashed rgba(120,110,90,.35);box-shadow:0 2px 6px rgba(0,0,0,.12);z-index:4}
`;

export function buildStandaloneTblsMultiCamHtml(scene, total = 8, aspectRatio = '16:9', projectTitle = '', opts = {}) {
  const spec = ASPECT_RATIOS[aspectRatio] || ASPECT_RATIOS['16:9'];
  const portrait = spec.isPortrait;
  const num = Number(scene.number || 1);
  const rawPts = (scene.points || []).map((p) => String(p || '').trim()).filter(Boolean);
  const ctxTag = esc((scene.leftLabel || `CHƯƠNG ${String(num).padStart(2, '0')}` || projectTitle || 'HỒ SƠ').slice(0, 34));
  const endTag = esc((scene.rightLabel || projectTitle || 'TOÀN BỘ TƯ LIỆU').slice(0, 36));
  const shot0Head = formatMarkerHeadline(scene.title || 'SỰ KIỆN TRỌNG TÂM', true);
  const beat0 = rawPts[0] ? esc(String(rawPts[0]).toUpperCase()) : '';
  const beat1Raw = rawPts[1] || rawPts[0] || scene.title || '';
  const beat2Raw = rawPts[2] || '';
  const sceneImgUrl = scene.imageDataUrl || imageToDataUrl(scene.imagePath);
  const customSvg = sanitizeSvg(scene.svgVisual);
  const pad = aspectRatio === '9:16'
    ? '52px 38px 205px 38px'
    : (portrait ? '44px 44px 160px 44px' : '42px 70px 125px 70px');
  const hSz0 = portrait ? '50px' : '74px';
  const hSz2 = portrait ? '42px' : '58px';
  const baseCss = opts.includeBaseCss || '';

  let shot1Html = '';
  if (sceneImgUrl) {
    shot1Html = `
      <div class="tb-shot" data-shot="1">
        <div class="tb-polaroid">
          <div class="tb-tape" style="top:-12px;left:22px;transform:rotate(-26deg)"></div>
          <div class="tb-tape" style="bottom:-12px;right:22px;transform:rotate(-22deg)"></div>
          <div class="tb-stamp">TƯ LIỆU</div>
          <div class="tb-photo-in">
            <img class="tb-photo-img" data-tbls-img="1" src="${sceneImgUrl}" />
            <div class="tb-brk tb-brk-tl"></div>
            <div class="tb-brk tb-brk-br"></div>
          </div>
        </div>
        ${beat1Raw ? `<div class="tb-badge" data-wipe="1" style="margin-top:16px;font-size:15.5px;letter-spacing:2px">${esc(String(beat1Raw).toUpperCase())}</div>` : ''}
      </div>`;
  } else if (customSvg) {
    shot1Html = `
      <div class="tb-shot" data-shot="1">
        <div class="tb-svg-stage" data-svg-stage="1">
          <div class="tb-tape" style="top:-12px;left:24px;transform:rotate(-18deg)"></div>
          <div class="tb-tape" style="bottom:-12px;right:24px;transform:rotate(-15deg)"></div>
          <div class="tb-stamp">SƠ ĐỒ</div>
          ${customSvg}
        </div>
        ${beat1Raw ? `<div class="tb-badge" data-wipe="1" style="margin-top:14px;font-size:15px;letter-spacing:2px">${esc(String(beat1Raw).toUpperCase())}</div>` : ''}
      </div>`;
  } else {
    shot1Html = `
      <div class="tb-shot" data-shot="1">
        <div class="tb-strip-top">${ctxTag}</div>
        <div class="tb-strip-main">
          <div class="tb-tape" style="top:-11px;left:18px;transform:rotate(-16deg)"></div>
          <div class="tb-tape" style="bottom:-11px;right:18px;transform:rotate(-14deg)"></div>
          <div class="tb-stamp">TRỌNG TÂM</div>
          <div class="tb-qtxt">${formatMarkerHeadline(beat1Raw, true)}</div>
        </div>
      </div>`;
  }

  const shot2Html = beat2Raw ? `
    <div class="tb-shot" data-shot="2">
      <div class="tb-kicker">ĐIỂM CHỐT · ${String(num).padStart(2, '0')}</div>
      <div class="tb-h2">${formatMarkerHeadline(beat2Raw, true)}</div>
      <div class="tb-badge" data-wipe="1" style="font-size:15.5px;letter-spacing:2.4px">${endTag}</div>
    </div>` : '';

  return `<style>*{box-sizing:border-box;margin:0;padding:0}${baseCss}${PAPER_CANVAS_CSS}
body{width:100vw;height:100vh;overflow:hidden;position:relative;background-color:#E6E8EB;color:#141517;font-family:${CONDENSED_STACK}}
.tb-world{position:relative;width:100vw;height:100vh;overflow:hidden;background-color:#E6E8EB;background-image:${PAPER_CRUMPLE_SVG_URI};background-size:cover;background-position:center;color:#141517;font-family:${CONDENSED_STACK}}
.tb-grid{position:absolute;inset:-14%;background-image:linear-gradient(to right,rgba(20,21,23,.048) 1px,transparent 1px),linear-gradient(to bottom,rgba(20,21,23,.048) 1px,transparent 1px);background-size:48px 48px;pointer-events:none;z-index:0;will-change:transform}
.tb-spot-vig{position:absolute;inset:0;background:radial-gradient(ellipse at center,rgba(0,0,0,0) 58%,rgba(20,21,23,.16) 100%);pointer-events:none;z-index:7;transition:none}
.tb-hud{position:absolute;inset:18px 24px;pointer-events:none;z-index:8;display:flex;justify-content:space-between;align-items:flex-start;font-size:11.5px;font-weight:800;letter-spacing:2px;color:rgba(20,21,23,.55);text-transform:uppercase}
.tb-rec-dot{display:inline-block;width:8px;height:8px;border-radius:50%;background:#D44B3E;margin-right:6px;vertical-align:middle}
.tb-rig{position:relative;width:100%;height:100%;perspective:1150px;transform-style:preserve-3d;z-index:2}
.tb-shot{position:absolute;inset:0;padding:${pad};display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:18px;transform-origin:50% 48%;will-change:transform,opacity,filter;backface-visibility:hidden}
.tb-h1{font-family:${CONDENSED_STACK};font-size:${hSz0};font-weight:900;line-height:1.08;letter-spacing:-0.015em;text-transform:uppercase;color:#111214;max-width:1100px}
.tb-h2{font-family:${CONDENSED_STACK};font-size:${hSz2};font-weight:900;line-height:1.12;letter-spacing:-0.01em;text-transform:uppercase;color:#111214;max-width:1040px}
.tb-badge{display:inline-block;background:#141517;color:#FFFFFF;font-family:${CONDENSED_STACK};font-size:16.5px;font-weight:800;letter-spacing:2.6px;text-transform:uppercase;padding:7px 20px;border-radius:2px;box-shadow:0 8px 18px rgba(0,0,0,.16)}
.tb-red-bar{display:inline-block;background:#D44B3E;color:#FFFFFF;font-family:${CONDENSED_STACK};font-size:21px;font-weight:800;letter-spacing:1.4px;text-transform:uppercase;padding:8px 24px;border-radius:2px;box-shadow:0 8px 20px rgba(212,75,62,.26)}
.tb-kicker{display:inline-block;background:#D44B3E;color:#FFFFFF;font-family:${CONDENSED_STACK};font-size:14px;font-weight:900;letter-spacing:2.6px;text-transform:uppercase;padding:5px 16px;border-radius:2px;box-shadow:0 6px 14px rgba(212,75,62,.24)}
.tb-mark{position:relative;display:inline-block;padding:0 12px 3px;margin:0 2px;background-image:linear-gradient(90deg,#F5C518,#F5C518);background-repeat:no-repeat;background-position:left center;background-size:100% 100%;border-radius:3px;color:#111214;box-decoration-break:clone;-webkit-box-decoration-break:clone}
.tb-mark-txt{position:relative;z-index:1}
.tb-ink-line{position:absolute;left:4px;right:4px;bottom:-6px;width:calc(100% - 8px);height:10px;overflow:visible;pointer-events:none;z-index:2}
.tb-ink-line path{stroke-dasharray:220;stroke-dashoffset:0}
.tb-strip-top{background:#F4EFE6;border:1px solid rgba(20,21,23,.16);padding:10px 26px;font-family:${CONDENSED_STACK};font-size:20px;font-weight:800;letter-spacing:2.4px;text-transform:uppercase;color:#141517;box-shadow:0 10px 22px rgba(0,0,0,.12)}
.tb-strip-main{position:relative;background:#F4EFE6;border:1px solid rgba(20,21,23,.16);padding:${portrait ? '24px 26px' : '32px 48px'};max-width:960px;transform:rotate(-0.8deg);box-shadow:0 22px 42px rgba(0,0,0,.17),0 4px 12px rgba(0,0,0,.09)}
.tb-qtxt{font-family:${CONDENSED_STACK};font-size:${portrait ? '34px' : '44px'};font-weight:900;line-height:1.18;text-transform:uppercase;color:#141517}
.tb-polaroid{position:relative;background:#FAF8F4;padding:12px 12px 26px 12px;border:1px solid rgba(20,21,23,.16);box-shadow:0 24px 48px rgba(0,0,0,.24);transform:rotate(-1.6deg);width:${portrait ? '84%' : '560px'};height:${portrait ? '280px' : '370px'};overflow:visible}
.tb-photo-in{position:relative;width:100%;height:100%;overflow:hidden;background:#18191B}
.tb-photo-img{width:100%;height:100%;object-fit:cover;filter:grayscale(100%) contrast(1.18) sepia(.12);transform-origin:50% 45%;will-change:transform}
.tb-brk{position:absolute;width:24px;height:24px;border:3px solid #D44B3E;pointer-events:none;z-index:3}
.tb-brk-tl{top:10px;left:10px;border-right:none;border-bottom:none}
.tb-brk-br{bottom:10px;right:10px;border-left:none;border-top:none}
.tb-stamp{position:absolute;top:-14px;right:-16px;padding:4px 12px;border:2.5px solid #D44B3E;color:#D44B3E;background:rgba(250,248,244,.92);font-size:13px;font-weight:900;letter-spacing:2.4px;text-transform:uppercase;transform:rotate(9deg);z-index:6;box-shadow:0 4px 12px rgba(212,75,62,.18)}
.tb-svg-stage{position:relative;width:${portrait ? '92%' : '720px'};height:${portrait ? '280px' : '380px'};background:#F7F5EE;border:2.5px solid #141517;padding:16px;box-shadow:0 20px 40px rgba(0,0,0,.16);display:flex;align-items:center;justify-content:center}
.tb-svg-stage svg{width:100%;height:100%}
</style>
<div class="tt-progress"><div id="tt-progress-fill"></div></div>
<div class="tb-world" data-auto-tbls="1" data-scene-num="${num}">
  <div class="tb-grid"></div>
  <div class="tb-hud">
    <div><span class="tb-rec-dot"></span>HỒ SƠ ${String(num).padStart(2, '0')}/${String(total).padStart(2, '0')}</div>
    <div>${endTag}</div>
  </div>
  <div class="tb-rig">
    <div class="tb-shot" data-shot="0">
      <div class="tb-badge">${ctxTag}</div>
      <div class="tb-h1">${shot0Head}</div>
      ${beat0 ? `<div class="tb-red-bar" data-wipe="1">${beat0}</div>` : ''}
    </div>
    ${shot1Html}
    ${shot2Html}
  </div>
  <div class="tb-spot-vig"></div>
</div>
<script>
(function(){
  function cl(v,a,b){ return Math.max(a, Math.min(b, v)); }
  function eo(x){ var c=cl(x,0,1); return c>=1?1:1-Math.pow(2,-10*c); }
  function eio(x){ var c=cl(x,0,1); return c<0.5?4*c*c*c:1-Math.pow(-2*c+2,3)/2; }
  window.__runTblsMultiCam = function(t, dur, cues){
    var world = document.querySelector('.tb-world[data-auto-tbls="1"]');
    if (!world) return;
    var d = Math.max(0.5, Number(dur || 8));
    var p = cl(Number(t || 0) / d, 0, 1);
    var sNum = Number(world.getAttribute('data-scene-num') || 1);
    var dir = (sNum % 2 === 0) ? -1 : 1;
    var shots = Array.prototype.slice.call(world.querySelectorAll('.tb-shot[data-shot]'));
    if (!shots.length) return;
    var n = shots.length;
    var rawStarts = (Array.isArray(window.__ttStepStarts) && window.__ttStepStarts.length >= n)
      ? window.__ttStepStarts.slice(0, n)
      : (Array.isArray(cues) && cues.length >= n
        ? shots.map(function(_, idx){ return idx === 0 ? 0 : Number(cues[Math.min(cues.length - 1, Math.floor((idx * cues.length) / n))].start || (idx * d / n)); })
        : shots.map(function(_, idx){ return (idx * d) / n; }));
    var starts = [0];
    for (var k = 1; k < n; k++) {
      var minS = starts[k - 1] + Math.max(0.8, d * 0.22);
      var maxS = d - (n - k) * Math.max(0.8, d * 0.20);
      starts[k] = cl(Number(rawStarts[k] || (k * d / n)), minS, Math.max(minS, maxS));
    }

    var grid = world.querySelector('.tb-grid');
    if (grid) {
      grid.style.transform = 'translate3d(' + (-26 * dir * p).toFixed(2) + 'px,' + (-16 * p).toFixed(2) + 'px,0) rotate(' + (0.6 * dir * p).toFixed(2) + 'deg)';
    }

    var vig = world.querySelector('.tb-spot-vig');
    var shot2Active = n >= 3 && t >= starts[2] - 0.15;
    if (vig) {
      var vp = shot2Active ? eo((t - (starts[2] - 0.15)) / 0.45) : 0;
      var innerR = (58 - 18 * vp).toFixed(0);
      var outerA = (0.16 + 0.18 * vp).toFixed(2);
      vig.style.background = 'radial-gradient(ellipse at center,rgba(0,0,0,0) ' + innerR + '%,rgba(20,21,23,' + outerA + ') 100%)';
    }

    shots.forEach(function(el, i){
      var st = starts[i];
      var nx = i < n - 1 ? starts[i + 1] : d + 99;
      var localSpan = Math.max(0.8, (i < n - 1 ? nx : d) - st);
      var lp = cl((t - st) / localSpan, 0, 1);
      var shIn = i === 0 ? eo(Math.max(0.06, t / 0.34)) : eo((t - (st - 0.05)) / 0.34);
      var shOut = (n > 1 && i < n - 1) ? eio((t - (nx - 0.14)) / 0.22) : 0;
      var vis = cl(shIn * (1 - shOut), 0, 1);
      var whipBlur = 0, sc = 1, tx = 0, ty = 0, rx = 0, ry = 0, rz = 0;

      if (i === 0) {
        // Angle 1: Wide 3D tabletop push-in
        sc = 0.95 + 0.105 * eio(lp) + 0.04 * (1 - shIn);
        ty = 14 * (1 - shIn) - 6 * lp;
        tx = -6 * dir * lp;
        rx = 3.8 * (1 - lp) + 0.4;
        rz = -1.1 * dir * (1 - lp);
        whipBlur = (1 - shIn) * 6 + shOut * 9;
      } else if (i === 1) {
        // Angle 2: Fast whip-pan cut + Dutch-angle 3D close-up
        var whipP = eo((t - (st - 0.05)) / 0.24);
        tx = dir * 92 * (1 - whipP) - dir * 18 * lp;
        ty = -4 * lp;
        sc = 1.03 + 0.10 * eio(lp);
        ry = -4.2 * dir * (0.4 + 0.6 * lp);
        rz = 1.8 * dir * (1 - 0.25 * lp);
        rx = 1.2;
        whipBlur = (1 - whipP) * 9 + shOut * 8;
      } else {
        // Angle 3: Focus-pull macro pull-back + centered lock-in
        var fp = eo((t - (st - 0.05)) / 0.32);
        sc = 1.24 - 0.21 * fp + 0.03 * lp;
        ty = -8 * (1 - fp);
        rx = -1.8 * (1 - fp);
        rz = 0.9 * dir * (1 - fp);
        whipBlur = (1 - fp) * 10;
      }

      el.style.opacity = vis.toFixed(3);
      el.style.zIndex = vis > 0.35 ? '6' : '1';
      el.style.transform = 'perspective(1150px) translate3d(' + tx.toFixed(2) + 'px,' + ty.toFixed(2) + 'px,0) scale(' + sc.toFixed(4) + ') rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) rotateZ(' + rz.toFixed(2) + 'deg)';
      el.style.filter = whipBlur > 0.18 ? ('blur(' + whipBlur.toFixed(2) + 'px)') : 'none';

      el.querySelectorAll('.tb-photo-img').forEach(function(img){
        var ks = 1.03 + 0.14 * eio(lp);
        var kx = dir * (-10 + 20 * lp);
        img.style.transform = 'scale(' + ks.toFixed(4) + ') translateX(' + kx.toFixed(2) + 'px)';
      });
      el.querySelectorAll('.tb-stamp').forEach(function(stp){
        var sp = eo((t - (st + 0.14)) / 0.26);
        stp.style.opacity = cl(sp * 1.2, 0, 1).toFixed(3);
        stp.style.transform = 'rotate(' + (9 * dir).toFixed(1) + 'deg) scale(' + (1.65 - 0.65 * sp).toFixed(3) + ')';
      });
      el.querySelectorAll('.tb-mark').forEach(function(mk){
        var mp = eo((t - Math.max(0.08, st + 0.12)) / 0.42);
        mk.style.backgroundSize = (mp * 100).toFixed(1) + '% 100%';
        var line = mk.querySelector('.tb-ink-line path');
        if (line) {
          var ip = eo((t - Math.max(0.18, st + 0.26)) / 0.38);
          line.style.strokeDashoffset = (220 * (1 - ip)).toFixed(1);
        }
      });
      el.querySelectorAll('[data-wipe="1"]').forEach(function(wEl){
        var wp = eo((t - Math.max(0.20, st + 0.28)) / 0.38);
        wEl.style.clipPath = 'inset(0 ' + ((1 - wp) * 100).toFixed(1) + '% 0 0)';
        wEl.style.opacity = cl(wp * 1.3, 0, 1).toFixed(3);
      });
    });
  };
  function wrapSeek(fn){
    if (typeof fn !== 'function' || fn.__tblsWrapped) return fn;
    var wrapped = function(t, dur, cueOverride){
      var res = fn.apply(this, arguments);
      try { window.__runTblsMultiCam(t, dur, window.__TT_CUES__); } catch(e){}
      return res;
    };
    wrapped.__tblsWrapped = true;
    return wrapped;
  }
  var curSeek = window.__seekTo;
  try {
    Object.defineProperty(window, '__seekTo', {
      configurable: true,
      enumerable: true,
      get: function(){ return curSeek; },
      set: function(fn){ curSeek = wrapSeek(fn); }
    });
    if (typeof curSeek === 'function') curSeek = wrapSeek(curSeek);
  } catch(e) {
    if (typeof window.__seekTo === 'function') window.__seekTo = wrapSeek(window.__seekTo);
  }
  window.__runTblsMultiCam(0.35, 10, window.__TT_CUES__ || []);
})();
</script>`;
}

export function buildTemplateSlideHtml(scene, total, templateId = 'documentary-stage', aspectRatio = '16:9', projectTitle = '', opts = {}) {
  const { cues = [], showSubtitles = true, subtitleStyle = 'cinema', visualTheme = 'none' } = opts;
  const spec = ASPECT_RATIOS[aspectRatio] || ASPECT_RATIOS['16:9'];
  const portrait = spec.isPortrait;
  const num = Number(scene.number || 1);
  const title = formatInlineMarks(scene.title || `Phân cảnh ${num}`);
  const proj = esc((projectTitle || 'VIDEO ESSAY').slice(0, 44));
  const rawPts = (scene.points || []).map((p) => String(p || '').trim()).filter(Boolean);
  const pts = (rawPts.length ? rawPts : [scene.title || 'Nội dung trọng tâm']).slice(0, 4).map(formatInlineMarks);
  const imageFit = String(scene.imageFit || 'stage').toLowerCase();
  const camMove = esc(String(scene.cameraMove || 'auto').toLowerCase());
  const emphMode = esc(String(scene.emphasisMode || 'spotlight').toLowerCase());

  const rawTid = String(scene.template || templateId || 'documentary-stage').toLowerCase();
  const tid = TEMPLATE_ALIASES[rawTid] || rawTid;
  const vt = String(visualTheme || 'none').toLowerCase();
  const isPaperTpl = tid.startsWith('paper-');
  const isLightBase = tid === 'illustrated-paper' || isPaperTpl || vt === 'vox_editorial' || vt === 'paper_dossier';

  const pad = aspectRatio === '9:16'
    ? '52px 38px 205px 38px'
    : (portrait ? '44px 44px 160px 44px' : '42px 70px 125px 70px');
  const padX = aspectRatio === '9:16' ? '38px' : (portrait ? '44px' : '70px');
  const h1Sz = aspectRatio === '9:16' ? '42px' : (portrait ? '38px' : '44px');
  const ptSz = aspectRatio === '9:16' ? '22px' : (portrait ? '20px' : '21px');
  const cols = portrait || pts.length <= 1 ? '1fr' : '1fr 1fr';

  const baseMotionCss = `
.tt-progress{position:absolute;top:0;left:0;right:0;height:3px;background:rgba(255,255,255,.08);z-index:50}
#tt-progress-fill{height:100%;width:0%;background:linear-gradient(90deg,#F97316,#14B8A6)}
.tt-cam{position:absolute;inset:0;padding:inherit;display:flex;flex-direction:inherit;justify-content:inherit;align-items:inherit;gap:inherit;text-align:inherit;transform-origin:50% 45%;will-change:transform;z-index:1}
.tt-glow{position:absolute;left:-20%;top:-25%;width:72%;height:92%;border-radius:50%;background:radial-gradient(circle,rgba(249,115,22,.11) 0%,rgba(20,184,166,.05) 38%,rgba(0,0,0,0) 68%);pointer-events:none;z-index:0}
.tt-vignette{position:absolute;inset:0;background:radial-gradient(ellipse at center,rgba(0,0,0,0) 56%,rgba(0,0,0,.52) 100%);pointer-events:none;z-index:2}
.tt-watermark{position:absolute;right:5%;top:6%;font-family:${SERIF_STACK};font-size:${portrait ? '150px' : '210px'};font-weight:900;line-height:1;color:rgba(255,255,255,.035);pointer-events:none;z-index:0}
svg [data-step]{transform-box:fill-box;transform-origin:center}
.tt-bg-photo{position:absolute;inset:0;z-index:0;overflow:hidden;pointer-events:none;opacity:.28}
.tt-kb-img{width:100%;height:100%;object-fit:cover;transform-origin:50% 45%;will-change:transform;filter:contrast(1.08) saturate(0.92)}
.tt-mark{display:inline-block;padding:0 9px;margin:0 2px;border-radius:4px;background:#F5C518!important;color:#111214!important;font-weight:800;text-shadow:none!important;box-decoration-break:clone;-webkit-box-decoration-break:clone}
.img-stage{width:100%;height:100%;border-radius:16px;overflow:hidden;border:1px solid rgba(245,158,11,.35);box-shadow:0 16px 40px rgba(0,0,0,.48);background:#0b0d12}
.tt-motes{position:absolute;inset:0;pointer-events:none;z-index:1;overflow:hidden}
.tt-mote{position:absolute;width:4px;height:4px;border-radius:50%;background:radial-gradient(circle,#fde68a 0%,rgba(245,158,11,0) 72%);filter:blur(.4px)}
body{position:relative}
`;

  const runtimeHtml = buildTimelineRuntime(cues, showSubtitles, portrait, subtitleStyle);
  const customSvg = sanitizeSvg(scene.svgVisual);
  const sceneImgUrl = scene.imageDataUrl || imageToDataUrl(scene.imagePath);
  const bgPhotoHtml = sceneImgUrl ? `<div class="tt-bg-photo"><img class="tt-kb-img" src="${sceneImgUrl}" /></div>` : '';
  const motesHtml = `<div class="tt-motes">${[[14,72],[29,34],[48,80],[66,26],[82,64],[91,42]].map(([lx,ty],mi) => `<div class="tt-mote" data-mote="${mi}" style="left:${lx}%;top:${ty}%;width:${3 + (mi % 3)}px;height:${3 + (mi % 3)}px"></div>`).join('')}</div>`;
  let bodyHtml = '';

  if (tid === 'broll-cinema') {
    const mediaHtml = sceneImgUrl
      ? `<img class="tt-kb-img" src="${sceneImgUrl}" style="width:100%;height:100%;object-fit:cover" />`
      : (customSvg ? `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;padding:48px">${customSvg}</div>` : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 60% 35%,#1F2937 0%,#080A0F 74%)">${buildDefaultSymbolicSvg(num, isLightBase)}</div>`);
    const chips = pts.slice(0, 2).map((p, i) => `<div class="bc-chip" data-step="${i}"><span class="bc-i">0${i + 1}</span><span>${p}</span></div>`).join('');
    bodyHtml = `<style>*{box-sizing:border-box;margin:0;padding:0}${baseMotionCss}
body{width:100vw;height:100vh;overflow:hidden;font-family:'Segoe UI',sans-serif;background:#06080C;color:#F8FAFC}
.bc-bg{position:absolute;inset:0;z-index:0;overflow:hidden}
.bc-grad{position:absolute;inset:0;z-index:1;background:linear-gradient(180deg,rgba(6,8,12,.58) 0%,rgba(6,8,12,.14) 38%,rgba(6,8,12,.88) 100%)}
.bc-bar-top,.bc-bar-bot{position:absolute;left:0;right:0;height:${portrait ? '36px' : '26px'};background:#030406;z-index:4;pointer-events:none}
.bc-bar-top{top:0}.bc-bar-bot{bottom:0}
.bc-copy{position:absolute;left:${padX};right:${padX};bottom:${portrait ? '170px' : '118px'};z-index:3;display:flex;flex-direction:column;gap:12px}
.bc-tag{align-self:flex-start;background:rgba(249,115,22,.92);color:#090B10;font-size:11.5px;font-weight:900;letter-spacing:1.4px;text-transform:uppercase;padding:4px 12px;border-radius:4px}
h1{font-family:${SERIF_STACK};font-size:${portrait ? '38px' : '48px'};font-weight:800;line-height:1.12;color:#FFFBEB;text-shadow:0 6px 24px rgba(0,0,0,.78)}
.bc-chips{display:flex;flex-wrap:wrap;gap:10px}
.bc-chip{background:rgba(12,16,24,.82);backdrop-filter:blur(6px);border:1px solid rgba(255,255,255,.18);border-left:4px solid #F97316;border-radius:0 10px 10px 0;padding:10px 16px;font-size:${portrait ? '18px' : '19px'};font-weight:700;color:#F8FAFC;display:inline-flex;align-items:center;gap:10px}
.bc-i{color:#FBBF24;font-weight:900;font-size:12px}
</style>
<div class="tt-progress"><div id="tt-progress-fill"></div></div>
<div class="bc-bar-top"></div>
<div class="bc-bg">${mediaHtml}</div>
<div class="bc-grad"></div>
<div class="bc-copy">
  <div class="bc-tag">${proj} · ${String(num).padStart(2, '0')}/${String(total).padStart(2, '0')}</div>
  <h1 class="tt-mask-reveal">${title}</h1>
  <div class="bc-chips">${chips}</div>
</div>
<div class="bc-bar-bot"></div>`;
  } else if (tid === 'screen-spotlight') {
    const winLabel = esc((scene.leftLabel || proj || 'MINH HỌA TRỰC QUAN').slice(0, 40));
    const mediaHtml = sceneImgUrl
      ? `<img class="tt-kb-img" src="${sceneImgUrl}" style="width:100%;height:100%;object-fit:cover" />`
      : (customSvg || buildDefaultSymbolicSvg(num, isLightBase));
    const callouts = pts.slice(0, 3).map((p, i) => `<div class="ss-card" data-step="${i}"><span class="ss-n">0${i + 1}</span><span>${p}</span></div>`).join('');
    bodyHtml = `<style>*{box-sizing:border-box;margin:0;padding:0}${baseMotionCss}
body{width:100vw;height:100vh;overflow:hidden;font-family:'Segoe UI',sans-serif;background:radial-gradient(circle at 25% 20%,#111D2D 0%,#080B11 76%);color:#F8FAFC;padding:${pad};display:flex;flex-direction:column}
.top{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}
.tag{font-size:12.5px;font-weight:800;color:#14B8A6;letter-spacing:1.3px;text-transform:uppercase}
h1{font-family:${SERIF_STACK};font-size:${h1Sz};font-weight:700;line-height:1.15;margin-bottom:16px}
.ss-stage{flex:1;min-height:0;display:grid;grid-template-columns:${portrait ? '1fr' : '1.42fr 1fr'};gap:22px;align-items:center}
.ss-win{position:relative;height:100%;max-height:${portrait ? '310px' : '440px'};background:#0D131E;border:1.5px solid #263348;border-radius:14px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 20px 44px rgba(0,0,0,.45)}
.ss-bar{height:34px;background:#141C2B;border-bottom:1px solid #263348;padding:0 14px;display:flex;align-items:center;gap:7px;font-size:11.5px;font-weight:700;color:#94A3B8;flex-shrink:0}
.ss-dot{width:9px;height:9px;border-radius:50%}
.ss-view{position:relative;flex:1;min-height:0;overflow:hidden;display:flex;align-items:center;justify-content:center}
.ss-focus{position:absolute;inset:14% 16%;border:3px solid #F59E0B;border-radius:10px;box-shadow:0 0 0 9999px rgba(6,10,16,.38),0 0 22px rgba(245,158,11,.55);pointer-events:none}
.ss-list{display:flex;flex-direction:column;gap:12px}
.ss-card{background:rgba(15,23,42,.88);border:1px solid #263348;border-left:4px solid #F97316;border-radius:0 12px 12px 0;padding:14px 16px;display:flex;gap:12px;align-items:center;font-size:${portrait ? '18px' : '19px'};font-weight:600;line-height:1.35}
.ss-n{color:#FBBF24;font-weight:900;font-size:13px;flex-shrink:0}
</style>
<div class="tt-progress"><div id="tt-progress-fill"></div></div>
<div class="top"><span class="tag">TIÊU ĐIỂM · ${proj}</span><span>${String(num).padStart(2, '0')}/${String(total).padStart(2, '0')}</span></div>
<h1 class="tt-mask-reveal">${title}</h1>
<div class="ss-stage">
  <div class="ss-win">
    <div class="ss-bar"><span class="ss-dot" style="background:#EF4444"></span><span class="ss-dot" style="background:#F59E0B"></span><span class="ss-dot" style="background:#10B981"></span><span style="margin-left:6px">${winLabel}</span></div>
    <div class="ss-view">${mediaHtml}${sceneImgUrl ? '<div class="ss-focus" data-step="1"></div>' : ''}</div>
  </div>
  <div class="ss-list">${callouts}</div>
</div>`;
  } else if (tid === 'strike-replace') {
    const oldIdea = pts[0] || 'Cách nghĩ cũ chưa hiệu quả';
    const newTruth = pts[1] || title;
    const kicker = pts[2] || '';
    const ctxLbl = esc((scene.leftLabel || proj).slice(0, 34));
    bodyHtml = `<style>*{box-sizing:border-box;margin:0;padding:0}${baseMotionCss}
body{width:100vw;height:100vh;overflow:hidden;font-family:'Segoe UI',sans-serif;background:radial-gradient(circle at 30% 25%,#1B1214 0%,#080A0F 74%);color:#F8FAFC;padding:${pad};display:flex;flex-direction:column;justify-content:center;gap:22px}
.top-tag{align-self:flex-start;font-size:12px;font-weight:800;letter-spacing:1.6px;text-transform:uppercase;color:#F97316;border-bottom:2px solid #F97316;padding-bottom:4px}
.old-box{position:relative;display:inline-flex;align-items:center;align-self:flex-start;padding:12px 18px;border-radius:10px;background:rgba(239,68,68,.08);border:1px solid rgba(239,68,68,.3);font-size:${portrait ? '24px' : '30px'};font-weight:700;color:#94A3B8}
.strike-line{position:absolute;left:-6px;right:-6px;top:50%;height:5px;background:#EF4444;border-radius:4px;transform:translateY(-50%) rotate(-1.2deg);box-shadow:0 0 12px rgba(239,68,68,.55)}
.new-box{background:rgba(20,25,36,.92);border:1.5px solid rgba(245,158,11,.5);border-left:6px solid #F59E0B;border-radius:0 14px 14px 0;padding:20px 24px}
.new-k{font-size:11.5px;font-weight:800;letter-spacing:1.4px;text-transform:uppercase;color:#FBBF24;margin-bottom:6px}
.new-v{font-family:${SERIF_STACK};font-size:${portrait ? '32px' : '42px'};font-weight:700;line-height:1.18;color:#FFFBEB}
.kick{font-size:${ptSz};font-weight:600;color:#CBD5E1;padding:12px 16px;background:rgba(20,184,166,.1);border-left:4px solid #14B8A6;border-radius:0 10px 10px 0}
</style>
<div class="tt-progress"><div id="tt-progress-fill"></div></div>
<div class="top-tag">${ctxLbl}</div>
<div class="old-box" data-step="0">${oldIdea}<div class="strike-line" data-strike="1"></div></div>
<div class="new-box" data-step="1"><div class="new-k">THỰC TẾ CỐT LÕI</div><div class="new-v">${newTruth}</div></div>
${kicker ? `<div class="kick" data-step="2">${kicker}</div>` : ''}`;
  } else if (tid === 'versus-bars') {
    const pA = pts[0] || 'Phương án A';
    const pB = pts[1] || 'Phương án B';
    const verdict = pts[2] || '';
    const mA = rawPts[0]?.match(/(\d+(?:[.,]\d+)?)/);
    const mB = rawPts[1]?.match(/(\d+(?:[.,]\d+)?)/);
    const vA = mA ? Number(mA[1].replace(',', '.')) : 28;
    const vB = mB ? Number(mB[1].replace(',', '.')) : 86;
    const maxV = Math.max(1, vA, vB);
    const wA = Math.max(14, Math.min(100, Math.round((vA / maxV) * 100)));
    const wB = Math.max(14, Math.min(100, Math.round((vB / maxV) * 100)));
    const lblA = esc(scene.leftLabel || 'TRƯỚC / CÁCH CŨ');
    const lblB = esc(scene.rightLabel || 'SAU / CÁCH MỚI');
    bodyHtml = `<style>*{box-sizing:border-box;margin:0;padding:0}${baseMotionCss}
body{width:100vw;height:100vh;overflow:hidden;font-family:'Segoe UI',sans-serif;background:linear-gradient(150deg,#081018 0%,#0C1624 100%);color:#F8FAFC;padding:${pad};display:flex;flex-direction:column;justify-content:center;gap:18px}
.top{display:flex;justify-content:space-between;align-items:center}
.tag{font-size:12.5px;font-weight:800;color:#14B8A6;letter-spacing:1.3px;text-transform:uppercase}
h1{font-family:${SERIF_STACK};font-size:${h1Sz};font-weight:700;line-height:1.16}
.vb-list{display:flex;flex-direction:column;gap:16px}
.bar-row{background:rgba(15,23,42,.85);border:1px solid #1E3A5F;border-radius:14px;padding:16px 20px}
.vb-lbl{font-size:11.5px;font-weight:800;letter-spacing:1.1px;text-transform:uppercase;margin-bottom:6px}
.vb-txt{font-size:${ptSz};font-weight:700;margin-bottom:10px;color:#F1F5F9}
.bar-track{height:16px;background:rgba(255,255,255,.08);border-radius:999px;overflow:hidden}
.bar-fill{height:100%;border-radius:999px}
.vb-verdict{background:rgba(249,115,22,.12);border-left:4px solid #F97316;border-radius:0 10px 10px 0;padding:12px 16px;font-size:${portrait ? '18px' : '19px'};font-weight:700;color:#FDE68A}
</style>
<div class="tt-progress"><div id="tt-progress-fill"></div></div>
<div class="top"><span class="tag">SO SÁNH TRỰC QUAN · ${proj}</span><span style="font-size:12.5px;color:#94A3B8">${String(num).padStart(2, '0')}/${String(total).padStart(2, '0')}</span></div>
<h1 class="tt-mask-reveal">${title}</h1>
<div class="vb-list">
  <div class="bar-row" data-step="0"><div class="vb-lbl" style="color:#94A3B8">${lblA}</div><div class="vb-txt">${pA}</div><div class="bar-track"><div class="bar-fill" style="width:${wA}%;background:#64748B"></div></div></div>
  <div class="bar-row" data-step="1"><div class="vb-lbl" style="color:#2DD4BF">${lblB}</div><div class="vb-txt">${pB}</div><div class="bar-track"><div class="bar-fill" style="width:${wB}%;background:linear-gradient(90deg,#14B8A6,#F59E0B)"></div></div></div>
</div>
${verdict ? `<div class="vb-verdict" data-step="2">${verdict}</div>` : ''}`;
  } else if (tid === 'metric-gauge') {
    const cards = pts.slice(0, 3).map((p, i) => `<div class="mg-item" data-step="${i}"><span class="mg-n">0${i + 1}</span><span>${p}</span></div>`).join('');
    bodyHtml = `<style>*{box-sizing:border-box;margin:0;padding:0}${baseMotionCss}
body{width:100vw;height:100vh;overflow:hidden;font-family:'Segoe UI',sans-serif;background:radial-gradient(circle at 50% 25%,#141E2B 0%,#080B10 74%);color:#F8FAFC;padding:${pad};display:flex;flex-direction:column;justify-content:center;gap:16px}
.top{display:flex;justify-content:space-between;align-items:center}
.tag{font-size:12.5px;font-weight:800;color:#F59E0B;letter-spacing:1.3px;text-transform:uppercase}
h1{font-family:${SERIF_STACK};font-size:${portrait ? '32px' : '40px'};font-weight:700;line-height:1.16;text-align:center}
.mg-stage{display:grid;grid-template-columns:${portrait ? '1fr' : '1fr 1.15fr'};gap:22px;align-items:center}
.mg-dial{display:flex;align-items:center;justify-content:center}
.mg-list{display:flex;flex-direction:column;gap:11px}
.mg-item{background:rgba(15,23,42,.82);border:1px solid #1E293B;border-left:4px solid #14B8A6;border-radius:0 12px 12px 0;padding:13px 16px;display:flex;gap:12px;align-items:center;font-size:${portrait ? '18px' : '19px'};font-weight:600}
.mg-n{color:#F59E0B;font-weight:900;font-size:13px}
</style>
<div class="tt-progress"><div id="tt-progress-fill"></div></div>
<div class="top"><span class="tag">THƯỚC ĐO TRỌNG TÂM · ${proj}</span><span style="font-size:12.5px;color:#94A3B8">${String(num).padStart(2, '0')}/${String(total).padStart(2, '0')}</span></div>
<h1 class="tt-mask-reveal">${title}</h1>
<div class="mg-stage">
  <div class="mg-dial">
    <svg viewBox="0 0 320 200" style="width:100%;max-width:340px;height:auto">
      <path d="M 40 165 A 120 120 0 0 1 280 165" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="22" stroke-linecap="round"/>
      <path d="M 40 165 A 120 120 0 0 1 130 49" fill="none" stroke="#64748B" stroke-width="22" stroke-linecap="round"/>
      <path d="M 190 49 A 120 120 0 0 1 280 165" fill="none" stroke="#F59E0B" stroke-width="22" stroke-linecap="round"/>
      <g data-needle="1" data-angle="52" style="transform-origin:160px 165px;transform:rotate(-72deg)">
        <line x1="160" y1="165" x2="160" y2="58" stroke="#FDE68A" stroke-width="5" stroke-linecap="round"/>
      </g>
      <circle cx="160" cy="165" r="12" fill="#F97316"/>
    </svg>
  </div>
  <div class="mg-list">${cards}</div>
</div>`;
  } else if (tid === 'chat-mockup') {
    const winTitle = esc((scene.leftLabel || 'Trợ Lý AI · Quy trình thực tế').slice(0, 38));
    const bubbles = pts.slice(0, 3).map((p, i) => {
      const isUser = i === 0;
      const roleLbl = isUser ? 'BẠN' : (i === 1 ? 'AI / HỆ THỐNG' : 'KẾT QUẢ');
      return `<div class="cm-msg ${isUser ? 'u' : 'a'}" data-step="${i}"><div class="cm-r">${roleLbl}</div><div class="cm-b">${p}</div></div>`;
    }).join('');
    bodyHtml = `<style>*{box-sizing:border-box;margin:0;padding:0}${baseMotionCss}
body{width:100vw;height:100vh;overflow:hidden;font-family:'Segoe UI',sans-serif;background:radial-gradient(circle at 20% 20%,#101A28 0%,#070A10 74%);color:#F8FAFC;padding:${pad};display:flex;flex-direction:column;justify-content:center;gap:16px}
h1{font-family:${SERIF_STACK};font-size:${h1Sz};font-weight:700;line-height:1.16}
.cm-win{background:#0E131D;border:1px solid #263145;border-radius:16px;overflow:hidden;box-shadow:0 20px 44px rgba(0,0,0,.45)}
.cm-bar{height:38px;background:#141B29;border-bottom:1px solid #263145;padding:0 16px;display:flex;align-items:center;gap:8px;font-size:12px;font-weight:700;color:#94A3B8}
.cm-dot{width:10px;height:10px;border-radius:50%}
.cm-body{padding:18px 20px;display:flex;flex-direction:column;gap:12px}
.cm-msg{max-width:88%;padding:12px 16px;border-radius:12px;display:flex;flex-direction:column;gap:4px}
.cm-msg.u{align-self:flex-end;background:rgba(249,115,22,.16);border:1px solid rgba(249,115,22,.45)}
.cm-msg.a{align-self:flex-start;background:rgba(20,184,166,.12);border:1px solid rgba(20,184,166,.4)}
.cm-r{font-size:10.5px;font-weight:800;letter-spacing:1px;color:#FBBF24}
.cm-msg.a .cm-r{color:#2DD4BF}
.cm-b{font-size:${ptSz};font-weight:600;line-height:1.36;color:#F1F5F9}
</style>
<div class="tt-progress"><div id="tt-progress-fill"></div></div>
<h1 class="tt-mask-reveal">${title}</h1>
<div class="cm-win">
  <div class="cm-bar"><span class="cm-dot" style="background:#EF4444"></span><span class="cm-dot" style="background:#F59E0B"></span><span class="cm-dot" style="background:#10B981"></span><span style="margin-left:6px">${winTitle}</span></div>
  <div class="cm-body">${bubbles}</div>
</div>`;
  } else if (tid === 'step-roadmap') {
    const steps = pts.slice(0, 4);
    const nodes = steps.map((p, i) => `<div class="rm-node" data-step="${i}"><div class="rm-circle">0${i + 1}</div><div class="rm-txt">${p}</div></div>`).join('');
    bodyHtml = `<style>*{box-sizing:border-box;margin:0;padding:0}${baseMotionCss}
body{width:100vw;height:100vh;overflow:hidden;font-family:'Segoe UI',sans-serif;background:radial-gradient(circle at 70% 25%,#0F1B26 0%,#080B10 74%);color:#F8FAFC;padding:${pad};display:flex;flex-direction:column;justify-content:center;gap:22px}
.top{display:flex;justify-content:space-between;align-items:center}
.tag{font-size:12.5px;font-weight:800;color:#38BDF8;letter-spacing:1.3px;text-transform:uppercase}
h1{font-family:${SERIF_STACK};font-size:${h1Sz};font-weight:700;line-height:1.16}
.rm-wrap{position:relative;display:grid;grid-template-columns:${portrait ? '1fr' : `repeat(${Math.max(1, steps.length)},1fr)`};gap:16px;align-items:stretch}
.rm-line{position:absolute;left:24px;right:24px;top:36px;height:4px;z-index:0;pointer-events:none;${portrait ? 'display:none' : ''}}
.rm-node{position:relative;z-index:1;background:rgba(15,23,42,.88);border:1px solid #263348;border-radius:14px;padding:18px 16px;display:flex;flex-direction:column;gap:12px}
.rm-circle{width:40px;height:40px;border-radius:50%;background:#0F172A;border:3px solid #F97316;color:#FBBF24;font-weight:900;font-size:15px;display:flex;align-items:center;justify-content:center}
.rm-txt{font-size:${portrait ? '18px' : '19px'};font-weight:600;line-height:1.35;color:#F1F5F9}
</style>
<div class="tt-progress"><div id="tt-progress-fill"></div></div>
<div class="top"><span class="tag">LỘ TRÌNH TỪNG BƯỚC · ${proj}</span><span style="font-size:12.5px;color:#94A3B8">${String(num).padStart(2, '0')}/${String(total).padStart(2, '0')}</span></div>
<h1 class="tt-mask-reveal">${title}</h1>
<div class="rm-wrap">
  <svg class="rm-line" viewBox="0 0 900 8" preserveAspectRatio="none"><line x1="0" y1="4" x2="900" y2="4" stroke="#38BDF8" stroke-width="4" stroke-dasharray="10 8" data-draw="1"/></svg>
  ${nodes}
</div>`;
  } else if (tid === 'paper-story-sequence') {
    bodyHtml = buildStandaloneTblsMultiCamHtml(scene, total, aspectRatio, projectTitle, { includeBaseCss: baseMotionCss });
  } else if (tid === 'paper-stat-callout') {
    const ctxTag = esc((scene.leftLabel || projectTitle || 'HỒ SƠ TƯ LIỆU').slice(0, 34));
    const redFact = pts[0] || '';
    const kicker = pts[1] || '';
    const extraLine = pts[2] || '';
    const headlineHtml = formatMarkerHeadline(scene.title || 'SỰ KIỆN TRỌNG TÂM');
    const hSz = portrait ? '52px' : '74px';
    bodyHtml = `<style>*{box-sizing:border-box;margin:0;padding:0}${baseMotionCss}${PAPER_CANVAS_CSS}
body{width:100vw;height:100vh;overflow:hidden;padding:${pad};display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:18px}
.tb-h1{font-size:${hSz};font-weight:900;line-height:1.08;letter-spacing:-0.02em;text-transform:uppercase;color:#111214;max-width:1120px}
.tb-sub{font-size:${portrait ? '20px' : '22px'};font-weight:700;color:#3F3F46;letter-spacing:.4px}
</style>
<div class="tt-progress"><div id="tt-progress-fill"></div></div>
<div class="tb-badge" data-step="0" data-paper-card="1">${ctxTag}</div>
<div class="tb-h1" data-step="0" data-paper-card="1">${headlineHtml}</div>
${redFact ? `<div class="tb-red-bar" data-step="1" data-paper-card="1" data-wipe="1">${esc(redFact).toUpperCase()}</div>` : ''}
${kicker ? `<div class="tb-badge" data-step="2" data-paper-card="1" data-wipe="1" style="font-size:15px;letter-spacing:2.2px">${esc(kicker)}</div>` : ''}
${extraLine ? `<div class="tb-sub" data-step="2" data-paper-card="1">${esc(extraLine)}</div>` : ''}`;
  } else if (tid === 'paper-quote-strip') {
    const speaker = esc((scene.leftLabel || 'TRÍCH DẪN LỊCH SỬ').slice(0, 36));
    const quoteRaw = scene.points?.[0] ? String(scene.points[0]) : String(scene.title || '');
    const quoteHtml = formatMarkerHeadline(`“${quoteRaw.replace(/^["“]|["”]$/g, '')}”`);
    const subFact = pts[1] || '';
    const kicker = pts[2] || '';
    bodyHtml = `<style>*{box-sizing:border-box;margin:0;padding:0}${baseMotionCss}${PAPER_CANVAS_CSS}
body{width:100vw;height:100vh;overflow:hidden;padding:${pad};display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:20px}
.tb-strip{position:relative;background:#F4EFE6;border:1px solid rgba(20,21,23,.12);padding:${portrait ? '26px 28px' : '34px 48px'};max-width:980px;transform:rotate(-1.2deg);box-shadow:0 18px 38px rgba(0,0,0,.16),0 4px 10px rgba(0,0,0,.08)}
.tb-qtxt{font-size:${portrait ? '34px' : '46px'};font-weight:900;line-height:1.18;text-transform:uppercase;color:#141517;letter-spacing:-0.015em}
</style>
<div class="tt-progress"><div id="tt-progress-fill"></div></div>
<div class="tb-badge" data-step="0" data-paper-card="1">${speaker}</div>
<div class="tb-strip" data-step="0" data-paper-card="1">
  <div class="tb-tape" style="top:-12px;left:24px;transform:rotate(-18deg)"></div>
  <div class="tb-tape" style="bottom:-12px;right:24px;transform:rotate(-14deg)"></div>
  <div class="tb-qtxt">${quoteHtml}</div>
</div>
${subFact ? `<div class="tb-red-bar" data-step="1" data-paper-card="1" data-wipe="1">${esc(subFact).toUpperCase()}</div>` : ''}
${kicker ? `<div class="tb-badge" data-step="2" data-paper-card="1" data-wipe="1" style="font-size:15px">${esc(kicker)}</div>` : ''}`;
  } else if (tid === 'paper-archival-photo') {
    const ctxTag = esc((scene.leftLabel || projectTitle || 'TƯ LIỆU LỊCH SỬ').slice(0, 32));
    const headlineHtml = formatMarkerHeadline(scene.title || 'TƯ LIỆU LỊCH SỬ');
    const redFact = pts[0] || '';
    const kicker = pts[1] || '';
    const photoHtml = sceneImgUrl
      ? `<img class="tt-kb-img" src="${sceneImgUrl}" style="width:100%;height:100%;object-fit:cover;filter:grayscale(100%) contrast(1.18) sepia(.12)" />`
      : (customSvg || buildDefaultSymbolicSvg(num, isLightBase));
    bodyHtml = `<style>*{box-sizing:border-box;margin:0;padding:0}${baseMotionCss}${PAPER_CANVAS_CSS}
body{width:100vw;height:100vh;overflow:hidden;padding:${pad};display:flex;align-items:center;justify-content:center}
.ap-grid{display:grid;grid-template-columns:${portrait ? '1fr' : '1.08fr 1fr'};gap:${portrait ? '22px' : '42px'};width:100%;max-width:1160px;align-items:center}
.ap-frame{position:relative;background:#FAF8F4;padding:12px 12px 26px 12px;border:1px solid rgba(20,21,23,.14);box-shadow:0 20px 44px rgba(0,0,0,.22);transform:rotate(-2.2deg);height:${portrait ? '280px' : '410px'};overflow:visible}
.ap-photo-in{width:100%;height:100%;overflow:hidden;background:#18191B}
.ap-copy{display:flex;flex-direction:column;align-items:flex-start;gap:16px;text-align:left}
.ap-h1{font-size:${portrait ? '36px' : '50px'};font-weight:900;line-height:1.1;text-transform:uppercase;color:#111214;letter-spacing:-0.02em}
</style>
<div class="tt-progress"><div id="tt-progress-fill"></div></div>
<div class="ap-grid">
  <div class="ap-frame" data-step="0" data-paper-card="1">
    <div class="tb-tape" style="top:-12px;left:18px;transform:rotate(-28deg)"></div>
    <div class="tb-tape" style="bottom:-10px;right:18px;transform:rotate(-22deg)"></div>
    <div class="ap-photo-in">${photoHtml}</div>
  </div>
  <div class="ap-copy">
    <div class="tb-badge" data-step="0" data-paper-card="1">${ctxTag}</div>
    <div class="ap-h1" data-step="0" data-paper-card="1">${headlineHtml}</div>
    ${redFact ? `<div class="tb-red-bar" data-step="1" data-paper-card="1" data-wipe="1" style="font-size:18px;padding:8px 18px">${esc(redFact).toUpperCase()}</div>` : ''}
    ${kicker ? `<div class="tb-badge" data-step="2" data-paper-card="1" data-wipe="1" style="font-size:14px;letter-spacing:2px">${esc(kicker)}</div>` : ''}
  </div>
</div>`;
  } else if (tid === 'paper-monochrome-map') {
    const topLabel = esc((scene.leftLabel || scene.title || 'BẢN ĐỒ TÁC CHIẾN').slice(0, 42));
    const mapVisual = customSvg || buildAutoFlowchartSvg(pts, portrait, true);
    const notes = pts.slice(0, 3).map((p, i) => `<div class="mm-note" data-step="${i}" data-paper-card="1"><span class="mm-idx">0${i + 1}</span><span>${p}</span></div>`).join('');
    bodyHtml = `<style>*{box-sizing:border-box;margin:0;padding:0}${baseMotionCss}${PAPER_CANVAS_CSS}
body{width:100vw;height:100vh;overflow:hidden;padding:${pad};display:flex;flex-direction:column;align-items:center;gap:14px}
.mm-stage{flex:1;min-height:0;width:100%;max-width:1160px;display:grid;grid-template-columns:${portrait ? '1fr' : '1.42fr 1fr'};gap:20px;align-items:center}
.mm-svg{height:100%;max-height:${portrait ? '320px' : '470px'};background:#F4F5F6;border:2px solid #141517;border-radius:6px;padding:14px;box-shadow:0 14px 30px rgba(0,0,0,.12);display:flex;align-items:center;justify-content:center}
.mm-svg svg{width:100%;height:100%}
.mm-notes{display:flex;flex-direction:column;gap:12px}
.mm-note{background:#F8F7F3;border:1.5px solid #141517;border-left:6px solid #D44B3E;padding:14px 16px;display:flex;align-items:center;gap:12px;font-size:${portrait ? '18px' : '20px'};font-weight:800;color:#141517;box-shadow:4px 4px 0 rgba(20,21,23,.14)}
.mm-idx{background:#F5C518;color:#111214;font-weight:900;font-size:13px;padding:4px 8px;border-radius:3px;flex-shrink:0}
</style>
<div class="tt-progress"><div id="tt-progress-fill"></div></div>
<div class="tb-badge" data-step="0" data-paper-card="1">${topLabel}</div>
<div class="mm-stage">
  <div class="mm-svg" data-svg-stage="1">${mapVisual}</div>
  <div class="mm-notes">${notes}</div>
</div>`;
  } else if (customSvg && tid !== 'documentary-stage') {
    // Cinema 60/40 Split-Stage when AI provided custom animated SVG illustration
    const isPaper = tid === 'illustrated-paper';
    const callouts = pts.slice(0, 3).map((p, i) => `<div class="card" data-step="${i}"><span class="idx">0${i + 1}</span><span class="pt">${p}</span></div>`).join('');
    bodyHtml = `<style>*{box-sizing:border-box;margin:0;padding:0}${baseMotionCss}
body{width:100vw;height:100vh;overflow:hidden;font-family:'Segoe UI',sans-serif;${isPaper ? 'background-color:#F4EFE4;background-image:radial-gradient(#D6CBB5 1px,transparent 1px);background-size:22px 22px;color:#1C1917;' : 'background:radial-gradient(circle at 22% 24%,#1D1712 0%,#0A0C10 72%);color:#F8FAFC;'}padding:${pad};display:flex;flex-direction:column}
.top{display:flex;justify-content:space-between;align-items:center;margin-bottom:14px}
.tag{font-size:12.5px;font-weight:800;color:${isPaper ? '#B91C1C' : '#F97316'};letter-spacing:1.4px;text-transform:uppercase}
.num{font-size:13px;font-weight:700;color:${isPaper ? '#57534E' : '#CBD5E1'};border:1px solid ${isPaper ? 'rgba(28,25,23,.2)' : 'rgba(255,255,255,.16)'};padding:3px 12px;border-radius:999px}
h1{font-family:${SERIF_STACK};font-size:${portrait ? '34px' : '38px'};font-weight:700;line-height:1.18;margin-bottom:18px;color:${isPaper ? '#1C1917' : '#F8FAFC'}}
.stage{display:grid;grid-template-columns:${portrait ? '1fr' : '1.35fr 1fr'};gap:24px;flex:1;min-height:0;align-items:center}
.svg-box{height:100%;max-height:${portrait ? '340px' : '430px'};background:${isPaper ? '#131822' : 'rgba(15,19,26,.72)'};border:1px solid ${isPaper ? '#292524' : 'rgba(255,255,255,.09)'};border-radius:18px;padding:18px;display:flex;align-items:center;justify-content:center}
.svg-box svg{width:100%;height:100%}
.notes{display:flex;flex-direction:column;gap:14px}
.card{background:${isPaper ? '#FAF6EE' : 'rgba(20,24,33,.86)'};border-left:4px solid ${isPaper ? '#B91C1C' : '#F97316'};border-radius:0 12px 12px 0;padding:15px 18px;display:flex;gap:12px;align-items:flex-start}
.idx{font-size:12px;font-weight:900;color:${isPaper ? '#B91C1C' : '#14B8A6'};margin-top:3px}
.pt{font-size:${portrait ? '18px' : '19px'};font-weight:600;line-height:1.38;color:${isPaper ? '#292524' : '#F1F5F9'}}
</style>
<div class="tt-progress"><div id="tt-progress-fill"></div></div>
<div class="tt-watermark">${String(num).padStart(2, '0')}</div>
<div class="top"><span class="tag">${proj}</span><span class="num">${String(num).padStart(2, '0')} / ${String(total).padStart(2, '0')}</span></div>
<h1 class="tt-mask-reveal">${title}</h1>
<div class="stage">
  <div class="svg-box" data-svg-stage="1">${customSvg}</div>
  <div class="notes">${callouts}</div>
</div>`;
  } else if (tid === 'chapter-hook') {
    const hookSub = pts[0] || '';
    const hasMulti = pts.length > 1;
    const hookListHtml = hasMulti
      ? `<div class="hook-beats">${pts.slice(0, 3).map((p, i) => `<div class="hook-pt" data-step="${i}"><span class="hk-n">0${i + 1}</span><span class="hk-t">${p}</span></div>`).join('')}</div>`
      : (hookSub && hookSub !== title ? `<div class="sub-hook" data-step="0">${hookSub}</div>` : '');
    bodyHtml = `<style>*{box-sizing:border-box;margin:0;padding:0}${baseMotionCss}
body{width:100vw;height:100vh;overflow:hidden;font-family:${SERIF_STACK};background:radial-gradient(circle at 50% 35%,#231810 0%,#080A0E 74%);color:#F8FAFC;padding:${pad};display:flex;flex-direction:column;justify-content:center;gap:20px}
.ch-pill{align-self:flex-start;font-family:'Segoe UI',sans-serif;font-size:12.5px;font-weight:800;letter-spacing:1.8px;color:#FBBF24;text-transform:uppercase;border-bottom:2px solid #F97316;padding-bottom:5px}
h1{font-size:${portrait ? '42px' : '52px'};font-weight:700;line-height:1.14;max-width:1020px;color:#FFFBEB;text-shadow:0 10px 30px rgba(0,0,0,.5)}
.horizon{width:100%;height:2px}
.sub-hook{font-family:'Segoe UI',sans-serif;font-size:${portrait ? '22px' : '25px'};font-weight:500;color:#CBD5E1;max-width:860px;line-height:1.45}
.hook-beats{display:flex;flex-direction:column;gap:12px;max-width:880px;margin-top:4px}
.hook-pt{font-family:'Segoe UI',sans-serif;background:rgba(15,19,26,.74);border:1px solid rgba(255,255,255,.09);border-left:4px solid #F97316;border-radius:0 12px 12px 0;padding:13px 18px;display:flex;align-items:center;gap:14px}
.hk-n{font-size:12px;font-weight:900;color:#FBBF24;letter-spacing:1px;flex-shrink:0}
.hk-t{font-size:${ptSz};font-weight:600;color:#F1F5F9;line-height:1.35}
</style>
<div class="tt-progress"><div id="tt-progress-fill"></div></div>
<div class="tt-watermark">${String(num).padStart(2, '0')}</div>
<div class="ch-pill">CHƯƠNG ${String(num).padStart(2, '0')} · ${proj}</div>
<h1 class="tt-mask-reveal">${title}</h1>
<svg class="horizon" viewBox="0 0 800 4" preserveAspectRatio="none"><line x1="0" y1="2" x2="800" y2="2" stroke="#F97316" stroke-width="3" data-draw="1"/></svg>
${hookListHtml}`;
  } else if (tid === 'svg-flowchart') {
    const flowSvg = buildAutoFlowchartSvg(pts, portrait, isLightBase);
    bodyHtml = `<style>*{box-sizing:border-box;margin:0;padding:0}${baseMotionCss}
body{width:100vw;height:100vh;overflow:hidden;font-family:'Segoe UI',sans-serif;background:radial-gradient(circle at 75% 20%,#0D1F30 0%,#070B12 72%);color:#F8FAFC;padding:${pad};display:flex;flex-direction:column}
.top{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}
.tag{font-size:12.5px;font-weight:800;color:#38BDF8;letter-spacing:1.3px;text-transform:uppercase}
.num{font-size:13px;font-weight:700;color:#94A3B8}
h1{font-family:${SERIF_STACK};font-size:${h1Sz};font-weight:700;line-height:1.16;margin-bottom:16px}
.flow-wrap{flex:1;min-height:0;display:flex;align-items:center;justify-content:center}
</style>
<div class="tt-progress"><div id="tt-progress-fill"></div></div>
<div class="tt-watermark">${String(num).padStart(2, '0')}</div>
<div class="top"><span class="tag">SƠ ĐỒ QUY TRÌNH · ${proj}</span><span class="num">${String(num).padStart(2, '0')} / ${String(total).padStart(2, '0')}</span></div>
<h1 class="tt-mask-reveal">${title}</h1>
<div class="flow-wrap">${flowSvg}</div>`;
  } else if (tid === 'kinetic-shorts') {
    const words = (scene.title || 'Điểm nhấn quan trọng').split(/\s+/).filter(Boolean).slice(0, 8);
    const wordHtml = words.map((w, i) => `<span class="kw" data-step="${Math.min(2, Math.floor(i / 3))}" style="color:${i % 3 === 1 ? '#FACC15' : (i % 3 === 2 ? '#FB7185' : '#F8FAFC')}">${esc(w)}</span>`).join(' ');
    const subChips = pts.slice(0, 3).map((p, i) => `<div class="chip" data-step="${i + 1}">${p}</div>`).join('');
    bodyHtml = `<style>*{box-sizing:border-box;margin:0;padding:0}${baseMotionCss}
body{width:100vw;height:100vh;overflow:hidden;background:radial-gradient(circle at 20% 20%,#172554 0%,#090D16 70%);color:#F8FAFC;font-family:'Segoe UI',sans-serif;padding:${pad};display:flex;flex-direction:column;justify-content:center;gap:24px}
.k-tag{align-self:flex-start;background:#FACC15;color:#090D16;font-weight:900;font-size:12.5px;letter-spacing:1.4px;padding:5px 14px;border-radius:999px;text-transform:uppercase}
.k-wrap{display:flex;flex-wrap:wrap;gap:10px 14px;align-items:baseline}
.kw{font-size:${portrait ? '50px' : '58px'};font-weight:900;line-height:1.08;letter-spacing:-0.8px;text-shadow:0 8px 24px rgba(0,0,0,.45)}
.chips{display:flex;flex-direction:column;gap:12px;margin-top:6px}
.chip{background:rgba(255,255,255,.07);border-left:5px solid #FB7185;padding:13px 18px;border-radius:10px;font-size:${ptSz};font-weight:700;color:#E2E8F0}
</style>
<div class="tt-progress"><div id="tt-progress-fill"></div></div>
<div class="k-tag">${proj} · ${String(num).padStart(2, '0')}/${String(total).padStart(2, '0')}</div>
<div class="k-wrap">${wordHtml}</div>
<div class="chips">${subChips}</div>`;
  } else if (tid === 'data-story') {
    const bars = pts.map((p, i) => {
      const m = rawPts[i]?.match(/(\d+(?:[.,]\d+)?)\s*(%|tr|tỷ|k|x|điểm)?/i);
      const numVal = m ? Math.min(100, Math.max(15, Number(m[1].replace(',', '.')))) : (85 - i * 16);
      const labelNum = m ? m[0] : `${numVal}%`;
      return `<div class="bar-row" data-step="${i}">
        <div class="bar-head"><span>${p}</span><strong data-count-to="${Math.round(numVal)}" data-suffix="${m?.[2] || '%'}">${esc(labelNum)}</strong></div>
        <div class="bar-track"><div class="bar-fill" style="width:${numVal}%"></div></div>
      </div>`;
    }).join('');
    bodyHtml = `<style>*{box-sizing:border-box;margin:0;padding:0}${baseMotionCss}
body{width:100vw;height:100vh;overflow:hidden;background:linear-gradient(145deg,#071318 0%,#0B1F2A 100%);color:#F0F9FF;font-family:'Segoe UI',sans-serif;padding:${pad};display:flex;flex-direction:column}
.top{display:flex;justify-content:space-between;align-items:center;margin-bottom:16px}
.tag{color:#38BDF8;font-size:13px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase}
.num{background:rgba(16,185,129,.16);color:#34D399;border:1px solid rgba(16,185,129,.4);padding:4px 12px;border-radius:999px;font-size:13px;font-weight:800}
h1{font-family:${SERIF_STACK};font-size:${h1Sz};font-weight:700;line-height:1.18;margin-bottom:24px}
.bars{display:flex;flex-direction:column;gap:16px;flex:1;justify-content:center}
.bar-row{background:rgba(15,23,42,.78);border:1px solid #1E3A5F;border-radius:14px;padding:15px 20px}
.bar-head{display:flex;justify-content:space-between;align-items:center;gap:12px;font-size:${ptSz};font-weight:700;margin-bottom:10px}
.bar-head strong{color:#38BDF8;font-size:26px}
.bar-track{height:12px;background:rgba(255,255,255,.08);border-radius:999px;overflow:hidden}
.bar-fill{height:100%;border-radius:999px;background:linear-gradient(90deg,#0EA5E9,#10B981)}
</style>
<div class="tt-progress"><div id="tt-progress-fill"></div></div>
<div class="tt-watermark">${String(num).padStart(2, '0')}</div>
<div class="top"><span class="tag">DỮ LIỆU TRỰC QUAN · ${proj}</span><span class="num">${String(num).padStart(2, '0')}/${String(total).padStart(2, '0')}</span></div>
<h1 class="tt-mask-reveal">${title}</h1>
<div class="bars">${bars}</div>`;
  } else if (tid === 'illustrated-paper') {
    const cards = pts.map((p, i) => `<div class="item" data-step="${i}"><span class="stamp">${String(i + 1).padStart(2, '0')}</span><div class="txt">${p}</div></div>`).join('');
    bodyHtml = `<style>*{box-sizing:border-box;margin:0;padding:0}${baseMotionCss}
body{width:100vw;height:100vh;overflow:hidden;font-family:${SERIF_STACK};background-color:#F4EFE4;background-image:radial-gradient(#D6CBB5 1px,transparent 1px);background-size:22px 22px;color:#1C1917;padding:${pad};display:flex;flex-direction:column}
.tt-watermark{color:rgba(28,25,23,.05)}
.tt-glow{background:radial-gradient(circle,rgba(185,28,28,.07) 0%,rgba(0,0,0,0) 65%)}
.tt-vignette{background:radial-gradient(ellipse at center,rgba(0,0,0,0) 65%,rgba(120,100,70,.22) 100%)}
.frame{position:absolute;inset:18px;border:2px dashed #A89984;border-radius:14px;pointer-events:none}
.top{display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;font-family:'Segoe UI',sans-serif}
.seal{background:#B91C1C;color:#FFF7ED;padding:5px 14px;border-radius:4px;font-weight:800;font-size:12.5px;letter-spacing:1.2px;text-transform:uppercase;box-shadow:3px 3px 0 #1C1917}
.pg{font-weight:800;font-size:13.5px;color:#57534E;border-bottom:2px solid #B91C1C;padding-bottom:2px}
h1{font-size:${h1Sz};line-height:1.18;font-weight:700;color:#1C1917;margin-bottom:22px;border-left:6px solid #B91C1C;padding-left:18px}
.grid{display:grid;grid-template-columns:${cols};gap:16px;flex:1;align-content:center}
.item{background:#FAF6EE;border:2px solid #292524;border-radius:10px;padding:18px 22px;display:flex;align-items:flex-start;gap:14px;box-shadow:4px 4px 0 #292524}
.stamp{min-width:36px;height:36px;border-radius:50%;border:2px solid #B91C1C;color:#B91C1C;font-family:'Segoe UI',sans-serif;font-weight:800;font-size:15px;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.txt{font-family:'Segoe UI',sans-serif;font-size:${ptSz};font-weight:600;color:#292524;line-height:1.38}
</style>
<div class="frame"></div>
<div class="tt-watermark">${String(num).padStart(2, '0')}</div>
<div class="top"><span class="seal">TÀI LIỆU · ${proj}</span><span class="pg">TRANG ${String(num).padStart(2, '0')}/${String(total).padStart(2, '0')}</span></div>
<h1 class="tt-mask-reveal">${title}</h1>
<div class="grid">${cards}</div>`;
  } else if (tid === 'tech-blueprint') {
    const cards = pts.map((p, i) => `<div class="node" data-step="${i}"><div class="nid">NODE_${String(i + 1).padStart(2, '0')}</div><div class="ntxt">${p}</div></div>`).join('');
    bodyHtml = `<style>*{box-sizing:border-box;margin:0;padding:0}${baseMotionCss}
body{width:100vw;height:100vh;overflow:hidden;font-family:'Segoe UI',sans-serif;background-color:#06111C;background-image:linear-gradient(rgba(14,165,233,.09) 1px,transparent 1px),linear-gradient(90deg,rgba(14,165,233,.09) 1px,transparent 1px);background-size:36px 36px;color:#F0F9FF;padding:${pad};display:flex;flex-direction:column}
.top{display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;font-family:Consolas,monospace}
.tag{color:#0EA5E9;font-size:13.5px;font-weight:700;letter-spacing:1.4px;background:rgba(14,165,233,.12);border:1px solid rgba(14,165,233,.4);padding:5px 12px;border-radius:4px}
.num{color:#10B981;font-size:13.5px;font-weight:700}
h1{font-size:${h1Sz};font-weight:800;line-height:1.16;margin-bottom:16px;color:#F8FAFC}
.wave{height:24px;margin-bottom:14px;opacity:.9}
.grid{display:grid;grid-template-columns:${cols};gap:16px;flex:1;align-content:center}
.node{background:rgba(10,25,41,.92);border:1px solid #1E3A5F;border-left:5px solid #0EA5E9;border-radius:6px;padding:18px 22px;display:flex;flex-direction:column;gap:6px}
.nid{font-family:Consolas,monospace;font-size:12px;font-weight:700;color:#10B981;letter-spacing:1px}
.ntxt{font-size:${ptSz};font-weight:600;line-height:1.36;color:#E0F2FE}
</style>
<div class="tt-progress"><div id="tt-progress-fill"></div></div>
<div class="top"><span class="tag">// SYSTEM · ${proj}</span><span class="num">[${String(num).padStart(2, '0')}/${String(total).padStart(2, '0')}]</span></div>
<h1 class="tt-mask-reveal">${title}</h1>
<svg class="wave" viewBox="0 0 800 24" preserveAspectRatio="none"><path d="M0 12 Q 40 0, 80 12 T 160 12 T 240 12 T 320 12 T 400 12 T 480 12 T 560 12 T 640 12 T 720 12 T 800 12" fill="none" stroke="#0EA5E9" stroke-width="2.4" data-draw="1"/><line x1="0" y1="12" x2="800" y2="12" stroke="rgba(16,185,129,.35)" stroke-dasharray="6 6" data-draw="1"/></svg>
<div class="grid">${cards}</div>`;
  } else if (tid === 'podcast-wave') {
    const bars = Array.from({ length: 40 }, (_, i) => {
      const h = 18 + ((i * 19) % 36);
      return `<div class="wbar" data-wave-bar="1" data-base="${h}" style="height:${h}px;background:${i % 3 === 0 ? '#F59E0B' : '#D97706'}"></div>`;
    }).join('');
    const listHtml = pts.map((p, i) => `<div class="q-item" data-step="${i}">${p}</div>`).join('');
    bodyHtml = `<style>*{box-sizing:border-box;margin:0;padding:0}${baseMotionCss}
body{width:100vw;height:100vh;overflow:hidden;font-family:'Segoe UI',sans-serif;background:radial-gradient(circle at 50% 25%,#291D14 0%,#100D0B 75%);color:#FAFAF9;padding:${pad};display:flex;flex-direction:column;justify-content:center;gap:20px}
.top{display:flex;justify-content:space-between;align-items:center}
.tag{color:#F59E0B;font-size:13px;font-weight:800;letter-spacing:1.4px;text-transform:uppercase}
.num{color:#A8A29E;font-size:13px;font-weight:700}
h1{font-family:${SERIF_STACK};font-size:${h1Sz};font-weight:700;line-height:1.18}
.eq{display:flex;align-items:center;gap:5px;height:56px;padding:6px 0}
.wbar{width:8px;border-radius:4px;transform-origin:center;opacity:.88}
.q-box{display:flex;flex-direction:column;gap:12px}
.q-item{background:rgba(255,255,255,.04);border-left:4px solid #D97706;padding:14px 18px;border-radius:0 10px 10px 0;font-size:${ptSz};font-weight:600;color:#E7E5E4}
</style>
<div class="tt-progress"><div id="tt-progress-fill"></div></div>
<div class="top"><span class="tag">PODCAST STUDIO · ${proj}</span><span class="num">${String(num).padStart(2, '0')}/${String(total).padStart(2, '0')}</span></div>
<h1 class="tt-mask-reveal">${title}</h1>
<div class="eq">${bars}</div>
<div class="q-box">${listHtml}</div>`;
  } else if (tid === 'split-compare') {
    const mid = Math.ceil(pts.length / 2);
    const leftPts = pts.slice(0, mid);
    const rightPts = pts.slice(mid).length ? pts.slice(mid) : [title];
    const leftLbl = esc(scene.leftLabel || 'Góc nhìn A');
    const rightLbl = esc(scene.rightLabel || 'Góc nhìn B');
    bodyHtml = `<style>*{box-sizing:border-box;margin:0;padding:0}${baseMotionCss}
body{width:100vw;height:100vh;overflow:hidden;font-family:'Segoe UI',sans-serif;background:#0D1117;color:#F8FAFC;padding:${pad};display:flex;flex-direction:column}
.top{display:flex;justify-content:space-between;align-items:center;margin-bottom:14px}
.tag{font-size:13px;font-weight:800;color:#14B8A6;letter-spacing:1px;text-transform:uppercase}
h1{font-family:${SERIF_STACK};font-size:${h1Sz};font-weight:700;line-height:1.16;margin-bottom:22px}
.split{display:grid;grid-template-columns:${portrait ? '1fr' : '1fr 1fr'};gap:20px;flex:1}
.col{background:#151B24;border-radius:16px;padding:22px;display:flex;flex-direction:column;gap:14px}
.col-a{border:1.5px solid rgba(20,184,166,.45)}
.col-b{border:1.5px solid rgba(249,115,22,.45)}
.col-h{font-size:13.5px;font-weight:800;letter-spacing:1px;text-transform:uppercase}
.col-a .col-h{color:#2DD4BF}.col-b .col-h{color:#FB923C}
.pt{font-size:${ptSz};font-weight:600;line-height:1.38;color:#E2E8F0;padding:11px 14px;background:rgba(255,255,255,.04);border-radius:8px}
</style>
<div class="tt-progress"><div id="tt-progress-fill"></div></div>
<div class="top"><span class="tag">SO SÁNH · ${proj}</span><span>${String(num).padStart(2, '0')}/${String(total).padStart(2, '0')}</span></div>
<h1 class="tt-mask-reveal">${title}</h1>
<div class="split">
  <div class="col col-a"><div class="col-h">${leftLbl}</div>${leftPts.map((p, i) => `<div class="pt" data-step="${i}">${p}</div>`).join('')}</div>
  <div class="col col-b"><div class="col-h">${rightLbl}</div>${rightPts.map((p, i) => `<div class="pt" data-step="${i + leftPts.length}">${p}</div>`).join('')}</div>
</div>`;
  } else if (tid === 'timeline-chronicle') {
    const items = pts.map((p, i) => `<div class="tl-item" data-step="${i}"><div class="tl-dot">${i + 1}</div><div class="tl-card">${p}</div></div>`).join('');
    bodyHtml = `<style>*{box-sizing:border-box;margin:0;padding:0}${baseMotionCss}
body{width:100vw;height:100vh;overflow:hidden;font-family:'Segoe UI',sans-serif;background:linear-gradient(150deg,#0F172A 0%,#0B1120 100%);color:#F8FAFC;padding:${pad};display:flex;flex-direction:column}
.top{display:flex;justify-content:space-between;align-items:center;margin-bottom:14px}
.tag{font-size:13px;font-weight:800;color:#F59E0B;letter-spacing:1.2px;text-transform:uppercase}
h1{font-family:${SERIF_STACK};font-size:${h1Sz};font-weight:700;line-height:1.16;margin-bottom:22px}
.tl{position:relative;display:flex;flex-direction:column;gap:16px;padding-left:28px;flex:1;justify-content:center}
.tl-svg{position:absolute;left:18px;top:10px;bottom:10px;width:4px;height:calc(100% - 20px)}
.tl-item{display:flex;align-items:center;gap:18px;position:relative}
.tl-dot{width:38px;height:38px;margin-left:-28px;border-radius:50%;background:#0F172A;border:3px solid #F59E0B;color:#FBBF24;font-weight:900;font-size:15px;display:flex;align-items:center;justify-content:center;flex-shrink:0;z-index:2}
.tl-card{flex:1;background:rgba(30,41,59,.8);border:1px solid #334155;border-radius:12px;padding:15px 20px;font-size:${ptSz};font-weight:600;line-height:1.36}
</style>
<div class="tt-progress"><div id="tt-progress-fill"></div></div>
<div class="tt-watermark">${String(num).padStart(2, '0')}</div>
<div class="top"><span class="tag">TIẾN TRÌNH · ${proj}</span><span>${String(num).padStart(2, '0')}/${String(total).padStart(2, '0')}</span></div>
<h1 class="tt-mask-reveal">${title}</h1>
<div class="tl">
  <svg class="tl-svg" viewBox="0 0 4 400" preserveAspectRatio="none"><line x1="2" y1="0" x2="2" y2="400" stroke="#F59E0B" stroke-width="4" data-draw="1"/></svg>
  ${items}
</div>`;
  } else if (tid === 'quote-cinema') {
    const quoteText = pts[0] || title;
    const extraChips = pts.slice(1, 3).map((p, i) => `<div class="q-chip" data-step="${i + 1}"><span class="qc-i">0${i + 2}</span><span>${p}</span></div>`).join('');
    bodyHtml = `<style>*{box-sizing:border-box;margin:0;padding:0}${baseMotionCss}
body{width:100vw;height:100vh;overflow:hidden;font-family:${SERIF_STACK};background:radial-gradient(circle at 50% 45%,#1F1610 0%,#0A0A0C 75%);color:#F8FAFC;padding:${pad};display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;gap:18px}
.q-mark{font-size:88px;line-height:.6;color:#F97316;opacity:.85;font-family:${SERIF_STACK}}
h1{font-size:${portrait ? '34px' : '44px'};font-weight:700;line-height:1.24;max-width:960px;color:#F8FAFC}
.sub{font-family:'Segoe UI',sans-serif;font-size:${ptSz};color:#E2E8F0;max-width:820px;line-height:1.45;padding:10px 18px;border-radius:12px;background:rgba(15,19,26,.65);border:1px solid rgba(255,255,255,.08)}
.q-chips{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;max-width:920px;margin-top:2px}
.q-chip{font-family:'Segoe UI',sans-serif;font-size:${portrait ? '18px' : '19px'};font-weight:600;color:#F1F5F9;background:rgba(20,24,33,.84);border:1px solid rgba(20,184,166,.35);border-left:4px solid #14B8A6;border-radius:0 10px 10px 0;padding:11px 16px;display:flex;align-items:center;gap:10px;text-align:left}
.qc-i{font-size:12px;font-weight:900;color:#FBBF24}
.rule{width:160px;height:4px}
</style>
<div class="tt-progress"><div id="tt-progress-fill"></div></div>
<div class="q-mark">“</div>
<h1 class="tt-mask-reveal">${title}</h1>
<svg class="rule" viewBox="0 0 160 4"><line x1="0" y1="2" x2="160" y2="2" stroke="#F97316" stroke-width="4" data-draw="1"/></svg>
${quoteText !== title ? `<div class="sub" data-step="0">${quoteText}</div>` : ''}
${extraChips ? `<div class="q-chips">${extraChips}</div>` : ''}`;
  } else if (tid === 'product-showcase') {
    const imgUrl = sceneImgUrl;
    const mediaHtml = imgUrl
      ? `<img class="tt-kb-img" src="${imgUrl}" style="width:100%;height:100%;object-fit:contain;border-radius:12px" />`
      : buildDefaultSymbolicSvg(num, isLightBase);
    const callouts = pts.slice(0, 3).map((p, i) => `<div class="co" data-step="${i}"><span class="co-b">0${i + 1}</span><span>${p}</span></div>`).join('');
    bodyHtml = `<style>*{box-sizing:border-box;margin:0;padding:0}${baseMotionCss}
body{width:100vw;height:100vh;overflow:hidden;font-family:'Segoe UI',sans-serif;background:linear-gradient(145deg,#0B121E 0%,#111B2E 100%);color:#F8FAFC;padding:${pad};display:flex;flex-direction:column}
.top{display:flex;justify-content:space-between;align-items:center;margin-bottom:14px}
.tag{font-size:13px;font-weight:800;color:#38BDF8;letter-spacing:1px;text-transform:uppercase}
h1{font-family:${SERIF_STACK};font-size:${portrait ? '34px' : '40px'};font-weight:700;line-height:1.18;margin-bottom:18px}
.stage{display:grid;grid-template-columns:${portrait ? '1fr' : '1.25fr 1fr'};gap:20px;flex:1;min-height:0}
.media{background:rgba(15,23,42,.85);border:1.5px solid #1E3A5F;border-radius:16px;padding:14px;display:flex;align-items:center;justify-content:center;overflow:hidden}
.co-list{display:flex;flex-direction:column;gap:12px;justify-content:center}
.co{background:rgba(30,41,59,.8);border:1px solid #334155;border-radius:12px;padding:14px 16px;display:flex;gap:12px;align-items:flex-start;font-size:${portrait ? '19px' : '20px'};font-weight:600;line-height:1.34}
.co-b{background:#22C55E;color:#052E16;font-weight:900;font-size:12px;padding:4px 8px;border-radius:6px;flex-shrink:0}
</style>
<div class="tt-progress"><div id="tt-progress-fill"></div></div>
<div class="top"><span class="tag">MINH HỌA · ${proj}</span><span>${String(num).padStart(2, '0')}/${String(total).padStart(2, '0')}</span></div>
<h1 class="tt-mask-reveal">${title}</h1>
<div class="stage"><div class="media">${mediaHtml}</div><div class="co-list">${callouts}</div></div>`;
  } else if (tid === 'movie-review-cinema') {
    const cards = pts.slice(0, 3).map((p, i) => `<div class="rv-card" data-step="${i}"><span class="rv-badge">CẢNH ${String(i + 1).padStart(2, '0')}</span><span>${p}</span></div>`).join('');
    bodyHtml = `<style>*{box-sizing:border-box;margin:0;padding:0}${baseMotionCss}
body{width:100vw;height:100vh;overflow:hidden;font-family:'Segoe UI',sans-serif;background:radial-gradient(circle at 50% 30%,#2A090D 0%,#080506 75%);color:#F8FAFC;display:flex;flex-direction:column;justify-content:space-between}
.bar{height:${portrait ? '64px' : '54px'};background:#030304;border-bottom:1px solid rgba(220,38,38,.45);display:flex;align-items:center;justify-content:space-between;padding:0 ${padX};flex-shrink:0}
.bar.bot{border-bottom:none;border-top:1px solid rgba(245,158,11,.35);font-size:12px;color:#FCD34D;letter-spacing:1.4px;font-weight:800}
.rec{display:inline-flex;align-items:center;gap:7px;font-size:12px;font-weight:900;color:#FCA5A5;letter-spacing:1.2px}
.dot{width:9px;height:9px;border-radius:50%;background:#DC2626;box-shadow:0 0 10px #DC2626}
.mid{padding:0 ${padX};display:flex;flex-direction:column;gap:16px;justify-content:center;flex:1}
h1{font-family:${SERIF_STACK};font-size:${portrait ? '38px' : '50px'};font-weight:900;line-height:1.12;color:#FEF2F2;text-transform:uppercase;text-shadow:0 4px 24px rgba(220,38,38,.4)}
.rv-list{display:flex;flex-direction:column;gap:10px}
.rv-card{background:rgba(20,10,12,.88);border-left:4px solid #DC2626;padding:12px 16px;border-radius:0 10px 10px 0;display:flex;align-items:center;gap:12px;font-size:${ptSz};font-weight:700}
.rv-badge{background:#F59E0B;color:#1C1917;font-size:10.5px;font-weight:900;padding:3px 7px;border-radius:4px;flex-shrink:0}
</style>
<div class="tt-progress"><div id="tt-progress-fill"></div></div>
<div class="bar"><span class="rec"><span class="dot"></span>REVIEW PHIM · ${proj}</span><span style="font-size:12px;font-weight:800;color:#F59E0B">SCENE ${String(num).padStart(2, '0')}/${String(total).padStart(2, '0')}</span></div>
<div class="mid"><h1 class="tt-mask-reveal">${title}</h1><div class="rv-list">${cards}</div></div>
<div class="bar bot"><span>CINEMA RECAP · 2.39:1</span><span>HIGHLIGHT</span></div>`;
  } else if (tid === 'affiliate-promo') {
    const cards = pts.slice(0, 3).map((p, i) => `<div class="af-item" data-step="${i}"><span class="af-ok">✓</span><span>${p}</span></div>`).join('');
    bodyHtml = `<style>*{box-sizing:border-box;margin:0;padding:0}${baseMotionCss}
body{width:100vw;height:100vh;overflow:hidden;font-family:'Segoe UI',sans-serif;background:linear-gradient(155deg,#0B0D10 0%,#141820 55%,#1F130B 100%);color:#FFF;padding:${pad};display:flex;flex-direction:column;justify-content:center;gap:18px}
.pill{align-self:flex-start;background:linear-gradient(90deg,#F97316,#F59E0B);color:#0B0D10;font-size:13px;font-weight:900;padding:6px 14px;border-radius:999px;letter-spacing:.8px;text-transform:uppercase}
h1{font-size:${portrait ? '38px' : '48px'};font-weight:900;line-height:1.12;color:#FFF}
.af-grid{display:flex;flex-direction:column;gap:12px}
.af-item{background:rgba(255,255,255,.06);border:1.5px solid rgba(249,115,22,.45);border-radius:14px;padding:15px 18px;display:flex;align-items:center;gap:12px;font-size:${ptSz};font-weight:700}
.af-ok{width:28px;height:28px;border-radius:50%;background:#10B981;color:#052E16;font-weight:900;display:flex;align-items:center;justify-content:center;flex-shrink:0}
</style>
<div class="tt-progress"><div id="tt-progress-fill"></div></div>
<div class="pill">ĐIỂM NỔI BẬT #${String(num).padStart(2, '0')}</div>
<h1 class="tt-mask-reveal">${title}</h1>
<div class="af-grid">${cards}</div>`;
  } else if (tid === 'spatial-flow') {
    const cards = pts.slice(0, 3).map((p, i) => `<div class="sp-card" data-step="${i}"><span class="sp-n">0${i + 1}</span><span>${p}</span></div>`).join('');
    bodyHtml = `<style>*{box-sizing:border-box;margin:0;padding:0}${baseMotionCss}
body{width:100vw;height:100vh;overflow:hidden;font-family:'Segoe UI',sans-serif;background:radial-gradient(circle at 75% 20%,#0A2E38 0%,#050C12 72%);color:#ECFEFF;padding:${pad};display:flex;flex-direction:column;justify-content:center;gap:20px}
.sp-grid-bg{position:absolute;inset:0;background-image:linear-gradient(rgba(6,182,212,.11) 1px,transparent 1px),linear-gradient(90deg,rgba(6,182,212,.11) 1px,transparent 1px);background-size:48px 48px;transform:perspective(500px) rotateX(24deg) scale(1.2);transform-origin:bottom center;pointer-events:none}
.top{position:relative;z-index:2;font-size:12px;font-weight:800;color:#22D3EE;letter-spacing:1.8px;text-transform:uppercase}
h1{position:relative;z-index:2;font-size:${h1Sz};font-weight:800;line-height:1.15;color:#F0FDFA}
.sp-cards{position:relative;z-index:2;display:grid;grid-template-columns:${portrait ? '1fr' : 'repeat(3,1fr)'};gap:14px}
.sp-card{background:rgba(10,25,36,.78);border:1px solid rgba(20,184,166,.45);border-radius:14px;padding:18px;display:flex;flex-direction:column;gap:8px;font-size:${portrait ? '19px' : '20px'};font-weight:600;box-shadow:0 12px 30px rgba(0,0,0,.4)}
.sp-n{font-size:12px;font-weight:900;color:#14B8A6;letter-spacing:1px}
</style>
<div class="sp-grid-bg"></div>
<div class="tt-progress"><div id="tt-progress-fill"></div></div>
<div class="top">SPATIAL FLOW · ${proj} · ${String(num).padStart(2, '0')}/${String(total).padStart(2, '0')}</div>
<h1 class="tt-mask-reveal">${title}</h1>
<div class="sp-cards">${cards}</div>`;
  } else if (tid === 'pixel-arcade') {
    const cards = pts.slice(0, 3).map((p, i) => `<div class="px-row" data-step="${i}"><span class="px-k">[0${i + 1}]</span><span>${p}</span></div>`).join('');
    bodyHtml = `<style>*{box-sizing:border-box;margin:0;padding:0}${baseMotionCss}
body{width:100vw;height:100vh;overflow:hidden;font-family:Consolas,'Courier New',monospace;background:#08100C;color:#ECFDF5;padding:${pad};display:flex;flex-direction:column;justify-content:center;gap:18px}
.px-hud{display:flex;justify-content:space-between;border:2px solid #22C55E;background:#0D1C14;padding:8px 14px;font-size:13px;font-weight:800;color:#4ADE80}
h1{font-size:${portrait ? '32px' : '42px'};font-weight:900;line-height:1.18;color:#FDE047;text-shadow:3px 3px 0 #14532D}
.px-list{display:flex;flex-direction:column;gap:10px}
.px-row{border:2px solid #22C55E;background:#0D1912;padding:13px 16px;box-shadow:4px 4px 0 #166534;display:flex;align-items:center;gap:12px;font-size:${ptSz};font-weight:700}
.px-k{color:#F59E0B;font-weight:900}
</style>
<div class="tt-progress"><div id="tt-progress-fill"></div></div>
<div class="px-hud"><span>STAGE ${String(num).padStart(2, '0')}/${String(total).padStart(2, '0')}</span><span>${proj}</span></div>
<h1 class="tt-mask-reveal">${title}</h1>
<div class="px-list">${cards}</div>`;
  } else {
    // documentary-stage (default cinema Video Essay split layout)
    const callouts = pts.map((p, i) => `<div class="card" data-step="${i}"><div class="idx">${String(i + 1).padStart(2, '0')}</div><div class="pt">${p}</div></div>`).join('');
    const useStageImg = Boolean(sceneImgUrl && !customSvg);
    const leftVisual = useStageImg
      ? `<div class="img-stage"><img class="tt-kb-img" src="${sceneImgUrl}" /></div>`
      : (customSvg || buildDefaultSymbolicSvg(num, isLightBase));
    const stageCols = portrait ? '1fr' : ((customSvg || useStageImg) ? '1.32fr 1fr' : '0.88fr 1.12fr');
    const svgBoxCss = (customSvg || useStageImg)
      ? `height:100%;max-height:${portrait ? '300px' : '430px'};background:rgba(15,19,26,.78);border:1px solid rgba(255,255,255,.09);border-radius:18px;padding:${useStageImg ? '0' : '16px'};overflow:hidden;display:flex;align-items:center;justify-content:center`
      : `height:100%;max-height:${portrait ? '240px' : '400px'};display:flex;align-items:center;justify-content:center`;
    bodyHtml = `<style>*{box-sizing:border-box;margin:0;padding:0}${baseMotionCss}
body{width:100vw;height:100vh;overflow:hidden;font-family:'Segoe UI',sans-serif;background:radial-gradient(circle at 80% 20%,#261C12 0%,#0B0D11 72%);color:#F8FAFC;padding:${pad};display:flex;flex-direction:column}
.top{display:flex;justify-content:space-between;align-items:center;margin-bottom:14px}
.tag{font-size:13px;font-weight:800;color:#F97316;letter-spacing:1.3px;text-transform:uppercase}
.num{font-size:13px;font-weight:700;color:#D6D3D1;border:1px solid #3F3528;padding:3px 12px;border-radius:999px}
h1{font-family:${SERIF_STACK};font-size:${h1Sz};font-weight:700;line-height:1.18;margin-bottom:20px}
.stage{display:grid;grid-template-columns:${stageCols};gap:24px;flex:1;min-height:0;align-items:center}
.svg-box{${svgBoxCss}}
.svg-box svg{width:100%;height:100%}
.notes{display:flex;flex-direction:column;gap:14px}
.card{background:rgba(24,26,32,.9);border-left:4px solid #F97316;border-radius:0 14px 14px 0;padding:16px 20px;display:flex;align-items:center;gap:14px}
.idx{min-width:34px;height:34px;border-radius:8px;background:rgba(249,115,22,.16);color:#F97316;font-weight:800;font-size:15px;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.pt{font-size:${ptSz};font-weight:600;line-height:1.36;color:#F1F5F9}
</style>
<div class="tt-progress"><div id="tt-progress-fill"></div></div>
<div class="tt-watermark">${String(num).padStart(2, '0')}</div>
<div class="top"><span class="tag">${proj}</span><span class="num">${String(num).padStart(2, '0')} / ${String(total).padStart(2, '0')}</span></div>
<h1 class="tt-mask-reveal">${title}</h1>
<div class="stage">
  <div class="svg-box"${customSvg ? ' data-svg-stage="1"' : ''}>${leftVisual}</div>
  <div class="notes">${callouts}</div>
</div>`;
  }

  let themeCss = '';
  if (vt === 'vox_editorial') {
    themeCss = `
body{background:#F5F2EB!important;background-image:linear-gradient(rgba(15,23,42,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(15,23,42,.04) 1px,transparent 1px)!important;background-size:44px 44px!important;color:#0F172A!important}
.tt-glow,.tt-vignette,.tt-mote{display:none!important}
.tt-bg-photo{opacity:.10!important}
.tt-watermark{color:rgba(15,23,42,.045)!important}
.tt-progress{background:rgba(15,23,42,.09)!important}
h1,.pt,.sub-hook,.q-text,.hk-t,.new-v,.vb-txt,.cm-b,.rm-txt,.ntxt,.q-item,.sub,.q-chip,.rv-card,.af-item,.sp-card,.co,.tl-card,.mg-item,.bar-head,.bar-head span,.px-row,.chip,.txt,.mm-note,.ss-card{color:#0F172A!important;text-shadow:none!important}
.top span:not(.tag),.num,.px-hud,.cm-bar,.vb-lbl,.ss-bar{color:#334155!important;border-color:rgba(15,23,42,.22)!important}
.tag,.top-tag,.ch-pill,.sp-n,.idx,.hk-n,.new-k,.mg-n,.qc-i,.px-k,.nid,.col-b .col-h,.cm-r,.ss-n,.bc-i{color:#C2410C!important}
.col-a .col-h,.cm-msg.a .cm-r,.bar-head strong{color:#0F766E!important}
.card,.rv-card,.af-item,.sp-card,.co,.tl-card,.node,.px-row,.hook-pt,.media,.bar-row,.mg-item,.rm-node,.new-box,.q-chip,.sub,.q-item,.col,.chip,.ss-card{background:#FFFFFF!important;color:#0F172A!important;border:1.5px solid #CBD5E1!important;border-left:4px solid #EA580C!important;box-shadow:0 6px 18px rgba(15,23,42,.07)!important}
.ss-win{background:#FFFFFF!important;border:1.5px solid #CBD5E1!important;box-shadow:0 12px 28px rgba(15,23,42,.10)!important}
.ss-bar{background:#F1F5F9!important;border-bottom:1px solid #CBD5E1!important}
.bc-grad{background:linear-gradient(180deg,rgba(245,242,235,.22) 0%,rgba(245,242,235,.06) 40%,rgba(245,242,235,.90) 100%)!important}
.bc-copy h1{color:#0F172A!important;text-shadow:none!important}
.bc-chip{background:#FFFFFF!important;color:#0F172A!important;border:1.5px solid #CBD5E1!important;border-left:4px solid #EA580C!important}
.svg-box{background:#FFFFFF!important;border:1.5px solid #CBD5E1!important;box-shadow:0 6px 18px rgba(15,23,42,.07)!important}
.svg-box[data-svg-stage="1"]{background:#0F172A!important;border:1.5px solid #1E293B!important;box-shadow:0 10px 24px rgba(15,23,42,.14)!important}
.old-box{background:#FEF2F2!important;border:1.5px solid #FCA5A5!important;color:#475569!important}
.kick,.vb-verdict{background:#FFF7ED!important;border:1.5px solid #FDBA74!important;border-left:5px solid #EA580C!important;color:#9A3412!important}
.bar-track{background:#E2E8F0!important}
.cm-win{background:#FFFFFF!important;border:1.5px solid #CBD5E1!important;box-shadow:0 12px 28px rgba(15,23,42,.10)!important}
.cm-bar{background:#F1F5F9!important;border-bottom:1px solid #CBD5E1!important;color:#334155!important}
.cm-msg.u{background:#FFF7ED!important;border:1.5px solid #FB923C!important}
.cm-msg.a{background:#F0FDFA!important;border:1.5px solid #14B8A6!important}
.rm-circle,.tl-dot{background:#FFFFFF!important;border-color:#EA580C!important;color:#C2410C!important}
.mg-dial svg path:first-child{stroke:#CBD5E1!important}
.mg-dial svg line{stroke:#0F172A!important}
.split .pt{background:#F8FAFC!important;border:1px solid #E2E8F0!important;color:#0F172A!important}
.kw{color:#0F172A!important;text-shadow:none!important}
.kw:nth-child(3n+2){color:#C2410C!important}
.kw:nth-child(3n+3){color:#0F766E!important}
.bar{background:#0F172A!important;color:#F8FAFC!important}
.px-hud{background:#FFFFFF!important;border-color:#0F766E!important;color:#0F766E!important}
`;
  } else if (vt === 'cinema_history') {
    themeCss = `body{background:radial-gradient(circle at 30% 22%,#24180F 0%,#0E0A07 78%)!important;color:#FEF3C7!important}h1,.pt,.sub-hook{color:#FFFBEB!important}.tag,.idx,.sp-n,.rv-badge{color:#F59E0B!important}.card,.rv-card,.af-item,.sp-card,.co,.tl-card,.node,.svg-box{background:rgba(24,17,11,.86)!important;border-color:rgba(217,119,6,.32)!important;border-left-color:#D97706!important}.tt-glow{background:radial-gradient(circle,rgba(217,119,6,.13) 0%,rgba(185,28,28,.06) 45%,transparent 72%)!important}`;
  } else if (vt === 'paper_dossier') {
    themeCss = `
body{background-color:#E6E8EB!important;background-image:${PAPER_CRUMPLE_SVG_URI}!important;background-size:cover!important;color:#141517!important}
.tt-glow,.tt-vignette,.tt-mote{display:none!important}
.tt-bg-photo{opacity:.10!important}
.tt-watermark{color:rgba(20,21,23,.05)!important}
h1,.pt,.sub-hook,.q-text,.hk-t,.new-v,.vb-txt,.cm-b,.rm-txt,.ntxt,.q-item,.sub,.q-chip,.rv-card,.af-item,.sp-card,.co,.tl-card,.mg-item,.bar-head,.bar-head span,.px-row,.chip,.txt,.mm-note,.ss-card{color:#141517!important;text-shadow:none!important}
.top span:not(.tag),.num,.px-hud,.cm-bar,.vb-lbl,.ss-bar{color:#3F3F46!important;border-color:rgba(20,21,23,.25)!important}
.tag,.top-tag,.ch-pill,.sp-n,.idx,.hk-n,.new-k,.mg-n,.qc-i,.px-k,.nid,.col-b .col-h,.cm-r,.ss-n,.bc-i{color:#B91C1C!important}
.col-a .col-h,.cm-msg.a .cm-r,.bar-head strong{color:#0F766E!important}
.card,.rv-card,.af-item,.sp-card,.co,.tl-card,.node,.px-row,.hook-pt,.media,.bar-row,.mg-item,.rm-node,.new-box,.q-chip,.sub,.q-item,.col,.chip,.ss-card{background:#F7F4EC!important;color:#141517!important;border:1.5px solid rgba(20,21,23,.24)!important;border-left:5px solid #D44B3E!important;box-shadow:0 8px 20px rgba(0,0,0,.09)!important}
.ss-win{background:#F7F4EC!important;border:1.5px solid rgba(20,21,23,.28)!important}
.ss-bar{background:#E4E4E7!important;border-bottom:1px solid rgba(20,21,23,.2)!important}
.bc-grad{background:linear-gradient(180deg,rgba(227,229,231,.24) 0%,rgba(227,229,231,.08) 40%,rgba(227,229,231,.92) 100%)!important}
.bc-copy h1{color:#141517!important;text-shadow:none!important}
.bc-chip{background:#F7F4EC!important;color:#141517!important;border:1.5px solid rgba(20,21,23,.24)!important;border-left:5px solid #D44B3E!important}
.svg-box{background:#F7F4EC!important;border:1.5px solid rgba(20,21,23,.24)!important;box-shadow:0 8px 20px rgba(0,0,0,.09)!important}
.svg-box[data-svg-stage="1"]{background:#0F172A!important;border:1.5px solid #141517!important}
.old-box{background:#FEF2F2!important;border:1.5px solid #FCA5A5!important;color:#3F3F46!important}
.kick,.vb-verdict{background:#FEF3C7!important;border:1.5px solid #F59E0B!important;border-left:5px solid #D44B3E!important;color:#141517!important}
.bar-track{background:#D4D4D8!important}
.cm-win{background:#F7F4EC!important;border:1.5px solid rgba(20,21,23,.28)!important}
.cm-bar{background:#E4E4E7!important;border-bottom:1px solid rgba(20,21,23,.2)!important;color:#141517!important}
.cm-msg.u{background:#FEF3C7!important;border:1.5px solid #D97706!important}
.cm-msg.a{background:#F0FDFA!important;border:1.5px solid #0F766E!important}
.rm-circle,.tl-dot{background:#F7F4EC!important;border-color:#D44B3E!important;color:#B91C1C!important}
.mg-dial svg path:first-child{stroke:#CBD5E1!important}
.mg-dial svg line{stroke:#141517!important}
.split .pt{background:#FFFFFF!important;border:1px solid rgba(20,21,23,.18)!important;color:#141517!important}
.kw{color:#141517!important;text-shadow:none!important}
.kw:nth-child(3n+2){color:#B91C1C!important}
.kw:nth-child(3n+3){color:#0F766E!important}
.bar{background:#141517!important;color:#F8FAFC!important}
`;
  } else if (vt === 'obsidian_pro') {
    themeCss = `body{background:radial-gradient(circle at 22% 20%,#121824 0%,#080A0F 76%)!important;color:#F8FAFC!important}h1,.pt,.sub-hook{color:#F8FAFC!important}.tag,.idx{color:#F97316!important}.card,.rv-card,.af-item,.sp-card,.co,.tl-card,.node,.svg-box{background:rgba(17,22,33,.86)!important;border-color:rgba(255,255,255,.10)!important;border-left-color:#14B8A6!important}.tt-glow{background:radial-gradient(circle,rgba(249,115,22,.11) 0%,rgba(20,184,166,.07) 45%,transparent 72%)!important}`;
  }

  const variant = ((Number(scene.layoutVariant || 0) % 4) + 4) % 4;
  let variantCss = '';
  if (!isLightBase) {
    if (variant === 1) {
      variantCss = `body{background:radial-gradient(circle at 20% 20%,#0A2E2E 0%,#060A0F 74%)!important}.tt-glow{background:radial-gradient(circle,rgba(20,184,166,.16) 0%,rgba(56,189,248,.07) 42%,rgba(0,0,0,0) 70%)!important}.stage{direction:rtl}.stage>*{direction:ltr}.card,.rv-card,.af-item,.sp-card,.co{border-left-color:#14B8A6!important;border-color:rgba(20,184,166,.4)!important}.tag,.idx,.sp-n{color:#2DD4BF!important}`;
    } else if (variant === 2) {
      variantCss = `body{background:radial-gradient(circle at 50% 15%,#291D0A 0%,#09090B 75%)!important}h1{text-align:center;color:#FEF3C7!important}.top{border-bottom:1px solid rgba(245,158,11,.25);padding-bottom:8px}.card,.rv-card,.af-item,.sp-card,.co{background:rgba(24,20,12,.82)!important;border:1px solid rgba(245,158,11,.42)!important;border-left:4px solid #F59E0B!important;border-radius:12px!important}.tag,.idx,.rv-badge{color:#FBBF24!important}`;
    } else if (variant === 3) {
      variantCss = `body{background:linear-gradient(135deg,#1A0B0B 0%,#090B10 68%,#131820 100%)!important}h1{letter-spacing:-0.4px;text-transform:none!important}.card,.rv-card,.af-item,.sp-card,.co{border:1.5px solid rgba(249,115,22,.55)!important;border-left:6px solid #EF4444!important;background:rgba(15,18,26,.92)!important;box-shadow:0 8px 24px rgba(0,0,0,.45)}.tag,.idx{color:#FB7185!important}.tt-watermark{color:rgba(249,115,22,.06)!important}`;
    }
  } else if (variant === 1) {
    variantCss = `.stage{direction:rtl}.stage>*{direction:ltr}`;
  } else if (variant === 2) {
    variantCss = `h1{text-align:center}.top{border-bottom:1px solid rgba(28,25,23,.14);padding-bottom:8px}`;
  }

  const styleEndIdx = bodyHtml.indexOf('</style>');
  const styleBlock = `${bodyHtml.slice(0, styleEndIdx)}${variantCss}${themeCss}</style>`;
  const markup = bodyHtml.slice(styleEndIdx + '</style>'.length);
  const bgPhotoAllowed = Boolean(sceneImgUrl) && (
    imageFit === 'bg'
    || ['chapter-hook', 'quote-cinema', 'timeline-chronicle', 'movie-review-cinema', 'illustrated-paper'].includes(tid)
    || (customSvg && !['product-showcase', 'broll-cinema', 'screen-spotlight'].includes(tid))
  );
  const bodyClasses = [isPaperTpl ? 'tb-paper' : '', isLightBase ? 'tt-light-theme' : ''].filter(Boolean).join(' ');
  const bodyAttr = `${bodyClasses ? ` class="${bodyClasses}"` : ''} data-emphasis="${emphMode}"`;
  return `<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"></head><body${bodyAttr}>${styleBlock}<div class="tt-glow"></div>${bgPhotoAllowed ? bgPhotoHtml : ''}${motesHtml}<div class="tt-cam" data-cam-move="${camMove}" data-scene-idx="${num - 1}">${markup}</div><div class="tt-vignette"></div>${runtimeHtml}</body></html>`;
}

export function wrapCustomHtmlForMotion(customHtml, aspectRatio = '16:9', opts = {}) {
  const {
    cues = [],
    showSubtitles = true,
    subtitleStyle = 'cinema',
    cameraMove = 'auto',
    emphasisMode = 'spotlight',
    sceneIdx = 0,
    isLight = false,
  } = opts;
  const spec = ASPECT_RATIOS[aspectRatio] || ASPECT_RATIOS['16:9'];
  const runtime = buildTimelineRuntime(cues, showSubtitles, spec.isPortrait, subtitleStyle);
  const camMove = esc(String(cameraMove || 'auto').toLowerCase());
  const emph = esc(String(emphasisMode || 'spotlight').toLowerCase());
  const idx = Number(sceneIdx || 0);
  const camCss = `<style id="tt-custom-cam-css">.tt-cam{width:100%;height:100%;transform-origin:50% 45%;will-change:transform}.tt-mark{display:inline-block;padding:0 9px;margin:0 2px;border-radius:4px;background:#F5C518!important;color:#111214!important;font-weight:800;text-shadow:none!important}</style>`;
  const raw = String(customHtml || '').trim();
  const hasCam = /class\s*=\s*["'][^"']*\btt-cam\b/i.test(raw);
  const bodyCls = isLight ? ' class="tt-light-theme"' : '';

  if (!/<html/i.test(raw)) {
    const inner = hasCam ? raw : `<div class="tt-cam" data-cam-move="${camMove}" data-scene-idx="${idx}">${raw}</div>`;
    return `<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8">${camCss}</head><body${bodyCls} data-emphasis="${emph}" style="margin:0;width:100vw;height:100vh;overflow:hidden">${inner}${runtime}</body></html>`;
  }

  let out = raw;
  if (/<\/head>/i.test(out)) {
    out = out.replace(/<\/head>/i, `${camCss}</head>`);
  } else {
    out = `${camCss}${out}`;
  }
  out = out.replace(/<body([^>]*)>/i, (_, attrs) => {
    let nextAttrs = attrs || '';
    if (!/data-emphasis=/i.test(nextAttrs)) nextAttrs += ` data-emphasis="${emph}"`;
    if (isLight && !/\btt-light-theme\b/i.test(nextAttrs)) {
      if (/class\s*=\s*"([^"]*)"/i.test(nextAttrs)) {
        nextAttrs = nextAttrs.replace(/class\s*=\s*"([^"]*)"/i, 'class="$1 tt-light-theme"');
      } else {
        nextAttrs += ' class="tt-light-theme"';
      }
    }
    return `<body${nextAttrs}>`;
  });
  if (!hasCam && /<body[^>]*>/i.test(out) && /<\/body>/i.test(out)) {
    out = out.replace(/<body([^>]*)>([\s\S]*?)<\/body>/i, `<body$1><div class="tt-cam" data-cam-move="${camMove}" data-scene-idx="${idx}">$2</div>${runtime}</body>`);
  } else if (/<\/body>/i.test(out)) {
    out = out.replace(/<\/body>/i, `${runtime}</body>`);
  } else {
    out = `${out}${runtime}`;
  }
  return out;
}
