---
name: xuat-video-mp4
description: Cấu hình độ phân giải (720p/1080p), chế độ dựng (smart/motion/fast), phụ đề karaoke, thư mục lưu tùy chọn và xuất video MP4 kèm mã QR chia sẻ LAN.
---

# Bước 7: Xuất & Chia sẻ Video MP4 (`xuat-video-mp4`)

Kỹ năng hoàn thiện khâu dựng hình, ghép chuyển cảnh và đóng gói thành phẩm MP4.

## Tùy chọn xuất phim
- **Độ phân giải**: `720p` (nhanh, nhẹ) hoặc `1080p` (Full HD sắc nét).
- **Chế độ dựng (`render_mode`)**:
  - `smart`: Cân bằng tốc độ và chuyển động mượt (khuyên dùng).
  - `motion`: Kết xuất chuyển động từng khung hình 24–30fps.
  - `fast`: Xuất nháp siêu tốc để kiểm tra nhanh nội dung.
- **Phụ đề (`subtitle_style`)**: `cinema` (phụ đề điện ảnh), `tiktok` (nổi bật từng từ), `box` (nền hộp), hoặc `none` (tắt phụ đề).
- **Phạm vi xuất video**: Cho phép chọn **Toàn bộ video**, **Chỉ cảnh đang mở** (`export_scope: "current"`), hoặc **Chọn cảnh tùy ý** (`scene_numbers`, ví dụ `"1"`, `"1-2"`, `"1,3,5"`). Khi xuất thử từng cảnh/nhóm cảnh, file được lưu tách riêng kèm hậu tố `-canh-X.mp4` để không ghi đè bản xuất đầy đủ.
- **Thư mục lưu MP4**: Hỗ trợ chọn thư mục tùy ý trên máy (`exportDir`) và mở nhanh thư mục thành phẩm.

## Công cụ thực thi
- Gọi `render_video(provider?, resolution?, aspect_ratio?, render_mode?, template?, bgm_preset?, subtitle_style?, scene_numbers?)` (hoặc kích hoạt trực tiếp từ tab **Xuất MP4** trên Studio).
- Tự động tận dụng tăng tốc phần cứng (`NVENC`, `QSV`, `AMF`) nếu máy có GPU hỗ trợ, đồng thời mở link + mã QR tải video qua mạng Wi-Fi nội bộ.
