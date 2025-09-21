# E-Learning App

Ứng dụng học tiếng Anh với React Native frontend và Node.js backend.

## Cấu trúc dự án

```
ELearning-fixed/
├── back-end/          # Backend Node.js
│   ├── src/
│   │   ├── config/    # Cấu hình database và AI
│   │   ├── controllers/ # Controllers xử lý API
│   │   ├── models/    # Models MongoDB
│   │   ├── routes/    # API routes
│   │   └── middleware/ # Middleware xác thực
│   └── package.json
├── front-end/         # Frontend React Native
│   ├── screens/       # Các màn hình ứng dụng
│   ├── components/    # Components tái sử dụng
│   ├── contexts/      # Context API
│   └── assets/        # Hình ảnh và tài nguyên
└── BaoCao_DoAn_ELearning.md
```

## Cài đặt

### Backend
```bash
cd back-end
npm install
cp env.example .env
# Cấu hình các biến môi trường trong .env
npm start
```

### Frontend
```bash
cd front-end
npm install
npx expo start
```

## Cấu hình môi trường

Tạo file `.env` trong thư mục `back-end` với nội dung:

```
MONGODB_URI=mongodb://localhost:27017/elearning
JWT_SECRET=your-jwt-secret-key-here
OPENAI_API_KEY=your-openai-api-key-here
PORT=5000
NODE_ENV=development
```

## Tính năng

- Đăng nhập/Đăng ký người dùng
- Học từ vựng tiếng Anh
- Chat với AI để luyện tập
- Theo dõi tiến độ học tập
- Giao diện thân thiện với người dùng

## Công nghệ sử dụng

- **Frontend**: React Native, Expo
- **Backend**: Node.js, Express.js
- **Database**: MongoDB
- **AI**: OpenAI API
- **Authentication**: JWT
