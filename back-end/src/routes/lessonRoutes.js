const express = require('express');
const router = express.Router();
const { 
  getAllLessons, 
  getLessonById, 
  createLesson,
  updateLesson,
  deleteLesson,
  getUserProgress,
  updateUserProgress,
  getAllCategories,
  createCategory,
  updateCategory,
  deleteCategory
} = require('../controllers/lessonController');
const { protect } = require('../middleware/authMiddleware');

// Bảo vệ tất cả các route với middleware protect
router.use(protect);

// Route bài học
router.get('/', getAllLessons);
router.get('/:id', getLessonById);
router.post('/', createLesson);
router.put('/:id', updateLesson);
router.delete('/:id', deleteLesson);

// Route tiến độ người dùng
router.get('/progress/:lessonId', getUserProgress);
router.post('/progress/:lessonId', updateUserProgress);
router.post('/:lessonId/progress', async (req, res) => {
  try {
    const userId = req.user._id;
    const lessonId = req.params.lessonId;
    const { progress, completedWords, totalWords, correctAnswers, completedQuiz } = req.body;
    
    console.log('POST /:lessonId/progress request received:', {
      userId, lessonId, body: req.body
    });
    
    // Tìm UserProgress hiện có
    let userProgress = await require('../models/UserProgress').findOne({ userId, lessonId });
    
    if (!userProgress) {
      // Nếu chưa có, tạo mới
      userProgress = new (require('../models/UserProgress'))({
        userId,
        lessonId,
        progress: progress || 0,
        completedWords: completedWords || 0,
        totalWords: totalWords || 0,
        vocabularyProgress: []
      });
    } else {
      // Đảm bảo vocabularyProgress tồn tại
      if (!userProgress.vocabularyProgress) {
        userProgress.vocabularyProgress = [];
      }
      
      // Cập nhật tổng tiến độ
      userProgress.progress = progress || userProgress.progress;
      userProgress.completedWords = completedWords || userProgress.completedWords;
      userProgress.totalWords = totalWords || userProgress.totalWords;
      
      // Cập nhật thêm thông tin quiz nếu có
      if (correctAnswers !== undefined) userProgress.correctAnswers = correctAnswers;
      if (completedQuiz !== undefined) userProgress.completedQuiz = completedQuiz;
    }
    
    // Cập nhật thời gian
    userProgress.lastUpdated = Date.now();
    
    await userProgress.save();
    
    res.json({
      success: true,
      message: 'Cập nhật tổng tiến độ bài học thành công',
      data: userProgress
    });
  } catch (error) {
    console.error('Lỗi cập nhật tổng tiến độ bài học:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi cập nhật tổng tiến độ bài học',
      error: error.message
    });
  }
});

router.put('/:lessonId/progress', async (req, res) => {
  try {
    const userId = req.user._id;
    const lessonId = req.params.lessonId;
    const { progress, completedWords, totalWords } = req.body;
    
    console.log('PUT /:lessonId/progress request received:', {
      userId, lessonId, body: req.body
    });
    
    // Tìm UserProgress hiện có
    let userProgress = await require('../models/UserProgress').findOne({ userId, lessonId });
    
    if (!userProgress) {
      // Nếu chưa có, tạo mới
      userProgress = new (require('../models/UserProgress'))({
        userId,
        lessonId,
        progress: progress || 0,
        completedWords: completedWords || 0,
        totalWords: totalWords || 0,
        vocabularyProgress: []
      });
    } else {
      // Đảm bảo vocabularyProgress tồn tại
      if (!userProgress.vocabularyProgress) {
        userProgress.vocabularyProgress = [];
      }
      
      // Cập nhật tổng tiến độ
      userProgress.progress = progress || userProgress.progress;
      userProgress.completedWords = completedWords || userProgress.completedWords;
      userProgress.totalWords = totalWords || userProgress.totalWords;
    }
    
    await userProgress.save();
    
    res.json({
      success: true,
      message: 'Cập nhật tổng tiến độ bài học thành công',
      data: userProgress
    });
  } catch (error) {
    console.error('Lỗi cập nhật tổng tiến độ bài học:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi cập nhật tổng tiến độ bài học',
      error: error.message
    });
  }
});

// Route danh mục
router.get('/categories/all', getAllCategories);
router.post('/categories', createCategory);
router.put('/categories/:id', updateCategory);
router.delete('/categories/:id', deleteCategory);

module.exports = router; 