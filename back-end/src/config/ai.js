const { OpenAI } = require('openai');

// Khởi tạo client OpenAI
const openai = new OpenAI({
  apiKey: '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' // API key cố định thay vì đọc từ biến môi trường
});

module.exports = openai; 