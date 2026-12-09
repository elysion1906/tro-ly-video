---
name: len-kich-ban
description: Chuyển dữ liệu tài liệu thành kịch bản Video Essay 3 hồi mạch lạc — tách biệt chữ tối giản trên màn hình với lời thoại tiếng Việt tự nhiên, không chép nguyên văn slide.
---

# Bước 2: Lên Kịch bản Video (`len-kich-ban`)

Kỹ năng biên tập dữ liệu thô thành câu chuyện Video Essay cuốn hút (phong cách *Vox / Kurzgesagt*), giúp người xem hiểu bản chất nhanh hơn đọc slide.

## Cấu trúc Video Essay 3 hồi
1. **Hồi 1 — Mở màn gây tò mò (Hook)**: Đặt câu hỏi thực tế hoặc phá vỡ ngộ nhận quen thuộc, dẫn vào chủ đề chính.
2. **Hồi 2 — Phát triển & Giải thích trực quan**: Chia nội dung thành các mắt xích nhân quả, giải thích *tại sao* và *như thế nào* bằng ví dụ gần gũi.
3. **Hồi 3 — Đúc kết & Thông điệp đọng lại**: Tóm lược giá trị cốt lõi hoặc gợi mở ứng dụng thực tiễn.

## Quy chuẩn chữ hiển thị & lời thoại (`script`)
- **Trên màn hình (Tối giản)**:
  - `title`: 4–7 từ đắt giá, không đánh số thứ tự khô cứng nếu không cần thiết.
  - `points`: 2–3 ý cô đọng (≤ 48 ký tự/ý).
- **Trong lời thoại (`script`) — Nhịp kể chuyện *Toàn Bộ Lịch Sử / Vox***:
  - Viết bằng **văn nói tiếng Việt truyền cảm** (45–75 từ/cảnh), áp dụng công thức **Dài – Ngắn – Điểm rơi** để engine tự chia nhịp nhấn nhá đa phân đoạn:
    1. **Xen kẽ câu ngắn 3–7 từ** sau câu giải thích dài để tạo điểm rơi ("Nhưng đó chưa phải tất cả.", "Hãy nhìn vào dữ liệu.").
    2. **Dùng dấu gạch ngang `—` hoặc ba chấm `…`** tại chỗ cần ngừng hồi hộp trước khi bật ý chính (ví dụ: `"Không chỉ là lý thuyết — đây mới là bước ngoặt."`).
    3. **Dùng câu hỏi tu từ** kết thúc bằng `?` để chuyển ý tự nhiên giữa các đoạn.
    4. **Tối đa ~28 từ/câu**, tuyệt đối không chép nguyên văn gạch đầu dòng trên slide, không dùng từ viết tắt (`NCKH` → *nghiên cứu khoa học*, `SV` → *sinh viên*, `GDP` → *tổng sản phẩm quốc nội*...) và **không chèn thẻ kỹ thuật** như `[nghỉ 0.5s]`.
- **Đồng điệu Lời nói – Hình ảnh (Voice–Visual Beat Sync)**:
  - Thứ tự các ý kể trong `script` phải đi **đúng trình tự 1–1** với `points[0..2]` và các bước trên sơ đồ (`data-step="0..3"`).
  - Mỗi câu trong `script` cần chứa **1–2 từ khóa neo** trùng với ý/nhãn trên hình để hệ thống tự bắt nhịp, tô sáng đúng thẻ (`.tt-active`) và làm nổi bật từ khóa (`.tt-kw-hit`) ngay lúc giọng đọc nhắc tới.
