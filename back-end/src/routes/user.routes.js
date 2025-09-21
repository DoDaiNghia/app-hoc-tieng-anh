const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const authMiddleware = require('../middleware/authMiddleware');

// Middleware để kiểm tra authentication cho tất cả routes
router.use(authMiddleware.protect);

// Lấy thông tin người dùng hiện tại
router.get('/profile', userController.getUserProfile);

// Cập nhật thông tin người dùng
router.put('/profile', userController.updateUserProfile);

// Cập nhật mật khẩu
router.put('/password', userController.updatePassword);

// Lấy thống kê người dùng
router.get('/stats', userController.getUserStats);

// Lấy danh sách từ vựng đã học
router.get('/learned-vocabulary', userController.getLearnedVocabulary);

module.exports = router; 