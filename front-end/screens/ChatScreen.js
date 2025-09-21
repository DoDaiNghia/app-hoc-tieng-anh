import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  ActivityIndicator,
  Image,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import CommonHeader from '../components/CommonHeader';
import BottomTabBar from '../components/BottomTabBar';
import NotificationDropdown from '../components/NotificationDropdown';
import SideMenu from '../components/SideMenu';
import SettingsModal from '../components/SettingsModal';
import AsyncStorage from '@react-native-async-storage/async-storage';
const api = require('../api/axios');

// Mẫu dữ liệu tin nhắn
const initialMessages = [
  {
    id: '1',
    sender: 'bot',
    text: 'Xin chào! Tôi là trợ lý AI của ELearner. Tôi có thể giúp bạn học tiếng Anh, giải thích nghĩa của từ, và luyện tập cùng bạn. Bạn muốn hỏi điều gì?',
    timestamp: new Date(Date.now() - 1000 * 60 * 60).getTime(),
  },
  {
    id: '2',
    sender: 'user',
    text: 'Từ "convey" nghĩa là gì?',
    timestamp: new Date(Date.now() - 1000 * 60 * 30).getTime(),
  },
  {
    id: '3',
    sender: 'bot',
    text: 'Từ "convey" có nghĩa là "truyền đạt" hoặc "chuyển tải". Ví dụ: "He wanted to convey his feelings through poetry" (Anh ấy muốn truyền đạt cảm xúc của mình qua thơ ca).',
    timestamp: new Date(Date.now() - 1000 * 60 * 29).getTime(),
  },
  {
    id: '4',
    sender: 'user',
    text: 'Giúp tôi luyện tập với 5 từ vựng về chủ đề công nghệ',
    timestamp: new Date(Date.now() - 1000 * 60 * 5).getTime(),
  },
  {
    id: '5',
    sender: 'bot',
    text: 'Dưới đây là 5 từ vựng về chủ đề công nghệ:\n\n1. Algorithm (thuật toán): A process or set of rules to be followed in calculations or other problem-solving operations.\n\n2. Bandwidth (băng thông): The maximum rate of data transfer across a given path.\n\n3. Cloud computing (điện toán đám mây): The practice of using a network of remote servers hosted on the Internet to store, manage, and process data.\n\n4. Encryption (mã hóa): The process of converting information or data into a code to prevent unauthorized access.\n\n5. Interface (giao diện): A point where two systems meet and interact.\n\nBạn muốn làm bài tập với những từ này không?',
    timestamp: new Date(Date.now() - 1000 * 60 * 4).getTime(),
  },
];

// Mẫu gợi ý tin nhắn
const suggestionMessages = [
  "Giúp tôi sử dụng từ 'appreciate' trong câu",
  "Phân biệt 'affect' và 'effect'",
  "Đưa ra 5 từ vựng về chủ đề thể thao",
  "Viết một đoạn hội thoại ngắn về du lịch",
  "Sửa giúp tôi: 'I have been to London last year'",
];

const ChatScreen = ({ navigation }) => {
  const { colors, isDarkMode } = useTheme();
  const { user } = useAuth();
  const [notificationVisible, setNotificationVisible] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const flatListRef = useRef(null);
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [suggestions, setSuggestions] = useState(suggestionMessages);
  const [currentChatId, setCurrentChatId] = useState(null);
  const [isLoadingChat, setIsLoadingChat] = useState(true);

  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      'keyboardDidShow',
      () => {
        setKeyboardVisible(true);
        flatListRef.current?.scrollToEnd({ animated: true });
      }
    );
    const keyboardDidHideListener = Keyboard.addListener(
      'keyboardDidHide',
      () => {
        setKeyboardVisible(false);
      }
    );

    // Tạo chat mới hoặc lấy chat mới nhất khi khởi động
    initializeChat();

    return () => {
      keyboardDidShowListener.remove();
      keyboardDidHideListener.remove();
    };
  }, []);

  const initializeChat = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        navigation.navigate('Login');
        return;
      }

      // Kiểm tra xem có chat nào không
      const response = await api.get('/chat', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (response.data.success && response.data.data.length > 0) {
        // Lấy chat mới nhất
        const latestChat = response.data.data[0];
        setCurrentChatId(latestChat._id);
        
        // Chuyển đổi định dạng tin nhắn từ API sang định dạng hiển thị
        const formattedMessages = latestChat.messages.map((msg, index) => ({
          id: index.toString(),
          sender: msg.role === 'user' ? 'user' : 'bot',
          text: msg.content,
          timestamp: new Date(msg.timestamp).getTime(),
        }));
        
        setMessages(formattedMessages);
      } else {
        // Tạo chat mới nếu không có chat nào
        await createNewChat();
      }
    } catch (error) {
      console.error('Error initializing chat:', error);
      Alert.alert('Lỗi', 'Không thể kết nối đến server chat');
    } finally {
      setIsLoadingChat(false);
    }
  };

  const createNewChat = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) return;

      const response = await api.post('/chat', {}, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (response.data.success) {
        setCurrentChatId(response.data.data._id);
        
        // Thêm tin nhắn chào mừng
        const welcomeMessage = {
          id: '0',
          sender: 'bot',
          text: 'Xin chào! Tôi là trợ lý AI của ELearner. Tôi có thể giúp bạn học tiếng Anh, giải thích nghĩa của từ, và luyện tập cùng bạn. Bạn muốn hỏi điều gì?',
          timestamp: Date.now(),
        };
        
        setMessages([welcomeMessage]);
      }
    } catch (error) {
      console.error('Error creating new chat:', error);
    }
  };

  const handleOpenMenu = () => {
    if (notificationVisible) {
      setNotificationVisible(false);
    }
    setMenuVisible(true);
  };

  const handleOpenNotification = () => {
    if (menuVisible) {
      setMenuVisible(false);
    }
    setNotificationVisible(true);
  };

  const sendMessage = async () => {
    if (inputText.trim() === '' || !currentChatId) return;

    const newUserMessage = {
      id: (messages.length + 1).toString(),
      sender: 'user',
      text: inputText.trim(),
      timestamp: Date.now(),
    };

    setMessages((prevMessages) => [...prevMessages, newUserMessage]);
    setInputText('');
    setIsTyping(true);
    
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        setIsTyping(false);
        return;
      }

      // Gửi tin nhắn đến API
      const response = await api.post(`/chat/${currentChatId}/message`, 
        { message: newUserMessage.text },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (response.data.success) {
        const aiResponse = response.data.data.message;
        
        const newBotMessage = {
          id: (messages.length + 2).toString(),
          sender: 'bot',
          text: aiResponse.content,
          timestamp: Date.now(),
        };

        setMessages((prevMessages) => [...prevMessages, newBotMessage]);
        
        // Cập nhật gợi ý dựa trên cuộc trò chuyện
        updateSuggestions(inputText);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      Alert.alert('Lỗi', 'Không thể gửi tin nhắn. Vui lòng thử lại sau.');
      
      // Thêm tin nhắn lỗi
      const errorMessage = {
        id: (messages.length + 2).toString(),
        sender: 'bot',
        text: 'Xin lỗi, có lỗi xảy ra khi xử lý tin nhắn. Vui lòng thử lại sau.',
        timestamp: Date.now(),
      };
      
      setMessages((prevMessages) => [...prevMessages, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const updateSuggestions = (lastUserMessage) => {
    // Gợi ý dựa trên nội dung tin nhắn cuối cùng của người dùng
    if (lastUserMessage.toLowerCase().includes('vocabulary') || lastUserMessage.toLowerCase().includes('từ vựng')) {
      setSuggestions([
        "Cho tôi 10 từ vựng về chủ đề nhà hàng",
        "Từ đồng nghĩa với 'beautiful' là gì?",
        "Học cách sử dụng từ 'set' trong các ngữ cảnh khác nhau",
        "Từ vựng về thời tiết",
        "Các từ vựng thường gặp trong cuộc phỏng vấn xin việc",
      ]);
    } else if (lastUserMessage.toLowerCase().includes('grammar') || lastUserMessage.toLowerCase().includes('ngữ pháp')) {
      setSuggestions([
        "Giải thích cách sử dụng thì hiện tại hoàn thành",
        "Phân biệt 'used to' và 'be used to'",
        "Cấu trúc câu điều kiện loại 3",
        "Cách dùng mạo từ 'a', 'an', 'the'",
        "Giải thích về các loại từ trong tiếng Anh",
      ]);
    } else {
      // Gợi ý mặc định
      setSuggestions(suggestionMessages);
    }
  };

  const handleSuggestionPress = (suggestion) => {
    setInputText(suggestion);
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const renderSuggestion = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.suggestionItem,
        { backgroundColor: isDarkMode ? '#2C2C2E' : '#EEEEF8' }
      ]}
      onPress={() => handleSuggestionPress(item)}
    >
      <Text 
        style={[
          styles.suggestionText,
          { color: colors.text }
        ]} 
        numberOfLines={1}
      >
        {item}
      </Text>
    </TouchableOpacity>
  );

  const renderMessage = ({ item }) => {
    const isBot = item.sender === 'bot';
    return (
      <View
        style={[
          styles.messageContainer,
          isBot ? styles.botMessageContainer : styles.userMessageContainer,
        ]}
      >
        {isBot && (
          <View style={styles.botIconContainer}>
            <Image
              source={require('../assets/images/bot-avatar.png')}
              style={styles.botIcon}
            />
          </View>
        )}
        <View
          style={[
            styles.messageBubble,
            isBot
              ? [
                  styles.botMessageBubble,
                  {
                    backgroundColor: isDarkMode ? '#2C2C2E' : '#EEEEF8',
                  },
                ]
              : [
                  styles.userMessageBubble,
                  { backgroundColor: '#6D61CB' },
                ],
          ]}
        >
          <Text
            style={[
              styles.messageText,
              {
                color: isBot ? colors.text : '#FFFFFF',
              },
            ]}
          >
            {item.text}
          </Text>
          <Text
            style={[
              styles.timestamp,
              {
                color: isBot ? colors.text + '80' : '#FFFFFF80',
                textAlign: isBot ? 'left' : 'right',
              },
            ]}
          >
            {formatTimestamp(item.timestamp)}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <CommonHeader
        title="AI Chat"
        onMenuPress={handleOpenMenu}
        onNotificationPress={handleOpenNotification}
      />
      
      {isLoadingChat ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.text }]}>
            Đang kết nối với AI...
          </Text>
        </View>
      ) : (
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
          style={styles.keyboardAvoidContainer}
        >
          <FlatList
            ref={flatListRef}
            data={messages}
            renderItem={renderMessage}
            keyExtractor={(item) => item.id}
            style={styles.messagesList}
            contentContainerStyle={styles.messagesContent}
            onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
            onLayout={() => flatListRef.current?.scrollToEnd({ animated: false })}
          />

          {isTyping && (
            <View style={styles.typingContainer}>
              <View style={[styles.typingBubble, { backgroundColor: isDarkMode ? '#2C2C2E' : '#EEEEF8' }]}>
                <Text style={{ color: colors.text }}>AI đang trả lời...</Text>
              </View>
            </View>
          )}

          <View style={styles.suggestionContainer}>
            <FlatList
              horizontal
              data={suggestions}
              renderItem={renderSuggestion}
              keyExtractor={(item, index) => index.toString()}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.suggestionList}
            />
          </View>

          <View style={[styles.inputContainer, { backgroundColor: isDarkMode ? '#2C2C2E' : '#FFF' }]}>
            <TextInput
              style={[styles.input, { color: colors.text }]}
              placeholder="Nhập tin nhắn..."
              placeholderTextColor={colors.text + '80'}
              value={inputText}
              onChangeText={setInputText}
              multiline
            />
            <TouchableOpacity
              style={[styles.sendButton, { opacity: inputText.trim() === '' ? 0.5 : 1 }]}
              onPress={sendMessage}
              disabled={inputText.trim() === '' || isTyping}
            >
              <Ionicons name="send" size={24} color="#FFF" />
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      )}

      <BottomTabBar 
        navigation={navigation}
        currentScreen="Chat"
      />
      
      {notificationVisible && (
        <NotificationDropdown onClose={() => setNotificationVisible(false)} />
      )}
      {menuVisible && (
        <SideMenu navigation={navigation} onClose={() => setMenuVisible(false)} />
      )}
      {settingsVisible && (
        <SettingsModal onClose={() => setSettingsVisible(false)} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  keyboardAvoidContainer: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
  },
  messagesList: {
    flex: 1,
  },
  messagesContent: {
    paddingHorizontal: 15,
    paddingBottom: 10,
  },
  messageContainer: {
    marginVertical: 5,
    flexDirection: 'row',
  },
  botMessageContainer: {
    alignSelf: 'flex-start',
    maxWidth: '85%',
  },
  userMessageContainer: {
    alignSelf: 'flex-end',
    maxWidth: '85%',
    marginLeft: 'auto',
  },
  botIconContainer: {
    width: 40,
    height: 40,
    marginRight: 8,
    borderRadius: 20,
    overflow: 'hidden',
  },
  botIcon: {
    width: 40,
    height: 40,
  },
  messageBubble: {
    padding: 12,
    borderRadius: 20,
  },
  botMessageBubble: {
    borderTopLeftRadius: 4,
  },
  userMessageBubble: {
    borderTopRightRadius: 4,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 22,
    marginBottom: 5,
  },
  timestamp: {
    fontSize: 11,
    alignSelf: 'flex-end',
  },
  typingContainer: {
    paddingHorizontal: 15,
    marginBottom: 5,
  },
  typingBubble: {
    padding: 10,
    borderRadius: 20,
    borderTopLeftRadius: 4,
    alignSelf: 'flex-start',
  },
  suggestionContainer: {
    marginBottom: 10,
  },
  suggestionList: {
    paddingHorizontal: 15,
  },
  suggestionItem: {
    padding: 10,
    borderRadius: 8,
    marginRight: 8,
    maxWidth: 200,
  },
  suggestionText: {
    fontSize: 14,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',
  },
  input: {
    flex: 1,
    backgroundColor: '#F0F0F0',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    maxHeight: 100,
    fontSize: 16,
  },
  sendButton: {
    backgroundColor: '#6D61CB',
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
});

export default ChatScreen; 