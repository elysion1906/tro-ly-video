---
name: dung-phan-canh
description: Chia kịch bản thành 6–12 phân cảnh chuẩn khung hình (16:9, 9:16, 1:1, 4:5), gán hiệu ứng chuyển cảnh và đồng bộ trực tiếp lên Studio.
---

# Bước 3: Dựng Phân cảnh Studio (`dung-phan-canh`)

Kỹ năng tổ chức kịch bản thành chuỗi phân cảnh (scenes) hoàn chỉnh trên timeline của Studio.

## Quy tắc phân cảnh
1. **Số lượng cảnh hợp lý**: Cô đọng 6–12 phân cảnh (tránh băm nhỏ 30–40 slide vụn gây mệt người xem).
2. **Khung hình & Tỷ lệ**: Hỗ trợ `16:9` (YouTube/Đào tạo), `9:16` (TikTok/Shorts), `1:1` và `4:5`.
3. **Chuyển cảnh & Đồng điệu Nhịp nói**:
   - Gán `transition` phù hợp (`default`, `fade`, `smoothleft`, `zoomin`, `dissolve`).
   - Với cảnh so sánh 2 vế, khai báo rõ `leftLabel` và `rightLabel`.
   - Đảm bảo thứ tự `points` và bước `data-step` khớp 1–1 với trình tự nội dung trong `script` để hiệu ứng tô sáng theo giọng đọc chạy chuẩn nhịp.

## Công cụ đồng bộ Studio
- `save_lesson_package(package_json)` — Lưu trọn bộ dự án (`title`, `stylePreset`, `visualTheme`, `aspectRatio`, `subtitleStyle`, `scenes`) và đẩy lên Studio.
- `update_slide(slide_number, ...)` — Cập nhật nhanh 1 phân cảnh cụ thể.
- **Luôn gọi `open_studio()` ngay sau khi lưu** để giao diện khung bên hiển thị tức thì.
- Khi cần bắt đầu tài liệu mới hoàn toàn, hỗ trợ xóa trắng dự án cũ trước khi dựng lại.
