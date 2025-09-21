import React, { useState, useRef, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Image, ScrollView, ActivityIndicator, Modal } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import NotificationDropdown from '../components/NotificationDropdown';
import SideMenu from '../components/SideMenu';
import CommonHeader from '../components/CommonHeader';
import BottomTabBar from '../components/BottomTabBar';
import SettingsModal from '../components/SettingsModal';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../api/axios';
import { FontAwesome5 } from '@expo/vector-icons';

const PersonalScreen = ({ navigation, route }) => {
  const { colors } = useTheme();
  const { user } = useAuth();
  const [notificationVisible, setNotificationVisible] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  const [settingsVisible, setSettingsVisible] = useState(false);
  const notificationBtnRef = useRef(null);
  const [notificationPosition, setNotificationPosition] = useState(null);
  
  // Thêm state cho thống kê
  const [stats, setStats] = useState({
    totalLessons: 0,        // Tổng số bài đã bắt đầu học nhưng chưa hoàn thành (completedWords > 0 và < totalWords)
    totalCorrectWords: 0,   // Tổng số từ đã làm đúng trong quiz từ tất cả bài học
    totalQuizzes: 0,        // Tổng số bài đã hoàn thành (completedWords = totalWords)
    categoryWords: []       // Số từ vựng đã học đúng trong mỗi chủ đề
  });
  const [loading, setLoading] = useState(true);

  // Fetch dữ liệu thống kê khi component mount hoặc user thay đổi
  useEffect(() => {
    fetchUserStats();
  }, [user]);

  // Thêm useEffect để cập nhật lại dữ liệu khi màn hình được focus
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      console.log('PersonalScreen is focused, refreshing data...');
      fetchUserStats();
    });

    // Cleanup
    return unsubscribe;
  }, [navigation]);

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

  // In ra dữ liệu người dùng để debug
  useEffect(() => {
    console.log('User data:', user);
  }, [user]);

  // Lấy dữ liệu thống kê từ API
  const fetchUserStats = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('token');
      
      if (!token || !user) {
        console.log('Không có token hoặc user:', { token: !!token, user });
        setLoading(false);
        return;
      }
      
      console.log('Đang gọi API lấy thống kê người dùng...');
      
      // Trước khi gọi API stats, lấy thông tin bài học từ API lessons để có danh sách bài học chuẩn
      try {
        const lessonsResponse = await api.get('/lessons', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        
        console.log('Lessons response:', lessonsResponse.data);
        
        // Chuẩn bị dữ liệu dự phòng từ API lessons trong trường hợp API stats lỗi
        if (lessonsResponse.data && lessonsResponse.data.data) {
          const lessons = lessonsResponse.data.data;
          
          // Đếm số bài đang học (progress > 0 nhưng chưa hoàn thành)
          const inProgressCount = lessons.filter(l => 
            l.progress > 0 && l.progress < 1 && l.completedWords < l.totalWords
          ).length;
          
          // Đếm số bài đã hoàn thành
          const completedCount = lessons.filter(l => 
            l.completedWords >= l.totalWords || l.progress >= 1
          ).length;
          
          // Tổng số từ đã học đúng - lấy từ API user/stats
          let totalCorrectWords = 0;
          
          // Mặc định số liệu dự phòng dựa trên dữ liệu thực từ API lessons
          setStats({
            totalLessons: inProgressCount,
            totalCorrectWords: totalCorrectWords,
            totalQuizzes: completedCount,
            categoryWords: []
          });
          
          // Tạo danh mục từ vựng từ bài học
          const categoryWords = [];
          const categories = {};
          
          // Gom nhóm bài học theo danh mục
          lessons.forEach(lesson => {
            const categoryName = lesson.title.split(' ')[0]; // Lấy từ đầu tiên của tên bài học làm tên danh mục
            if (!categories[categoryName]) {
              categories[categoryName] = 0;
            }
            
            // Số từ đúng sẽ được cập nhật từ API user/stats
            categories[categoryName] = 0;
          });
          
          // Chuyển đổi danh mục thành mảng
          Object.keys(categories).forEach(name => {
            categoryWords.push({
              name,
              wordCount: categories[name]
            });
          });
          
          // Cập nhật danh mục từ vựng
          setStats(prev => ({
            ...prev,
            categoryWords
          }));
        }
      } catch (error) {
        console.error('Error fetching lessons data:', error);
      }
      
      // Sau đó gọi API stats để lấy thống kê chi tiết
      try {
        const response = await api.get('/user/stats', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        
        console.log('Kết quả API stats:', response.data);
        
        if (response.data && response.data.success) {
          const data = response.data.data;
          
          // Xử lý dữ liệu thống kê từ API stats
          setStats(prev => ({
            totalLessons: data.startedLessons,
            totalCorrectWords: data.correctWords,
            totalQuizzes: data.completedLessons,
            categoryWords: data.categoryWords && data.categoryWords.length > 0 
              ? data.categoryWords 
              : prev.categoryWords
          }));
        }
      } catch (error) {
        console.error('Error fetching user stats:', error);
        
        // Trường hợp API gặp lỗi, đảm bảo rằng setStats đã được gọi trước đó từ API lessons
        // Nếu không có dữ liệu nào, dùng dữ liệu mẫu
        setStats(prevStats => {
          if (!prevStats.categoryWords || prevStats.categoryWords.length === 0) {
            return {
              ...prevStats,
              categoryWords: [
                { name: 'Animals', wordCount: 0 },
                { name: 'Fruits', wordCount: 0 },
                { name: 'Transport', wordCount: 0 },
                { name: 'Family', wordCount: 0 },
                { name: 'Work', wordCount: 0 }
              ]
            };
          }
          return prevStats;
        });
      }
    } catch (error) {
      console.error('Error in fetchUserStats:', error);
    } finally {
      setLoading(false);
    }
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

  // Lấy tên người dùng để hiển thị
  const getUserName = () => {
    if (user) {
      // Check các trường hợp khác nhau của object user
      if (user.fullName) return user.fullName;
      if (user.name) return user.name;
      return 'Người dùng';
    }
    return 'Người dùng';
  };

  // Dữ liệu mục cài đặt
  const settingsItems = [
    {
      id: 'profile',
      title: 'Thông tin cá nhân',
      icon: 'person-circle-outline',
      color: '#FF7A59',
      onPress: () => setShowUserInfoModal(true)
    },
    {
      id: 'password',
      title: 'Thay đổi mật khẩu',
      icon: 'key-outline',
      color: '#6D61CB',
      onPress: () => console.log('Thay đổi mật khẩu')
    },
    {
      id: 'notification',
      title: 'Cài đặt thông báo',
      icon: 'notifications-outline',
      color: '#5DDED7',
      onPress: () => console.log('Cài đặt thông báo')
    },
    {
      id: 'theme',
      title: 'Giao diện',
      icon: 'color-palette-outline',
      color: '#F9C784',
      onPress: () => setSettingsVisible(true)
    },
  ];

  // Dữ liệu mặc định khi không có dữ liệu từ API
  const defaultVocabularyStats = [
    {
      name: 'Animals',
      wordCount: 0,
      icon: 'paw',
      color: '#FF6B6B'
    },
    {
      name: 'Fruits',
      wordCount: 0,
      icon: 'apple-alt',
      color: '#4ECDC4'
    },
    {
      name: 'Transport',
      wordCount: 0,
      icon: 'car',
      color: '#FFD166'
    },
    {
      name: 'Family',
      wordCount: 0,
      icon: 'users',
      color: '#6A0572'
    },
    {
      name: 'Work',
      wordCount: 0,
      icon: 'briefcase',
      color: '#1A535C'
    }
  ];

  // Xử lý dữ liệu thống kê từ vựng
  const getVocabularyStats = () => {
    if (!stats || !stats.categoryWords || stats.categoryWords.length === 0) {
      return defaultVocabularyStats;
    }

    // Map dữ liệu API với dữ liệu mặc định để giữ màu sắc và biểu tượng
    const mappedStats = defaultVocabularyStats.map(defaultCategory => {
      // Tìm danh mục tương ứng trong dữ liệu API
      const apiCategory = stats.categoryWords.find(
        cat => cat.name.toLowerCase() === defaultCategory.name.toLowerCase()
      );
      
      // Nếu tìm thấy, dùng số từ từ API, nếu không dùng giá trị mặc định
      return {
        ...defaultCategory,
        wordCount: apiCategory ? apiCategory.wordCount : defaultCategory.wordCount
      };
    });
    
    return mappedStats;
  };

  // Hiển thị modal thông tin người dùng
  const [showUserInfoModal, setShowUserInfoModal] = useState(false);
  const UserInfoModal = () => (
    <Modal
      visible={showUserInfoModal}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setShowUserInfoModal(false)}
    >
      <View style={styles.modalContainer}>
        <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
          <Text style={[styles.modalTitle, { color: colors.text }]}>Thông tin cá nhân</Text>
          
          <View style={styles.userInfoItem}>
            <Text style={[styles.userInfoLabel, { color: colors.text }]}>Email:</Text>
            <Text style={[styles.userInfoValue, { color: colors.text }]}>{user?.email || 'Chưa có thông tin'}</Text>
          </View>
          
          <View style={styles.userInfoItem}>
            <Text style={[styles.userInfoLabel, { color: colors.text }]}>Tên người dùng:</Text>
            <Text style={[styles.userInfoValue, { color: colors.text }]}>{getUserName()}</Text>
          </View>
          
          <View style={styles.userInfoItem}>
            <Text style={[styles.userInfoLabel, { color: colors.text }]}>Số bài đã học:</Text>
            <Text style={[styles.userInfoValue, { color: colors.text }]}>{stats.totalLessons}</Text>
          </View>
          
          <View style={styles.userInfoItem}>
            <Text style={[styles.userInfoLabel, { color: colors.text }]}>Số bài đã hoàn thành:</Text>
            <Text style={[styles.userInfoValue, { color: colors.text }]}>{stats.totalQuizzes}</Text>
          </View>
          
          <TouchableOpacity 
            style={[styles.closeButton, { backgroundColor: colors.primary }]}
            onPress={() => setShowUserInfoModal(false)}
          >
            <Text style={styles.closeButtonText}>Đóng</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <CommonHeader
        title="ELearning"
        navigation={navigation}
        onMenuPress={handleOpenMenu}
        onNotificationPress={handleOpenNotification}
      />

      {/* Main Content */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.text }]}>Đang tải dữ liệu...</Text>
        </View>
      ) : (
        <ScrollView 
          style={[styles.content, { backgroundColor: colors.contentBackground }]}
          showsVerticalScrollIndicator={false}
        >
          {/* Profile Card */}
          <LinearGradient
            colors={[colors.gradientStart, colors.gradientEnd]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.profileCard}
          >
            <View style={styles.profileInfo}>
              <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
                <Text style={styles.avatarText}>{getUserName().charAt(0) || 'U'}</Text>
              </View>
              <View style={styles.userInfo}>
                <Text style={styles.userName}>Học viên: {getUserName()}</Text>
                <Text style={styles.userEmail}>{user?.email || 'user@example.com'}</Text>
              </View>
            </View>
          </LinearGradient>

          {/* Statistics */}
          <View style={styles.sectionContainer}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Thống kê học tập</Text>
            <View style={styles.statsGrid}>
              <View style={[styles.statCard, { backgroundColor: '#FFC107' }]}>
                <View style={styles.statIconContainer}>
                  <Ionicons name="book-outline" size={24} color="white" />
                </View>
                <Text style={styles.statNumber}>{stats.totalLessons}</Text>
                <Text style={styles.statLabel}>Bài đang học</Text>
              </View>
              
              <View style={[styles.statCard, { backgroundColor: '#4CAF50' }]}>
                <View style={styles.statIconContainer}>
                  <Ionicons name="checkmark-outline" size={24} color="white" />
                </View>
                <Text style={styles.statNumber}>{stats.totalCorrectWords}</Text>
                <Text style={styles.statLabel}>Từ đã học</Text>
              </View>
              
              <View style={[styles.statCard, { backgroundColor: '#2196F3' }]}>
                <View style={styles.statIconContainer}>
                  <Ionicons name="trophy-outline" size={24} color="white" />
                </View>
                <Text style={styles.statNumber}>{stats.totalQuizzes}</Text>
                <Text style={styles.statLabel}>Bài đã hoàn thành</Text>
              </View>
            </View>
          </View>

          {/* Vocabulary */}
          <View style={styles.sectionContainer}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Từ vựng</Text>
            <ScrollView contentContainerStyle={styles.statsGrid}>
              {getVocabularyStats().map((category, index) => (
                <View key={index} style={[styles.vocabCard, { borderLeftWidth: 5, borderColor: category.color }]}>
                  <View style={[styles.vocabIconContainer, { backgroundColor: category.color }]}>
                    <FontAwesome5 name={category.icon} size={24} color="#FFFFFF" />
                  </View>
                  <Text style={styles.vocabTitle}>{category.name}</Text>
                  <Text style={styles.vocabCount}>{category.wordCount} từ</Text>
                  
                  {/* Thêm thanh tiến trình giống LearnScreen */}
                  <View style={styles.vocabProgressContainer}>
                    <View style={styles.vocabProgressBar}>
                      <View 
                        style={[
                          styles.vocabProgress, 
                          { 
                            width: category.wordCount > 0 ? '100%' : '0%',
                            backgroundColor: category.color 
                          }
                        ]} 
                      />
                    </View>
                  </View>
                </View>
              ))}
            </ScrollView>
          </View>

          {/* Settings */}
          <View style={styles.sectionContainer}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Cài đặt</Text>
            <View style={styles.settingsGrid}>
              {settingsItems.map((item) => (
                <TouchableOpacity 
                  key={item.id}
                  style={[styles.settingCard, { backgroundColor: item.color }]}
                  onPress={item.onPress}
                >
                  <Ionicons name={item.icon} size={28} color="white" style={styles.settingIcon} />
                  <Text style={styles.settingTitle}>{item.title}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </ScrollView>
      )}

      {/* Bottom Navigation */}
      <BottomTabBar navigation={navigation} activeScreen="Personal" />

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
      
      {/* User Info Modal */}
      <UserInfoModal />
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
  },
  profileCard: {
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
  },
  profileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginRight: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: 'white',
    fontSize: 32,
    fontWeight: 'bold',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 22,
    fontFamily: 'FFDin',
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 5,
  },
  userEmail: {
    fontSize: 14,
    fontFamily: 'FFDin',
    color: 'white',
    opacity: 0.8,
  },
  sectionContainer: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 20,
    fontFamily: 'Futura',
    fontWeight: 'bold',
    marginBottom: 15,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  statCard: {
    width: '31%',
    borderRadius: 15,
    padding: 15,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  statIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  statNumber: {
    fontSize: 24,
    fontFamily: 'Futura',
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 5,
  },
  statLabel: {
    fontSize: 12,
    fontFamily: 'FFDin',
    color: 'white',
    textAlign: 'center',
  },
  vocabCard: {
    width: '45%',
    borderRadius: 15,
    padding: 15,
    backgroundColor: 'white',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 5,
    marginBottom: 15,
    marginHorizontal: '2.5%',
    alignItems: 'center',
    position: 'relative',
  },
  vocabIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  vocabTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 5,
    textAlign: 'center',
  },
  vocabCount: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 10,
  },
  vocabProgressContainer: {
    width: '100%',
    marginTop: 10,
  },
  vocabProgressBar: {
    height: 4,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
    borderRadius: 2,
  },
  vocabProgress: {
    height: '100%',
    borderRadius: 2,
  },
  settingsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  settingCard: {
    width: '48%',
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  settingIcon: {
    marginBottom: 10,
  },
  settingTitle: {
    fontSize: 14,
    fontFamily: 'FFDin',
    color: 'white',
    textAlign: 'center',
  },
  // Thêm styles cho modal thông tin người dùng
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    width: '80%',
    borderRadius: 15,
    padding: 20,
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  userInfoItem: {
    flexDirection: 'row',
    width: '100%',
    marginBottom: 15,
  },
  userInfoLabel: {
    width: '40%',
    fontSize: 16,
    fontWeight: 'bold',
  },
  userInfoValue: {
    width: '60%',
    fontSize: 16,
  },
  closeButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    marginTop: 10,
  },
  closeButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});

export default PersonalScreen;
