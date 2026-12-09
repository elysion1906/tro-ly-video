---
name: duyet-va-chinh-sua
description: Rà soát chéo toàn bộ phân cảnh, lời thoại và minh họa trước khi lồng tiếng; hỗ trợ tinh chỉnh nhanh từng cảnh theo góp ý người dùng trước khi bấm Duyệt.
---

# Bước 5: Duyệt & Tinh chỉnh Kịch bản (`duyet-va-chinh-sua`)

Kỹ năng kiểm tra chất lượng tổng thể để người dùng chỉ cần xem qua và bấm duyệt, không phải sửa tay lặt vặt nhiều.

## Quy trình rà soát (`get_project`)
Gọi `get_project()` đọc lại toàn bộ `scenes` và đối chiếu với `sourceText` theo 5 tiêu chí bắt buộc:
1. **Độ chính xác nội dung**: Bám sát kiến thức, số liệu, ví dụ trong tài liệu gốc (không bịa thông tin sai lệch).
2. **Sạch rác slide**: Không còn trang bìa tên trường/URL, mục lục `"NỘI DUNG"`, hay tiêu đề lặp đầu cảnh.
3. **Chất lượng lời thoại (`script`)**: Đọc trôi chảy như người thật nói, độ dài cân đối (45–75 từ/cảnh), không còn từ viết tắt hay thẻ `[nghỉ ...]`.
4. **Chất lượng thị giác**: Không lặp 1 mẫu đơn điệu suốt video, sơ đồ `svgVisual` rõ chữ không chồng chéo và không chứa màu tím.
5. **Khớp sửa đổi theo yêu cầu**: Khi người dùng yêu cầu sửa 1 cảnh hoặc đổi phong cách, dùng `update_slide(...)` (hoặc `save_lesson_package(...)` nếu sửa toàn bài) rồi gọi ngay `open_studio()` để người dùng kiểm tra lại và bấm **Duyệt kịch bản**.
