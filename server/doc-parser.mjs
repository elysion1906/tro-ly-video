import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import JSZip from 'jszip';
import mammoth from 'mammoth';
import CFB from 'cfb';
import WordExtractor from 'word-extractor';

const require = createRequire(import.meta.url);

function decodeXmlEntities(str) {
  return String(str || '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
}

function parseAttributes(attrStr) {
  const attrs = {};
  const re = /([a-zA-Z0-9_:-]+)\s*=\s*"([^"]*)"/g;
  let m;
  while ((m = re.exec(attrStr)) !== null) {
    attrs[m[1]] = decodeXmlEntities(m[2]);
  }
  return attrs;
}

function extractRelationships(relsXml) {
  const rels = {};
  const re = /<Relationship\b([^>]*?)\/?\s*>/g;
  let m;
  while ((m = re.exec(relsXml)) !== null) {
    const attrs = parseAttributes(m[1]);
    if (attrs.Id) {
      rels[attrs.Id] = {
        type: attrs.Type || '',
        target: attrs.Target || '',
      };
    }
  }
  return rels;
}

function extractDrawingParagraphs(xml) {
  const lines = [];
  const pRe = /<a:p\b[^>]*>([\s\S]*?)<\/a:p>/g;
  let pm;
  while ((pm = pRe.exec(xml)) !== null) {
    const inner = pm[1];
    const tRe = /<a:t\b[^>]*>([\s\S]*?)<\/a:t>/g;
    let tm;
    let buf = '';
    while ((tm = tRe.exec(inner)) !== null) {
      buf += decodeXmlEntities(tm[1]);
    }
    const clean = buf.normalize('NFC').replace(/\s+/g, ' ').trim();
    if (clean) lines.push(clean);
  }
  return lines;
}

function resolveZipTarget(baseDir, target) {
  const normalized = target.replace(/\\/g, '/');
  if (normalized.startsWith('/')) return normalized.slice(1);
  return path.posix.normalize(path.posix.join(baseDir, normalized));
}

async function parsePptx(filePath, assetsDir) {
  const buf = fs.readFileSync(filePath);
  const zip = await JSZip.loadAsync(buf);

  const presXml = await zip.file('ppt/presentation.xml')?.async('string');
  const presRelsXml = await zip.file('ppt/_rels/presentation.xml.rels')?.async('string');
  if (!presXml || !presRelsXml) {
    throw new Error('File .pptx không hợp lệ (thiếu presentation.xml).');
  }

  const presRels = extractRelationships(presRelsXml);
  const sldIds = [];
  const sldRe = /<p:sldId\b([^>]*?)\/?\s*>/g;
  let sm;
  while ((sm = sldRe.exec(presXml)) !== null) {
    const attrs = parseAttributes(sm[1]);
    const rid = attrs['r:id'] || attrs.id;
    if (rid) sldIds.push(rid);
  }

  const slides = [];
  const imgExts = new Set(['.png', '.jpg', '.jpeg', '.webp']);

  for (let i = 0; i < sldIds.length; i += 1) {
    const num = i + 1;
    const rel = presRels[sldIds[i]];
    if (!rel) continue;
    let slidePath = resolveZipTarget('ppt', rel.target);
    if (!slidePath.startsWith('ppt/')) slidePath = `ppt/${slidePath.replace(/^\/+/, '')}`;
    const slideXml = await zip.file(slidePath)?.async('string');
    if (!slideXml) continue;

    const texts = extractDrawingParagraphs(slideXml);
    let notes = '';
    let imagePath = '';

    const slideBase = path.posix.basename(slidePath);
    const slideDir = path.posix.dirname(slidePath);
    const slideRelsPath = path.posix.join(slideDir, '_rels', `${slideBase}.rels`);
    const slideRelsXml = await zip.file(slideRelsPath)?.async('string');

    if (slideRelsXml) {
      const sRels = extractRelationships(slideRelsXml);
      for (const r of Object.values(sRels)) {
        if (!notes && r.type.endsWith('/notesSlide')) {
          const notePath = resolveZipTarget(slideDir, r.target);
          const noteXml = await zip.file(notePath)?.async('string');
          if (noteXml) {
            const nLines = extractDrawingParagraphs(noteXml).filter((ln) => !/^\d+$/.test(ln));
            notes = nLines.join('\n');
          }
        } else if (!imagePath && r.type.endsWith('/image') && assetsDir) {
          const mediaPath = resolveZipTarget(slideDir, r.target);
          const ext = path.extname(mediaPath).toLowerCase();
          if (imgExts.has(ext)) {
            const mediaFile = zip.file(mediaPath);
            if (mediaFile) {
              const imgBuf = await mediaFile.async('nodebuffer');
              if (imgBuf.length >= 2048) {
                fs.mkdirSync(assetsDir, { recursive: true });
                const hash = crypto.createHash('sha1').update(imgBuf).digest('hex').slice(0, 10);
                const outImg = path.join(assetsDir, `slide-${num}-${hash}${ext}`);
                if (!fs.existsSync(outImg)) {
                  fs.writeFileSync(outImg, imgBuf);
                }
                imagePath = outImg;
              }
            }
          }
        }
      }
    }

    slides.push({
      number: num,
      text: texts.join('\n'),
      notes,
      imagePath,
    });
  }

  return { type: 'pptx', path: filePath, slides };
}

async function parseDocx(filePath) {
  const buf = fs.readFileSync(filePath);
  const zip = await JSZip.loadAsync(buf);
  const docXml = await zip.file('word/document.xml')?.async('string');
  const paragraphs = [];

  if (docXml) {
    const pRe = /<w:p\b[^>]*>([\s\S]*?)<\/w:p>/g;
    let pm;
    while ((pm = pRe.exec(docXml)) !== null) {
      const inner = pm[1];
      const tRe = /<w:t\b[^>]*>([\s\S]*?)<\/w:t>/g;
      let tm;
      let text = '';
      while ((tm = tRe.exec(inner)) !== null) {
        text += decodeXmlEntities(tm[1]);
      }
      text = text.replace(/\s+/g, ' ').trim();
      if (!text) continue;
      const stMatch = inner.match(/<w:pStyle\b[^>]*w:val="([^"]+)"/);
      paragraphs.push({
        style: stMatch ? stMatch[1] : 'Normal',
        text,
      });
    }
  }

  if (!paragraphs.length) {
    const raw = await mammoth.extractRawText({ buffer: buf });
    for (const line of String(raw.value || '').split(/\r?\n/)) {
      const clean = line.trim();
      if (clean) paragraphs.push({ style: 'Normal', text: clean });
    }
  }

  return { type: 'docx', path: filePath, paragraphs };
}

async function parsePdf(filePath) {
  const pdfParse = require('pdf-parse/lib/pdf-parse.js');
  const buf = fs.readFileSync(filePath);
  const data = await pdfParse(buf);
  return {
    type: 'pdf',
    path: filePath,
    text: String(data?.text || '').trim(),
    pages: data?.numpages || 0,
  };
}

function isZipFile(buf) {
  return buf.length >= 4 && buf[0] === 0x50 && buf[1] === 0x4b && buf[2] === 0x03 && buf[3] === 0x04;
}

function cleanPptText(str) {
  return String(str || '')
    .normalize('NFC')
    .replace(/\r\n?/g, '\n')
    .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
}

const PPT_BOILERPLATE = [
  /^click to (edit|add)/i,
  /^(second|third|fourth|fifth) level$/i,
  /^nhấp để (sửa|thêm)/i,
  /^bấm để (sửa|thêm)/i,
  /^\*$/,
  /^\d{1,3}$/,
  /^‹#›$/,
];

function isPptBoilerplate(line) {
  return PPT_BOILERPLATE.some((re) => re.test(String(line || '').trim()));
}

async function parsePptLegacy(filePath, assetsDir) {
  const buf = fs.readFileSync(filePath);
  if (isZipFile(buf)) {
    return parsePptx(filePath, assetsDir);
  }
  const container = CFB.read(buf, { type: 'buffer' });
  const entry = CFB.find(container, '/PowerPoint Document') || CFB.find(container, 'PowerPoint Document');
  if (!entry || !entry.content) {
    throw new Error('File .ppt không hợp lệ (thiếu luồng PowerPoint Document).');
  }
  const stream = Buffer.from(entry.content);

  const readRec = (pos) => {
    const verInst = stream.readUInt16LE(pos);
    return {
      ver: verInst & 0x0f,
      inst: verInst >> 4,
      type: stream.readUInt16LE(pos + 2),
      len: stream.readUInt32LE(pos + 4),
    };
  };

  // Collect text atoms (with their TextHeader type: 0/6 = title) inside a container
  function collectTexts(start, end) {
    const items = [];
    let lastHeader = -1;
    const walk = (a, b) => {
      let pos = a;
      while (pos + 8 <= b) {
        const r = readRec(pos);
        const bs = pos + 8;
        const be = Math.min(b, bs + r.len);
        if (r.ver === 0x0f) {
          walk(bs, be);
        } else if (r.type === 0x0f9f && be - bs >= 4) {
          lastHeader = stream.readUInt32LE(bs);
        } else if (r.type === 0x0fa0 || r.type === 0x0fa8) {
          const raw = stream.subarray(bs, be).toString(r.type === 0x0fa0 ? 'utf16le' : 'latin1');
          const lines = cleanPptText(raw).filter((l) => !isPptBoilerplate(l));
          if (lines.length) items.push({ header: lastHeader, lines });
        }
        if (be <= pos) break;
        pos = be;
      }
    };
    walk(start, end);
    return items;
  }

  // Pass 1: persist directory (persistId -> stream offset), slide order & notes
  const persistOffsets = new Map();
  const slideOrder = [];
  const notesBySlideId = new Map();
  const containersByOffset = new Map();

  const scan = (a, b, parentList) => {
    let pos = a;
    while (pos + 8 <= b) {
      const r = readRec(pos);
      const bs = pos + 8;
      const be = Math.min(b, bs + r.len);
      if (r.type === 0x1772) {
        let p = bs;
        while (p + 4 <= be) {
          const hdr = stream.readUInt32LE(p);
          const firstId = hdr & 0xfffff;
          const count = hdr >>> 20;
          p += 4;
          for (let k = 0; k < count && p + 4 <= be; k += 1) {
            persistOffsets.set(firstId + k, stream.readUInt32LE(p));
            p += 4;
          }
        }
      } else if (r.type === 0x03ee && r.ver === 0x0f) {
        containersByOffset.set(pos, { start: bs, end: be });
      } else if (r.type === 0x03f0 && r.ver === 0x0f) {
        let slideIdRef = 0;
        let q = bs;
        while (q + 8 <= be) {
          const c = readRec(q);
          if (c.type === 0x03f1) { slideIdRef = stream.readUInt32LE(q + 8); break; }
          q += 8 + c.len;
        }
        if (slideIdRef && slideIdRef < 0x80000000) {
          const txt = collectTexts(bs, be).flatMap((it) => it.lines).join('\n');
          if (txt) notesBySlideId.set(slideIdRef, txt);
        }
      } else if (r.type === 0x0ff0 && r.ver === 0x0f) {
        if (r.inst === 0) scan(bs, be, slideOrder);
      } else if (r.type === 0x03f3 && parentList) {
        parentList.push({
          persistId: stream.readUInt32LE(bs),
          slideId: stream.readUInt32LE(bs + 12),
        });
      } else if (r.ver === 0x0f && r.type !== 0x03f8) {
        scan(bs, be, null);
      }
      if (be <= pos) break;
      pos = be;
    }
  };
  scan(0, stream.length, null);

  let slides = [];
  slideOrder.forEach((sp, idx) => {
    const off = persistOffsets.get(sp.persistId);
    const cont = off !== undefined ? containersByOffset.get(off) : null;
    const items = cont ? collectTexts(cont.start, cont.end) : [];
    const titleItem = items.find((it) => it.header === 0 || it.header === 6);
    const ordered = titleItem ? [titleItem, ...items.filter((it) => it !== titleItem)] : items;
    slides.push({
      number: idx + 1,
      text: ordered.flatMap((it) => it.lines).join('\n'),
      notes: notesBySlideId.get(sp.slideId) || '',
      imagePath: '',
    });
  });

  // Fallback: no slide list / persist directory -> use containers in stream order
  if (!slides.some((s) => s.text)) {
    slides = [...containersByOffset.values()].map((c, idx) => ({
      number: idx + 1,
      text: collectTexts(c.start, c.end).flatMap((it) => it.lines).join('\n'),
      notes: '',
      imagePath: '',
    })).filter((s) => s.text);
  }

  if (!slides.length) {
    throw new Error('Không trích xuất được nội dung văn bản từ file .ppt này.');
  }

  return { type: 'pptx', path: filePath, slides };
}

async function parseDocLegacy(filePath) {
  const buf = fs.readFileSync(filePath);
  if (isZipFile(buf)) {
    return parseDocx(filePath);
  }
  const extractor = new WordExtractor();
  const doc = await extractor.extract(filePath);
  const body = String(doc.getBody() || '').trim();
  const paragraphs = body
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((text) => ({ style: 'Normal', text }));

  if (!paragraphs.length) {
    throw new Error('Không trích xuất được nội dung văn bản từ file .doc này.');
  }
  return { type: 'docx', path: filePath, paragraphs };
}

export async function parseDocument(filePath, assetsDir = '') {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.pptx') return parsePptx(filePath, assetsDir);
  if (ext === '.ppt') return parsePptLegacy(filePath, assetsDir);
  if (ext === '.docx') return parseDocx(filePath);
  if (ext === '.doc') return parseDocLegacy(filePath);
  if (ext === '.pdf') return parsePdf(filePath);
  if (ext === '.txt' || ext === '.md') {
    return {
      type: ext.slice(1),
      path: filePath,
      text: fs.readFileSync(filePath, 'utf8'),
    };
  }
  throw new Error('Chỉ hỗ trợ .pptx, .ppt, .docx, .doc, .pdf, .txt, .md hoặc .ttai.json.');
}

const DRAFT_TEMPLATES = ['chapter-hook', 'documentary-stage', 'svg-flowchart', 'illustrated-paper', 'timeline-chronicle', 'split-compare', 'data-story'];

export function docToDraftScenes(doc) {
  const dtype = doc.type;
  if (dtype === 'pptx') {
    const rawSlides = (doc.slides || []).map((s) => ({
      ...s,
      lines: String(s.text || '').normalize('NFC').split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !/^[*\d]+$/.test(l)),
    })).filter((s) => s.lines.length || s.imagePath);

    const firstLineCounts = new Map();
    for (const s of rawSlides) {
      const first = (s.lines[0] || '').toLowerCase();
      if (first) firstLineCounts.set(first, (firstLineCounts.get(first) || 0) + 1);
    }
    const repeatThreshold = Math.max(3, Math.floor(rawSlides.length * 0.3));
    const repeatedHeaders = new Set(
      [...firstLineCounts.entries()].filter(([, cnt]) => cnt >= repeatThreshold).map(([k]) => k),
    );

    const scenes = [];
    const rawParts = [];
    for (const s of rawSlides) {
      const lines = s.lines;
      const n = scenes.length + 1;
      const firstLow = (lines[0] || '').toLowerCase();
      const isRunningHeader = repeatedHeaders.has(firstLow) && lines.length > 1;
      const contentLines = isRunningHeader ? lines.slice(1) : lines;
      const title = (contentLines[0] || `Slide ${s.number}`).slice(0, 85);
      const points = contentLines.slice(1, 5).map((l) => l.slice(0, 90));
      const script = (s.notes || '').trim() || contentLines.join('. ');
      scenes.push({
        number: n,
        title,
        points,
        script,
        template: s.imagePath ? 'product-showcase' : DRAFT_TEMPLATES[(n - 1) % DRAFT_TEMPLATES.length],
        transition: 'default',
        imagePath: s.imagePath || '',
      });
      rawParts.push(`Slide ${s.number}: ${s.text || ''}\nNotes: ${s.notes || ''}`);
    }
    return { scenes, fullText: rawParts.join('\n\n') };
  }

  if (dtype === 'docx') {
    const paras = doc.paragraphs || [];
    const groups = [];
    let chunk = [];
    for (const p of paras) {
      if (/^(heading|title)/i.test(p.style || '') && chunk.length) {
        groups.push(chunk);
        chunk = [p];
      } else {
        chunk.push(p);
      }
    }
    if (chunk.length) groups.push(chunk);
    let finalGroups = groups;
    if (finalGroups.length === 1 && paras.length > 6) {
      finalGroups = [];
      for (let i = 0; i < paras.length; i += 4) {
        finalGroups.push(paras.slice(i, i + 4));
      }
    }
    const scenes = finalGroups.map((grp, idx) => {
      const title = grp[0].text.slice(0, 85);
      const body = grp.slice(1).map((g) => g.text);
      return {
        number: idx + 1,
        title,
        points: body.slice(0, 4).map((b) => b.slice(0, 90)),
        script: body.join('. ') || title,
        template: 'documentary-dark',
        transition: 'default',
        imagePath: '',
      };
    });
    return { scenes, fullText: paras.map((p) => p.text).join('\n') };
  }

  const text = String(doc.text || '');
  const blocks = text.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  const scenes = blocks.slice(0, 20).map((b, idx) => {
    const lines = b.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    return {
      number: idx + 1,
      title: (lines[0] || `Phần ${idx + 1}`).slice(0, 85),
      points: lines.slice(1, 5).map((l) => l.slice(0, 90)),
      script: lines.join(' '),
      template: 'documentary-dark',
      transition: 'default',
      imagePath: '',
    };
  });
  return { scenes, fullText: text };
}
