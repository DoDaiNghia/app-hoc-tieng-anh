const User = require('../models/User');
const bcrypt = require('bcryptjs');
const Progress = require('../models/UserProgress');
const Lesson = require('../models/Lesson');
const Category = require('../models/Category');
const Vocabulary = require('../models/Vocabulary');

// Lấy thông tin người dùng
exports.getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });
    }
    res.json({ success: true, data: user });
  } catch (error) {
    console.error('Error in getUserProfile:', error);
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
};

// Cập nhật thông tin người dùng
exports.updateUserProfile = async (req, res) => {
  try {
    const { fullName, email } = req.body;
    
    // Kiểm tra nếu email đã tồn tại và không phải của người dùng hiện tại
    if (email) {
      const existingUser = await User.findOne({ email });
      if (existingUser && existingUser._id.toString() !== req.user._id.toString()) {
        return res.status(400).json({ success: false, message: 'Email đã được sử dụng' });
      }
    }
    
    const updateData = {};
    if (fullName) updateData.fullName = fullName;
    if (email) updateData.email = email;
    
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updateData },
      { new: true }
    ).select('-password');
    
    if (!user) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });
    }
    
    res.json({ success: true, data: user, message: 'Cập nhật thông tin thành công' });
  } catch (error) {
    console.error('Error in updateUserProfile:', error);
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
};

// Cập nhật mật khẩu
exports.updatePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    
    // Validate input
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Vui lòng cung cấp mật khẩu hiện tại và mật khẩu mới' });
    }
    
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });
    }
    
    // Kiểm tra mật khẩu hiện tại
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Mật khẩu hiện tại không đúng' });
    }
    
    // Cập nhật mật khẩu mới
    user.password = newPassword;
    await user.save();
    
    res.json({ success: true, message: 'Cập nhật mật khẩu thành công' });
  } catch (error) {
    console.error('Error in updatePassword:', error);
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
};

// Lấy thống kê người dùng
exports.getUserStats = async (req, res) => {
  try {
    const userId = req.user._id;
    console.log('Đang lấy thống kê cho userId:', userId);
    
    // Lấy tất cả tiến độ học tập của người dùng
    const userProgress = await Progress.find({ userId })
      .populate({
        path: 'lessonId',
        select: 'title totalWords'
      });
    
    // Log để debug
    console.log(`Số bài học đã có tiến độ của người dùng ${userId}:`, userProgress.length);
    if (userProgress.length > 0) {
      console.log('Mẫu dữ liệu progress:', userProgress[0]);
    }
    
    if (!userProgress || userProgress.length === 0) {
      return res.status(200).json({
        success: true,
        data: {
          startedLessons: 0,    // Số bài đang học (completedWords > 0 nhưng < totalWords)
          correctWords: 0,      // Tổng số từ đã học đúng trong quiz từ tất cả bài học
          completedLessons: 0,  // Số bài hoàn thành (completedWords = totalWords)
          categoryWords: []     // Từ vựng theo danh mục
        }
      });
    }
    
    // 1. Đếm số bài đang học - bài đã bắt đầu (completedWords > 0) nhưng chưa hoàn thành (completedWords < totalWords)
    const startedLessons = userProgress.filter(progress => {
      const completedWords = progress.completedWords || 0;
      const totalWords = progress.lessonId ? progress.lessonId.totalWords : 5; // Mặc định là 5 nếu không có thông tin
      return completedWords > 0 && completedWords < totalWords;
    }).length;
    
    // 2. Tổng số từ đúng trong quiz từ tất cả các bài học
    // Sử dụng cả completedWords và correctAnswers để đảm bảo tương thích với dữ liệu cũ
    const correctWords = userProgress.reduce((total, progress) => {
      // Lấy giá trị lớn hơn giữa completedWords và correctAnswers
      // Điều này đảm bảo tính cả dữ liệu cũ (completedWords) và dữ liệu mới (correctAnswers)
      const wordsCompleted = progress.completedWords || 0;
      const wordsCorrect = progress.correctAnswers || 0;
      
      // Lấy giá trị lớn hơn để đảm bảo tính đúng số từ đã học
      return total + Math.max(wordsCompleted, wordsCorrect);
    }, 0);
    
    // 3. Số bài học đã hoàn thành (completedWords = totalWords)
    const completedLessons = userProgress.filter(progress => {
      const completedWords = progress.completedWords || 0;
      const totalWords = progress.lessonId ? progress.lessonId.totalWords : 5; // Mặc định là 5 nếu không có thông tin
      return completedWords >= totalWords;
    }).length;
    
    // Thống kê từ vựng theo danh mục
    const categoryMap = {};
    
    userProgress.forEach(progress => {
      if (progress.lessonId && progress.lessonId.title) {
        // Lấy tên danh mục từ tên bài học (từ đầu tiên là tên danh mục)
        const category = progress.lessonId.title.split(' ')[0];
        
        if (!categoryMap[category]) {
          categoryMap[category] = 0;
        }
        
        // Đếm số từ đã học đúng trong danh mục
        // Sử dụng cả completedWords và correctAnswers để đảm bảo tương thích với dữ liệu cũ
        const wordsCompleted = progress.completedWords || 0;
        const wordsCorrect = progress.correctAnswers || 0;
        
        // Lấy giá trị lớn hơn để đảm bảo tính đúng số từ đã học trong từng danh mục
        categoryMap[category] += Math.max(wordsCompleted, wordsCorrect);
      }
    });
    
    // Chuyển đổi thành mảng danh mục
    const categoryWords = Object.keys(categoryMap).map(name => ({
      name,
      wordCount: categoryMap[name]
    }));
    
    // Log chi tiết để debug
    console.log('Thống kê chi tiết từng danh mục:', categoryMap);
    console.log('Thống kê người dùng:', {
      startedLessons,
      correctWords,
      completedLessons,
      categoryWords
    });
    
    // Trả về thống kê
    return res.status(200).json({
      success: true,
      data: {
        startedLessons,
        correctWords,
        completedLessons,
        categoryWords
      }
    });
  } catch (error) {
    console.error('Error in getUserStats:', error);
    return res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy thống kê người dùng',
      error: error.message
    });
  }
};

// Lấy danh sách từ vựng đã học của người dùng
exports.getLearnedVocabulary = async (req, res) => {
  try {
    const userId = req.user._id;
    
    // Lấy tiến độ học tập của người dùng
    const userProgress = await Progress.find({ userId })
      .populate({
        path: 'lessonId',
        select: 'title totalWords vocabularies',
        populate: {
          path: 'vocabularies',
          select: 'word meaning example'
        }
      });
    
    if (!userProgress || userProgress.length === 0) {
      return res.status(200).json({
        success: true,
        data: {
          learnedWords: [],
          lessonCategories: []
        }
      });
    }
    
    // Danh sách từ vựng đã học
    const learnedWords = [];
    const lessonCategories = [];
    const lessonMap = {};
    
    // Xử lý từng bài học
    userProgress.forEach(progress => {
      if (!progress.lessonId || !progress.lessonId.vocabularies) return;

      const lesson = progress.lessonId;
      const category = lesson.title.split(' ')[0]; // Lấy từ đầu tiên của tên bài học làm tên danh mục
      
      // Xác định số từ đã học đúng trong bài học này
      const wordsCompleted = progress.completedWords || 0;
      const wordsCorrect = progress.correctAnswers || 0;
      const learnedCount = Math.max(wordsCompleted, wordsCorrect);

      // Nếu có từ vựng đã học đúng
      if (learnedCount > 0 && lesson.vocabularies && lesson.vocabularies.length > 0) {
        // Cắt mảng từ vựng theo số từ đã học đúng (tối đa là độ dài của mảng)
        const validLearnedCount = Math.min(learnedCount, lesson.vocabularies.length);
        
        // Thêm từ vựng vào danh sách từ đã học
        for (let i = 0; i < validLearnedCount; i++) {
          const vocab = lesson.vocabularies[i];
          if (vocab) {
            learnedWords.push({
              id: vocab._id,
              word: vocab.word,
              meaning: vocab.meaning,
              example: vocab.example || '',
              category: category,
              lessonId: lesson._id,
              lessonTitle: lesson.title
            });
          }
        }
        
        // Cập nhật thông tin danh mục bài học
        if (!lessonMap[lesson._id]) {
          lessonMap[lesson._id] = {
            id: lesson._id,
            title: lesson.title,
            count: validLearnedCount,
            category: category,
            icon: getCategoryIcon(category),
            color: getCategoryColor(category),
            vocabularies: lesson.vocabularies.slice(0, validLearnedCount).map(vocab => ({
              id: vocab._id,
              word: vocab.word,
              meaning: vocab.meaning,
              example: vocab.example || ''
            }))
          };
        }
      }
    });
    
    // Chuyển đổi từ Map sang Array cho danh sách bài học
    Object.values(lessonMap).forEach(lesson => {
      lessonCategories.push(lesson);
    });
    
    // Trả về kết quả
    return res.status(200).json({
      success: true,
      data: {
        learnedWords,
        lessonCategories
      }
    });
  } catch (error) {
    console.error('Error in getLearnedVocabulary:', error);
    return res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy danh sách từ vựng đã học',
      error: error.message
    });
  }
};

// Hỗ trợ lựa chọn icon cho danh mục
function getCategoryIcon(category) {
  switch (category.toLowerCase()) {
    case 'animals': return 'paw-outline';
    case 'fruits': return 'nutrition-outline';
    case 'transport': return 'car-outline';
    case 'family': return 'people-outline';
    case 'education': return 'school-outline';
    case 'work': return 'briefcase-outline';
    default: return 'book-outline';
  }
}

// Hỗ trợ lựa chọn màu cho danh mục
function getCategoryColor(category) {
  switch (category.toLowerCase()) {
    case 'animals': return '#FF7A59';
    case 'fruits': return '#6D61CB';
    case 'transport': return '#F9C784';
    case 'family': return '#7ED957';
    case 'education': return '#5DDED7';
    case 'work': return '#F28585';
    default: return '#2196F3';
  }
}; 