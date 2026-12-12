---
name: phong-cach-toan-bo-lich-su
description: Đóng gói trọn bộ phong cách dựng Video Tài Liệu & Kể Chuyện kiểu "Toàn Bộ Lịch Sử" (giấy nhăn xám #E3E5E7, chữ in hoa đậm tô bút dạ quang vàng #F5C518, thanh cảnh báo đỏ #D44B3E chạy ngang, dải giấy kem trích dẫn, ảnh tư liệu đen trắng dán băng dính và bản đồ mực đen-đỏ-vàng). Kích hoạt khi người dùng chọn chuẩn Toàn Bộ Lịch Sử hoặc yêu cầu dựng video theo phong cách này.
---

# Kỹ năng 8: Phong Cách Toàn Bộ Lịch Sử (`paper_dossier`)

Khi người dùng chọn preset **Toàn Bộ Lịch Sử** (`visualTheme: "paper_dossier"`) hoặc yêu cầu dựng video theo phong cách kênh *Toàn Bộ Lịch Sử* (giấy nhăn, bút dạ quang vàng, thanh đỏ nhấn sự thật, nhịp cắt nhanh 5–12 từ/khung), hãy tuân thủ **100% bộ quy chuẩn** dưới đây.

---

## 1. Bảng màu & Chất liệu bắt buộc (Cấm tuyệt đối màu tím/violet)
- **Nền giấy nhăn xám lạnh:** `#E3E5E7` / `#D6D8DC` (tự động áp dụng khi dùng `visualTheme: "paper_dossier"` và các mẫu `paper-*`).
- **Mực chữ chính & Thẻ ngữ cảnh:** Đen than `#141517` / `#111214` (chữ trên thẻ đen dùng trắng `#FFFFFF`, giãn chữ rộng `letter-spacing: 2–3px`).
- **Bút dạ quang nhấn từ khóa:** Vàng nghệ `#F5C518` (đánh dấu trong `title` hoặc câu trích dẫn bằng cú pháp **`==từ khóa cần tô vàng==`**, ví dụ: `~==635.000== TẤN BOM`). Nếu không đánh dấu `==...==`, hệ thống tự tô vàng con số lớn nhất hoặc 2 từ cuối.
- **Thanh sự thật / Cảnh báo:** Đỏ gạch `#D44B3E`, chữ trắng in hoa chạy ngang từ trái sang phải (`wipe-in`).
- **Dải giấy trích dẫn & Băng dính:** Giấy kem `#F4EFE6`, băng dính be mờ `#C8BEA8`.

---

## 2. 4 Mẫu phân cảnh chuẩn (Phối xen kẽ liên tục, không lặp 1 mẫu quá 2 cảnh liền)

| Mẫu (`template`) | Khi nào dùng? | Cách gán trường dữ liệu chuẩn |
| :--- | :--- | :--- |
| **`paper-story-sequence`** *(Khuyên dùng mặc định)* | Tự chuyển **2–3 khung tối giản nối tiếp** trong 1 cảnh (Chữ lớn tô vàng → Dải giấy kem / Ảnh Polaroid dán băng dính → Chốt câu hỏi) trên nền giấy nhăn 3D | • `leftLabel`: Nhãn đen 2–4 từ (`CHƯƠNG 01`, `CẢ CUỘC CHIẾN`)<br>• `title`: Câu chính 3–6 từ có `==cụm từ==` tô vàng (`~==635.000== TẤN BOM`)<br>• `points[0]`: Thanh đỏ nhịp 1 (`HƠN 32.000 TẤN BOM NAPAN`)<br>• `points[1]`: Nhịp 2 (dải giấy kem hoặc nhãn ảnh `imagePath`)<br>• `points[2]`: Nhịp 3 (câu hỏi / chốt ý) |
| **`paper-stat-callout`** | Cảnh số liệu gây sốc, mốc thời gian, câu hỏi mở hoặc chốt luận điểm | • `leftLabel`: Nhãn đen ngữ cảnh 2–4 từ (`CẢ CUỘC CHIẾN`, `BƯỚC 01 · XÁC ĐỊNH`)<br>• `title`: Câu chính 3–6 từ, có `==cụm từ==` tô vàng (`~==635.000== TẤN BOM`)<br>• `points[0]`: Thanh đỏ chạy ngang (`HƠN 32.000 TẤN BOM NAPAN`)<br>• `points[1]`: Thẻ đen chốt ý dưới cùng (`PHẦN LỚN XUỐNG MIỀN BẮC`) |
| **`paper-monochrome-map`** | Cảnh bản đồ địa lý, chiến tuyến, quy trình nhiều bước, so sánh tương quan | • `leftLabel`: Nhãn đen trên đầu (`HƠN 20 QUỐC GIA`, `BẢN ĐỒ BẢY BƯỚC`)<br>• `svgVisual`: `<svg viewBox="0 0 800 450">` vẽ trên nền sáng `#F4F5F6`, **chỉ dùng** mực đen `#141517`, đỏ `#D44B3E`, vàng `#F5C518` (`data-draw="1"`, `data-step="0..2"`)<br>• `points`: 2–3 ý ngắn ≤ 40 ký tự đi kèm bên phải |
| **`paper-quote-strip`** | Lời nói nhân vật lịch sử, định nghĩa cốt lõi, nhận định đắt giá | • `leftLabel`: Tên người nói / Nguồn (`CHỈ HUY CHARLES SMITH`)<br>• `points[0]`: Câu nói ngắn ≤ 12 từ, có `==cụm từ==` tô vàng<br>• `points[1]`: Thanh đỏ bối cảnh phía dưới (tùy chọn)<br>• `points[2]`: Thẻ đen kết (tùy chọn) |
| **`paper-archival-photo`** | Cảnh có ảnh minh họa / ảnh tư liệu lịch sử (`imagePath`) | • Tự động chuyển ảnh sang đen trắng tương phản cao viền Polaroid dán băng dính 2 góc<br>• `leftLabel`: Mốc năm / Địa danh<br>• `title`: 3–6 từ có `==cụm từ==` tô vàng<br>• `points[0]`: Thanh đỏ sự thật |

---

## 3. Luật tối giản chữ & Đồng bộ lời thoại (Voice–Visual Beat Sync)
1. **Trên màn hình chỉ giữ 5–12 từ đắt giá** — tuyệt đối không nhồi đoạn văn dài lên nền giấy.
2. **Lời thoại (`script`)** viết theo nhịp kể chuyện tài liệu *Toàn Bộ Lịch Sử*:
   - Câu ngắn 3–7 từ xen câu giải thích ≤ 26 từ (`"Và kết quả thì sao? Hãy nhìn vào con số."`).
   - Dùng `…` hoặc `—` tại điểm ngắt hồi hộp, **không** viết tắt (`NCKH`, `VN`, `USD` phải đọc thành chữ hoặc viết rõ), **không** chèn thẻ `[nghỉ]`.
   - Trình tự câu nói đi khớp 1–1 với `title` (step 0) → `points[0]` thanh đỏ (step 1) → `points[1]` thẻ đen chốt (step 2) để hiệu ứng chạy ngang & tô vàng khớp từng nhịp giọng.

---

## 4. Cấu hình Giọng & Nhạc đi kèm
- **Khuyên dùng:** `visualTheme: "paper_dossier"`, `subtitleStyle: "cinema"`, `aspectRatio: "16:9"`, `renderMode: "smart"`.
- **Giọng đọc:** `gemini_tts` (`Orus`, style `history_cinema`, miền `north`) hoặc **12 Giọng Miễn Phí → `lich_su_tram`** (không giới hạn lượt).
- **Nhạc nền:** `cinematic_history` ở mức **40–45%** (tự hạ âm khi có tiếng nói).

---

## 5. Mẫu JSON chuẩn khi gọi `save_lesson_package`
```json
{
  "title": "Tiêu Đề Tài Liệu",
  "visualTheme": "paper_dossier",
  "aspectRatio": "16:9",
  "subtitleStyle": "cinema",
  "renderMode": "smart",
  "scenes": [
    {
      "number": 1,
      "template": "paper-stat-callout",
      "leftLabel": "CẢ CUỘC CHIẾN",
      "title": "~==635.000== TẤN BOM",
      "points": [
        "HƠN 32.000 TẤN BOM NAPAN",
        "PHẦN LỚN XUỐNG MIỀN BẮC"
      ],
      "script": "Trong cả cuộc chiến, tổng lượng bom trút xuống lên tới khoảng sáu trăm ba mươi lăm nghìn tấn… Trong đó có hơn ba mươi hai nghìn tấn bom napan — phần lớn rơi xuống miền Bắc."
    }
  ]
}
```
