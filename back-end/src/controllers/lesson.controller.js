const Lesson = require('../models/Lesson');
const Vocabulary = require('../models/Vocabulary');
const Category = require('../models/Category');
const Progress = require('../models/UserProgress');

// Lấy danh sách tất cả bài học
exports.getAllLessons = async (req, res) => {
  try {
    const lessons = await Lesson.find({ isActive: true })
      .sort({ order: 1 })
      .populate('categoryId', 'name');
    
    res.json({ success: true, data: lessons });
  } catch (error) {
    console.error('Error in getAllLessons:', error);
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
};

// Lấy danh sách bài học có thông tin tiến trình
exports.getLessons = async (req, res) => {
  try {
    // Lấy tất cả bài học
    const lessons = await Lesson.find({ isActive: true })
      .sort({ order: 1 })
      .populate('categoryId', 'name');
    
    // Lấy tiến trình học của người dùng
    const progress = await Progress.find({ userId: req.user._id });
    
    // Lấy số lượng từ vựng cho mỗi bài học
    const vocabularyCounts = await Promise.all(
      lessons.map(async lesson => {
        const count = await Vocabulary.countDocuments({ lessonId: lesson._id });
        return { lessonId: lesson._id, count };
      })
    );
    
    // Ghép thông tin tiến trình vào bài học
    const lessonsWithProgress = lessons.map(lesson => {
      const lessonObj = lesson.toObject();
      
      // Tìm tiến trình của bài học này
      const lessonProgress = progress.find(
        p => p.lessonId && p.lessonId.toString() === lesson._id.toString()
      );
      
      // Tìm số lượng từ vựng
      const vocabInfo = vocabularyCounts.find(
        v => v.lessonId.toString() === lesson._id.toString()
      );
      
      // Thêm thông tin tiến trình
      lessonObj.progress = lessonProgress ? lessonProgress.progress : 0;
      lessonObj.completedWords = lessonProgress ? lessonProgress.completedWords : 0;
      lessonObj.totalWords = vocabInfo ? vocabInfo.count : 0;
      
      return lessonObj;
    });
    
    res.json({ success: true, data: lessonsWithProgress });
  } catch (error) {
    console.error('Error in getLessons:', error);
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
};

// Lấy chi tiết bài học
exports.getLessonDetail = async (req, res) => {
  try {
    const { lessonId } = req.params;
    
    // Kiểm tra bài học tồn tại
    const lesson = await Lesson.findById(lessonId).populate('categoryId', 'name');
    if (!lesson) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy bài học' });
    }
    
    // Lấy từ vựng của bài học
    const vocabularies = await Vocabulary.find({ lessonId }).sort({ createdAt: 1 });
    
    // Lấy tiến trình học của người dùng
    const progress = await Progress.findOne({ userId: req.user._id, lessonId });
    
    const result = {
      ...lesson.toObject(),
      vocabularies,
      progress: progress ? progress.progress : 0,
      completedWords: progress ? progress.completedWords : 0,
      totalWords: vocabularies.length
    };
    
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Error in getLessonDetail:', error);
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
};

// Cập nhật tiến trình học
exports.updateProgress = async (req, res) => {
  try {
    const { lessonId } = req.params;
    const { progress, completedWords, totalWords, correctAnswers, completedQuiz } = req.body;
    
    // Kiểm tra bài học tồn tại
    const lesson = await Lesson.findById(lessonId);
    if (!lesson) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy bài học' });
    }
    
    // Tìm hoặc tạo mới tiến trình
    let progressDoc = await Progress.findOne({ userId: req.user._id, lessonId });
    
    if (!progressDoc) {
      progressDoc = new Progress({
        userId: req.user._id,
        lessonId
      });
    }
    
    // Cập nhật thông tin tiến trình
    if (progress !== undefined) progressDoc.progress = progress;
    if (completedWords !== undefined) progressDoc.completedWords = completedWords;
    if (totalWords !== undefined) progressDoc.totalWords = totalWords;
    if (correctAnswers !== undefined) progressDoc.correctAnswers = correctAnswers;
    if (completedQuiz !== undefined) progressDoc.completedQuiz = completedQuiz;
    
    // Cập nhật thời gian
    progressDoc.lastUpdated = Date.now();
    
    await progressDoc.save();
    
    res.json({ 
      success: true, 
      data: progressDoc,
      message: 'Cập nhật tiến trình thành công' 
    });
  } catch (error) {
    console.error('Error in updateProgress:', error);
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
}; 