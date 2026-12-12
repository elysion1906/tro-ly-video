---
name: thiet-ke-giao-dien
description: Phối trộn 12 mẫu điện ảnh, chọn bộ màu chủ đề và tự vẽ hình minh họa / sơ đồ SVG chuyển động trực quan cho từng phân cảnh (không dùng màu tím).
---

# Bước 4: Thiết kế Giao diện & Minh họa (`thiet-ke-giao-dien`)

Kỹ năng biến từng phân cảnh từ chữ khô khan thành khung hình điện ảnh trực quan sinh động.

## 1. Tự do sáng tạo HTML5/CSS3 (`htmlSlide`) — Không bị giới hạn mẫu cố định
- **Ưu tiên sáng tạo tự do**: với bất kỳ cảnh nào cần hình ảnh/đồ họa độc đáo (sơ đồ tương tác, thẻ số liệu, cảnh quay mô phỏng, so sánh, infographic...), AI có thể **tự viết thẳng `htmlSlide` (HTML5/CSS3 + SVG nội tuyến)** theo đúng tông Sáng (`#F5F2EB`/`#FFFFFF`, chữ `#0F172A`) hoặc Tối (`#0B0D12`, chữ `#F8FAFC`) và khung hình (`16:9`, `9:16`, `1:1`, `4:5`) — hệ thống sẽ tự bọc chuyển động máy quay (`cameraMove`), Ken Burns (`.tt-kb-img`), đồng bộ giọng nói (`data-step="0..3"`), nét vẽ (`data-draw="1"`) và phụ đề.
- Chỉ dùng các mẫu dựng sẵn (`broll-cinema`, `screen-spotlight`, `strike-replace`, `versus-bars`, `metric-gauge`, `chat-mockup`, `step-roadmap`, `documentary-stage`, `chapter-hook`, `svg-flowchart`, `data-story`, `timeline-chronicle`, `split-compare`, `quote-cinema`) khi cần dựng nhanh hoặc người dùng chủ động chọn.
- Khi người dùng yêu cầu sửa hình/giao diện cảnh, **giữ nguyên lời thoại (`script`) mà người dùng đã chỉnh** trừ khi họ yêu cầu sửa cả lời.

## 2. Bộ màu chủ đề liền mạch (`visualTheme`)
- `obsidian_pro` (Tối hiện đại — khuyên dùng cho Video Essay), `vox_editorial` (Kem ấm sáng tinh tế), `cinema_history` (Trầm ấm điện ảnh), `creative_free` (Ưu tiên HTML5/SVG sáng tạo riêng).

## 3. Vẽ Hình Minh Họa & Sơ đồ SVG Động (`svgVisual`)
- **Khung chuẩn**: `<svg viewBox="0 0 800 450" xmlns="http://www.w3.org/2000/svg">...</svg>` (không gọi CDN ngoài).
- **Chuyển động & Tô sáng đồng điệu theo lời nói**:
  - Gắn `data-step="0..3"` lên nhóm `<g>` (theo đúng trình tự lời thoại) và gắn thêm `data-cue="từ khóa neo"` (khi cần) để hệ thống tự khớp với mốc thời gian lời đọc: ý đang nói được **tô sáng viền hổ phách (`.tt-active`)**, các ý khác dịu xuống (`.tt-dim`), đường nét `data-draw="1"` tự vẽ đúng nhịp bước đó, và từ khóa khớp trên thẻ chữ tự bật sáng (`.tt-kw-hit`).
- **Trực quan hóa bản chất**: Sơ đồ phải minh họa *luồng quy trình, mối quan hệ, mô hình, ví dụ cụ thể* (5 bố cục chuẩn: Lộ trình, Tâm điểm tỏa nhánh, Tam giác 3 trụ cột, Bậc thang tiến cấp, Thanh đối chiếu) — **không** chép lại nguyên văn 3 dòng `points`.
- **Bảng màu điện ảnh (Cấm màu tím)**: Nền thẻ `#131822`, điểm nhấn `#f59e0b` (hổ phách), `#38bdf8` (xanh lam), `#10b981` (ngọc), `#f97316` (cam), chữ `#f8fafc` / `#94a3b8`. **Tuyệt đối không dùng màu tím/violet**.
