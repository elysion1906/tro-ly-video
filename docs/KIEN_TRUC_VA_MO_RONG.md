# Kiến Trúc Hệ Thống & Hướng Dẫn Mở Rộng (`tro-ly-dung-video` v3.0)

Tài liệu này dành cho **Lãnh đạo kỹ thuật và đội ngũ phát triển** nắm rõ cấu trúc nội bộ của plugin để thẩm định, bảo trì và mở rộng tính năng về sau.

---

## 1. Kiến trúc 3 lớp tách biệt

Hệ thống được thiết kế theo mô hình **3 lớp lỏng (loosely coupled)** giúp thay đổi giao diện, nâng cấp AI hay bổ sung định dạng xuất phim mà không phá vỡ các phần còn lại:

1. **Lớp 1 — Trí tuệ & Quy tắc AI (`plugin.json`, `rules/AGENTS.md`, `skills/*`)**
   - Không khóa cứng vào một mô hình hay API ngoài; giao tiếp trực tiếp với AI của Antigravity thông qua MCP tools và `app.sendMessage`.
   - Tách thành **7 skill chuyên trách theo từng công đoạn**: `doc-tai-lieu` (đọc & lọc nguồn), `len-kich-ban` (viết kịch bản 3 hồi), `dung-phan-canh` (chia cảnh Studio), `thiet-ke-giao-dien` (phối 12 mẫu, bộ màu & vẽ minh họa SVG), `duyet-va-chinh-sua` (rà soát trước khi duyệt), `giong-doc-va-nhac` (4 chế độ giọng & nhạc nền) và `xuat-video-mp4` (render & chia sẻ MP4).
2. **Lớp 2 — Giao diện Studio tương tác (`ui/build.mjs`, `ui/src/app.js` → `studio.html`)**
   - Biên dịch toàn bộ HTML/CSS/JS bằng `esbuild` thành **1 tệp `studio.html` duy nhất** (không phụ thuộc server web ngoài, mở tức thì trong khung bên của Antigravity).
   - Giao tiếp hai chiều với Backend qua MCP App (`callTool`) và đồng bộ tức thì khi AI cập nhật dữ liệu (`ontoolresult`).
3. **Lớp 3 — Máy chủ MCP & Lõi Dựng Phim (`server/*.mjs`)**
   - Chạy thuần Node.js (`stdio`), điều khiển Headless Edge/Chrome (`puppeteer-core`) và `ffmpeg-static` để render khung hình chuyển động thật và hòa âm chuẩn `-14 LUFS`.

---

## 2. Chú giải chi tiết từng tệp trong `server/`

| Tệp | Trách nhiệm chính | Dễ mở rộng theo hướng |
| :--- | :--- | :--- |
| `server/index.mjs` | Khởi tạo MCP Server, khai báo 9 tool cho AI và các tool nội bộ cho UI (`app_*`), quản lý trạng thái dự án & cấu hình | Thêm tool MCP mới trong `TOOLS` và `DISPATCH` |
| `server/doc-parser.mjs` | Đọc `.pptx`, `.ppt`, `.docx`, `.doc`, `.pdf`, `.txt`, `.md` thuần Node.js, tách speaker notes và ảnh nhúng | Thêm định dạng mới (`.xlsx`, `.epub`, URL web) |
| `server/ai-director.mjs` | Lọc slide rác (bìa, mục lục), chuẩn hóa văn bản NFC, dựng khung nháp và 5 bộ sinh sơ đồ SVG ngữ nghĩa dự phòng | Bổ sung loại sơ đồ mới vào `renderSemanticDiagramSvg` |
| `server/templates.mjs` | Chứa 12 mẫu điện ảnh, 4 bộ màu chủ đề (`visualThemes`) và lõi chuyển động `MOTION_CORE_JS` | Thêm mẫu điện ảnh thứ 13, 14... |
| `server/audio-engine.mjs` | Lọc ồn/nén âm `-14 LUFS`, tổng hợp giọng đọc, tách câu chia cảnh, tạo phụ đề `.ass`/karaoke và trộn nhạc nền | Thêm nhà cung cấp TTS hoặc bộ lọc âm thanh mới |
| `server/edge-tts-client.mjs` | Kết nối WebSocket Edge Neural TTS kèm `WordBoundary` & Google TTS dự phòng | Bổ sung danh sách giọng vùng miền mới |
| `server/video-engine.mjs` | Điều khiển Edge/Chrome xuất từng frame (`smartDelta` / `motion` / `fast`), hỗ trợ tăng tốc GPU (`NVENC`, `QSV`, `AMF`) và ghép chuyển cảnh `xfade` | Hỗ trợ xuất 4K, GIF hoặc nhiều độ phân giải hơn |
| `server/share-server.mjs` | Mở cổng HTTP nội bộ tạm thời và tạo mã QR để xem/tải MP4 trên điện thoại | Thêm xuất trực tiếp lên Google Drive / YouTube |
| `server/paths.mjs` | Quản lý tập trung toàn bộ cây thư mục `input/` và `output/` tiếng Việt (`getOutputDirs`, `ensureDataDirs`) và tự dò tìm FFmpeg, Chrome/Edge | Tùy biến cấu trúc lưu trữ doanh nghiệp |
| `server/vieneu-local-client.mjs` & `vieneu-worker.py` | Tích hợp bộ nhân bản giọng tiếng Việt cục bộ (tùy chọn) | Nâng cấp model nhân bản giọng mới |
| `server/voice-clone-client.mjs` & `voicestudio-client.mjs` | Hỗ trợ nhân bản giọng qua HuggingFace Space hoặc OmniVoice GGUF | Mở rộng các engine clone giọng mới |

---

## 3. Hướng dẫn 4 điểm cắm mở rộng chuẩn hóa

### Điểm mở rộng 1: Thêm Kỹ năng (Skill) mới
- Tạo thư mục `skills/<ten-skill-kebab-case>/SKILL.md` (ví dụ: `skills/tao-anh-bia/SKILL.md`, `skills/dich-da-ngon-ngu/SKILL.md`).
- Khai báo frontmatter `name` và `description` ngắn gọn bằng tiếng Việt, rồi bổ sung vào danh sách quy trình trong `rules/AGENTS.md`.

### Điểm mở rộng 2: Thêm Mẫu giao diện video mới
- Mở `server/templates.mjs`:
  1. Khai báo metadata mẫu mới trong `TEMPLATE_CATALOG` (`id`, `name`, `tag`, `desc`, `colors`).
  2. Thêm nhánh dựng HTML/CSS cho `id` mới trong `buildTemplateSlideHtml` (sử dụng các lớp `.tt-mask-reveal`, `data-tt-reveal`, `data-draw="1"`, `data-step="0..3"` để đồng bộ tự động với cả Preview trên UI lẫn Export MP4).

### Điểm mở rộng 3: Thêm Giọng đọc / Nhà cung cấp TTS mới
- Mở `server/audio-engine.mjs`:
  - Thêm preset giọng mới vào `FREE_VOICE_CATALOG`, **hoặc** thêm nhánh `provider` mới trong `synthesizeCloudTts`.
- Mở `ui/build.mjs` và `ui/src/app.js` để hiển thị lựa chọn mới trong tab **Giọng & Nhạc**, rồi chạy lại `node ui/build.mjs` để cập nhật `studio.html`.

### Điểm mở rộng 4: Thêm Công cụ MCP mới cho AI
- Mở `server/index.mjs`:
  1. Định nghĩa schema trong mảng `TOOLS`.
  2. Gắn hàm xử lý tương ứng trong `DISPATCH`.
  3. Nếu tool cập nhật dữ liệu lên Studio, thêm `_meta: UI_META` để giao diện khung bên tự nhận `structuredContent`.

---

## 4. Lộ trình mở rộng đề xuất (v3.1 → v4.0)

- **v3.1:** Thêm kỹ năng `tao-thumbnail` tự vẽ ảnh bìa YouTube/TikTok từ nội dung video.
- **v3.2:** Hỗ trợ đọc trực tiếp bài viết từ URL / Google Docs và chèn ảnh/video minh họa B-roll theo từng cảnh.
- **v4.0:** Đóng gói xuất đa ngôn ngữ (dịch kịch bản + giọng đọc + phụ đề song ngữ tự động).

---

## 5. Checklist kiểm duyệt trước khi đẩy GitHub

- [x] Không có `node_modules/`, `__pycache__/`, file `.mp4` hay dữ liệu cá nhân trong thư mục repo.
- [x] Không có API key, token hay đường dẫn ổ đĩa cá nhân hardcode trong mã nguồn.
- [x] Tất cả tệp `server/*.mjs`, `ui/build.mjs`, `ui/src/app.js` vượt qua `node --check`.
- [x] `README.md`, `LICENSE`, `.gitignore`, `cai-dat.bat`, `cai-dat.sh` đầy đủ và sẵn sàng dùng ngay trên máy mới.
