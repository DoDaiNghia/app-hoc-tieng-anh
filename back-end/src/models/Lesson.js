const mongoose = require('mongoose');

const vocabularySchema = new mongoose.Schema({
  word: {
    type: String,
    required: true
  },
  meaning: {
    type: String,
    required: true
  },
  example: {
    type: String,
    required: true
  },
  quiz: {
    type: [String],
    required: true,
    validate: {
      validator: function(array) {
        return array.length >= 4; // Đảm bảo có ít nhất 4 lựa chọn cho quiz
      },
      message: 'Quiz phải có ít nhất 4 lựa chọn'
    }
  },
  image: {
    type: String,
    default: ''
  }
});

const lessonSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  icon: {
    type: String,
    required: true
  },
  totalWords: {
    type: Number,
    default: function() {
      return this.vocabularies ? this.vocabularies.length : 0;
    }
  },
  completedWords: {
    type: Number,
    default: 0
  },
  progress: {
    type: Number,
    default: 0
  },
  categoryId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    default: null
  },
  vocabularies: [vocabularySchema],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Cập nhật thời gian khi cập nhật bài học
lessonSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  this.totalWords = this.vocabularies.length;
  next();
});

module.exports = mongoose.model('Lesson', lessonSchema);