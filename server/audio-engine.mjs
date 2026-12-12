import { execFile, spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { synthesizeEdgeAudio, synthesizeGoogleFallbackAudio } from './edge-tts-client.mjs';
import { findFfmpegPath, getOutputDirs, resolveDataDir } from './paths.mjs';
import { synthesizeVieneuPreset, synthesizeZeroKeyClone } from './voice-clone-client.mjs';
import { synthesizeVoiceStudioLocal } from './voicestudio-client.mjs';
import { synthesizeVieneuLocal } from './vieneu-local-client.mjs';

const execFileAsync = promisify(execFile);
const PAUSE_RE = /\[\s*(?:nghỉ|ngắt)\s*(?:(\d+(?:[.,]\d+)?)\s*(?:s|giây)?)?\s*\]/gi;
const EMPHASIS_MARK_RE = /==([^=\n]+)==|\*\*([^*\n]+)\*\*/g;

export const FREE_VOICE_CATALOG = [
  {
    id: 'review_phim_nam',
    name: 'Review Phim · Nam Cuốn',
    gender: 'Nam',
    category: 'review',
    tag: 'Nhanh · Kịch tính',
    edgeVoice: 'vi-VN-NamMinhNeural',
    speed: 1.16,
    edgePitch: 14,
    pitchPct: 3,
    mastering: 'shorts_hype',
    paceMode: 'tight',
    demoFile: 'edge-review-phim-nam.mp3',
    demoText: 'Khoan đã! Cả rạp phim lặng đi khi nhân vật chính mở cánh cửa bí mật và phát hiện sự thật đã bị che giấu suốt hai mươi năm qua.',
  },
  {
    id: 'review_phim_nu',
    name: 'Review Phim · Nữ Bắt Tai',
    gender: 'Nữ',
    category: 'review',
    tag: 'Sắc nét · Hấp dẫn',
    edgeVoice: 'vi-VN-HoaiMyNeural',
    speed: 1.15,
    edgePitch: 16,
    pitchPct: 3,
    mastering: 'shorts_hype',
    paceMode: 'tight',
    demoFile: 'edge-review-phim-nu.mp3',
    demoText: 'Chỉ trong ba phút đầu tiên, bộ phim này đã tung ra cú lật kèo khiến người xem không thể rời mắt khỏi màn hình.',
  },
  {
    id: 'lich_su_tram',
    name: 'Lịch Sử · Trầm Hùng',
    gender: 'Nam',
    category: 'history',
    tag: 'Trầm · Điện ảnh',
    edgeVoice: 'vi-VN-NamMinhNeural',
    speed: 0.97,
    edgePitch: -6,
    pitchPct: 0,
    mastering: 'cinema_warm',
    paceMode: 'normal',
    demoFile: 'edge-lich-su-tram.mp3',
    demoText: 'Mùa thu năm ấy... giữa khói lửa biên thùy, một quyết định lịch sử đã xoay chuyển hoàn toàn vận mệnh của cả một triều đại.',
  },
  {
    id: 'kinh_di_bi_an',
    name: 'Bí Ẩn / Truyện Đêm',
    gender: 'Nam',
    category: 'history',
    tag: 'Chậm · Rùng rợn',
    edgeVoice: 'vi-VN-NamMinhNeural',
    speed: 0.91,
    edgePitch: -10,
    pitchPct: -1,
    mastering: 'asmr_intimate',
    paceMode: 'normal',
    demoFile: 'edge-kinh-di-bi-an.mp3',
    demoText: 'Đúng mười hai giờ đêm... tiếng bước chân lại vang lên ngoài hành lang vắng, dù căn nhà này đã bị khóa kín từ nhiều năm trước.',
  },
  {
    id: 'nam_youtube',
    name: 'YouTube Essay · Tự Nhiên',
    gender: 'Nam',
    category: 'youtube',
    tag: 'Sáng · Cuốn hút',
    edgeVoice: 'vi-VN-NamMinhNeural',
    speed: 1.04,
    edgePitch: 0,
    pitchPct: 0,
    mastering: 'youtube_energy',
    paceMode: 'snappy',
    demoFile: 'edge-nam-youtube.mp3',
    demoText: 'Chào bạn! Có bao giờ bạn tự hỏi vì sao một ý tưởng nhỏ lại có thể thay đổi cả thế giới không? Hôm nay hãy cùng mình khám phá nhé.',
  },
  {
    id: 'nam_mc',
    name: 'MC Bản Tin · Uy Lực',
    gender: 'Nam',
    category: 'youtube',
    tag: 'Dày · Chuẩn xác',
    edgeVoice: 'vi-VN-NamMinhNeural',
    speed: 1.01,
    edgePitch: -8,
    pitchPct: -2,
    mastering: 'radio_mc',
    paceMode: 'snappy',
    demoFile: 'edge-nam-mc.mp3',
    demoText: 'Ba yếu tố cốt lõi quyết định thành công của một dự án chính là câu hỏi đúng, dữ liệu sạch và phương pháp kiểm chứng minh bạch.',
  },
  {
    id: 'nam_shorts',
    name: 'Affiliate / Sale · Bùng Nổ',
    gender: 'Nam',
    category: 'shorts',
    tag: 'Mạnh mẽ · Chốt đơn',
    edgeVoice: 'vi-VN-NamMinhNeural',
    speed: 1.14,
    edgePitch: 18,
    pitchPct: 4,
    mastering: 'motivational_power',
    paceMode: 'tight',
    demoFile: 'edge-nam-shorts.mp3',
    demoText: 'Dừng lại ba giây! Đây là bí quyết giúp bạn hoàn thành video chuyên nghiệp chỉ trong một nốt nhạc mà không cần phần mềm phức tạp.',
  },
  {
    id: 'nam_podcast',
    name: 'Podcast · Ấm Áp',
    gender: 'Nam',
    category: 'podcast',
    tag: 'Gần gũi · Thư giãn',
    edgeVoice: 'vi-VN-NamMinhNeural',
    speed: 0.96,
    edgePitch: -12,
    pitchPct: -2,
    mastering: 'podcast_clear',
    paceMode: 'normal',
    demoFile: 'edge-nam-podcast.mp3',
    demoText: 'Đôi khi điều quan trọng nhất không phải là chạy thật nhanh, mà là dừng lại một nhịp để hiểu rõ mình đang đi về đâu.',
  },
  {
    id: 'nu_youtube',
    name: 'Nữ YouTube · Sáng Rõ',
    gender: 'Nữ',
    category: 'youtube',
    tag: 'Tươi · Dễ nghe',
    edgeVoice: 'vi-VN-HoaiMyNeural',
    speed: 1.05,
    edgePitch: 0,
    pitchPct: 0,
    mastering: 'youtube_energy',
    paceMode: 'snappy',
    demoFile: 'edge-nu-youtube.mp3',
    demoText: 'Xin chào các bạn! Trong video hôm nay, chúng ta sẽ cùng biến những con số khô khan thành một câu chuyện thật sinh động.',
  },
  {
    id: 'nu_kechuyen',
    name: 'Nữ Lịch Sử · Truyền Cảm',
    gender: 'Nữ',
    category: 'history',
    tag: 'Êm ái · Sâu lắng',
    edgeVoice: 'vi-VN-HoaiMyNeural',
    speed: 0.96,
    edgePitch: -5,
    pitchPct: 0,
    mastering: 'cinema_warm',
    paceMode: 'normal',
    demoFile: 'edge-nu-kechuyen.mp3',
    demoText: 'Có những câu chuyện bắt đầu từ một lá thư cũ... nhưng càng lần theo dấu vết thời gian, ta lại càng thấy nhiều điều bất ngờ.',
  },
  {
    id: 'nu_shorts',
    name: 'Nữ Shorts / Review · Nhanh',
    gender: 'Nữ',
    category: 'shorts',
    tag: 'Năng động · Viral',
    edgeVoice: 'vi-VN-HoaiMyNeural',
    speed: 1.15,
    edgePitch: 22,
    pitchPct: 5,
    mastering: 'shorts_hype',
    paceMode: 'tight',
    demoFile: 'edge-nu-shorts.mp3',
    demoText: 'Khoan đã! Bạn có biết chỉ cần đổi cách mở đầu trong năm giây đầu tiên, tỷ lệ người xem hết video sẽ tăng lên gấp đôi không?',
  },
  {
    id: 'nu_tamsu',
    name: 'Nữ Tâm Sự / Giảng Bài',
    gender: 'Nữ',
    category: 'podcast',
    tag: 'Nhẹ nhàng · Rõ chữ',
    edgeVoice: 'vi-VN-HoaiMyNeural',
    speed: 0.94,
    edgePitch: -6,
    pitchPct: -1,
    mastering: 'podcast_clear',
    paceMode: 'normal',
    demoFile: 'edge-nu-tamsu.mp3',
    demoText: 'Hít một hơi thật sâu nhé. Mọi hành trình lớn đều được ghép lại từ những bước đi nhỏ bé mà bạn kiên trì thực hiện mỗi ngày.',
  },
];

export function resolveFreeVoicePreset(idOrVoice) {
  const key = String(idOrVoice || '').trim();
  const byId = FREE_VOICE_CATALOG.find((v) => v.id === key);
  if (byId) return byId;
  const byEdge = FREE_VOICE_CATALOG.find((v) => v.edgeVoice === key);
  if (byEdge) return byEdge;
  return FREE_VOICE_CATALOG[0];
}

const GEMINI_STYLE_PROMPTS = {
  history_cinema: 'Bạn là giọng đọc thuyết minh phim tài liệu điện ảnh đỉnh cao phong cách kênh Toàn Bộ Lịch Sử và Vox. Hãy diễn xuất đoạn lời thoại tiếng Việt sau bằng chất giọng trầm ấm, dày, cuốn hút và đầy chiều sâu nội tâm: tự động ngừng nghỉ lấy hơi hồi hộp (khoảng nửa giây) ở dấu ba chấm "..." và trước các bước ngoặt ("nhưng", "thực chất", "tuy nhiên"); nhấn sức nặng giọng rõ ràng vào các con số, khái niệm then chốt và những câu ngắn tạo điểm rơi; lên giọng gợi mở tự nhiên ở câu hỏi tu từ "?"; và hạ giọng trầm đĩnh đạc ở câu kết. Tuyệt đối chỉ đọc đúng nguyên văn lời thoại tiếng Việt trong ngoặc kép, không thêm bất kỳ từ ngữ hay lời bình nào bên ngoài:',
  youtube_energy: 'Bạn là người dẫn chuyện YouTube chuyên nghiệp. Hãy đọc đoạn lời thoại tiếng Việt sau với giọng tự nhiên như người thật đang trò chuyện hào hứng, tràn đầy năng lượng, nhấn nhá rõ vào từ khóa quan trọng, có nhịp thở và ngắt nghỉ linh hoạt, tuyệt đối không đọc đều đều hay buồn ngủ. Chỉ đọc đúng nội dung lời thoại, không thêm lời bình:',
  vox_essay: 'Bạn là người kể chuyện Video Essay điện ảnh phong cách Vox và Lịch Sử Ngoại Truyện. Hãy đọc đoạn lời thoại tiếng Việt sau bằng giọng trầm ấm, sâu sắc, giàu cảm xúc, có điểm nhấn tinh tế và khoảng dừng kịch tính nhẹ trước các ý quan trọng. Chỉ đọc đúng nội dung lời thoại:',
  podcast_real: 'Bạn là host Podcast trò chuyện gần gũi như nói chuyện với một người bạn thân. Hãy đọc đoạn lời thoại tiếng Việt sau thật đời thường, mộc mạc, ấm áp, tự nhiên từng hơi thở và ngữ điệu lên xuống như đang tâm sự. Chỉ đọc đúng nội dung lời thoại:',
  teacher_warm: 'Bạn là giảng viên truyền cảm hứng được sinh viên yêu thích. Hãy đọc đoạn lời thoại tiếng Việt sau thật rõ ràng, truyền cảm, thân thiện, nhấn mạnh các khái niệm cốt lõi và giữ nhịp độ lôi cuốn dễ tiếp thu. Chỉ đọc đúng nội dung lời thoại:',
  shorts_viral: 'Bạn là nhà sáng tạo nội dung TikTok và YouTube Shorts triệu view. Hãy đọc đoạn lời thoại tiếng Việt sau với nhịp nhanh gọn, năng lượng cao, sắc nét, cuốn hút ngay từ giây đầu tiên để giữ chân người xem. Chỉ đọc đúng nội dung lời thoại:',
};

const GEMINI_ACCENT_INSTRUCTIONS = {
  north: 'Phát âm bằng giọng miền Bắc (chuẩn Hà Nội) rõ ràng, chuẩn mực, tròn vành rõ chữ.',
  south: 'Phát âm bằng giọng miền Nam (chuẩn Sài Gòn) tự nhiên, ấm áp, gần gũi, truyền cảm và đúng ngữ điệu miền Nam.',
  central: 'Phát âm bằng giọng miền Trung dịu nhẹ, truyền cảm, rõ chữ, dễ nghe cho khán giả toàn quốc.',
};

export function extractEmphasisPhrases(text) {
  const out = [];
  const src = String(text || '');
  const re = new RegExp(EMPHASIS_MARK_RE.source, 'g');
  let m;
  while ((m = re.exec(src)) !== null) {
    const phrase = String(m[1] || m[2] || '').trim();
    if (phrase) out.push(phrase);
  }
  return out;
}

export function stripEmphasisMarks(text) {
  return String(text || '').replace(EMPHASIS_MARK_RE, (_, a, b) => String(a || b || '')).replace(/\s+/g, ' ').trim();
}

export function cleanSpokenText(text) {
  return String(text || '')
    .replace(PAUSE_RE, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function autoShapeVietnameseProsody(text) {
  let s = stripEmphasisMarks(cleanSpokenText(text));
  if (!s) return '';
  s = s
    .replace(/\u2026+/g, '... ')
    .replace(/\.{4,}/g, '...')
    .replace(/\s+[—–]\s+/g, '... ')
    .replace(/(^|[.!?]\s+)(Thực chất|Thực tế|Tuy nhiên|Thế nhưng|Ngược lại|Chính vì vậy|Đặc biệt|Quan trọng hơn|Hơn thế nữa|Nói cách khác|Đáng chú ý|Cuối cùng)\s+(?=[a-zà-ỹ])/giu, '$1$2, ')
    .replace(/([^,.!?;:\n]{20,})\s+(nhưng|tuy nhiên|thực chất|ngược lại|trong khi đó|chẳng hạn như|ví dụ như)(?=\s)/giu, '$1, $2')
    .replace(/\s+([,.!?;:])/g, '$1')
    .replace(/\.\.\.(?=[^\s"'])/g, '... ')
    .replace(/\s+/g, ' ')
    .trim();
  return s;
}

function buildGeminiProsodyNotes(spoken, prosodyOverrides) {
  const emphPhrases = extractEmphasisPhrases(spoken);
  const clauses = splitDirectedClauses(spoken);
  const TONE_NOTES = {
    emphasis: 'nhấn mạnh từng chữ, giọng trầm đanh đầy sức nặng',
    deep: 'hạ giọng trầm sâu, đọc chậm rãi và bí ẩn',
    hype: 'đẩy nhịp nhanh hơn, dồn dập cao trào',
    question: 'lên giọng nghi vấn gợi sự tò mò',
    calm: 'đọc nhẹ nhàng, sâu lắng',
  };
  const notes = [];
  if (emphPhrases.length) {
    notes.push(`- Đặc biệt nhấn sức nặng giọng rõ ràng, trầm đanh và truyền cảm vào các cụm từ trọng tâm: ${emphPhrases.map((p) => `"${p}"`).join(', ')}.`);
  }
  clauses.forEach((c, idx) => {
    const ov = prosodyOverrides && typeof prosodyOverrides === 'object' ? (prosodyOverrides[idx] || prosodyOverrides[String(idx)]) : null;
    if (!ov) return;
    const parts = [];
    if (ov.tone && ov.tone !== 'auto' && TONE_NOTES[ov.tone]) parts.push(TONE_NOTES[ov.tone]);
    if (ov.pauseSec !== undefined && ov.pauseSec !== null && ov.pauseSec !== 'auto' && !Number.isNaN(Number(ov.pauseSec))) {
      parts.push(`ngừng nghỉ khoảng ${Number(ov.pauseSec)} giây ngay sau câu này`);
    }
    if (parts.length) {
      notes.push(`- Ở câu "${c.text}": hãy ${parts.join(', ')}.`);
    }
  });
  return notes.length ? `\nGhi chú đạo diễn theo Timeline:\n${notes.join('\n')}` : '';
}

export async function runFfmpeg(args, cwd = undefined) {
  const ffmpeg = findFfmpegPath();
  const fullArgs = ['-hide_banner', '-nostdin', '-loglevel', 'error', '-y', ...args];
  try {
    await execFileAsync(ffmpeg, fullArgs, {
      cwd,
      windowsHide: true,
      maxBuffer: 10 * 1024 * 1024,
    });
  } catch (err) {
    const msg = (err.stderr || err.message || 'FFmpeg error').toString().trim();
    throw new Error(`FFmpeg lỗi: ${msg.slice(-300)}`);
  }
}

export async function probeDuration(filePath) {
  const ffmpeg = findFfmpegPath();
  return new Promise((resolve) => {
    execFile(
      ffmpeg,
      ['-hide_banner', '-i', filePath],
      { windowsHide: true },
      (_err, _stdout, stderr) => {
        const m = String(stderr || '').match(/Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/);
        if (!m) return resolve(4.0);
        const sec = Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);
        resolve(Math.max(0.5, sec));
      },
    );
  });
}

function buildAtempoChain(speed) {
  const s = Math.max(0.75, Math.min(1.4, Number(speed || 1.0)));
  if (Math.abs(s - 1.0) < 0.01) return [];
  return [`atempo=${s.toFixed(3)}`];
}

export async function masterAudio(srcPath, dstWav, opts = {}) {
  const {
    enhance = true,
    mastering = 'natural_human',
    speed = 1.0,
    trimSilence = false,
    paceMode = 'normal',
    clarity = 0,
    warmth = 0,
    pitchPct = 0,
  } = opts;

  const filters = ['aresample=48000'];

  const pace = String(paceMode || 'normal').toLowerCase();
  if (pace === 'tight' || pace === 'snappy' || trimSilence) {
    // Pre-level quiet recordings (-31 dB) so silenceremove never chops quiet spoken words
    filters.push('dynaudnorm=f=75:g=5:p=0.9:m=15');
  }
  if (pace === 'tight') {
    filters.push('silenceremove=start_periods=1:start_silence=0.05:start_threshold=-45dB:stop_periods=-1:stop_duration=0.28:stop_silence=0.16:stop_threshold=-42dB');
  } else if (pace === 'snappy') {
    filters.push('silenceremove=start_periods=1:start_silence=0.08:start_threshold=-45dB:stop_periods=-1:stop_duration=0.45:stop_silence=0.28:stop_threshold=-42dB');
  } else if (trimSilence) {
    filters.push('silenceremove=start_periods=1:start_silence=0.10:start_threshold=-46dB:stop_periods=-1:stop_duration=0.70:stop_silence=0.42:stop_threshold=-42dB');
  }

  const STYLE_ALIASES = { youtube_story: 'youtube_energy', bright_viral: 'shorts_hype', history_narrator: 'cinema_warm' };
  const rawMode = String(mastering || 'natural_human').toLowerCase();
  const mode = STYLE_ALIASES[rawMode] || rawMode;
  const useFx = enhance && mode !== 'off';

  // Each style = clearly audible tone colour + space + dynamics (not just ±2 dB EQ).
  const STYLE_PROFILES = {
    youtube_energy: {
      tone: ['highpass=f=90', 'equalizer=f=250:t=q:w=1.2:g=-3.5', 'equalizer=f=3000:t=q:w=1.0:g=4.5', 'treble=g=3.5:f=9000'],
      dyn: 'acompressor=threshold=-24dB:ratio=4:attack=5:release=90:makeup=2.5',
      loud: 'loudnorm=I=-13:TP=-1.0:LRA=7',
    },
    shorts_hype: {
      tone: ['highpass=f=120', 'equalizer=f=300:t=q:w=1.0:g=-5', 'equalizer=f=2500:t=q:w=0.9:g=5', 'equalizer=f=6500:t=q:w=1.0:g=3.5', 'treble=g=2.5:f=11000'],
      dyn: 'acompressor=threshold=-25dB:ratio=6:attack=3:release=60:makeup=3',
      loud: 'loudnorm=I=-13:TP=-1.0:LRA=7',
    },
    cinema_warm: {
      tone: ['highpass=f=55', 'bass=g=5:f=115', 'equalizer=f=3200:t=q:w=1.2:g=1.5', 'lowpass=f=10500'],
      dyn: 'acompressor=threshold=-22dB:ratio=2.4:attack=18:release=220:makeup=1.5',
      loud: 'loudnorm=I=-14:TP=-1.0:LRA=9',
    },
    radio_mc: {
      tone: ['highpass=f=75', 'bass=g=4.5:f=120', 'equalizer=f=450:t=q:w=1.0:g=-3.5', 'equalizer=f=4500:t=q:w=1.0:g=4.5', 'deesser=i=0.4'],
      dyn: 'acompressor=threshold=-25dB:ratio=5.5:attack=4:release=80:makeup=3.5',
      loud: 'loudnorm=I=-13:TP=-1.0:LRA=7',
    },
    motivational_power: {
      tone: ['highpass=f=70', 'bass=g=4:f=150', 'equalizer=f=2400:t=q:w=1.0:g=4.5', 'equalizer=f=5000:t=q:w=1.0:g=3'],
      dyn: 'acompressor=threshold=-24dB:ratio=4.5:attack=6:release=110:makeup=3',
      loud: 'loudnorm=I=-13:TP=-1.0:LRA=7',
    },
    podcast_clear: {
      tone: ['highpass=f=85', 'afftdn=nr=10:nf=-32:nt=w', 'bass=g=3:f=160', 'equalizer=f=350:t=q:w=1.0:g=-2', 'equalizer=f=5000:t=q:w=1.2:g=2', 'deesser=i=0.45'],
      dyn: 'acompressor=threshold=-22dB:ratio=3:attack=12:release=180:makeup=2',
      loud: 'loudnorm=I=-14:TP=-1.0:LRA=9',
    },
    asmr_intimate: {
      tone: ['highpass=f=45', 'bass=g=4.5:f=120', 'equalizer=f=3000:t=q:w=1.0:g=-3.5', 'treble=g=5:f=12000'],
      dyn: 'acompressor=threshold=-26dB:ratio=2.2:attack=25:release=260:makeup=2',
      loud: 'loudnorm=I=-14:TP=-1.0:LRA=9',
    },
    natural_human: {
      tone: ['highpass=f=55'],
      dyn: '',
      loud: 'loudnorm=I=-14:TP=-1.0:LRA=9',
    },
  };
  const profile = STYLE_PROFILES[mode] || STYLE_PROFILES.natural_human;

  if (useFx) filters.push(...profile.tone);

  if (mode !== 'off') {
    const cl = Number(clarity || 0);
    if (cl === 1) {
      filters.push('equalizer=f=300:t=q:w=1.2:g=-2', 'equalizer=f=3500:t=q:w=1.0:g=3', 'treble=g=2:f=9000');
    } else if (cl >= 2) {
      filters.push('equalizer=f=300:t=q:w=1.2:g=-3.5', 'equalizer=f=3500:t=q:w=1.0:g=5', 'treble=g=4:f=9000');
    }
    const wm = Number(warmth || 0);
    if (wm === 1) {
      filters.push('bass=g=3:f=130');
    } else if (wm >= 2) {
      filters.push('bass=g=6:f=120');
    }
  }

  const pClamped = Math.max(-8, Math.min(8, Number(pitchPct || 0)));
  if (Math.abs(pClamped) >= 0.4) {
    const ratio = 1 + pClamped / 100;
    filters.push(`asetrate=48000*${ratio.toFixed(4)}`, 'aresample=48000', `atempo=${(1 / ratio).toFixed(4)}`);
  }

  filters.push(...buildAtempoChain(speed));

  if (useFx) {
    if (profile.dyn) filters.push(profile.dyn);
    filters.push('alimiter=limit=0.95', profile.loud);
  }

  fs.mkdirSync(path.dirname(dstWav), { recursive: true });
  await runFfmpeg([
    '-i', srcPath,
    '-af', filters.join(','),
    '-ar', '48000',
    '-ac', '2',
    '-c:a', 'pcm_s16le',
    dstWav,
  ]);
  return dstWav;
}

export function splitDirectedClauses(text) {
  const cleaned = cleanSpokenText(text);
  if (!cleaned) return [];
  const rawSentences = cleaned.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean);
  const wordCount = (s) => String(s || '').trim().split(/\s+/).filter(Boolean).length;
  const clauses = [];
  for (const sent of rawSentences) {
    const hasEmph = /==([^=\n]+)==|\*\*([^*\n]+)\*\*/.test(sent);
    const cleanSent = stripEmphasisMarks(sent);
    if (!cleanSent) continue;
    const wc = wordCount(cleanSent);
    if (wc < 4 && clauses.length > 0 && !/\?\s*$/.test(cleanSent)) {
      clauses[clauses.length - 1].text = `${clauses[clauses.length - 1].text} ${cleanSent}`;
      if (hasEmph && clauses[clauses.length - 1].kind === 'auto') {
        clauses[clauses.length - 1].kind = 'emphasis';
      }
    } else {
      clauses.push({
        text: cleanSent,
        kind: /\?\s*$/.test(cleanSent) ? 'question' : (hasEmph ? 'emphasis' : 'auto'),
      });
    }
  }
  return clauses.filter((c) => c.text && /[A-Za-zÀ-ỹ0-9]/.test(c.text));
}

function planClauseProsody(clauseText, idx, total, forcedKind = 'auto', paceMode = 'normal', mastering = 'natural_human', override = null) {
  let plan = { rateDelta: 0, pitchDeltaHz: 0, pauseSec: idx === total - 1 ? 0.08 : 0.22 };
  if (forcedKind === 'question' || /\?\s*$/.test(clauseText)) {
    plan.pitchDeltaHz = 2;
    plan.pauseSec = idx === total - 1 ? 0.08 : 0.28;
  } else if (forcedKind === 'emphasis') {
    plan.rateDelta = -0.04;
    plan.pitchDeltaHz = -2;
    plan.pauseSec = idx === total - 1 ? 0.08 : 0.26;
  }
  let explicitPause = false;
  if (override && typeof override === 'object') {
    const t = String(override.tone || '').toLowerCase();
    if (t === 'emphasis') {
      plan.rateDelta = -0.04;
      plan.pitchDeltaHz = -2;
    } else if (t === 'deep') {
      plan.rateDelta = -0.06;
      plan.pitchDeltaHz = -3;
    } else if (t === 'hype') {
      plan.rateDelta = 0.04;
      plan.pitchDeltaHz = 2;
    } else if (t === 'question') {
      plan.rateDelta = -0.02;
      plan.pitchDeltaHz = 3;
    } else if (t === 'calm') {
      plan.rateDelta = 0;
      plan.pitchDeltaHz = 0;
    }
    if (override.pauseSec !== undefined && override.pauseSec !== null && override.pauseSec !== 'auto' && !Number.isNaN(Number(override.pauseSec))) {
      plan.pauseSec = Math.max(0.08, Math.min(1.5, Number(override.pauseSec)));
      explicitPause = true;
    }
  }
  if (!explicitPause && (paceMode === 'tight' || mastering === 'shorts_hype')) {
    plan.pauseSec = Math.max(0.08, Number((plan.pauseSec * 0.72).toFixed(2)));
  }
  return plan;
}

async function synthesizeEdgeClauseWithRetry(text, { voice, rateStr, pitchStr, outMp3 }) {
  const plan = [
    { endpoint: 'bing' },
    { endpoint: 'msedge' },
    { endpoint: 'bing' },
  ];
  let lastErr = null;
  for (let i = 0; i < plan.length; i += 1) {
    try {
      const res = await synthesizeEdgeAudio(text, {
        voice,
        rate: rateStr,
        pitch: pitchStr,
        outMp3,
        endpoint: plan[i].endpoint,
      });
      if (res?.buffer?.length > 100 && fs.existsSync(outMp3) && fs.statSync(outMp3).size > 100) {
        return res;
      }
    } catch (err) {
      lastErr = err;
      await new Promise((r) => setTimeout(r, 350 * (i + 1)));
    }
  }
  throw lastErr || new Error('Không thể tổng hợp phân đoạn Edge TTS.');
}

export async function synthesizeEdgeTts(text, { voice = 'vi-VN-NamMinhNeural', speed = 1.0, pitch = 0, extraPitchPct = 0, enhance = true, mastering = 'natural_human', paceMode = 'normal', clarity = 0, warmth = 0, pitchPct = 0, cacheDir = '', prosodyOverrides = null } = {}, outWav) {
  const spoken = cleanSpokenText(text);
  if (!spoken) throw new Error('Lời thoại trống, không thể tạo giọng đọc.');

  const cDir = cacheDir || getOutputDirs().boNhoDemTts;
  fs.mkdirSync(cDir, { recursive: true });
  const shapedSpoken = autoShapeVietnameseProsody(spoken);
  const key = crypto.createHash('sha256').update(JSON.stringify({ v: 'v10-shaped', spoken: shapedSpoken, voice, speed, pitch, extraPitchPct, enhance, mastering, paceMode, clarity, warmth, pitchPct, po: prosodyOverrides || null })).digest('hex').slice(0, 24);
  const cachedWav = path.join(cDir, `${key}.wav`);
  const cachedWordsPath = path.join(cDir, `${key}.words.json`);
  if (fs.existsSync(cachedWav) && fs.statSync(cachedWav).size > 1024) {
    fs.mkdirSync(path.dirname(outWav), { recursive: true });
    fs.copyFileSync(cachedWav, outWav);
    let words = [];
    if (fs.existsSync(cachedWordsPath)) {
      try { words = JSON.parse(fs.readFileSync(cachedWordsPath, 'utf8')); } catch {}
    }
    const duration = await probeDuration(outWav);
    return { wavPath: outWav, duration, words };
  }

  const baseSpeed = Number(speed || 1.0);
  const basePitchHz = Math.round(Number(pitch || 0) + Number(extraPitchPct || 0) * 3);
  const pct = Math.round((baseSpeed - 1.0) * 100);
  const rateStr = `${pct >= 0 ? '+' : ''}${pct}%`;
  const pitchStr = `${basePitchHz >= 0 ? '+' : ''}${basePitchHz}Hz`;

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ttai-edge-'));
  try {
    const clauses = splitDirectedClauses(spoken);
    const hasUserOverrides = Boolean(
      prosodyOverrides
      && Object.values(prosodyOverrides).some((ov) => ov && ((ov.tone && ov.tone !== 'auto') || (ov.pauseSec !== undefined && ov.pauseSec !== null && ov.pauseSec !== 'auto'))),
    );
    const hasInlineEmph = clauses.some((c) => c.kind === 'emphasis');
    let masterSource = null;
    let directedWords = null;
    let usedDirected = false;
    let usedGoogleFallback = false;
    let lastErr = null;

    if ((hasUserOverrides || hasInlineEmph) && clauses.length >= 1) {
      try {
        const segFiles = new Array(clauses.length);
        const segPlans = clauses.map((c, idx) => planClauseProsody(c.text, idx, clauses.length, c.kind, paceMode, mastering, prosodyOverrides?.[idx] || prosodyOverrides?.[String(idx)] || null));
        const concurrency = 3;
        let nextIdx = 0;
        const worker = async () => {
          while (nextIdx < clauses.length) {
            const i = nextIdx++;
            const pl = segPlans[i];
            const cSpeed = Math.max(0.7, Math.min(1.5, baseSpeed + pl.rateDelta));
            const cPct = Math.round((cSpeed - 1.0) * 100);
            const cRate = `${cPct >= 0 ? '+' : ''}${cPct}%`;
            const cPitchHz = Math.max(-25, Math.min(25, basePitchHz + pl.pitchDeltaHz));
            const cPitch = `${cPitchHz >= 0 ? '+' : ''}${cPitchHz}Hz`;
            const segMp3 = path.join(tmpDir, `seg-${i}.mp3`);
            await synthesizeEdgeClauseWithRetry(autoShapeVietnameseProsody(clauses[i].text), {
              voice,
              rateStr: cRate,
              pitchStr: cPitch,
              outMp3: segMp3,
            });
            segFiles[i] = segMp3;
          }
        };
        await Promise.all(Array.from({ length: Math.min(concurrency, clauses.length) }, () => worker()));

        const padDurs = segPlans.map((pl, idx) => (idx < clauses.length - 1 ? Math.max(0.08, Number(pl.pauseSec.toFixed(2))) : 0.08));
        const filterParts = segFiles.map((_, idx) => `[${idx}:a]aformat=sample_rates=24000:channel_layouts=mono,silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.02,areverse,silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.04,areverse,afade=t=in:st=0:d=0.012,apad=pad_dur=${padDurs[idx]}[a${idx}]`);
        const concatInputs = segFiles.map((_, idx) => `[a${idx}]`).join('');
        const filterComplex = `${filterParts.join(';')};${concatInputs}concat=n=${segFiles.length}:v=0:a=1[out]`;
        const directedWav = path.join(tmpDir, 'directed.wav');
        const ffArgs = ['-y'];
        for (const sf of segFiles) ffArgs.push('-i', sf);
        ffArgs.push('-filter_complex', filterComplex, '-map', '[out]', '-ac', '1', '-ar', '24000', '-c:a', 'pcm_s16le', directedWav);
        await runFfmpeg(ffArgs);

        masterSource = directedWav;
        usedDirected = true;
      } catch (dirErr) {
        lastErr = dirErr;
        masterSource = null;
        directedWords = null;
      }
    }

    let result = directedWords ? { words: directedWords } : null;
    if (!masterSource) {
      const rawMp3 = path.join(tmpDir, 'edge.mp3');
      try {
        result = await synthesizeEdgeClauseWithRetry(shapedSpoken, { voice, rateStr, pitchStr, outMp3: rawMp3 });
        masterSource = rawMp3;
      } catch (err) {
        lastErr = err;
      }
      if (!masterSource || !fs.existsSync(rawMp3) || fs.statSync(rawMp3).size < 100) {
        try {
          result = await synthesizeGoogleFallbackAudio(shapedSpoken, rawMp3);
          usedGoogleFallback = true;
          masterSource = rawMp3;
        } catch (gErr) {
          throw lastErr || gErr || new Error('Không kết nối được dịch vụ giọng đọc.');
        }
      }
    }

    await masterAudio(masterSource, outWav, {
      enhance,
      mastering,
      speed: usedGoogleFallback ? baseSpeed : 1.0,
      trimSilence: false,
      paceMode: (!usedGoogleFallback && usedDirected) ? 'normal' : paceMode,
      clarity,
      warmth,
      pitchPct: usedGoogleFallback ? Number(pitchPct || 0) : 0,
    });
    const duration = await probeDuration(outWav);
    let words = result?.words || [];
    if (usedDirected || (words.length > 0 && Math.abs(Number(words[words.length - 1]?.end || 0) - duration) > 0.35)) {
      try {
        const reAligned = await alignScriptToAudio(outWav, spoken, {});
        if (reAligned?.words?.length) words = reAligned.words;
      } catch { /* keep original words */ }
    }
    try {
      fs.copyFileSync(outWav, cachedWav);
      fs.writeFileSync(cachedWordsPath, JSON.stringify(words), 'utf8');
    } catch { /* ignore cache write error */ }
    return {
      wavPath: outWav,
      duration,
      words,
    };
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

function pcm16ToWav(pcmBuffer, sampleRate = 24000, channels = 1) {
  const byteRate = sampleRate * channels * 2;
  const blockAlign = channels * 2;
  const dataSize = pcmBuffer.length;
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + dataSize, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(dataSize, 40);
  return Buffer.concat([header, pcmBuffer]);
}

export async function cloneVoiceElevenlabs(apiKey, name, audioPath) {
  if (!apiKey?.trim()) throw new Error('Chưa nhập ElevenLabs API Key trong Cài đặt.');
  if (!fs.existsSync(audioPath)) throw new Error('Không tìm thấy file mẫu giọng.');
  const form = new FormData();
  form.append('name', name || 'ThuyetTrinhAI Voice');
  form.append('description', 'Personal studio voice cloned from ThuyetTrinhAI');
  const fileBuf = fs.readFileSync(audioPath);
  form.append('files', new Blob([fileBuf]), path.basename(audioPath));

  const res = await fetch('https://api.elevenlabs.io/v1/voices/add', {
    method: 'POST',
    headers: { 'xi-api-key': apiKey.trim() },
    body: form,
  });
  const data = await res.json();
  if (!res.ok || !data.voice_id) {
    throw new Error(`ElevenLabs clone lỗi: ${JSON.stringify(data)}`);
  }
  return data.voice_id;
}

let lastGeminiTtsRequestAt = 0;

function extractGeminiRetryDelayMs(res, data, fallbackMs) {
  const retryAfterHdr = res?.headers?.get?.('retry-after');
  if (retryAfterHdr && /^\d+(\.\d+)?$/.test(retryAfterHdr.trim())) {
    return Math.min(65000, Math.max(4000, Math.ceil(Number(retryAfterHdr.trim()) * 1000) + 1500));
  }
  const details = Array.isArray(data?.error?.details) ? data.error.details : [];
  for (const d of details) {
    const raw = String(d?.retryDelay || '');
    const m = raw.match(/([\d.]+)\s*s/i);
    if (m) return Math.min(65000, Math.max(4000, Math.ceil(Number(m[1]) * 1000) + 1500));
  }
  const msg = String(data?.error?.message || '');
  const mm = msg.match(/retry\s+in\s+([\d.]+)\s*s/i);
  if (mm) return Math.min(65000, Math.max(4000, Math.ceil(Number(mm[1]) * 1000) + 1500));
  return fallbackMs;
}

export async function synthesizeCloudTts(provider, text, cfg, voiceProfile, outWav, onProgress = null, prosodyOverrides = null) {
  const spoken = cleanSpokenText(text);
  if (!spoken) throw new Error('Lời thoại trống.');

  if (provider === 'vieneu_local' || provider === 'vieneu_preset_local') {
    const refPath = voiceProfile?.audioPath && fs.existsSync(voiceProfile.audioPath) ? voiceProfile.audioPath : '';
    const isPreset = provider === 'vieneu_preset_local';
    if (!isPreset && !refPath) {
      throw new Error('Chưa có mẫu giọng thật (10–30s). Hãy thu âm hoặc tải file ghi âm mẫu lên ở Tab 01.');
    }
    const refStat = refPath ? `${fs.statSync(refPath).size}:${path.basename(refPath)}` : '';
    const variant = isPreset ? 'preset' : (cfg.vieneuStyle || 'clone_expressive');
    const presetVoice = cfg.vieneuVoice || 'Thiền Tâm Đức';
    const blendVoice = cfg.blendVoice || 'Thiện Minh';
    const blendLevel = Number(cfg.blendLevel ?? 70);
    const userTone = cfg.userTone || 'bright';
    const cDir = getOutputDirs().boNhoDemTts;
    fs.mkdirSync(cDir, { recursive: true });
    const cacheKey = crypto.createHash('sha256').update(JSON.stringify({
      v: 'vnl3',
      provider,
      spoken,
      variant,
      presetVoice,
      userTone,
      ...(variant === 'clone_blend' ? { blendVoice, blendLevel } : {}),
      speed: Number(cfg.speed || 1.0),
      refStat,
      po: prosodyOverrides || null,
    })).digest('hex').slice(0, 24);
    const cachedWav = path.join(cDir, `${cacheKey}.wav`);
    if (fs.existsSync(cachedWav) && fs.statSync(cachedWav).size > 1024) {
      fs.mkdirSync(path.dirname(outWav), { recursive: true });
      fs.copyFileSync(cachedWav, outWav);
      const duration = await probeDuration(outWav);
      return { wavPath: outWav, duration, words: [] };
    }
    await synthesizeVieneuLocal({
      text: spoken,
      refAudioPath: refPath,
      variant,
      presetVoice,
      blendVoice,
      blendLevel,
      userTone,
      speed: Number(cfg.speed || 1.0),
      outWav,
      dataDir: resolveDataDir(),
      runFfmpeg,
      prosodyOverrides,
    });
    try { fs.copyFileSync(outWav, cachedWav); } catch { /* ignore */ }
    const duration = await probeDuration(outWav);
    return { wavPath: outWav, duration, words: [] };
  }

  if (provider === 'voicestudio_local') {
    const refPath = voiceProfile?.audioPath && fs.existsSync(voiceProfile.audioPath) ? voiceProfile.audioPath : '';
    if (!refPath) {
      throw new Error('Chưa có mẫu giọng thật (10–30s). Hãy thu âm hoặc tải file ghi âm mẫu lên ở Tab 01 để VoiceStudio tái tạo giọng của bạn.');
    }
    const refStat = `${fs.statSync(refPath).size}:${path.basename(refPath)}`;
    const quant = cfg.voicestudioQuant || 'Q4_K_M';
    const device = cfg.voicestudioDevice || 'auto';
    const steps = Number(cfg.voicestudioSteps || 8);
    const refText = voiceProfile?.referenceText || '';
    const cDir = getOutputDirs().boNhoDemTts;
    fs.mkdirSync(cDir, { recursive: true });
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
    const cachedWav = path.join(cDir, `${cacheKey}.wav`);
    if (fs.existsSync(cachedWav) && fs.statSync(cachedWav).size > 1024) {
      fs.mkdirSync(path.dirname(outWav), { recursive: true });
      fs.copyFileSync(cachedWav, outWav);
      const duration = await probeDuration(outWav);
      return { wavPath: outWav, duration, words: [] };
    }
    await synthesizeVoiceStudioLocal({
      text: spoken,
      refAudioPath: refPath,
      refText,
      quant,
      device,
      steps,
      speed: Number(cfg.speed || 1.0),
      voicestudioUrl: cfg.voicestudioUrl || '',
      outWav,
      dataDir: resolveDataDir(),
      runFfmpeg,
      onProgress,
    });
    try { fs.copyFileSync(outWav, cachedWav); } catch { /* ignore */ }
    const duration = await probeDuration(outWav);
    return { wavPath: outWav, duration, words: [] };
  }

  if (provider === 'hf_clone' || provider === 'vieneu_preset') {
    const refPath = voiceProfile?.audioPath && fs.existsSync(voiceProfile.audioPath) ? voiceProfile.audioPath : '';
    const refStat = refPath ? `${fs.statSync(refPath).size}:${path.basename(refPath)}` : '';
    const cDir = getOutputDirs().boNhoDemTts;
    fs.mkdirSync(cDir, { recursive: true });
    const cacheKey = crypto.createHash('sha256').update(JSON.stringify({
      v: 'vc1',
      provider,
      spoken,
      cloneStyle: cfg.cloneStyle || 'vieneu_auto',
      vieneuVoice: cfg.vieneuVoice || 'Thiện Minh',
      speed: Number(cfg.speed || 1.0),
      refStat,
    })).digest('hex').slice(0, 24);
    const cachedWav = path.join(cDir, `${cacheKey}.wav`);
    if (fs.existsSync(cachedWav) && fs.statSync(cachedWav).size > 1024) {
      fs.mkdirSync(path.dirname(outWav), { recursive: true });
      fs.copyFileSync(cachedWav, outWav);
      const duration = await probeDuration(outWav);
      return { wavPath: outWav, duration, words: [] };
    }

    if (provider === 'hf_clone') {
      if (!refPath) {
        throw new Error('Chưa có mẫu giọng thật (10–30s). Hãy thu âm hoặc tải file ghi âm mẫu lên ở Tab 01 để tái tạo giọng của bạn cho toàn bộ video.');
      }
      await synthesizeZeroKeyClone({
        text: spoken,
        refAudioPath: refPath,
        cloneStyle: cfg.cloneStyle || 'vieneu_auto',
        presetVoice: cfg.vieneuVoice || 'Hải Đăng',
        speed: Number(cfg.speed || 1.0),
        hfToken: cfg.hfToken || process.env.HF_TOKEN || '',
        outWav,
        runFfmpeg,
        buildGuideWav: async (t, guideOut) => {
          await synthesizeEdgeTts(t, { voice: cfg.edgeVoice || 'vi-VN-NamMinhNeural', speed: Number(cfg.speed || 1.0), pitch: 0 }, guideOut);
        },
      });
    } else {
      try {
        await synthesizeVieneuPreset({
          text: spoken,
          presetVoice: cfg.vieneuVoice || 'Thiện Minh',
          speed: Number(cfg.speed || 1.0),
          hfToken: cfg.hfToken || process.env.HF_TOKEN || '',
          outWav,
          runFfmpeg,
        });
      } catch {
        return synthesizeEdgeTts(spoken, {
          voice: cfg.edgeVoice || 'vi-VN-NamMinhNeural',
          speed: Number(cfg.speed || 1.0),
          pitch: 0,
        }, outWav);
      }
    }

    try { fs.copyFileSync(outWav, cachedWav); } catch { /* ignore */ }
    const duration = await probeDuration(outWav);
    return { wavPath: outWav, duration, words: [] };
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ttai-cloud-'));
  try {
    const rawFile = path.join(tmpDir, 'raw.mp3');
    let srcFile = rawFile;

    if (provider === 'fish') {
      const apiKey = (cfg.fishKey || '').trim();
      if (!apiKey) throw new Error('Chưa nhập Fish Audio API Key trong Cài đặt.');
      const refId = (voiceProfile?.fishReferenceId || cfg.fishReferenceId || '').trim();
      const payload = {
        text: spoken,
        format: 'mp3',
        mp3_bitrate: 192,
      };
      if (refId) {
        payload.reference_id = refId;
      } else if (voiceProfile?.audioPath && fs.existsSync(voiceProfile.audioPath)) {
        payload.references = [{
          audio: fs.readFileSync(voiceProfile.audioPath).toString('base64'),
          text: voiceProfile.referenceText || '',
        }];
      }
      const res = await fetch('https://api.fish.audio/v1/tts', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`Fish Audio lỗi (${res.status}): ${await res.text()}`);
      fs.writeFileSync(rawFile, Buffer.from(await res.arrayBuffer()));
    } else if (provider === 'elevenlabs') {
      const apiKey = (cfg.elevenlabsKey || '').trim();
      const vid = (voiceProfile?.elevenlabsVoiceId || cfg.elevenlabsVoiceId || '').trim();
      if (!apiKey || !vid) throw new Error('ElevenLabs cần API Key và Voice ID trong Cài đặt.');
      const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(vid)}`, {
        method: 'POST',
        headers: {
          'xi-api-key': apiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: spoken,
          model_id: cfg.elevenlabsModel || 'eleven_multilingual_v2',
          voice_settings: {
            stability: Number(cfg.stability ?? 0.42),
            similarity_boost: Number(cfg.similarity ?? 0.82),
            style: Number(cfg.style ?? 0.45),
          },
        }),
      });
      if (!res.ok) throw new Error(`ElevenLabs lỗi (${res.status}): ${await res.text()}`);
      fs.writeFileSync(rawFile, Buffer.from(await res.arrayBuffer()));
    } else if (provider === 'minimax') {
      const apiKey = (cfg.minimaxKey || '').trim();
      const gid = (cfg.minimaxGroupId || '').trim();
      if (!apiKey || !gid) throw new Error('MiniMax cần cả API Key và Group ID trong Cài đặt.');
      const res = await fetch(`https://api.minimax.chat/v1/t2a_v2?GroupId=${encodeURIComponent(gid)}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'speech-02-hd',
          text: spoken,
          stream: false,
          voice_setting: {
            voice_id: cfg.minimaxVoiceId || 'Vietnamese_male_1',
            speed: Number(cfg.speed || 1.0),
            vol: 1.0,
            pitch: 0,
          },
          audio_setting: { sample_rate: 32000, bitrate: 128000, format: 'mp3', channel: 1 },
        }),
      });
      const data = await res.json();
      const hex = data?.data?.audio;
      if (!hex) throw new Error(`MiniMax lỗi: ${JSON.stringify(data?.base_resp || data)}`);
      fs.writeFileSync(rawFile, Buffer.from(hex, 'hex'));
    } else if (provider === 'gemini_tts') {
      const apiKey = (cfg.geminiKey || process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '').trim();
      if (!apiKey) throw new Error('Chưa nhập Google Gemini API Key. Dán API Key miễn phí từ aistudio.google.com/apikey vào ô bên dưới để dùng ngay.');
      const voiceName = cfg.geminiVoice || 'Orus';
      const model = cfg.geminiModel || 'gemini-2.5-flash-preview-tts';
      const styleKey = cfg.geminiStyle || 'history_cinema';
      const accentKey = String(cfg.geminiAccent || 'north');
      const accentNote = GEMINI_ACCENT_INSTRUCTIONS[accentKey] || GEMINI_ACCENT_INSTRUCTIONS.north;
      const customPrompt = String(cfg.geminiStyleCustom || '').trim();
      const baseStylePrompt = (styleKey === 'custom' && customPrompt)
        ? `${customPrompt}\n\nChỉ đọc đúng nội dung lời thoại tiếng Việt sau:`
        : (GEMINI_STYLE_PROMPTS[styleKey] || GEMINI_STYLE_PROMPTS.history_cinema);
      const shapedSpoken = autoShapeVietnameseProsody(spoken);
      const poNotes = buildGeminiProsodyNotes(spoken, prosodyOverrides);
      const stylePrompt = `${baseStylePrompt}\n${accentNote}${poNotes}`;
      const isDocStyle = styleKey === 'history_cinema' || styleKey === 'vox_essay';
      const effMastering = (cfg.masteringPreset && cfg.masteringPreset !== 'natural_human')
        ? cfg.masteringPreset
        : (isDocStyle ? 'cinema_warm' : 'youtube_energy');
      const effPaceMode = isDocStyle ? 'normal' : (cfg.paceMode || 'normal');

      const cDir = getOutputDirs().boNhoDemTts;
      fs.mkdirSync(cDir, { recursive: true });
      const gemCacheKey = crypto.createHash('sha256').update(JSON.stringify({
        v: 'gemini-v5',
        spoken: shapedSpoken,
        voiceName,
        model,
        styleKey,
        accentKey,
        customPrompt: styleKey === 'custom' ? customPrompt : '',
        po: prosodyOverrides || null,
        speed: Number(cfg.speed || 1.0),
        mastering: effMastering,
        paceMode: effPaceMode,
        clarity: Number(cfg.voiceClarity || 0),
        warmth: Number(cfg.voiceWarmth || 0),
        pitchPct: Number(cfg.voicePitch || 0),
        enhance: cfg.studioEnhance !== false,
      })).digest('hex').slice(0, 24);
      const gemCachedWav = path.join(cDir, `${gemCacheKey}.wav`);
      if (fs.existsSync(gemCachedWav) && fs.statSync(gemCachedWav).size > 1024) {
        fs.mkdirSync(path.dirname(outWav), { recursive: true });
        fs.copyFileSync(gemCachedWav, outWav);
        const duration = await probeDuration(outWav);
        return { wavPath: outWav, duration, words: [] };
      }

      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const bodyJson = JSON.stringify({
        contents: [{ parts: [{ text: `${stylePrompt}\n\n"${shapedSpoken}"` }] }],
        generationConfig: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName } },
          },
        },
      });

      let res = null;
      let data = null;
      const retryDelays = [12000, 22000, 32000, 45000];
      for (let attempt = 0; attempt <= retryDelays.length; attempt += 1) {
        const sinceLast = Date.now() - lastGeminiTtsRequestAt;
        if (lastGeminiTtsRequestAt > 0 && sinceLast < 3500) {
          await new Promise((r) => setTimeout(r, 3500 - sinceLast));
        }
        lastGeminiTtsRequestAt = Date.now();
        res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: bodyJson,
        });
        data = await res.json().catch(() => ({}));
        if (res.ok) break;

        const errBlob = `${data?.error?.message || ''} ${JSON.stringify(data?.error?.details || [])}`;
        const isDailyLimit = res.status === 429 && /PerDay|GenerateRequestsPerDay|RPD|daily/i.test(errBlob);
        if (isDailyLimit) break;

        if ((res.status === 429 || res.status === 503) && attempt < retryDelays.length) {
          const waitMs = extractGeminiRetryDelayMs(res, data, retryDelays[attempt]);
          if (typeof onProgress === 'function') {
            try {
              onProgress(`Gemini giới hạn lượt/phút — tự động đợi ${Math.ceil(waitMs / 1000)}s rồi đọc tiếp…`);
            } catch { /* ignore */ }
          }
          await new Promise((r) => setTimeout(r, waitMs));
          continue;
        }
        break;
      }

      if (!res?.ok) {
        if (res?.status === 400 || res?.status === 403) {
          throw new Error('Google Gemini API Key không hợp lệ hoặc chưa kích hoạt. Kiểm tra lại tại aistudio.google.com/apikey.');
        }
        if (res?.status === 429) {
          const errBlob = `${data?.error?.message || ''} ${JSON.stringify(data?.error?.details || [])}`;
          if (/PerDay|GenerateRequestsPerDay|RPD|daily/i.test(errBlob)) {
            throw new Error('Gemini TTS miễn phí đã hết hạn mức ngày hôm nay. Hãy chuyển sang "⚡ Giọng AI Miễn Phí (12 giọng — Lịch sử Trầm ấm)" để xuất ngay không giới hạn, hoặc đổi API Key khác.');
          }
          throw new Error('Gemini API đang tạm giới hạn lượt gọi/phút. Đợi 30–60 giây rồi bấm lại (hoặc dùng Giọng AI Miễn Phí).');
        }
        throw new Error(`Gemini TTS lỗi (${res?.status || 'net'}): ${data?.error?.message || JSON.stringify(data?.error || data).slice(0, 220)}`);
      }

      const part = data?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
      if (!part?.data) throw new Error(`Gemini TTS không trả về âm thanh: ${JSON.stringify(data?.error || data).slice(0, 220)}`);
      const rateMatch = String(part.mimeType || '').match(/rate=(\d+)/i);
      const sampleRate = rateMatch ? Number(rateMatch[1]) : 24000;
      const pcm = Buffer.from(part.data, 'base64');
      srcFile = path.join(tmpDir, 'gemini.wav');
      fs.writeFileSync(srcFile, pcm16ToWav(pcm, sampleRate, 1));

      await masterAudio(srcFile, outWav, {
        enhance: cfg.studioEnhance !== false,
        mastering: effMastering,
        speed: Number(cfg.speed || 1.0),
        paceMode: effPaceMode,
        clarity: Number(cfg.voiceClarity || 0),
        warmth: Number(cfg.voiceWarmth || 0),
        pitchPct: Number(cfg.voicePitch || 0),
      });
      try { fs.copyFileSync(outWav, gemCachedWav); } catch { /* ignore */ }
      const duration = await probeDuration(outWav);
      return { wavPath: outWav, duration, words: [] };
    } else if (provider === 'openai') {
      const apiKey = (cfg.openaiKey || '').trim();
      if (!apiKey) throw new Error('Chưa nhập OpenAI / BYOM API Key trong Cài đặt.');
      const baseUrl = (cfg.openaiBaseUrl || 'https://api.openai.com/v1').trim().replace(/\/+$/, '');
      const model = cfg.openaiTtsModel || 'gpt-4o-mini-tts';
      const payload = {
        model,
        voice: cfg.openaiVoice || 'onyx',
        input: spoken,
        response_format: 'mp3',
        speed: Math.max(0.7, Math.min(1.4, Number(cfg.speed || 1.0))),
      };
      if (model.includes('gpt-4o-mini-tts')) {
        payload.instructions = 'Đọc tiếng Việt theo phong cách thuyết trình tài liệu truyền cảm, trầm ấm, ngắt nghỉ tự nhiên.';
      }
      const res = await fetch(`${baseUrl}/audio/speech`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`OpenAI TTS lỗi (${res.status}): ${await res.text()}`);
      fs.writeFileSync(rawFile, Buffer.from(await res.arrayBuffer()));
    } else {
      throw new Error(`Không hỗ trợ provider: ${provider}`);
    }

    await masterAudio(srcFile, outWav, {
      enhance: cfg.studioEnhance !== false,
      mastering: 'natural_human',
      speed: ['fish', 'elevenlabs'].includes(provider) ? Number(cfg.speed || 1.0) : 1.0,
    });
    const duration = await probeDuration(outWav);
    return { wavPath: outWav, duration, words: [] };
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

export async function detectSpeechIntervals(wavPath, totalDuration) {
  const ffmpeg = findFfmpegPath();
  return new Promise((resolve) => {
    execFile(
      ffmpeg,
      ['-hide_banner', '-i', wavPath, '-af', 'silencedetect=noise=-34dB:d=0.22', '-f', 'null', '-'],
      { windowsHide: true, maxBuffer: 5 * 1024 * 1024 },
      (_err, _stdout, stderr) => {
        const text = String(stderr || '');
        const silences = [];
        let curStart = null;
        for (const line of text.split(/\r?\n/)) {
          const ms = line.match(/silence_start:\s*([0-9.]+)/);
          if (ms) curStart = Number(ms[1]);
          const me = line.match(/silence_end:\s*([0-9.]+)/);
          if (me) {
            const end = Number(me[1]);
            const start = curStart !== null ? curStart : Math.max(0, end - 0.25);
            silences.push({ start, end });
            curStart = null;
          }
        }
        if (curStart !== null) {
          silences.push({ start: curStart, end: totalDuration });
        }

        const active = [];
        let cursor = 0;
        for (const s of silences) {
          if (s.start > cursor + 0.08) {
            active.push({ start: cursor, end: s.start });
          }
          cursor = Math.max(cursor, s.end);
        }
        if (totalDuration > cursor + 0.08) {
          active.push({ start: cursor, end: totalDuration });
        }
        resolve({
          silences,
          active: active.length ? active : [{ start: 0, end: totalDuration }],
        });
      },
    );
  });
}

async function callWhisperAlign(wavPath, cfg) {
  const groqKey = (cfg?.groqKey || process.env.GROQ_API_KEY || '').trim();
  const openaiKey = (cfg?.openaiKey || '').trim();
  const useGroq = Boolean(groqKey);
  const apiKey = useGroq ? groqKey : openaiKey;
  if (!apiKey) return null;

  const url = useGroq
    ? 'https://api.groq.com/openai/v1/audio/transcriptions'
    : `${(cfg?.openaiBaseUrl || 'https://api.openai.com/v1').replace(/\/+$/, '')}/audio/transcriptions`;
  const model = useGroq ? 'whisper-large-v3-turbo' : 'whisper-1';

  const form = new FormData();
  form.append('file', new Blob([fs.readFileSync(wavPath)], { type: 'audio/wav' }), path.basename(wavPath));
  form.append('model', model);
  form.append('language', 'vi');
  form.append('response_format', 'verbose_json');
  form.append('timestamp_granularities[]', 'word');

  const res = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}` },
    body: form,
  });
  if (!res.ok) return null;
  const data = await res.json();
  if (!Array.isArray(data?.words) || !data.words.length) return null;
  return data.words.map((w) => ({
    text: String(w.word || w.text || '').trim(),
    start: Number(w.start || 0),
    end: Number(w.end || 0),
  })).filter((w) => w.text);
}

export async function alignScriptToAudio(wavPath, script, cfg = {}) {
  const duration = await probeDuration(wavPath);
  try {
    const whisperWords = await callWhisperAlign(wavPath, cfg);
    if (whisperWords && whisperWords.length > 0) {
      return { duration, words: whisperWords, method: 'whisper' };
    }
  } catch {
    // fallback to offline VAD alignment
  }

  const clean = stripEmphasisMarks(cleanSpokenText(script));
  const tokens = clean ? clean.split(/\s+/).filter(Boolean) : [];
  if (!tokens.length) return { duration, words: [], method: 'none' };

  const { active } = await detectSpeechIntervals(wavPath, duration);
  const totalSpeechTime = active.reduce((acc, seg) => acc + Math.max(0.05, seg.end - seg.start), 0) || duration;
  const weights = tokens.map((t) => Math.max(2, t.replace(/[.,!?;:…]/g, '').length + (/[.,!?;:…]$/.test(t) ? 2 : 0)));
  const totalWeight = weights.reduce((a, b) => a + b, 0) || 1;

  const words = [];
  let segIdx = 0;
  let segPos = active[0].start;

  for (let i = 0; i < tokens.length; i += 1) {
    let needed = (totalSpeechTime * weights[i]) / totalWeight;
    const wStart = segPos;
    let wEnd = wStart;
    while (needed > 0.001 && segIdx < active.length) {
      const avail = active[segIdx].end - segPos;
      if (avail >= needed) {
        segPos += needed;
        wEnd = segPos;
        needed = 0;
      } else {
        needed -= avail;
        segIdx += 1;
        if (segIdx < active.length) {
          segPos = active[segIdx].start;
          wEnd = segPos;
        } else {
          wEnd = active[active.length - 1].end;
        }
      }
    }
    words.push({
      text: tokens[i],
      start: Number(wStart.toFixed(3)),
      end: Number(Math.max(wStart + 0.06, wEnd).toFixed(3)),
    });
  }

  return { duration, words, method: 'vad-proportional' };
}

export function buildCaptionCues(script, duration, words = [], isPortrait = false) {
  const maxWordsPerCue = isPortrait ? 6 : 10;
  if (Array.isArray(words) && words.length > 0) {
    const cues = [];
    let bucket = [];
    for (let i = 0; i < words.length; i += 1) {
      const w = words[i];
      bucket.push(w);
      const endsPunct = /[.!?;:…]$/.test(w.text);
      const nextGap = i + 1 < words.length ? words[i + 1].start - w.end : 0;
      if (bucket.length >= maxWordsPerCue || (endsPunct && bucket.length >= 3) || (nextGap > 0.28 && bucket.length >= 2)) {
        cues.push({
          start: bucket[0].start,
          end: Math.max(bucket[bucket.length - 1].end, bucket[0].start + 0.25),
          text: bucket.map((x) => x.text).join(' '),
          words: bucket,
        });
        bucket = [];
      }
    }
    if (bucket.length) {
      cues.push({
        start: bucket[0].start,
        end: Math.max(bucket[bucket.length - 1].end, bucket[0].start + 0.25),
        text: bucket.map((x) => x.text).join(' '),
        words: bucket,
      });
    }
    for (let k = 0; k < cues.length - 1; k += 1) {
      const gap = cues[k + 1].start - cues[k].end;
      if (gap > 0 && gap < 0.22) {
        cues[k].end = Number((cues[k + 1].start - 0.02).toFixed(3));
      }
    }
    return cues;
  }

  const clean = stripEmphasisMarks(cleanSpokenText(script));
  if (!clean) return [];
  const rawWords = clean.split(/\s+/).filter(Boolean);
  const cues = [];
  const totalChars = rawWords.reduce((a, w) => a + w.length, 0) || 1;
  let curTime = 0;
  for (let i = 0; i < rawWords.length; i += maxWordsPerCue) {
    const slice = rawWords.slice(i, i + maxWordsPerCue);
    const sliceChars = slice.reduce((a, w) => a + w.length, 0);
    const segDur = Math.max(0.4, (duration * sliceChars) / totalChars);
    const end = Math.min(duration, curTime + segDur);
    const wordDur = (end - curTime) / slice.length;
    cues.push({
      start: curTime,
      end,
      text: slice.join(' '),
      words: slice.map((t, j) => ({
        text: t,
        start: curTime + j * wordDur,
        end: curTime + (j + 1) * wordDur,
      })),
    });
    curTime = end;
  }
  return cues;
}

export async function splitFullVoiceToScenes(audioPath, scenes, cfg, outDir) {
  if (!fs.existsSync(audioPath)) throw new Error('Không tìm thấy file ghi âm gốc.');
  if (!scenes?.length) throw new Error('Chưa có phân cảnh nào để khớp giọng.');

  const rawVoiced = scenes.filter((sc) => cleanSpokenText(sc.script || '').length > 0);
  const voicedScenes = rawVoiced.length ? rawVoiced : scenes;

  fs.mkdirSync(outDir, { recursive: true });
  const cleanFull = path.join(outDir, `full-clean-${Date.now()}.wav`);
  await masterAudio(audioPath, cleanFull, {
    enhance: true,
    mastering: 'natural_human',
    speed: 1.0,
    trimSilence: Boolean(cfg.trimSilence),
  });

  const totalDur = await probeDuration(cleanFull);
  if (!Number.isFinite(totalDur) || totalDur < 0.3) {
    try { fs.unlinkSync(cleanFull); } catch {}
    throw new Error('File âm thanh bị rỗng hoặc quá ngắn dưới 0.3 giây.');
  }
  const { silences } = await detectSpeechIntervals(cleanFull, totalDur);
  const silenceMidpoints = silences.map((s) => (s.start + s.end) / 2);

  const weights = voicedScenes.map((sc) => Math.max(12, cleanSpokenText(sc.script || sc.title || '').length));
  const totalWeight = weights.reduce((a, b) => a + b, 0) || 1;
  const minSeg = Math.min(0.8, Math.max(0.08, (totalDur / voicedScenes.length) * 0.45));
  const snapWindow = Math.min(2.2, Math.max(0.25, (totalDur / voicedScenes.length) * 0.6));

  const cuts = [0];
  let accum = 0;
  for (let i = 0; i < voicedScenes.length - 1; i += 1) {
    accum += weights[i];
    const target = (totalDur * accum) / totalWeight;
    const minAllow = cuts[cuts.length - 1] + minSeg;
    const maxAllow = Math.max(minAllow, totalDur - minSeg * (voicedScenes.length - 1 - i));
    let snapped = Math.max(minAllow, Math.min(maxAllow, target));

    let bestMid = null;
    let bestDist = snapWindow;
    for (const mid of silenceMidpoints) {
      if (mid >= minAllow && mid <= maxAllow) {
        const dist = Math.abs(mid - target);
        if (dist < bestDist) {
          bestDist = dist;
          bestMid = mid;
        }
      }
    }
    if (bestMid !== null) snapped = bestMid;
    cuts.push(Number(snapped.toFixed(3)));
  }
  cuts.push(totalDur);

  const results = [];
  for (let i = 0; i < voicedScenes.length; i += 1) {
    const start = cuts[i];
    const end = cuts[i + 1];
    const dur = Math.max(0.08, end - start);
    const clipWav = path.join(outDir, `scene-voice-${voicedScenes[i].number || i + 1}-${Date.now()}.wav`);
    await runFfmpeg([
      '-ss', start.toFixed(3),
      '-t', dur.toFixed(3),
      '-i', cleanFull,
      '-ar', '48000',
      '-ac', '2',
      '-c:a', 'pcm_s16le',
      clipWav,
    ]);
    results.push({
      slideNumber: voicedScenes[i].number || i + 1,
      recordingPath: clipWav,
      start,
      end,
      duration: Number(dur.toFixed(2)),
    });
  }

  return { masteredFull: cleanFull, totalDuration: Number(totalDur.toFixed(2)), clips: results };
}

async function buildBgmBedWav(preset, dur, bgmLoop, customBgmPath = '') {
  if (preset === 'custom' && customBgmPath && fs.existsSync(customBgmPath)) {
    await runFfmpeg([
      '-stream_loop', '-1',
      '-i', customBgmPath,
      '-t', dur.toFixed(3),
      '-af', `loudnorm=I=-18:TP=-1.5:LRA=7,afade=t=in:st=0:d=0.8,afade=t=out:st=${Math.max(0, dur - 1.4).toFixed(3)}:d=1.4`,
      '-ar', '48000',
      '-ac', '2',
      '-c:a', 'pcm_s16le',
      bgmLoop,
    ]);
    return;
  }

  let expr = '(0.5+0.5*cos(2*PI*t/14))*(0.18*sin(2*PI*220*t)+0.14*sin(2*PI*261.63*t)+0.12*sin(2*PI*329.63*t)+0.08*sin(2*PI*493.88*t))+(0.5-0.5*cos(2*PI*t/14))*(0.18*sin(2*PI*174.61*t)+0.14*sin(2*PI*261.63*t)+0.12*sin(2*PI*329.63*t)+0.08*sin(2*PI*440*t))+0.05*sin(2*PI*659.25*t)*(0.5+0.5*sin(2*PI*t/2.5))';
  let lp = '1600';
  if (preset === 'cinematic_history') {
    expr = '(0.5+0.5*cos(2*PI*t/16))*(0.20*sin(2*PI*146.83*t)+0.16*sin(2*PI*220*t)+0.13*sin(2*PI*293.66*t)+0.09*sin(2*PI*440*t))+(0.5-0.5*cos(2*PI*t/16))*(0.20*sin(2*PI*116.54*t)+0.16*sin(2*PI*233.08*t)+0.13*sin(2*PI*293.66*t)+0.09*sin(2*PI*349.23*t))+0.06*sin(2*PI*587.33*t)*(0.5+0.5*sin(2*PI*t/3.2))';
    lp = '1450';
  } else if (preset === 'inspiring_ambient') {
    expr = '(0.5+0.5*cos(2*PI*t/12))*(0.17*sin(2*PI*261.63*t)+0.14*sin(2*PI*329.63*t)+0.11*sin(2*PI*392*t)+0.08*sin(2*PI*493.88*t))+(0.5-0.5*cos(2*PI*t/12))*(0.17*sin(2*PI*196*t)+0.14*sin(2*PI*293.66*t)+0.11*sin(2*PI*392*t)+0.08*sin(2*PI*659.25*t))+0.05*sin(2*PI*783.99*t)*(0.5+0.5*sin(2*PI*t/2))';
    lp = '1900';
  } else if (preset === 'tech_pulse') {
    expr = '(0.16*sin(2*PI*196*t)+0.13*sin(2*PI*293.66*t)+0.10*sin(2*PI*440*t))*(0.55+0.45*sin(2*PI*1.75*t))+0.08*sin(2*PI*587.33*t)*(0.5+0.5*cos(2*PI*3.5*t))';
    lp = '2100';
  } else if (preset === 'corporate_luxury') {
    expr = '(0.5+0.5*cos(2*PI*t/12))*(0.18*sin(2*PI*174.61*t)+0.14*sin(2*PI*261.63*t)+0.11*sin(2*PI*349.23*t)+0.08*sin(2*PI*523.25*t))+(0.5-0.5*cos(2*PI*t/12))*(0.18*sin(2*PI*261.63*t)+0.14*sin(2*PI*329.63*t)+0.11*sin(2*PI*392*t)+0.08*sin(2*PI*659.25*t))';
    lp = '1750';
  }
  await runFfmpeg([
    '-f', 'lavfi',
    '-i', `aevalsrc=${expr}:s=48000:d=${dur.toFixed(3)}`,
    '-af', `lowpass=f=${lp},aecho=0.8:0.88:55|85:0.36|0.26,loudnorm=I=-18:TP=-1.5:LRA=7,afade=t=in:st=0:d=0.8,afade=t=out:st=${Math.max(0, dur - 1.4).toFixed(3)}:d=1.4`,
    '-ar', '48000',
    '-ac', '2',
    '-c:a', 'pcm_s16le',
    bgmLoop,
  ]);
}

export async function generateBgmPreviewMp3(bgmPreset = 'documentary_warm', customBgmPath = '', bgmVolume = 42, outMp3) {
  const preset = String(bgmPreset || 'none').toLowerCase();
  if (['none', '', 'off'].includes(preset)) {
    throw new Error('Bạn đang chọn "Không dùng nhạc nền". Hãy chọn một bản nhạc nền hoặc tải file nhạc riêng.');
  }
  const dur = 7.5;
  const volPct = Math.max(0, Math.min(100, Number(bgmVolume ?? 42)));
  const volGain = Number((Math.pow(Math.max(5, volPct) / 100, 1.15) * 1.1).toFixed(3));
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ttai-bgm-prev-'));
  try {
    const bgmLoop = path.join(tmpDir, 'bgm-prev.wav');
    await buildBgmBedWav(preset, dur, bgmLoop, customBgmPath);
    fs.mkdirSync(path.dirname(outMp3), { recursive: true });
    await runFfmpeg([
      '-i', bgmLoop,
      '-af', `volume=${volGain}`,
      '-c:a', 'libmp3lame',
      '-b:a', '128k',
      outMp3,
    ]);
    return { durationSec: dur };
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

export async function mixBgmAutoDuck(speechWav, outWav, bgmPreset = 'documentary_warm', customBgmPath = '', bgmVolume = 42) {
  const preset = String(bgmPreset || 'none').toLowerCase();
  const volPct = Math.max(0, Math.min(100, Number(bgmVolume ?? 42)));
  if (['none', '', 'off'].includes(preset) || volPct <= 0) {
    fs.copyFileSync(speechWav, outWav);
    return outWav;
  }

  const dur = await probeDuration(speechWav);
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ttai-bgm-'));
  try {
    const bgmLoop = path.join(tmpDir, 'bgm-loop.wav');
    await buildBgmBedWav(preset, dur, bgmLoop, customBgmPath);

    const fadeOutStart = Math.max(0, dur - 1.4).toFixed(3);
    const volGain = Number((Math.pow(volPct / 100, 1.2) * 0.95).toFixed(3));
    const fc = `[1:a]volume=${volGain},afade=t=out:st=${fadeOutStart}:d=1.4[bgm];[0:a]asplit=2[sc][dry];[bgm][sc]sidechaincompress=threshold=0.045:ratio=3.2:attack=45:release=500[ducked];[dry][ducked]amix=inputs=2:duration=first:normalize=0[out]`;
    await runFfmpeg([
      '-i', speechWav,
      '-i', bgmLoop,
      '-filter_complex', fc,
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

export async function mixTransitionSfx(speechWav, cutTimesSec = [], outWav, sfxVolume = 0.28) {
  const validCuts = (Array.isArray(cutTimesSec) ? cutTimesSec : [])
    .map((t) => Number(t))
    .filter((t) => Number.isFinite(t) && t > 0.4)
    .slice(0, 30);
  if (!validCuts.length) {
    fs.copyFileSync(speechWav, outWav);
    return outWav;
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ttai-sfx-'));
  try {
    const whooshWav = path.join(tmpDir, 'whoosh.wav');
    const vol = Math.max(0.05, Math.min(0.85, Number(sfxVolume || 0.28)));
    await runFfmpeg([
      '-f', 'lavfi', '-i', 'anoisesrc=color=pink:duration=0.36:sample_rate=48000',
      '-af', `aformat=channel_layouts=stereo,highpass=f=220,lowpass=f=1800,afade=t=in:st=0:d=0.14:curve=qsin,afade=t=out:st=0.18:d=0.18:curve=qsin,volume=${vol}`,
      '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le',
      whooshWav,
    ]);

    const delays = validCuts.map((t, idx) => {
      const ms = Math.max(0, Math.round((t - 0.14) * 1000));
      return `[1:a]adelay=${ms}|${ms}[s${idx}]`;
    });
    const mixInputs = ['[0:a]', ...validCuts.map((_, idx) => `[s${idx}]`)].join('');
    const fc = `${delays.join(';')};${mixInputs}amix=inputs=${validCuts.length + 1}:duration=first:normalize=0,alimiter=limit=0.95[out]`;

    await runFfmpeg([
      '-i', speechWav,
      '-i', whooshWav,
      '-filter_complex', fc,
      '-map', '[out]',
      '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le',
      outWav,
    ]);
    return outWav;
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

let micCache = { list: null, ts: 0 };
const VIRTUAL_MIC_RE = /virtual|voice changer|cable|vb-audio|stereo mix|what u hear|loopback|obs/i;

export async function listMicDevices(forceRefresh = false) {
  if (process.platform !== 'win32') return [];
  if (activeMic?.proc) return micCache.list || [];
  if (!forceRefresh && micCache.list && (Date.now() - micCache.ts) < 30000) {
    return micCache.list;
  }
  const ffmpeg = findFfmpegPath();
  return new Promise((resolve) => {
    execFile(
      ffmpeg,
      ['-hide_banner', '-list_devices', 'true', '-f', 'dshow', '-i', 'dummy'],
      { windowsHide: true },
      (_err, _stdout, stderr) => {
        const lines = String(stderr || '').split(/\r?\n/);
        const devices = [];
        for (const line of lines) {
          if (line.includes('(audio)')) {
            const m = line.match(/"([^"]+)"/);
            if (m && !devices.includes(m[1])) devices.push(m[1]);
          }
        }
        devices.sort((a, b) => {
          const av = VIRTUAL_MIC_RE.test(a) ? 1 : 0;
          const bv = VIRTUAL_MIC_RE.test(b) ? 1 : 0;
          return av - bv;
        });
        micCache = { list: devices, ts: Date.now() };
        resolve(devices);
      },
    );
  });
}

let activeMic = null;

export async function startMicRecord(outWav, deviceName = '', maxSec = 900) {
  if (activeMic?.proc) throw new Error('Đang thu âm rồi, hãy bấm Dừng thu trước.');
  const ffmpeg = findFfmpegPath();
  const durStr = String(Math.max(30, Number(maxSec || 900)));
  let args;
  if (process.platform === 'win32') {
    const devs = await listMicDevices();
    const dev = deviceName || devs[0];
    if (!dev) throw new Error('Không tìm thấy Micro trên máy. Hãy cắm Micro hoặc dùng nút Tải file giọng thật.');
    args = ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'dshow', '-i', `audio=${dev}`, '-t', durStr, '-ar', '48000', '-ac', '1', '-c:a', 'pcm_s16le', outWav];
  } else if (process.platform === 'darwin') {
    args = ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'avfoundation', '-i', `:${deviceName || '0'}`, '-t', durStr, '-ar', '48000', '-ac', '1', '-c:a', 'pcm_s16le', outWav];
  } else {
    args = ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'pulse', '-i', deviceName || 'default', '-t', durStr, '-ar', '48000', '-ac', '1', '-c:a', 'pcm_s16le', outWav];
  }

  fs.mkdirSync(path.dirname(outWav), { recursive: true });
  const proc = spawn(ffmpeg, args, { windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'] });
  let stderr = '';
  proc.stderr.on('data', (d) => { stderr += d.toString(); });
  await new Promise((r) => setTimeout(r, 350));
  if (proc.exitCode !== null) {
    throw new Error(`Không mở được Micro: ${stderr.slice(0, 200)}`);
  }
  activeMic = { proc, outWav, startedAt: Date.now() };
  return { recording: true };
}

export async function stopMicRecord() {
  if (!activeMic?.proc) throw new Error('Chưa có phiên thu âm nào đang chạy.');
  const { proc, outWav } = activeMic;
  activeMic = null;

  await new Promise((resolve) => {
    const timer = setTimeout(() => {
      try { proc.kill('SIGKILL'); } catch {}
      resolve();
    }, 3000);
    proc.once('exit', () => {
      clearTimeout(timer);
      resolve();
    });
    try {
      proc.stdin.write('q\n');
      proc.stdin.end();
    } catch {
      try { proc.kill(); } catch {}
    }
  });

  if (!fs.existsSync(outWav) || fs.statSync(outWav).size < 2048) {
    throw new Error('Bản thu quá ngắn hoặc chưa thu được âm thanh từ Micro.');
  }
  return outWav;
}
