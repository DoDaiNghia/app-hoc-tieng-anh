const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const ProgressSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    lessonId: {
      type: Schema.Types.ObjectId,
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
    lastUpdated: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

// Đảm bảo mỗi user chỉ có một progress cho mỗi lesson
ProgressSchema.index({ userId: 1, lessonId: 1 }, { unique: true });

module.exports = mongoose.model('Progress', ProgressSchema); 