---
name: giong-doc-va-nhac
description: Chọn và đồng bộ 1 giọng đọc duy nhất cho toàn bộ phân cảnh (Giọng Diễn Xuất AI Gemini 2.5, 12 giọng AI miễn phí, nhân bản từ mẫu 5–30s, bản thu cả bài, máy nhắc chữ -14 LUFS), điều chỉnh nhấn câu trên Timeline A1 và nhạc nền tự hạ âm 0–100%.
---

# Bước 6: Giọng đọc & Nhạc nền (`giong-doc-va-nhac`)

Kỹ năng xử lý âm thanh chuẩn phòng thu (`48kHz`, `-13` đến `-14 LUFS`) và bảo đảm đồng nhất giọng đọc xuyên suốt video.

## 5 chế độ giọng đọc
1. **Giọng Diễn Xuất AI (`gemini_tts`)**: Dùng Gemini 2.5 Native Audio TTS với 6 chất giọng diễn viên (`Orus`, `Charon`, `Fenrir`, `Puck`, `Aoede`, `Kore`), **3 vùng miền Bắc / Nam / Trung (`geminiAccent`: `north`, `south`, `central`)** và 6 phong cách đạo diễn dẫn đầu bởi `history_cinema` (*Toàn Bộ Lịch Sử*). Tự động ngắt nghỉ hồi hộp, lấy hơi và nhấn từ khóa qua `autoShapeVietnameseProsody`, hỗ trợ điều chỉnh từng câu trên thanh Timeline `A1` thông qua `prosodyOverrides`.
2. **Giọng AI Miễn Phí (`edge_free`)**: 12 phong cách tiếng Việt (giọng miền Bắc từ 2 giọng gốc `NamMinhNeural` & `HoaiMyNeural`) kết hợp `autoShapeVietnameseProsody` và mốc thời gian từng từ (`WordBoundary`) để chạy phụ đề karaoke chuẩn xác, không méo cao độ.
3. **Nhân bản Giọng Của Tôi (`vieneu_local` / `hf_clone`)**: Chỉ cần tải mẫu giọng ngắn `5–30 giây` (hoặc thu mẫu 10s), hệ thống tự động nhận diện và giữ đúng chất giọng vùng miền (Bắc / Trung / Nam) của bạn để đọc toàn bộ các cảnh.
4. **Bản thu đã đọc sẵn cả bài (`real_voice`)**: Gọi `import_real_voice(audio_path, mode="full")` để lọc ồn `-14 LUFS` và chia khớp vào từng cảnh theo khoảng lặng.
5. **Thu riêng từng phân cảnh (`scene_record`)**: Dùng **Máy nhắc chữ phòng thu** thu từng cảnh và gắn qua `import_real_voice(audio_path, mode="scene", slide_number)`.

## Quy tắc đồng bộ, Timeline A1 & hòa âm
- **Khóa đồng bộ toàn bài (`lockSingleVoice`)**: Mọi thao tác nghe thử (`▶ Phát`, `🔊 Nghe cảnh`) và xuất MP4 đều dùng chung 1 giọng và 1 bản nhạc nền đã chọn — không bị lẫn giọng thu lẻ cũ.
- **Điều chỉnh nhấn câu trên Timeline `A1` (`prosodyOverrides`)**: Có thể chọn trực tiếp từng câu trong cảnh trên thanh `A1` để đặt sắc thái nhấn và độ nghỉ mà không cần viết lại kịch bản.
- **Nhạc nền tự hạ âm (`mixBgmAutoDuck`, `bgmVolume`)**: 5 preset nhạc nền tích hợp hoặc file nhạc riêng của người dùng, tùy chỉnh âm lượng `0–100%`, nghe thử riêng qua `app_preview_bgm` và tự nén nhẹ khi có tiếng nói.
- Gọi `list_voices()` để kiểm tra danh sách mẫu giọng và cấu hình hiện tại.
