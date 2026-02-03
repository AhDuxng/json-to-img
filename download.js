const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');
const { URL } = require('url');

// CẤU HÌNH
const CONFIG = {
    jsonFile: 'image-urls-2.json',      // File JSON đầu vào
    outputDir: './images',         // Thư mục lưu ảnh
    timeout: 30000                 // Timeout cho mỗi request (30s)
};

// HÀM ĐỌC FILE JSON
function readJsonFile(filePath) {
    try {
        const data = fs.readFileSync(filePath, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error(`❌ Lỗi đọc file JSON: ${error.message}`);
        process.exit(1);
    }
}

// HÀM TẠO THƯ MỤC NẾU CHƯA TỒN TẠI
function ensureDirectoryExists(dir) {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
        console.log(`📁 Đã tạo thư mục: ${dir}`);
    }
}

// HÀM LẤY TÊN FILE TỪ URL
function getFileNameFromUrl(url) {
    try {
        const urlObj = new URL(url);
        const pathname = urlObj.pathname;

        // Lấy phần cuối của path
        let fileName = path.basename(pathname);

        // Nếu không có extension, thử lấy từ query params
        if (!path.extname(fileName)) {
            fileName += '.jpg'; // Default extension
        }

        // Tạo tên file unique bằng timestamp nếu cần
        const timestamp = Date.now();
        const ext = path.extname(fileName);
        const name = path.basename(fileName, ext);

        return `${name}_${timestamp}${ext}`;
    } catch (error) {
        // Nếu URL không hợp lệ, tạo tên file random
        const timestamp = Date.now();
        return `image_${timestamp}.jpg`;
    }
}

// HÀM TẢI ẢNH TỪ URL
function downloadImage(url, outputPath) {
    return new Promise((resolve, reject) => {
        try {
            // Validate URL
            const urlObj = new URL(url);

            // Chọn http hoặc https dựa vào protocol
            const client = urlObj.protocol === 'https:' ? https : http;

            const request = client.get(url, { timeout: CONFIG.timeout }, (response) => {
                // Kiểm tra status code
                if (response.statusCode === 301 || response.statusCode === 302) {
                    // Xử lý redirect
                    const redirectUrl = response.headers.location;
                    console.log(`   ↪ Redirect tới: ${redirectUrl}`);
                    downloadImage(redirectUrl, outputPath)
                        .then(resolve)
                        .catch(reject);
                    return;
                }

                if (response.statusCode !== 200) {
                    reject(new Error(`HTTP ${response.statusCode}: ${response.statusMessage}`));
                    return;
                }

                // Tạo write stream để lưu file
                const fileStream = fs.createWriteStream(outputPath);

                // Pipe response vào file
                response.pipe(fileStream);

                fileStream.on('finish', () => {
                    fileStream.close();
                    resolve();
                });

                fileStream.on('error', (err) => {
                    fs.unlink(outputPath, () => { }); // Xóa file lỗi
                    reject(err);
                });
            });

            request.on('error', (err) => {
                reject(err);
            });

            request.on('timeout', () => {
                request.destroy();
                reject(new Error('Request timeout'));
            });

        } catch (error) {
            reject(error);
        }
    });
}

// HÀM DELAY (Để tải tuần tự, tránh spam)
function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}
// HÀM CHÍNH - TẢI TẤT CẢ ẢNH
async function downloadAllImages() {
    console.log('Bắt đầu tải ảnh...\n');

    // Đọc file JSON
    const jsonData = readJsonFile(CONFIG.jsonFile);

    // Kiểm tra cấu trúc JSON - hỗ trợ cả "images" và "urls"
    let urls = null;

    if (jsonData.urls && Array.isArray(jsonData.urls)) {
        urls = jsonData.urls;
    } else if (jsonData.images && Array.isArray(jsonData.images)) {
        urls = jsonData.images;
    } else {
        console.error('File JSON không đúng cấu trúc. Cần có trường "images" hoặc "urls" là một array.');
        process.exit(1);
    }
    const total = urls.length;

    if (total === 0) {
        console.log('⚠ Không có URL nào để tải.');
        return;
    }

    console.log(`Tổng số ảnh cần tải: ${total}\n`);

    // Tạo thư mục output
    ensureDirectoryExists(CONFIG.outputDir);

    // Bộ đếm
    let successCount = 0;
    let failCount = 0;

    // Tải từng ảnh tuần tự
    for (let i = 0; i < urls.length; i++) {
        const url = urls[i];
        const index = i + 1;

        console.log(`[${index}/${total}] Đang tải: ${url}`);

        try {
            // Validation URL cơ bản
            if (!url || typeof url !== 'string' || !url.startsWith('http')) {
                throw new Error('URL không hợp lệ');
            }

            // Tạo tên file và đường dẫn đầy đủ
            const fileName = getFileNameFromUrl(url);
            const outputPath = path.join(CONFIG.outputDir, fileName);

            // Tải ảnh
            await downloadImage(url, outputPath);

            // Kiểm tra file đã được tạo và có kích thước > 0
            const stats = fs.statSync(outputPath);
            if (stats.size === 0) {
                fs.unlinkSync(outputPath);
                throw new Error('File ảnh rỗng');
            }

            successCount++;
            console.log(`   ✅ Đã lưu: ${fileName} (${formatBytes(stats.size)})\n`);

        } catch (error) {
            failCount++;
            console.error(`   ❌ Lỗi: ${error.message}\n`);
        }

        // Delay 500ms giữa các request để tránh bị chặn
        if (index < total) {
            await delay(500);
        }
    }

    // Báo cáo kết quả
    console.log('='.repeat(50));
    console.log(' KẾT QUẢ:');
    console.log(`   ✅ Thành công: ${successCount}/${total}`);
    console.log(`   ❌ Thất bại:   ${failCount}/${total}`);
    console.log(`    Thư mục:    ${path.resolve(CONFIG.outputDir)}`);
    console.log('='.repeat(50));
}

// HÀM TIỆN ÍCH - Format bytes sang dạng dễ đọc
function formatBytes(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

// CHẠY CHƯƠNG TRÌNH
downloadAllImages().catch(error => {
    console.error(' Lỗi nghiêm trọng:', error.message);
    process.exit(1);
});
