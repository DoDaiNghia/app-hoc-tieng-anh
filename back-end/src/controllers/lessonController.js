const Lesson = require('../models/Lesson');
const Category = require('../models/Category');
const UserProgress = require('../models/UserProgress');

// =================== LESSON CONTROLLERS ===================

// Lấy tất cả bài học
exports.getAllLessons = async (req, res) => {
  try {
    const userId = req.user._id;
    const lessons = await Lesson.find();
    
    // Lấy tiến độ người dùng cho các bài học
    const userProgressPromises = lessons.map(lesson => 
      UserProgress.findOne({ userId, lessonId: lesson._id })
    );
    
    const userProgressResults = await Promise.all(userProgressPromises);
    
    // Kết hợp thông tin bài học với tiến độ người dùng
    const lessonsWithProgress = lessons.map((lesson, index) => {
      const progress = userProgressResults[index];
      
      return {
        id: lesson._id,
        title: lesson.title,
        description: lesson.description,
        totalWords: lesson.totalWords,
        completedWords: progress ? progress.completedWords : 0,
        progress: progress ? progress.progress : 0,
        icon: lesson.icon,
        categoryId: lesson.categoryId
      };
    });
    
    res.json({
      success: true,
      data: lessonsWithProgress
    });
  } catch (error) {
    console.error('Lỗi lấy bài học:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy danh sách bài học',
      error: error.message
    });
  }
};

// Lấy bài học theo ID
exports.getLessonById = async (req, res) => {
  try {
    const lessonId = req.params.id;
    const userId = req.user._id;
    
    const lesson = await Lesson.findById(lessonId);
    
    if (!lesson) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy bài học'
      });
    }
    
    // Lấy tiến độ người dùng nếu có
    const userProgress = await UserProgress.findOne({ 
      userId, 
      lessonId: lesson._id 
    });
    
    // Nếu không có tiến độ, tạo mới
    if (!userProgress && lesson.vocabularies.length > 0) {
      const newProgress = new UserProgress({
        userId,
        lessonId: lesson._id,
        vocabularyProgress: lesson.vocabularies.map(vocab => ({
          vocabularyId: vocab._id,
          isCompleted: false
        }))
      });
      
      await newProgress.save();
    }
    
    res.json({
      success: true,
      data: {
        lesson,
        progress: userProgress || { progress: 0, completedWords: 0 }
      }
    });
  } catch (error) {
    console.error('Lỗi lấy chi tiết bài học:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy chi tiết bài học',
      error: error.message
    });
  }
};

// Tạo bài học mới
exports.createLesson = async (req, res) => {
  try {
    const { title, description, icon, vocabularies, categoryId } = req.body;
    
    // Kiểm tra các trường bắt buộc
    if (!title || !description || !icon || !vocabularies || vocabularies.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Thiếu thông tin cần thiết'
      });
    }
    
    const lesson = new Lesson({
      title,
      description,
      icon,
      vocabularies,
      categoryId: categoryId || null
    });
    
    await lesson.save();
    
    res.status(201).json({
      success: true,
      message: 'Tạo bài học thành công',
      data: lesson
    });
  } catch (error) {
    console.error('Lỗi tạo bài học:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi tạo bài học mới',
      error: error.message
    });
  }
};

// Cập nhật bài học
exports.updateLesson = async (req, res) => {
  try {
    const lessonId = req.params.id;
    const { title, description, icon, vocabularies, categoryId } = req.body;
    
    const lesson = await Lesson.findById(lessonId);
    
    if (!lesson) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy bài học'
      });
    }
    
    // Cập nhật thông tin
    if (title) lesson.title = title;
    if (description) lesson.description = description;
    if (icon) lesson.icon = icon;
    if (categoryId !== undefined) lesson.categoryId = categoryId;
    if (vocabularies && vocabularies.length > 0) lesson.vocabularies = vocabularies;
    
    await lesson.save();
    
    res.json({
      success: true,
      message: 'Cập nhật bài học thành công',
      data: lesson
    });
  } catch (error) {
    console.error('Lỗi cập nhật bài học:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi cập nhật bài học',
      error: error.message
    });
  }
};

// Xóa bài học
exports.deleteLesson = async (req, res) => {
  try {
    const lessonId = req.params.id;
    
    const result = await Lesson.findByIdAndDelete(lessonId);
    
    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy bài học'
      });
    }
    
    // Xóa tiến độ của người dùng liên quan đến bài học này
    await UserProgress.deleteMany({ lessonId });
    
    res.json({
      success: true,
      message: 'Xóa bài học thành công'
    });
  } catch (error) {
    console.error('Lỗi xóa bài học:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi xóa bài học',
      error: error.message
    });
  }
};

// =================== USER PROGRESS CONTROLLERS ===================

// Lấy tiến độ học tập của người dùng cho một bài học
exports.getUserProgress = async (req, res) => {
  try {
    const userId = req.user._id;
    const lessonId = req.params.lessonId;
    
    const userProgress = await UserProgress.findOne({ userId, lessonId });
    
    if (!userProgress) {
      return res.status(404).json({
        success: false,
        message: 'Chưa có tiến độ học tập cho bài học này'
      });
    }
    
    res.json({
      success: true,
      data: userProgress
    });
  } catch (error) {
    console.error('Lỗi lấy tiến độ học tập:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy tiến độ học tập',
      error: error.message
    });
  }
};

// Cập nhật tiến độ học tập của người dùng
exports.updateUserProgress = async (req, res) => {
  try {
    const userId = req.user._id;
    const lessonId = req.params.lessonId;
    const { vocabularyId, isCorrect } = req.body;
    
    // Kiểm tra các trường bắt buộc
    if (!vocabularyId) {
      return res.status(400).json({
        success: false,
        message: 'Thiếu thông tin cần thiết'
      });
    }
    
    // Tìm tiến độ hiện tại
    let userProgress = await UserProgress.findOne({ userId, lessonId });
    
    // Nếu chưa có, tạo mới
    if (!userProgress) {
      // Lấy bài học để biết số lượng từ vựng
      const lesson = await Lesson.findById(lessonId);
      
      if (!lesson) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy bài học'
        });
      }
      
      userProgress = new UserProgress({
        userId,
        lessonId,
        vocabularyProgress: lesson.vocabularies.map(vocab => ({
          vocabularyId: vocab._id,
          isCompleted: false
        }))
      });
    }
    
    // Cập nhật tiến độ cho từ vựng cụ thể
    // Đảm bảo vocabularyProgress đã được khởi tạo
    if (!userProgress.vocabularyProgress) {
      userProgress.vocabularyProgress = [];
    }
    
    const vocabProgressIndex = userProgress.vocabularyProgress.findIndex(
      item => item.vocabularyId.toString() === vocabularyId
    );
    
    if (vocabProgressIndex >= 0) {
      // Cập nhật số lần trả lời đúng/sai
      if (isCorrect) {
        userProgress.vocabularyProgress[vocabProgressIndex].correctAnswers += 1;
        
        // Đánh dấu hoàn thành nếu trả lời đúng >= 3 lần
        if (userProgress.vocabularyProgress[vocabProgressIndex].correctAnswers >= 3) {
          userProgress.vocabularyProgress[vocabProgressIndex].isCompleted = true;
        }
      } else {
        userProgress.vocabularyProgress[vocabProgressIndex].incorrectAnswers += 1;
      }
      
      userProgress.vocabularyProgress[vocabProgressIndex].lastReviewed = Date.now();
    } else {
      // Nếu không tìm thấy, thêm mới
      userProgress.vocabularyProgress.push({
        vocabularyId,
        isCompleted: isCorrect && 1 >= 3, // Đánh dấu hoàn thành nếu đủ điều kiện
        correctAnswers: isCorrect ? 1 : 0,
        incorrectAnswers: isCorrect ? 0 : 1,
        lastReviewed: Date.now()
      });
    }
    
    // Cập nhật thời gian học gần nhất
    userProgress.lastStudied = Date.now();
    
    await userProgress.save();
    
    res.json({
      success: true,
      message: 'Cập nhật tiến độ học tập thành công',
      data: userProgress
    });
  } catch (error) {
    console.error('Lỗi cập nhật tiến độ học tập:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi cập nhật tiến độ học tập',
      error: error.message
    });
  }
};

// =================== CATEGORY CONTROLLERS ===================

// Lấy tất cả danh mục
exports.getAllCategories = async (req, res) => {
  try {
    const categories = await Category.find();
    
    res.json({
      success: true,
      data: categories
    });
  } catch (error) {
    console.error('Lỗi lấy danh mục:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy danh sách danh mục',
      error: error.message
    });
  }
};

// Tạo danh mục mới
exports.createCategory = async (req, res) => {
  try {
    const { name, description, icon } = req.body;
    
    // Kiểm tra tên danh mục
    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Tên danh mục không được để trống'
      });
    }
    
    // Kiểm tra danh mục đã tồn tại
    const existingCategory = await Category.findOne({ name });
    if (existingCategory) {
      return res.status(400).json({
        success: false,
        message: 'Danh mục đã tồn tại'
      });
    }
    
    const category = new Category({
      name,
      description,
      icon
    });
    
    await category.save();
    
    res.status(201).json({
      success: true,
      message: 'Tạo danh mục thành công',
      data: category
    });
  } catch (error) {
    console.error('Lỗi tạo danh mục:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi tạo danh mục mới',
      error: error.message
    });
  }
};

// Cập nhật danh mục
exports.updateCategory = async (req, res) => {
  try {
    const categoryId = req.params.id;
    const { name, description, icon } = req.body;
    
    const category = await Category.findById(categoryId);
    
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy danh mục'
      });
    }
    
    // Kiểm tra tên danh mục nếu muốn đổi tên
    if (name && name !== category.name) {
      const existingCategory = await Category.findOne({ name });
      if (existingCategory) {
        return res.status(400).json({
          success: false,
          message: 'Tên danh mục đã tồn tại'
        });
      }
      category.name = name;
    }
    
    if (description !== undefined) category.description = description;
    if (icon) category.icon = icon;
    
    await category.save();
    
    res.json({
      success: true,
      message: 'Cập nhật danh mục thành công',
      data: category
    });
  } catch (error) {
    console.error('Lỗi cập nhật danh mục:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi cập nhật danh mục',
      error: error.message
    });
  }
};

// Xóa danh mục
exports.deleteCategory = async (req, res) => {
  try {
    const categoryId = req.params.id;
    
    const result = await Category.findByIdAndDelete(categoryId);
    
    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy danh mục'
      });
    }
    
    // Cập nhật các bài học thuộc danh mục này
    await Lesson.updateMany({ categoryId }, { $set: { categoryId: null } });
    
    res.json({
      success: true,
      message: 'Xóa danh mục thành công'
    });
  } catch (error) {
    console.error('Lỗi xóa danh mục:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi xóa danh mục',
      error: error.message
    });
  }
}; 