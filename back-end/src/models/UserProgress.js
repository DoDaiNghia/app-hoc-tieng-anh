const mongoose = require('mongoose');

// Định nghĩa schema cho tiến độ của từng từ vựng
const vocabularyProgressSchema = new mongoose.Schema({
  vocabularyId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  isCompleted: {
    type: Boolean,
    default: false
  },
  correctAnswers: {
    type: Number,
    default: 0
  },
  incorrectAnswers: {
    type: Number,
    default: 0
  },
  lastReviewed: {
    type: Date,
    default: Date.now
  }
}, { _id: false });

const userProgressSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  lessonId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lesson',
    required: true
  },
  progress: {
    type: Number,
    default: 0,
    min: 0,
    max: 1
  },
  completedWords: {
    type: Number,
    default: 0
  },
  totalWords: {
    type: Number,
    default: 0
  },
  correctAnswers: {
    type: Number,
    default: 0
  },
  completedQuiz: {
    type: Boolean,
    default: false
  },
  score: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['not_started', 'in_progress', 'completed'],
    default: 'not_started'
  },
  lastAttemptDate: {
    type: Date,
    default: Date.now
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  // Thêm trường mới cho tiến độ của từng từ vựng
  vocabularyProgress: {
    type: [vocabularyProgressSchema],
    default: []
  },
  // Thêm trường để theo dõi thời gian học gần nhất
  lastStudied: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Đảm bảo mỗi kết hợp userId và lessonId là duy nhất
userProgressSchema.index({ userId: 1, lessonId: 1 }, { unique: true });

// Cập nhật trường lastUpdated mỗi khi lưu
userProgressSchema.pre('save', function(next) {
  this.lastUpdated = Date.now();
  
  // Cập nhật trạng thái dựa trên tiến độ
  if (this.progress >= 1) {
    this.status = 'completed';
  } else if (this.progress > 0) {
    this.status = 'in_progress';
  }
  
  next();
});

module.exports = mongoose.model('UserProgress', userProgressSchema); 