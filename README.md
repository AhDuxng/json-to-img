# 📥 Image Downloader - Node.js Script

Script Node.js đơn giản để tải ảnh từ danh sách URL trong file JSON.

## ✨ Tính năng

- ✅ Đọc danh sách URL từ file JSON
- ✅ Tải ảnh tuần tự (tránh lỗi 429 - Too Many Requests)
- ✅ Tự động tạo thư mục lưu ảnh
- ✅ Tự động phát hiện extension ảnh (.jpg, .png, .webp...)
- ✅ Xử lý redirect (301/302)
- ✅ Xử lý lỗi cơ bản (URL không hợp lệ, request lỗi)
- ✅ Hiển thị tiến trình tải (x/total)
- ✅ Báo cáo kết quả chi tiết
- ✅ Không cần cài đặt thư viện ngoài (chỉ dùng built-in modules)

## 📋 Yêu cầu

- Node.js >= 12.x

## 🚀 Cách sử dụng

### Bước 1: Tạo file JSON chứa danh sách URL

Tạo file `images.json` với cấu trúc:

```json
{
  "images": [
    "https://example.com/image1.jpg",
    "https://example.com/image2.png",
    "https://example.com/image3.webp"
  ]
}
```

### Bước 2: Chạy script

```bash
node download.js
```

### Bước 3: Kiểm tra kết quả

Các file ảnh sẽ được lưu trong thư mục `./images/`

## 📁 Cấu trúc thư mục

```
.
├── download.js      # Script chính
├── images.json      # File JSON chứa danh sách URL
├── images/          # Thư mục chứa ảnh đã tải (tự động tạo)
└── README.md        # File hướng dẫn này
```

## ⚙️ Tùy chỉnh

Mở file `download.js` và sửa phần `CONFIG`:

```javascript
const CONFIG = {
  jsonFile: 'images.json',      // Đường dẫn file JSON đầu vào
  outputDir: './images',         // Thư mục lưu ảnh
  timeout: 30000                 // Timeout cho mỗi request (ms)
};
```

## 📊 Ví dụ output

```
🚀 Bắt đầu tải ảnh...

📊 Tổng số ảnh cần tải: 3

📁 Đã tạo thư mục: ./images

[1/3] Đang tải: https://example.com/image1.jpg
   ✅ Đã lưu: image1_1234567890.jpg (152.5 KB)

[2/3] Đang tải: https://example.com/image2.png
   ✅ Đã lưu: image2_1234567891.png (89.3 KB)

[3/3] Đang tải: https://example.com/image3.webp
   ✅ Đã lưu: image3_1234567892.webp (45.2 KB)

==================================================
📈 KẾT QUẢ:
   ✅ Thành công: 3/3
   ❌ Thất bại:   0/3
   📁 Thư mục:    E:\web-data\images
==================================================
```

## 🔧 Xử lý lỗi

Script tự động xử lý các lỗi phổ biến:

- **URL không hợp lệ**: Bỏ qua và tiếp tục
- **Request lỗi (404, 500...)**: Log lỗi và tiếp tục
- **Timeout**: Tự động hủy sau 30 giây
- **Redirect (301/302)**: Tự động theo dõi redirect
- **File ảnh rỗng**: Tự động xóa và báo lỗi

## 💡 Lưu ý

- Script tải **tuần tự** (không song song) để tránh bị chặn bởi server
- Mỗi request có delay 500ms
- Tên file được thêm timestamp để tránh trùng lặp
- Chỉ hỗ trợ HTTP và HTTPS

## 📝 License

MIT

---

**Tác giả**: Backend Developer chuyên Node.js  
**Phiên bản**: 1.0.0
