# Trợ Lý Dựng Video (v3.0 — Studio Video Essay Điện Ảnh)

> **Biến PowerPoint (`.pptx`, `.ppt`), Word (`.docx`, `.doc`), PDF hoặc ý tưởng kịch bản thành Video Essay 3 hồi chuyên nghiệp — tích hợp trực tiếp AI, 12 mẫu chuyển động điện ảnh, sơ đồ SVG tự vẽ, 5 chế độ giọng đọc chuẩn `-14 LUFS` và xuất MP4 ngay trên máy.**

- **Tác giả:** Toàn Nguyễn
- **Kho mã nguồn:** https://github.com/elysion1906/tro-ly-video
- **Nền tảng:** Plugin MCP App (Node.js ≥ 20 + `ffmpeg-static` + Microsoft Edge / Google Chrome sẵn có trên Windows, macOS, Linux)

---

## ⚡ Cài đặt bằng 1 câu lệnh với bất kỳ AI nào

Bạn **không cần tự gõ lệnh cài đặt**. Chỉ cần sao chép đường link GitHub này và nhắn cho trợ lý AI bạn đang dùng (**Antigravity, Claude Code, Cursor, Windsurf, Codex…**):

```text
Hãy cài đặt plugin Trợ Lý Dựng Video từ https://github.com/elysion1906/tro-ly-video.git theo đúng hướng dẫn trong README.md, kiểm tra cài xong rồi mở Studio giúp tôi.
```

<details>
<summary><b>🤖 Quy trình tự động dành cho AI Agent (Khi người dùng yêu cầu cài đặt repo này)</b></summary>

Khi người dùng dán link `https://github.com/elysion1906/tro-ly-video.git` và yêu cầu cài đặt, AI Agent thực hiện tuần tự các bước không tương tác (không treo ở `pause`):

1. **Kiểm tra `node -v`** (bắt buộc Node.js `>= 20`). Nếu chưa có, báo người dùng cài Node.js LTS tại `https://nodejs.org` và dừng.
2. **Clone repo vào thư mục tạm**:
   ```bash
   git clone --depth 1 https://github.com/elysion1906/tro-ly-video.git /tmp/tro-ly-video-setup
   ```
   *(Trên Windows PowerShell: `git clone --depth 1 https://github.com/elysion1906/tro-ly-video.git "$env:TEMP\tro-ly-video-setup"`)*
3. **Chạy trình cài đặt đa nền tảng (tự chép mã nguồn vào `~/.gemini/config/plugins/tro-ly-dung-video`, cài `npm install --omit=dev`, kiểm tra cú pháp `server/index.mjs`, kiểm tra đủ 7 `skills/` và trình duyệt Edge/Chrome)**:
   ```bash
   node /tmp/tro-ly-video-setup/install.mjs
   ```
   *(Trên Windows PowerShell: `node "$env:TEMP\tro-ly-video-setup\install.mjs"`)*
4. **Kiểm tra đầu ra phải có `INSTALL_OK=true`**, sau đó dọn thư mục tạm.
5. **Kích hoạt MCP theo công cụ người dùng đang dùng**:
   - **Nếu là Antigravity**: Plugin đã nằm sẵn tại `~/.gemini/config/plugins/tro-ly-dung-video`. Nhắc người dùng bật **Trợ Lý Dựng Video** trong **Plugins Manager** (hoặc Refresh MCP server nếu đang mở) rồi gọi `open_studio`.
   - **Nếu là Claude Code / Cursor / Windsurf / Codex**: Dùng đoạn JSON `mcpServers` mà `install.mjs` vừa in ra để đăng ký vào file cấu hình MCP tương ứng (`.mcp.json`, `~/.cursor/mcp.json`, v.v.) và nhắc người dùng tải lại cửa sổ/MCP.

</details>

*Yêu cầu máy tính có sẵn **Node.js ≥ 20** và **Microsoft Edge** hoặc **Google Chrome** — không cần cài thêm FFmpeg hay PowerPoint.*

---

## ✨ Tính năng nổi bật (Phiên bản v3.0)

- **Chạy AI trực tiếp ngay trong Studio**: Biên tập kịch bản, tạo ảnh/sơ đồ SVG minh họa và lồng tiếng diễn xuất xử lý ngay trong giao diện plugin, không đẩy prompt rác ra khung chat.
- **Voice–Visual Beat Sync (Đồng bộ nhịp nói & hình ảnh mượt mà)**:
  - Khi giọng đọc đi tới ý nào, thẻ nội dung và khối sơ đồ SVG tương ứng tự động **chuyển sáng mượt liên tục** (ease-in-out 24fps, không nhảy giật khung hình, không nhấp nháy từng chữ gây rối mắt trong thẻ).
  - Phụ đề phía dưới hỗ trợ **4 kiểu** (`cinema`, `tiktok`, `box`, `none`) chạy chữ khớp từng từ theo âm thanh thực tế.
- **12 Mẫu chuyển động điện ảnh + Tự vẽ SVG**:
  `chapter-hook`, `svg-flowchart`, `documentary-stage`, `illustrated-paper`, `data-story`, `timeline-chronicle`, `split-compare`, `quote-cinema`, `tech-blueprint`, `podcast-wave`, `product-showcase`, `kinetic-shorts` trên 4 tỷ lệ khung hình (`16:9`, `9:16`, `1:1`, `4:5`).
- **5 Chế độ giọng đọc chuẩn phát thanh (`-14 LUFS`) & Timeline `A1`**:
  1. **Giọng Diễn Xuất AI (`gemini_tts`)**: Gemini 2.5 Native Audio (`Orus`, `Charon`, `Fenrir`, `Puck`, `Aoede`, `Kore`) đủ **3 vùng miền Bắc / Nam / Trung**, đạo diễn giọng *Toàn Bộ Lịch Sử*, tự giãn nhịp/đợi khi chạm giới hạn phút của API miễn phí và lưu cache để không tốn lượt gọi lại.
  2. **12 Giọng AI Miễn Phí (`edge_free`)**: Không giới hạn lượt gọi, tự động ngắt nghỉ theo ngữ điệu tiếng Việt (`autoShapeVietnameseProsody`) + phụ đề khớp từng từ.
  3. **Nhân bản giọng thật (`vieneu_local` / `hf_clone`)**: Chỉ cần 1 mẫu thu `5–30 giây`.
  4. **Bản thu cả bài (`real_voice`)**: Tự lọc ồn, chuẩn hóa `-14 LUFS` và cắt khớp vào từng phân cảnh.
  5. **Máy nhắc chữ (`scene_record`)**: Thu trực tiếp từng cảnh ngay trên Studio.
- **Nhạc nền & Xuất MP4 linh hoạt**:
  - Chỉnh âm lượng nhạc nền `0–100%` (tự hạ âm khi có tiếng nói), nghe thử nhạc nền riêng ngay trên Studio.
  - **Xuất toàn bộ** hoặc **xuất cảnh tùy chọn** (`1`, `1-2`, `1,3,5`) để kiểm thử nhanh trong vài giây.
  - **3 chế độ dựng**: `smart` *(khuyên dùng — mượt ở mọi đoạn chuyển cảnh)*, `motion` *(24fps toàn phần)*, `fast` *(nháp tĩnh siêu tốc)*.
  - Chia sẻ MP4 sang điện thoại cùng Wi-Fi bằng **mã QR LAN**.

---

## 📖 Hướng dẫn sử dụng nhanh

### Cách 1: Nhắn tự nhiên trong khung chat (Tự hiểu & tận dụng trọn quota gói)
Chỉ cần gắn/nhắc tên **Trợ Lý Dựng Video** và nói yêu cầu bình thường — AI tự động hiểu để gọi MCP chỉnh đúng nội dung dự án mà **không làm thay đổi cấu trúc mã nguồn plugin**:
1. Mở Studio (thanh bên Antigravity hoặc trang web cục bộ), tải file `.pptx` / `.ppt` / `.docx` / `.pdf` lên.
2. Nhắn tự nhiên trong khung chat **Antigravity / ChatGPT / Codex**, ví dụ:
   - `"Mở Trợ Lý Dựng Video giúp tôi"`
   - `"Dùng Trợ Lý Dựng Video đọc tài liệu đang mở, bỏ trang bìa và mục lục, biên tập thành Video Essay 8 cảnh 16:9 kèm sơ đồ SVG đồng bộ lời thoại rồi đẩy lên Studio."`
   - `"Sửa lại lời thoại Cảnh 3 trong Trợ Lý Dựng Video cho tự nhiên hơn và vẽ lại sơ đồ dễ hiểu hơn."`
3. Kiểm tra nhanh các cảnh trên Studio, bấm **🔊 Nghe cảnh** hoặc tinh chỉnh ngắt nhịp từng câu ngay trên **Timeline `A1`**.
4. Chọn **Chuyển động Thông minh (`smart`)**, độ phân giải `720p` hoặc `1080p`, có thể test trước cảnh `1` rồi bấm **Xuất Video MP4**.

### Cách 2: Thao tác hoàn toàn bằng giao diện Studio
- **Tab 01 · Dựng Video**: Nạp tài liệu, chỉnh tiêu đề/ý chính/lời thoại từng cảnh, chọn mẫu điện ảnh & tỷ lệ khung hình.
- **Tab 02 · Giọng & Nhạc**: Chọn 1 trong 5 nguồn giọng, chọn giọng miền Bắc/Nam/Trung, chỉnh nhạc nền `0–100%`, nghe thử và bấm chỉnh nhấn câu ở **Timeline `A1`**.
- **Tab 03 · Xuất MP4**: Chọn phạm vi xuất (Toàn bộ / Cảnh đang xem / Cảnh tùy chọn), chế độ dựng (`smart` / `motion` / `fast`), kiểu phụ đề, thư mục lưu và quét mã QR tải về điện thoại.

> **Mẹo dùng Giọng Gemini Miễn Phí không vướng giới hạn:** Khi đang nháp bố cục nhiều lần, hãy chọn **⚡ Giọng AI Miễn Phí (Edge — Lịch sử Trầm ấm)**. Khi kịch bản đã chốt hoàn chỉnh mới chuyển sang **Gemini 2.5 TTS** để xuất bản cuối cùng (các cảnh đã cache sẽ không tốn lại lượt gọi).

---

## 📁 Cấu trúc thư mục (`input/` – `output/` – `skills/`)

Dữ liệu làm việc được tự động tách gọn tại `~/.gemini/antigravity/plugin_data/tro-ly-dung-video/` (độc lập với mã nguồn plugin để cập nhật không mất bài):

| Nhóm | Thư mục | Vai trò |
| :--- | :--- | :--- |
| **Đầu vào (`input/`)** | `01-tai-lieu-goc/` (+ `anh-nhung/`) | Slide PPTX/PPT, Word, PDF & ảnh đính kèm |
| **Đầu vào (`input/`)** | `02-giong-doc-mau/` | Mẫu giọng 5–30s, bản thu cả bài, bản thu từng cảnh |
| **Đầu vào (`input/`)** | `03-nhac-nen-rieng/` | Nhạc nền riêng của bạn |
| **Đầu ra (`output/`)** | `01-kich-ban-he-thong/` | Kịch bản AI tạo (`.ttai.json` + `.md`) |
| **Đầu ra (`output/`)** | `02-kich-ban-da-duyet/` | Kịch bản sau khi bạn bấm Duyệt |
| **Đầu ra (`output/`)** | `03-anh-va-svg-ai/` | Ảnh minh họa & file `.svg` tự xuất theo từng cảnh |
| **Đầu ra (`output/`)** | `04-video-xuat-ra/` *(đổi được)* | Video `.mp4` thành phẩm |
| **Đầu ra (`output/`)** | `99-bo-nho-dem/` | Cache âm thanh & TTS (`audio-cache/`, `tts-cache/`) |

### Bộ 7 Kỹ năng tích hợp (`skills/`)
1. [`doc-tai-lieu`](skills/doc-tai-lieu/SKILL.md) — Đọc & lọc sạch slide bìa, mục lục, tiêu đề lặp
2. [`len-kich-ban`](skills/len-kich-ban/SKILL.md) — Viết kịch bản Video Essay 3 hồi văn nói tự nhiên
3. [`dung-phan-canh`](skills/dung-phan-canh/SKILL.md) — Chia 6–12 phân cảnh & đẩy lên Studio
4. [`thiet-ke-giao-dien`](skills/thiet-ke-giao-dien/SKILL.md) — Phối 12 mẫu điện ảnh & vẽ sơ đồ SVG chuyển động
5. [`duyet-va-chinh-sua`](skills/duyet-va-chinh-sua/SKILL.md) — Rà soát chéo 5 tiêu chí trước khi lồng tiếng
6. [`giong-doc-va-nhac`](skills/giong-doc-va-nhac/SKILL.md) — Thiết lập 5 chế độ giọng, Timeline `A1` & nhạc nền `-14 LUFS`
7. [`xuat-video-mp4`](skills/xuat-video-mp4/SKILL.md) — Cấu hình phạm vi xuất, chế độ dựng & mã QR LAN
8. [`phong-cach-toan-bo-lich-su`](skills/phong-cach-toan-bo-lich-su/SKILL.md) — Phong cách *Toàn Bộ Lịch Sử* (`paper_dossier`: giấy nhăn xám, bút dạ quang vàng `==...==`, thanh đỏ chạy ngang, dải trích dẫn kem & ảnh dán băng dính)
9. [`kich-ban-giu-chan-youtube`](skills/kich-ban-giu-chan-youtube/SKILL.md) — Kịch bản giữ chân YouTube (Hook 15s vào thẳng vấn đề, 5 Shot Kinds động `strike-replace`, `versus-bars`, `metric-gauge`, `chat-mockup`, `step-roadmap` & chuyển động mượt `expoOut`)

### 9 Công cụ MCP chính (`server/index.mjs`)
`open_studio` · `get_project` · `read_document` · `list_templates` · `save_lesson_package` · `update_slide` · `import_real_voice` · `list_voices` · `render_video`

---

## ❓ Câu hỏi thường gặp (FAQ)

- **Vì sao xuất chế độ `fast` không thấy thẻ chuyển sáng theo lời nói?**
  Chế độ `fast` chỉ chụp 1 ảnh tĩnh cho mỗi cảnh để xem nháp siêu tốc. Để thẻ và sơ đồ SVG chuyển sáng mượt khớp từng câu nói, hãy dùng chế độ **`smart`** (khuyên dùng) hoặc **`motion`**.
- **Bị báo *"Gemini API đang tạm giới hạn lượt gọi/phút"* thì làm sao?**
  Plugin đã tự động tuần tự hóa và chờ hết giới hạn phút. Nếu chạm giới hạn **ngày** của gói Google AI Studio miễn phí, bạn chỉ cần chuyển sang **⚡ Giọng AI Miễn Phí (12 giọng — Lịch sử Trầm ấm)** để xuất ngay không giới hạn.
- **Xem thêm tài liệu kiến trúc & mở rộng:** [`docs/KIEN_TRUC_VA_MO_RONG.md`](docs/KIEN_TRUC_VA_MO_RONG.md)

---

Phát hành theo giấy phép [MIT](LICENSE).
