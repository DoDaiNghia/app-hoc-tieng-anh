# ELearner

Ứng dụng học ngôn ngữ với giao diện đẹp mắt và các tính năng học tập tương tác.

## Yêu cầu hệ thống

- Node.js (>= 14.0.0)
- npm hoặc yarn
- Expo CLI

## Cài đặt

1. Clone dự án:

```bash
git clone <repository-url>
cd ELearner
```

2. Cài đặt các dependencies:

```bash
npm install
# hoặc
yarn install
```

3. Tải các font:
   - Tất cả các font cần thiết đã được bao gồm trong thư mục `assets/fonts`.
   - Nếu font bị thiếu, bạn có thể tải các font từ Google Fonts hoặc các nguồn khác:
     - JustAnotherHand-Regular.ttf
     - JosephinSans-Regular.ttf
     - FFDin-Regular.ttf 
     - Futura-Regular.ttf
     - UniSans-Regular.ttf
     - DancingScript-Regular.ttf

4. Tạo các file hình ảnh cần thiết trong thư mục assets:
   - icon.png (kích thước 1024x1024)
   - splash.png (kích thước 1242x2436)
   - adaptive-icon.png (kích thước 1024x1024)
   - favicon.png (kích thước 48x48)

## Chạy ứng dụng

```bash
npm start
# hoặc
yarn start
```

Sau đó, bạn có thể:
- Nhấn `a` để chạy trên Android Emulator
- Nhấn `i` để chạy trên iOS Simulator
- Quét mã QR bằng ứng dụng Expo Go trên điện thoại

## Cấu trúc dự án

- `/assets` - Chứa fonts, hình ảnh và các tài nguyên khác
- `/components` - Các component tái sử dụng
- `/contexts` - React Contexts cho state management
- `/screens` - Các màn hình chính của ứng dụng

## Giấy phép

Xem file `LICENSE` để biết thêm chi tiết. 