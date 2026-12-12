---
name: kich-ban-giu-chan-youtube
description: Kỹ năng viết kịch bản YouTube giữ chân người xem cao (Hook 15 giây gây tò mò, nối mạch bằng "nhưng / vì vậy", bằng chứng trực quan trên hình, không lặp mẫu đồ họa 2 cảnh liền) kết hợp 5 Shot Kinds chuyển động (strike-replace, versus-bars, metric-gauge, chat-mockup, step-roadmap) và chuyển động mượt expoOut (HyperFrames). Chạy hoàn toàn bằng Quota Gói trong khung chat.
---

# Kỹ năng 9: Kịch Bản Giữ Chân & Dựng Cảnh YouTube Chuyên Nghiệp

Khi người dùng chọn preset **YouTube Giữ Chân (`youtube_pro`)** hoặc muốn video cuốn hút hơn theo chuẩn YouTube hiện đại (tối ưu giữ chân người xem bằng Quota Gói), hãy áp dụng đúng 4 bộ quy chuẩn sau:

---

## 1. Luật Hook 15 giây đầu (Không chào hỏi sáo rỗng)
- **Cấm mở đầu kiểu:** *"Xin chào các bạn, hôm nay chúng ta sẽ tìm hiểu về…"*, *"Trong video này mình sẽ chia sẻ…"*.
- **Vào thẳng vấn đề/nghịch lý trong 3 giây đầu** (≤ 35–40 từ trước câu hỏi mở):
  1. **Gạch bỏ niềm tin cũ (`strike-replace`)**: *"Đa số mọi người nghĩ… Nhưng thực tế hoàn toàn ngược lại."*
  2. **Nghịch lý con số (`versus-bars` / `data-story`)**: Đưa 2 con số đối lập ngay cảnh 1 hoặc 2.
  3. **Mở câu hỏi treo (Open Loop)**: Đặt câu hỏi lớn ở đầu và trả lời dần qua từng hồi.

---

## 2. Cấu trúc giữ chân từng phân cảnh
- **Nối cảnh bằng `nhưng` / `vì vậy` / `tuy nhiên`** — tuyệt đối tránh kể lể liệt kê *"và sau đó… rồi tiếp theo…"*.
- **Câu hỏi giữ nhịp mỗi ~30 giây:** Chèn 1 câu hỏi trực diện cho người xem (`"Bạn có để ý điểm này không?"`, `"Nếu đổi ngược lại thì sao?"`) trước khi sang cảnh mới.
- **Một ý chính mỗi cảnh:** 1 cảnh chỉ minh họa đúng **1 luận điểm**, có ví dụ hoặc số liệu thực tế đi kèm (không nói chung chung).
- **Nhịp văn nói tự nhiên:** Câu ngắn 3–7 từ xen câu giải thích ≤ 26 từ, dùng `—` hoặc `…` ở chỗ ngắt hồi hộp, **không** viết tắt, **không** chèn thẻ `[nghỉ]`.

---

## 3. Phối 5 Shot Kinds động (Không lặp 1 mẫu 2 cảnh liền)

| Mẫu (`template`) | Dùng cho cảnh nào? | Cách điền dữ liệu chuẩn |
| :--- | :--- | :--- |
| **`strike-replace`** | Phá bỏ hiểu lầm cũ → Đưa sự thật mới (cực hợp Cảnh 1 Hook) | `leftLabel`: Nhãn chủ đề<br>`points[0]`: Hiểu lầm cũ bị gạch đỏ<br>`points[1]`: Sự thật mới cốt lõi<br>`points[2]`: Ý chốt (tùy chọn) |
| **`step-roadmap`** | Lộ trình 3–4 chặng từ đầu đến cuối | `points`: 3–4 bước ngắn ≤ 38 ký tự |
| **`versus-bars`** | So sánh 2 phương án / trước–sau có số liệu | `leftLabel` / `rightLabel`: Tên 2 vế<br>`points[0]` & `points[1]`: 2 vế kèm con số<br>`points[2]`: Kết luận (tùy chọn) |
| **`metric-gauge`** | Đánh giá mức độ, điểm rơi quan trọng | `title`: Tên chỉ số/kết luận<br>`points`: 2–3 ý giải thích thước đo |
| **`chat-mockup`** | Minh họa câu lệnh AI / hội thoại hỏi–đáp | `leftLabel`: Tên cửa sổ chat<br>`points[0]`: Lệnh người dùng<br>`points[1]`: Kết quả AI<br>`points[2]`: Điểm chốt |

- Phối xen kẽ thêm `broll-cinema` (cảnh quay B-Roll toàn khung có Ken Burns mượt, thay ảnh 1 chạm), `screen-spotlight` (khung minh họa/màn hình có hộp zoom tiêu điểm), `svg-flowchart`, `documentary-stage`, `split-compare`, `quote-cinema` cho đa dạng.
- **Đạo diễn máy quay & Nhấn mạnh (HyperFrames + Edit Kit):**
  - `cameraMove`: `auto` (tự động đảo góc giữa các cảnh), `push_in` (đẩy vào chậm), `pull_out` (lùi ra mở rộng), `punch_in` (phóng nhấn đúng nhịp điểm rơi), `pan_left`, `pan_right`, `dutch_tilt` (nghiêng góc kịch tính), `static`.
  - `emphasisMode`: `spotlight` (tô sáng thẻ đang đọc), `punch_zoom` (phóng to thẻ điểm rơi), `marker_highlight` (tô bút dạ quang vàng `==cụm từ==` trên `title`/`points`), `dim_focus` (làm mờ phần còn lại).
  - `imageFit`: `stage` (hiển thị làm hình chính) hoặc `bg` (phủ làm ảnh nền mờ toàn cảnh).
  - `transition`: `auto` hoặc chọn 13 kiểu chuyển cảnh mượt (`zoomin`, `smoothleft`, `smoothright`, `smoothup`, `fadeblack`, `dissolve`, `circleopen`, `radial`, `horzopen`…) kèm **Whoosh SFX** khi bật âm thanh chuyển cảnh.
- **Màu sắc:** Cấm tuyệt đối màu tím/violet.
- **Khớp 1–1 Voice–Visual:** Thứ tự câu nói trong `script` phải đi đúng thứ tự `points[0] → points[1] → points[2]` kèm từ khóa neo trùng khớp.

---

## 4. Tự kiểm tra trước khi gọi `save_lesson_package`
1. Cảnh 1 có vào thẳng vấn đề/nghịch lý mà không chào hỏi dài dòng?
2. Có mẫu nào bị lặp 2 cảnh liên tiếp không?
3. Lời thoại có từ viết tắt (`NCKH`, `AI`, `KPI` viết liền không dấu/khó đọc) hoặc câu > 28 từ không?
4. Đã gọi `save_lesson_package` rồi gọi ngay `open_studio` chưa?
