---
name: doc-tai-lieu
description: Đọc và làm sạch dữ liệu từ PowerPoint (.pptx, .ppt), Word (.docx, .doc), PDF, Markdown — trích xuất ý chính, ghi chú giảng viên và loại bỏ slide rác.
---

# Bước 1: Đọc & Lọc Tài liệu (`doc-tai-lieu`)

Kỹ năng tiếp nhận tài liệu đầu vào và chuẩn hóa dữ liệu sạch trước khi lên kịch bản Video Essay.

## Công cụ sử dụng
- `read_document(path)` — Đọc file `.pptx`, `.ppt`, `.docx`, `.doc`, `.pdf`, `.txt`, `.md` thuần Node.js (không cần cài Office).
- `get_project()` — Đọc nhanh nội dung gốc (`sourceText`) và bản nháp hiện có khi người dùng tải file trực tiếp trên Studio.

## Quy chuẩn làm sạch dữ liệu
1. **Giữ trọn kiến thức cốt lõi**: Trích xuất đủ luận điểm, số liệu, ví dụ thực tế, ghi chú diễn giả (`Notes`) và ảnh nhúng (`imagePath`).
2. **Loại bỏ slide rác & lặp**:
   - Bỏ qua slide bìa chỉ chứa tên trường, tên giảng viên, đường link website.
   - Bỏ qua slide mục lục (`"NỘI DUNG"`, `"MỤC LỤC"`, `"AGENDA"`).
   - Xóa tiêu đề lặp lại ở đầu mỗi trang (running header).
3. **Chuẩn hóa văn bản tiếng Việt**: Chuẩn Unicode NFC, sửa lỗi ngắt dòng giữa câu và gom các slide vụn rời rạc thành từng nhóm chủ đề logic để chuyển sang bước `len-kich-ban`.
