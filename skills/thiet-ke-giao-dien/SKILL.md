---
name: thiet-ke-giao-dien
description: Phối trộn 12 mẫu điện ảnh, chọn bộ màu chủ đề và tự vẽ hình minh họa / sơ đồ SVG chuyển động trực quan cho từng phân cảnh (không dùng màu tím).
---

# Bước 4: Thiết kế Giao diện & Minh họa (`thiet-ke-giao-dien`)

Kỹ năng biến từng phân cảnh từ chữ khô khan thành khung hình điện ảnh trực quan sinh động.

## 1. Phối trộn 12 Mẫu Điện Ảnh (`list_templates`)
- `chapter-hook` — Mở chương điện ảnh (số chương lớn, đường nhấn hổ phách).
- `svg-flowchart` — Sơ đồ quy trình / tư duy tự vẽ (`svgVisual`).
- `documentary-stage` — Sân khấu tài liệu tối kèm khung minh họa SVG lớn.
- `illustrated-paper` — Giấy báo cổ ấm áp, hợp lịch sử / kể chuyện.
- `data-story` — Biểu đồ số liệu & KPI tự chạy.
- `timeline-chronicle` — Trục thời gian tiến tới theo từng cột mốc.
- `split-compare` — So sánh đối chiếu 2 cột (`leftLabel` / `rightLabel`).
- `quote-cinema` — Trích dẫn điện ảnh kết bài.
- `tech-blueprint` — Lưới kỹ thuật xanh lam cho nội dung công nghệ.
- `podcast-wave` — Sóng âm chuyển động theo nhịp đọc.
- `product-showcase` — Trình diễn hình ảnh sản phẩm / ảnh nhúng (`imagePath`).
- `kinetic-shorts` — Chữ động nhịp nhanh (Shorts / TikTok 9:16).

## 2. Bộ màu chủ đề liền mạch (`visualTheme`)
- `obsidian_pro` (Tối hiện đại — khuyên dùng cho Video Essay), `vox_editorial` (Kem ấm sáng tinh tế), `cinema_history` (Trầm ấm điện ảnh), `creative_free` (Ưu tiên HTML5/SVG sáng tạo riêng).

## 3. Vẽ Hình Minh Họa & Sơ đồ SVG Động (`svgVisual`)
- **Khung chuẩn**: `<svg viewBox="0 0 800 450" xmlns="http://www.w3.org/2000/svg">...</svg>` (không gọi CDN ngoài).
- **Chuyển động & Tô sáng đồng điệu theo lời nói**:
  - Gắn `data-step="0..3"` lên nhóm `<g>` (theo đúng trình tự lời thoại) và gắn thêm `data-cue="từ khóa neo"` (khi cần) để hệ thống tự khớp với mốc thời gian lời đọc: ý đang nói được **tô sáng viền hổ phách (`.tt-active`)**, các ý khác dịu xuống (`.tt-dim`), đường nét `data-draw="1"` tự vẽ đúng nhịp bước đó, và từ khóa khớp trên thẻ chữ tự bật sáng (`.tt-kw-hit`).
- **Trực quan hóa bản chất**: Sơ đồ phải minh họa *luồng quy trình, mối quan hệ, mô hình, ví dụ cụ thể* (5 bố cục chuẩn: Lộ trình, Tâm điểm tỏa nhánh, Tam giác 3 trụ cột, Bậc thang tiến cấp, Thanh đối chiếu) — **không** chép lại nguyên văn 3 dòng `points`.
- **Bảng màu điện ảnh (Cấm màu tím)**: Nền thẻ `#131822`, điểm nhấn `#f59e0b` (hổ phách), `#38bdf8` (xanh lam), `#10b981` (ngọc), `#f97316` (cam), chữ `#f8fafc` / `#94a3b8`. **Tuyệt đối không dùng màu tím/violet**.
