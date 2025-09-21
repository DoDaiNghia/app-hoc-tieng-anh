const { OpenAI } = require('openai');

// Khởi tạo client OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'your-openai-api-key-here' // Sử dụng biến môi trường để bảo mật
});

module.exports = openai; 