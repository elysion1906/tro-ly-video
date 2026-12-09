# Cấu trúc thư mục `output/` — Thành phẩm đầu ra (Hệ thống & AI tạo ra)

Toàn bộ kết quả do **Trợ Lý Dựng Video (v3.0)** biên tập, minh họa và kết xuất được tách riêng khỏi `input/` và lưu vào các thư mục dưới đây:

| Thư mục | Chứa gì? | Tạo ở bước nào? |
| :--- | :--- | :--- |
| `01-kich-ban-he-thong/` | Kịch bản do hệ thống / AI tạo ra (`.ttai.json` + `.md`) | Khi dựng kịch bản / phân cảnh |
| `02-kich-ban-da-duyet/` | Kịch bản chính thức sau khi bấm **Duyệt kịch bản** (`*-da-duyet.ttai.json` + `.md`) | Khi duyệt kịch bản |
| `03-anh-va-svg-ai/` | Ảnh minh họa do AI sinh ra và sơ đồ SVG chuyển động xuất tự động theo từng cảnh (`canh-XX-so-do.svg`) | Khi AI sinh ảnh / xuất kịch bản |
| `04-video-xuat-ra/` | Video MP4 thành phẩm mặc định *(có thể đổi sang thư mục khác ngay trên Studio)* | Khi xuất video MP4 |
| `99-bo-nho-dem/` | Bộ nhớ đệm âm thanh (`audio-cache/`, `tts-cache/`) giúp nghe thử & xuất lại siêu nhanh | Tự động trong quá trình chạy |
