const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const chatRoutes = require('./routes/chatRoutes');
const lessonRoutes = require('./routes/lessonRoutes');
const userRoutes = require('./routes/user.routes');

// Cấu hình môi trường
const PORT = 5001;
const MONGODB_URI = 'mongodb://localhost:27017/elearning';
const JWT_SECRET = 'your_jwt_secret_key';

// Xuất biến môi trường ra global
process.env.PORT = PORT;
process.env.MONGODB_URI = MONGODB_URI;
process.env.JWT_SECRET = JWT_SECRET;

// Kiểm tra biến môi trường
console.log('PORT:', process.env.PORT);
console.log('MONGODB_URI:', process.env.MONGODB_URI);
console.log('JWT_SECRET:', process.env.JWT_SECRET ? 'Đã cấu hình' : 'Chưa cấu hình');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Connect to MongoDB
connectDB();

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/lessons', lessonRoutes);
app.use('/api/user', userRoutes);

app.get('/', (req, res) => {
  res.send('API is running...');
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).send('Something broke!');
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});