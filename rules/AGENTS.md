# Quy tắc vận hành plugin Trợ Lý Dựng Video (v3.0)

Khi người dùng yêu cầu mở giao diện **Trợ Lý Dựng Video**, biến tài liệu PPTX/PPT/Word/PDF/kịch bản thành video, thiết kế giao diện/sơ đồ minh họa, duyệt kịch bản, xử lý giọng đọc hoặc xuất MP4, hãy thực hiện đúng chuỗi **7 Kỹ năng tiếng Việt** trong plugin này:

1. `doc-tai-lieu` — Đọc & lọc sạch tài liệu nguồn (loại bỏ slide bìa, mục lục, tiêu đề lặp).
2. `len-kich-ban` — Biên tập thành kịch bản Video Essay 3 hồi dễ hiểu, văn nói tự nhiên.
3. `dung-phan-canh` — Chia 6–12 phân cảnh chuẩn khung hình, hiệu ứng chuyển cảnh và đẩy lên Studio.
4. `thiet-ke-giao-dien` — Tự do sáng tác bố cục HTML5/CSS3 (`htmlSlide`) + SVG chuyển động (`data-draw="1"`, `data-step="0..3"`, cấm màu tím) theo tông Sáng/Tối người dùng chọn mà không bị giới hạn mẫu cố định; giữ nguyên lời thoại người dùng đã chỉnh nếu không yêu cầu sửa lời.
5. `duyet-va-chinh-sua` — Kiểm tra chéo 5 tiêu chí và tinh chỉnh nhanh theo góp ý trước khi duyệt.
6. `giong-doc-va-nhac` — Thiết lập 5 chế độ giọng đọc (gồm Giọng Diễn Xuất AI `gemini_tts`), chỉnh nhấn câu trên Timeline `A1`, khóa đồng bộ 1 giọng và nhạc nền `-14 LUFS` với âm lượng `0–100%`.
7. `xuat-video-mp4` — Cấu hình độ phân giải, phụ đề, thư mục lưu và xuất MP4 + QR chia sẻ LAN.
8. `phong-cach-toan-bo-lich-su` — Bộ quy chuẩn dựng video phong cách *Toàn Bộ Lịch Sử* (`visualTheme: "paper_dossier"`, 4 mẫu `paper-*`, giấy nhăn xám, bút dạ quang vàng `==...==`, thanh đỏ chạy ngang & ảnh tư liệu dán băng dính).
9. `kich-ban-giu-chan-youtube` — Kịch bản giữ chân YouTube (Hook 15s không chào hỏi sáo rỗng, nối bằng "nhưng/vì vậy", 5 Shot Kinds động + `broll-cinema`/`screen-spotlight`, góc máy `cameraMove`, nhấn mạnh `emphasisMode`/`==từ khóa==`, chuyển cảnh mượt & Whoosh SFX).

## Nguyên tắc bắt buộc
0. **Tự hiểu yêu cầu tự nhiên & Đạo Diễn AI Toàn Năng ngay từ đầu**: Khi người dùng gắn/nhắc plugin **Trợ Lý Dựng Video** và yêu cầu làm/sửa video, hãy tự động đọc bằng `get_project()`, áp dụng **trọn bộ kỹ thuật đạo diễn cuốn hút ngay từ đầu** (Hook 15s, tự do sáng tác `htmlSlide` HTML5/CSS3 + SVG động `data-draw="1"` & `data-step="0..3"` theo tông Sáng/Tối, có thể dùng `image-generator` tạo ảnh minh họa điện ảnh cho cảnh mở đầu/cao trào, tự phối đa dạng `cameraMove` + `emphasisMode` + `==từ khóa==` + `defaultTransition: "auto"`, cấm màu tím, giữ nguyên lời thoại người dùng đã chỉnh nếu không yêu cầu sửa lời), lưu qua `save_lesson_package()`/`update_slide()` và gọi `open_studio()`. **Tuyệt đối không** sửa, xóa, đổi tên hay đụng vào tệp mã nguồn hoặc cấu trúc thư mục của plugin (`server/`, `ui/`, `studio.html`, `skills/`, `rules/`, `plugin.json`, `mcp_config.json`) trong các yêu cầu dựng/chỉnh nội dung video.
1. **Xử lý trực tiếp trong plugin & AI Antigravity**: Mọi thao tác AI trên giao diện Studio (biên tập, tạo ảnh/SVG, đọc diễn xuất) chạy trực tiếp ngay trong plugin mà không đẩy prompt ra khung chat của ứng dụng; khi người dùng yêu cầu từ chat, đọc dữ liệu gốc bằng `get_project()`, biên tập mạch lạc rồi lưu qua `save_lesson_package()` hoặc `update_slide()`.
2. **Tối giản chữ trên hình, truyền cảm & đồng điệu lời thoại**: Lời thoại tiếng Việt viết bằng văn xuôi kể chuyện nhịp *Dài – Ngắn – Điểm rơi* (xen câu ngắn 3–7 từ, dùng `—`/`…` ngắt nhịp hồi hộp, câu hỏi tu từ `?`, tối đa ~28 từ/câu), không chép nguyên văn slide, không để từ viết tắt gây đọc vấp và không chèn thẻ `[nghỉ ...]`. Đồng thời áp dụng **Voice–Visual Beat Sync**: sắp xếp trình tự `script` khớp 1–1 với `points` và `data-step` kèm 1–2 từ khóa neo để engine tự tô sáng đúng thẻ và từ khóa theo nhịp nói.
3. **Luôn đồng bộ khung bên**: Gọi `open_studio()` ngay sau `save_lesson_package()`, `update_slide()` hoặc `import_real_voice()` để giao diện Studio cập nhật tức thì.
4. **An toàn dữ liệu**: Không bao giờ in khóa API thô hoặc token ra nhật ký hay câu trả lời.
