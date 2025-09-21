import React, { useState, useRef, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, TextInput, ScrollView, FlatList, ActivityIndicator, Modal } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import NotificationDropdown from '../components/NotificationDropdown';
import SideMenu from '../components/SideMenu';
import CommonHeader from '../components/CommonHeader';
import BottomTabBar from '../components/BottomTabBar';
import SettingsModal from '../components/SettingsModal';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../api/axios';

const NewWordScreen = ({ navigation, route }) => {
  const { colors } = useTheme();
  const [notificationVisible, setNotificationVisible] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  const [settingsVisible, setSettingsVisible] = useState(false);
  const notificationBtnRef = useRef(null);
  const [notificationPosition, setNotificationPosition] = useState(null);
  const [word, setWord] = useState('');
  const [meaning, setMeaning] = useState('');
  const [example, setExample] = useState('');
  const [activeTab, setActiveTab] = useState('add'); // 'add', 'learned', 'lessons'
  const [learnedWords, setLearnedWords] = useState([]);
  const [lessonCategories, setLessonCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [lessonModalVisible, setLessonModalVisible] = useState(false);

  // Theo dõi sự thay đổi của route.params để mở cài đặt
  useEffect(() => {
    if (route.params?.openSettings) {
      // Xóa param để tránh mở lại khi component re-render
      navigation.setParams({ openSettings: undefined });
      
      // Mở bảng cài đặt sau một khoảng thời gian ngắn
      setTimeout(() => {
        setSettingsVisible(true);
      }, 300);
    }
  }, [route.params]);

  // Lấy dữ liệu từ vựng đã học khi component mount hoặc khi tab thay đổi
  useEffect(() => {
    if (activeTab === 'learned' || activeTab === 'lessons') {
      fetchLearnedVocabulary();
    }
  }, [activeTab]);

  // Thêm useEffect để cập nhật lại dữ liệu khi màn hình được focus
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      console.log('NewWordScreen is focused, refreshing data...');
      if (activeTab === 'learned' || activeTab === 'lessons') {
        fetchLearnedVocabulary();
      }
    });

    // Cleanup
    return unsubscribe;
  }, [navigation, activeTab]);

  // Hàm lấy danh sách từ vựng đã học từ API
  const fetchLearnedVocabulary = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('token');
      
      if (!token) {
        console.log('Không có token');
        setLoading(false);
        return;
      }
      
      console.log('Đang gọi API lấy từ vựng đã học...');
      
      const response = await api.get('/user/learned-vocabulary', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      console.log('Kết quả API learned-vocabulary:', response.data);
      
      if (response.data && response.data.success) {
        const data = response.data.data;
        setLearnedWords(data.learnedWords || []);
        setLessonCategories(data.lessonCategories || []);
      }
    } catch (error) {
      console.error('Error fetching learned vocabulary:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddWord = () => {
    // Xử lý thêm từ mới vào danh sách
    console.log('New word:', { word, meaning, example });
    // Reset form
    setWord('');
    setMeaning('');
    setExample('');
  };

  // Hàm xử lý khi mở menu
  const handleOpenMenu = () => {
    if (notificationVisible) {
      setNotificationVisible(false);
    }
    setMenuVisible(true);
  };

  // Hàm xử lý khi mở thông báo
  const handleOpenNotification = () => {
    if (menuVisible) {
      setMenuVisible(false);
    }
    setNotificationVisible(true);
  };

  // Xử lý khi chọn một bài học
  const handleSelectLesson = (lesson) => {
    setSelectedLesson(lesson);
    setLessonModalVisible(true);
  };

  // Render item cho từ vựng đã học
  const renderWordItem = ({ item }) => (
    <View style={[styles.wordCard, { backgroundColor: colors.card }]}>
      <View style={styles.wordHeader}>
        <Text style={[styles.wordText, { color: colors.text }]}>{item.word}</Text>
        <View style={[styles.categoryTag, { backgroundColor: getCategoryColor(item.category) }]}>
          <Text style={styles.categoryText}>{item.category}</Text>
        </View>
      </View>
      <Text style={[styles.meaningText, { color: colors.lightText }]}>{item.meaning}</Text>
      {item.example && (
        <Text style={[styles.exampleText, { color: colors.lightText }]}>"{item.example}"</Text>
      )}
      <Text style={[styles.lessonText, { color: colors.primary }]}>
        Bài học: {item.lessonTitle}
      </Text>
    </View>
  );

  // Render item cho bài học
  const renderLessonItem = ({ item }) => (
    <TouchableOpacity 
      style={[styles.lessonCard, { backgroundColor: item.color }]}
      onPress={() => handleSelectLesson(item)}
    >
      <Ionicons name={item.icon} size={24} color="white" style={styles.lessonIcon} />
      <View style={styles.lessonInfo}>
        <Text style={styles.lessonTitle}>{item.title}</Text>
        <Text style={styles.lessonCount}>{item.count} từ đã học</Text>
      </View>
      <View style={styles.lessonArrow}>
        <Ionicons name="chevron-forward" size={24} color="white" />
      </View>
    </TouchableOpacity>
  );

  // Render item cho từ vựng trong modal lesson
  const renderLessonWordItem = (item, index) => (
    <View key={index} style={[styles.modalWordCard, { backgroundColor: colors.background }]}>
      <Text style={[styles.modalWordText, { color: colors.text }]}>{item.word}</Text>
      <Text style={[styles.modalMeaningText, { color: colors.lightText }]}>{item.meaning}</Text>
      {item.example && (
        <Text style={[styles.modalExampleText, { color: colors.lightText }]}>"{item.example}"</Text>
      )}
    </View>
  );

  // Lấy màu dựa trên danh mục
  const getCategoryColor = (category) => {
    switch (category) {
      case 'Animals': return '#FF7A59';
      case 'Fruits': return '#6D61CB';
      case 'Transport': return '#F9C784';
      case 'Family': return '#7ED957';
      case 'Education': return '#5DDED7';
      case 'Work': return '#F28585';
      case 'Building': return '#9D65C9';
      case 'Nature': return '#5FD068';
      default: return colors.primary;
    }
  };

  // Modal hiển thị danh sách từ vựng của bài học
  const LessonVocabularyModal = () => (
    <Modal
      visible={lessonModalVisible}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setLessonModalVisible(false)}
    >
      <View style={styles.modalContainer}>
        <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
          {selectedLesson && (
            <>
              <View style={[styles.modalHeader, { backgroundColor: selectedLesson.color }]}>
                <Text style={styles.modalTitle}>{selectedLesson.title}</Text>
                <Text style={styles.modalSubtitle}>{selectedLesson.count} từ đã học</Text>
              </View>
              
              <ScrollView style={styles.modalScrollView}>
                {selectedLesson.vocabularies.map((vocab, index) => 
                  renderLessonWordItem(vocab, index)
                )}
              </ScrollView>
              
              <TouchableOpacity
                style={[styles.modalCloseButton, { backgroundColor: selectedLesson.color }]}
                onPress={() => setLessonModalVisible(false)}
              >
                <Text style={styles.modalCloseButtonText}>Đóng</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>
    </Modal>
  );

  // Loading component
  const LoadingComponent = () => (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={[styles.loadingText, { color: colors.text }]}>Đang tải dữ liệu...</Text>
    </View>
  );

  // Nội dung tab Từ đã học
  const LearnedWordsContent = () => {
    if (loading) return <LoadingComponent />;
    
    if (learnedWords.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <Ionicons name="book-outline" size={48} color={colors.primary} />
          <Text style={[styles.emptyText, { color: colors.text }]}>
            Bạn chưa có từ vựng nào đã học. Hãy hoàn thành các bài học để có từ vựng!
          </Text>
        </View>
      );
    }
    
    return (
      <FlatList
        data={learnedWords}
        renderItem={renderWordItem}
        keyExtractor={item => item.id}
        contentContainerStyle={[styles.listContent, { backgroundColor: colors.contentBackground }]}
        showsVerticalScrollIndicator={false}
      />
    );
  };

  // Nội dung tab Bài học
  const LessonsContent = () => {
    if (loading) return <LoadingComponent />;
    
    if (lessonCategories.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <Ionicons name="book-outline" size={48} color={colors.primary} />
          <Text style={[styles.emptyText, { color: colors.text }]}>
            Bạn chưa hoàn thành bài học nào. Hãy quay lại học để có từ vựng!
          </Text>
        </View>
      );
    }
    
    return (
      <FlatList
        data={lessonCategories}
        renderItem={renderLessonItem}
        keyExtractor={item => item.id}
        contentContainerStyle={[styles.listContent, { backgroundColor: colors.contentBackground }]}
        showsVerticalScrollIndicator={false}
      />
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <CommonHeader
        title="ELearning"
        navigation={navigation}
        onMenuPress={handleOpenMenu}
        onNotificationPress={handleOpenNotification}
      />

      {/* Tab Buttons */}
      <View style={styles.tabContainer}>
        <TouchableOpacity 
          style={[
            styles.tabButton, 
            activeTab === 'add' && [styles.activeTabButton, { backgroundColor: colors.primary }]
          ]}
          onPress={() => setActiveTab('add')}
        >
          <Ionicons 
            name="add-circle-outline" 
            size={18} 
            color={activeTab === 'add' ? 'white' : colors.text} 
          />
          <Text 
            style={[
              styles.tabText, 
              { color: activeTab === 'add' ? 'white' : colors.text }
            ]}
          >
            Thêm từ mới
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[
            styles.tabButton, 
            activeTab === 'learned' && [styles.activeTabButton, { backgroundColor: colors.primary }]
          ]}
          onPress={() => setActiveTab('learned')}
        >
          <Ionicons 
            name="bookmark-outline" 
            size={18} 
            color={activeTab === 'learned' ? 'white' : colors.text} 
          />
          <Text 
            style={[
              styles.tabText, 
              { color: activeTab === 'learned' ? 'white' : colors.text }
            ]}
          >
            Từ đã học
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[
            styles.tabButton, 
            activeTab === 'lessons' && [styles.activeTabButton, { backgroundColor: colors.primary }]
          ]}
          onPress={() => setActiveTab('lessons')}
        >
          <Ionicons 
            name="book-outline" 
            size={18} 
            color={activeTab === 'lessons' ? 'white' : colors.text} 
          />
          <Text 
            style={[
              styles.tabText, 
              { color: activeTab === 'lessons' ? 'white' : colors.text }
            ]}
          >
            Bài học
          </Text>
        </TouchableOpacity>
      </View>

      {/* Main Content */}
      {activeTab === 'add' && (
        <ScrollView 
          style={[styles.content, { backgroundColor: colors.contentBackground }]}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.formContainer}>
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: colors.text }]}>Từ mới</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.border, color: colors.text }]}
                placeholder="Nhập từ mới"
                placeholderTextColor={colors.lightText}
                value={word}
                onChangeText={setWord}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: colors.text }]}>Nghĩa</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.border, color: colors.text }]}
                placeholder="Nhập nghĩa của từ"
                placeholderTextColor={colors.lightText}
                value={meaning}
                onChangeText={setMeaning}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: colors.text }]}>Ví dụ</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.border, color: colors.text }]}
                placeholder="Nhập ví dụ"
                placeholderTextColor={colors.lightText}
                value={example}
                onChangeText={setExample}
                multiline
              />
            </View>

            <TouchableOpacity 
              style={[styles.addButton, { backgroundColor: colors.primary }]}
              onPress={handleAddWord}
            >
              <Text style={styles.addButtonText}>Thêm từ mới</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}

      {activeTab === 'learned' && <LearnedWordsContent />}
      {activeTab === 'lessons' && <LessonsContent />}

      {/* Bottom Navigation */}
      <BottomTabBar navigation={navigation} activeScreen="NewWord" />

      {/* Notification Dropdown */}
      <NotificationDropdown 
        isVisible={notificationVisible} 
        onClose={() => setNotificationVisible(false)} 
        position={notificationPosition}
      />
      
      {/* Side Menu */}
      <SideMenu 
        isVisible={menuVisible} 
        onClose={() => setMenuVisible(false)}
        navigation={navigation}
      />

      {/* Settings Modal */}
      <SettingsModal 
        visible={settingsVisible} 
        onClose={() => setSettingsVisible(false)} 
      />

      {/* Lesson Vocabulary Modal */}
      <LessonVocabularyModal />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginBottom: 10,
    justifyContent: 'space-between',
  },
  tabButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  activeTabButton: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  tabText: {
    marginLeft: 5,
    fontSize: 14,
    fontFamily: 'FFDin',
  },
  formContainer: {
    flex: 1,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontFamily: 'FFDin',
    marginBottom: 8,
  },
  input: {
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    fontFamily: 'FFDin',
    minHeight: 50,
  },
  addButton: {
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  addButtonText: {
    color: 'white',
    fontSize: 16,
    fontFamily: 'FFDin',
    fontWeight: 'bold',
  },
  listContent: {
    padding: 20,
  },
  wordCard: {
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  wordHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  wordText: {
    fontSize: 18,
    fontFamily: 'Futura',
    fontWeight: 'bold',
  },
  categoryTag: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 20,
  },
  categoryText: {
    color: 'white',
    fontSize: 12,
    fontFamily: 'FFDin',
  },
  meaningText: {
    fontSize: 14,
    fontFamily: 'FFDin',
    marginBottom: 10,
  },
  exampleText: {
    fontSize: 14,
    fontFamily: 'FFDin',
    fontStyle: 'italic',
    marginBottom: 10,
  },
  lessonText: {
    fontSize: 12,
    fontFamily: 'FFDin',
    marginTop: 5,
  },
  lessonCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  lessonIcon: {
    marginRight: 15,
  },
  lessonInfo: {
    flex: 1,
  },
  lessonTitle: {
    fontSize: 16,
    fontFamily: 'Futura',
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 5,
  },
  lessonCount: {
    fontSize: 14,
    fontFamily: 'FFDin',
    color: 'white',
    opacity: 0.9,
  },
  lessonArrow: {
    padding: 5,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    fontFamily: 'FFDin',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    marginTop: 20,
    fontSize: 16,
    fontFamily: 'FFDin',
    textAlign: 'center',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    width: '90%',
    maxHeight: '80%',
    borderRadius: 15,
    overflow: 'hidden',
  },
  modalHeader: {
    padding: 15,
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 18,
    fontFamily: 'Futura',
    fontWeight: 'bold',
    color: 'white',
  },
  modalSubtitle: {
    fontSize: 14,
    fontFamily: 'FFDin',
    color: 'white',
    opacity: 0.9,
  },
  modalScrollView: {
    padding: 15,
  },
  modalWordCard: {
    padding: 15,
    marginBottom: 10,
    borderRadius: 10,
    borderLeftWidth: 3,
    borderLeftColor: '#2196F3',
  },
  modalWordText: {
    fontSize: 16,
    fontFamily: 'Futura',
    fontWeight: 'bold',
    marginBottom: 5,
  },
  modalMeaningText: {
    fontSize: 14,
    fontFamily: 'FFDin',
    marginBottom: 5,
  },
  modalExampleText: {
    fontSize: 14,
    fontFamily: 'FFDin',
    fontStyle: 'italic',
  },
  modalCloseButton: {
    padding: 15,
    alignItems: 'center',
  },
  modalCloseButtonText: {
    color: 'white',
    fontSize: 16,
    fontFamily: 'FFDin',
    fontWeight: 'bold',
  }
});

export default NewWordScreen;
