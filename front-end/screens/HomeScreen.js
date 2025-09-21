import React, { useState, useRef, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import { LinearGradient } from 'expo-linear-gradient';
import NotificationDropdown from '../components/NotificationDropdown';
import SideMenu from '../components/SideMenu';
import CommonHeader from '../components/CommonHeader';
import BottomTabBar from '../components/BottomTabBar';
import SettingsModal from '../components/SettingsModal';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../api/axios';

const HomeScreen = ({ navigation, route }) => {
  const { colors } = useTheme();
  const [notificationVisible, setNotificationVisible] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  const [settingsVisible, setSettingsVisible] = useState(false);
  const notificationBtnRef = useRef(null);
  const [notificationPosition, setNotificationPosition] = useState(null);
  const [totalCorrectWords, setTotalCorrectWords] = useState(0);
  const [loading, setLoading] = useState(true);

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

  // Thêm useEffect để cập nhật lại dữ liệu khi màn hình được focus
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      console.log('HomeScreen is focused, refreshing data...');
      fetchUserStats();
    });

    // Cleanup
    return unsubscribe;
  }, [navigation]);

  // Lấy dữ liệu số từ vựng đã học từ API
  useEffect(() => {
    fetchUserStats();
  }, []);

  // Hàm lấy thống kê từ API
  const fetchUserStats = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('token');
      
      if (!token) {
        console.log('Không có token');
        setLoading(false);
        return;
      }
      
      console.log('Đang gọi API lấy thống kê người dùng...');
      
      const response = await api.get('/user/stats', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      console.log('Kết quả API stats:', response.data);
      
      if (response.data && response.data.success) {
        const data = response.data.data;
        setTotalCorrectWords(data.correctWords || 0);
      }
    } catch (error) {
      console.error('Error fetching user stats:', error);
    } finally {
      setLoading(false);
    }
  };

  // Lưu vị trí nút thông báo để hiển thị dropdown ở đúng vị trí
  const measureNotificationBtn = () => {
    if (notificationBtnRef.current) {
      notificationBtnRef.current.measure((x, y, width, height, pageX, pageY) => {
        setNotificationPosition({ top: pageY, right: pageX });
      });
    }
  };

  // Đóng thông báo khi bấm vào phần khác của màn hình
  useEffect(() => {
    if (notificationVisible) {
      measureNotificationBtn();
    }
  }, [notificationVisible]);

  // Hàm xử lý khi mở menu
  const handleOpenMenu = () => {
    // Đóng thông báo nếu đang mở
    if (notificationVisible) {
      setNotificationVisible(false);
    }
    setMenuVisible(true);
  };

  // Hàm xử lý khi mở thông báo
  const handleOpenNotification = () => {
    // Đóng menu nếu đang mở
    if (menuVisible) {
      setMenuVisible(false);
    }
    measureNotificationBtn();
    setNotificationVisible(true);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <CommonHeader
        title="ELearning"
        navigation={navigation}
        onMenuPress={handleOpenMenu}
        onNotificationPress={handleOpenNotification}
        notificationRef={notificationBtnRef}
      />

      {/* Main Content */}
      <ScrollView 
        style={[styles.content, { backgroundColor: colors.contentBackground }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Welcome Section */}
        <View style={styles.welcomeSection}>
          <Text style={[styles.welcomeText, { color: colors.lightText }]}>Xin chào,</Text>
          <Text style={[styles.nameText, { color: colors.text }]}>Học viên</Text>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity 
            onPress={() => navigation.navigate('Learn')}
            style={[styles.actionButton, { backgroundColor: '#5DDED7' }]}
          >
            <Ionicons name="book-outline" size={20} color="white" />
            <Text style={styles.actionText}>Học</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            onPress={() => navigation.navigate('NewWord')}
            style={[styles.actionButton, { backgroundColor: '#6D61CB' }]}
          >
            <Ionicons name="add-outline" size={20} color="white" />
            <Text style={styles.actionText}>Từ mới</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.actionButton, { backgroundColor: '#FF7A59' }]}
          >
            <Ionicons name="flash-outline" size={20} color="white" />
            <Text style={styles.actionText}>A.I Learn</Text>
          </TouchableOpacity>
        </View>

        {/* Progress Section */}
        <View style={styles.progressSection}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Tiến độ học tập</Text>
          <LinearGradient
            colors={[colors.gradientStart, colors.gradientEnd]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.progressCard}
          >
            <Text style={styles.progressTitle}>Từ vựng đã học</Text>
            {loading ? (
              <ActivityIndicator size="small" color="white" style={{marginTop: 5}} />
            ) : (
              <Text style={styles.progressValue}>{totalCorrectWords} từ</Text>
            )}
          </LinearGradient>
        </View>

        {/* Recommended Section */}
        <View style={styles.progressSection}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Gợi ý cho bạn</Text>
          <TouchableOpacity 
            onPress={() => navigation.navigate('NewWord')}
            style={[styles.recommendedButton, { backgroundColor: colors.primary }]}
          >
            <Text style={styles.recommendedButtonText}>Thêm từ mới ngay</Text>
            <Ionicons name="arrow-forward" size={20} color="white" />
          </TouchableOpacity>
          
          {/* A.I Learn Recommendation */}
          <TouchableOpacity 
            onPress={() => console.log('A.I recommendation pressed')}
            style={[
              styles.recommendedButton, 
              { backgroundColor: '#FF7B54', marginTop: 10 }
            ]}
          >
            <Text style={styles.recommendedButtonText}>Dùng A.I để học nhanh hơn</Text>
            <Ionicons name="flash" size={20} color="white" />
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Bottom Navigation */}
      <BottomTabBar navigation={navigation} activeScreen="Home" />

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
  welcomeSection: {
    marginBottom: 30,
  },
  welcomeText: {
    fontSize: 16,
    fontFamily: 'FFDin',
  },
  nameText: {
    fontSize: 24,
    fontFamily: 'Futura',
    marginTop: 5,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 5,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  actionText: {
    color: 'white',
    marginLeft: 10,
    fontFamily: 'FFDin',
    fontSize: 16,
  },
  progressSection: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 20,
    fontFamily: 'Futura',
    marginBottom: 15,
  },
  progressCard: {
    padding: 20,
    borderRadius: 10,
  },
  progressTitle: {
    fontSize: 16,
    fontFamily: 'FFDin',
    marginBottom: 10,
    color: 'white',
  },
  progressValue: {
    fontSize: 24,
    fontFamily: 'Futura',
    fontWeight: 'bold',
    color: 'white',
  },
  recommendedButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 15,
    borderRadius: 10,
    marginTop: 10,
  },
  recommendedButtonText: {
    color: 'white',
    fontFamily: 'FFDin',
    fontSize: 16,
  },
});

export default HomeScreen;
