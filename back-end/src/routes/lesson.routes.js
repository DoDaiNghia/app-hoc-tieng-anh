const express = require('express');
const router = express.Router();
const lessonController = require('../controllers/lesson.controller');
const authMiddleware = require('../middleware/authMiddleware');

// Middleware để kiểm tra authentication cho tất cả routes
router.use(authMiddleware.protect);

// Lấy danh sách tất cả bài học (không có thông tin tiến trình)
router.get('/all', lessonController.getAllLessons);

// Lấy danh sách bài học có thông tin tiến trình của người dùng
router.get('/', lessonController.getLessons);

// Lấy chi tiết bài học
router.get('/:lessonId', lessonController.getLessonDetail);

// Cập nhật tiến trình học
router.post('/:lessonId/progress', lessonController.updateProgress);

module.exports = router; 