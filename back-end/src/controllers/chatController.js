const Chat = require('../models/Chat');
const axios = require('axios');

// Lấy danh sách chat của user
exports.getUserChats = async (req, res) => {
  try {
    console.log('User data:', req.user);
    const userId = req.user._id;
    console.log('Tìm chat cho userId:', userId);
    
    const chats = await Chat.find({ userId }).sort({ updatedAt: -1 });
    console.log('Số lượng chat tìm được:', chats.length);

    res.json({
      success: true,
      data: chats
    });
  } catch (error) {
    console.error('Lỗi getUserChats:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy danh sách chat',
      error: error.message
    });
  }
};

// Lấy chi tiết một chat
exports.getChatById = async (req, res) => {
  try {
    const userId = req.user._id;
    const chatId = req.params.id;
    console.log('Tìm chat với ID:', chatId, 'cho user:', userId);

    const chat = await Chat.findOne({ _id: chatId, userId });

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy chat'
      });
    }

    res.json({
      success: true,
      data: chat
    });
  } catch (error) {
    console.error('Lỗi getChatById:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy chi tiết chat',
      error: error.message
    });
  }
};

// Tạo chat mới
exports.createChat = async (req, res) => {
  try {
    const userId = req.user._id;
    const { title } = req.body;
    console.log('Tạo chat mới cho user:', userId, 'với title:', title || 'New Chat');

    const chat = new Chat({
      userId,
      title: title || 'New Chat',
      messages: []
    });

    await chat.save();
    console.log('Chat đã được tạo với ID:', chat._id);

    res.status(201).json({
      success: true,
      message: 'Tạo chat mới thành công',
      data: chat
    });
  } catch (error) {
    console.error('Lỗi createChat:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi tạo chat mới',
      error: error.message
    });
  }
};

// Gửi tin nhắn và nhận phản hồi từ AI
exports.sendMessage = async (req, res) => {
  try {
    const userId = req.user._id;
    const chatId = req.params.id;
    const { message } = req.body;
    console.log('Gửi tin nhắn trong chat:', chatId, 'cho user:', userId);

    if (!message) {
      return res.status(400).json({
        success: false,
        message: 'Tin nhắn không được để trống'
      });
    }

    const chat = await Chat.findOne({ _id: chatId, userId });

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy chat'
      });
    }

    chat.messages.push({ role: 'user', content: message });

    const API_KEY = process.env.OPENAI_API_KEY || 'AIzaSyCOyKw-HAFu4imP4WWEoHdeyAjfGW8CAao';
    console.log('Sử dụng API key:', API_KEY ? 'Đã cấu hình' : 'Chưa cấu hình');

    // Thêm system message để chỉ dẫn AI trả lời bằng tiếng Việt và giới hạn phạm vi
    const systemMessage = {
      role: "model",
      parts: [{ text: "Bạn là một trợ lý AI chuyên về dạy và học tiếng Anh. Nhiệm vụ của bạn CHỈ giới hạn trong việc giúp người dùng học tiếng Anh, giải thích ngữ pháp, từ vựng, cách phát âm, và các vấn đề liên quan đến ngôn ngữ Anh. Hãy trả lời bằng tiếng Việt một cách thân thiện và hữu ích. Nếu người dùng hỏi về các chủ đề không liên quan đến việc học tiếng Anh như chính trị, thời sự, y tế, luật pháp, hoặc các vấn đề nhạy cảm khác, hãy từ chối lịch sự với câu: 'Xin lỗi, tôi không thể trả lời câu hỏi đó, tôi sẽ giúp bạn trong việc học tiếng Anh và tìm hiểu về tiếng Anh.' Mọi nội dung bạn đưa ra phải phù hợp trong phạm vi học tập ngôn ngữ." }]
    };

    const formattedMessages = [systemMessage, ...chat.messages.map(msg => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }]
    }))];

    const requestData = {
      contents: formattedMessages,
      generationConfig: { 
        temperature: 0.7, 
        maxOutputTokens: 1000
      }
    };

    console.log('Gửi request đến Gemini API');
    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-pro:generateContent?key=${API_KEY}`,
      requestData,
      { headers: { 'Content-Type': 'application/json' } }
    );

    console.log('Nhận phản hồi từ Gemini API');
    const aiResponse = response.data.candidates[0].content.parts[0].text;

    chat.messages.push({ role: 'assistant', content: aiResponse });

    if (chat.messages.length === 2 && chat.title === 'New Chat') {
      chat.title = message.length > 30 ? message.substring(0, 30) + '...' : message;
    }

    await chat.save();
    console.log('Đã lưu chat với phản hồi mới');

    res.json({
      success: true,
      data: { message: { role: 'assistant', content: aiResponse }, chat }
    });
  } catch (error) {
    console.error('Gemini API Error:', error.response?.data || error.message);
    res.status(500).json({
      success: false,
      message: 'Gemini API error',
      error: error.response?.data || error.message
    });
  }
};

// Xóa một chat
exports.deleteChat = async (req, res) => {
  try {
    const userId = req.user._id;
    const chatId = req.params.id;
    console.log('Xóa chat:', chatId, 'cho user:', userId);

    const result = await Chat.findOneAndDelete({ _id: chatId, userId });

    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy chat'
      });
    }

    console.log('Đã xóa chat thành công');
    res.json({
      success: true,
      message: 'Xóa chat thành công'
    });
  } catch (error) {
    console.error('Lỗi deleteChat:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi xóa chat',
      error: error.message
    });
  }
};
