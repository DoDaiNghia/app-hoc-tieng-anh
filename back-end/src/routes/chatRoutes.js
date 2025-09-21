const express = require('express');
const router = express.Router();
const { getUserChats, getChatById, createChat, sendMessage, deleteChat } = require('../controllers/chatController');
const { protect } = require('../middleware/authMiddleware');

// Tất cả các routes đều được bảo vệ bởi middleware protect
router.use(protect);

// Lấy danh sách chat của user
router.get('/', getUserChats);

// Lấy chi tiết một chat
router.get('/:id', getChatById);

// Tạo chat mới
router.post('/', createChat);

// Gửi tin nhắn và nhận phản hồi từ AI
router.post('/:id/message', sendMessage);

// Xóa một chat
router.delete('/:id', deleteChat);

module.exports = router; 