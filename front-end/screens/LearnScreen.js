import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../contexts/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import CommonHeader from '../components/CommonHeader';
import BottomTabBar from '../components/BottomTabBar';
import SideMenu from '../components/SideMenu';
import api from '../api/axios';
import { useAuth } from '../contexts/AuthContext';
import { useFocusEffect } from '@react-navigation/native';

const LearnScreen = ({ navigation }) => {
  const { colors } = useTheme();
  const { user } = useAuth();
  const [isMenuVisible, setIsMenuVisible] = useState(false);
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Di chuyển fetchLessons ra ngoài useEffect
  const fetchLessons = async () => {
    try {
      setLoading(true);
      setError(null); // Reset error khi thử lại
      const token = await AsyncStorage.getItem('token');
      
      if (!token) {
        setError('Bạn cần đăng nhập để xem bài học');
        setLoading(false);
        return;
      }
      
      const response = await api.get('/lessons', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      console.log('API Response:', JSON.stringify(response.data)); // Log để debug
      
      if (response.data && Array.isArray(response.data)) {
        // Trường hợp API trả về mảng trực tiếp
        const formattedLessons = response.data.map(lesson => {
          // Tính toán lại progress dựa trên completedWords và totalWords
          const progress = lesson.totalWords > 0 
            ? Math.round((lesson.completedWords / lesson.totalWords) * 100) 
            : 0;
            
          return {
            id: lesson._id || lesson.id,
            title: lesson.title || 'Không có tiêu đề',
            description: lesson.description || 'Không có mô tả',
            icon: lesson.icon || '📚',
            progress: progress, // Sử dụng giá trị đã tính toán
            completedWords: lesson.completedWords || 0,
            totalWords: lesson.totalWords || 0
          };
        });
        setLessons(formattedLessons);
      } else if (response.data && response.data.data && Array.isArray(response.data.data)) {
        // Trường hợp API trả về {success: true, data: [...]}
        const formattedLessons = response.data.data.map(lesson => {
          // Tính toán lại progress dựa trên completedWords và totalWords
          const progress = lesson.totalWords > 0 
            ? Math.round((lesson.completedWords / lesson.totalWords) * 100) 
            : 0;
            
          return {
            id: lesson._id || lesson.id,
            title: lesson.title || 'Không có tiêu đề',
            description: lesson.description || 'Không có mô tả',
            icon: lesson.icon || '📚',
            progress: progress, // Sử dụng giá trị đã tính toán
            completedWords: lesson.completedWords || 0,
            totalWords: lesson.totalWords || 0
          };
        });
        setLessons(formattedLessons);
        
        // Kiểm tra nếu không có bài học nào
        if (formattedLessons.length === 0) {
          setError('Chưa có bài học nào trong hệ thống. Vui lòng thêm bài học vào cơ sở dữ liệu.');
        }
      } else {
        console.error('Unexpected API response format:', response.data);
        setError('Định dạng dữ liệu không hợp lệ');
      }
    } catch (error) {
      console.error('Error fetching lessons:', error);
      setError('Đã xảy ra lỗi khi tải bài học: ' + (error.message || 'Không rõ lỗi'));
    } finally {
      setLoading(false);
    }
  };

  // Fetch lessons when the screen is first loaded
  useEffect(() => {
    fetchLessons();
  }, []);

  // Fetch lessons each time the screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      console.log('LearnScreen focused - reloading lessons data');
      fetchLessons();
      return () => {
        // Cleanup if needed
      };
    }, [])
  );

  const handleStartLesson = (lesson) => {
    navigation.navigate('LessonDetail', {
      lessonId: lesson.id,
      lessonTitle: lesson.title,
      wordCount: lesson.totalWords
    });
  };

  const renderLessonCard = (lesson) => {
    const getCardGradient = () => {
      switch (lesson.title) {
        case 'Animals': return ['#FF9966', '#FF5E62'];
        case 'Fruits': return ['#56AB2F', '#A8E063'];
        case 'Transport': return ['#36D1DC', '#5B86E5'];
        case 'Family': return ['#DA4453', '#89216B'];
        case 'Work': return ['#FF512F', '#F09819'];
        default: return [colors.primary, colors.primary];
      }
    };

    // Tính toán màu sắc dựa trên tiến trình
    const getProgressColor = () => {
      if (lesson.progress >= 80) return '#4CAF50'; // Xanh lá - hoàn thành tốt
      if (lesson.progress >= 40) return '#FFC107'; // Vàng - đang tiến triển
      return '#FFFFFF'; // Trắng - mới bắt đầu
    };

    // Xác định trạng thái hoàn thành của bài học
    const getCompletionStatus = () => {
      // Xem xét completedWords thay vì chỉ dựa vào progress
      if (lesson.completedWords >= lesson.totalWords) return 'Hoàn thành';
      if (lesson.progress >= 50) return 'Đang học';
      if (lesson.progress > 0) return 'Mới bắt đầu';
      return 'Chưa học';
    };

    // Lấy màu cho badge trạng thái
    const getStatusBadgeColor = () => {
      // Xem xét completedWords thay vì chỉ dựa vào progress
      if (lesson.completedWords >= lesson.totalWords) return '#4CAF50'; // Xanh lá - hoàn thành
      if (lesson.progress >= 50) return '#2196F3'; // Xanh dương - đang học
      if (lesson.progress > 0) return '#FFC107'; // Vàng - mới bắt đầu
      return 'rgba(255, 255, 255, 0.5)'; // Trắng mờ - chưa học
    };

    // Kiểm tra xem bài học đã hoàn thành hay chưa
    const isCompleted = lesson.completedWords >= lesson.totalWords;

    return (
      <LinearGradient
        key={lesson.id}
        colors={getCardGradient()}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.lessonCard}
      >
        {/* Badge trạng thái */}
        <View style={[
          styles.statusBadge, 
          { backgroundColor: getStatusBadgeColor() }
        ]}>
          <Text style={styles.statusText}>{getCompletionStatus()}</Text>
        </View>

        <View style={styles.lessonHeader}>
          <Text style={styles.lessonIcon}>{lesson.icon}</Text>
          <View style={styles.lessonTitleContainer}>
            <Text style={styles.lessonTitle}>{lesson.title}</Text>
            <Text style={styles.lessonDescription}>{lesson.description}</Text>
          </View>
        </View>

        <View style={styles.progressContainer}>
          <View style={[styles.progressBarContainer, { backgroundColor: 'rgba(255, 255, 255, 0.3)' }]}>
            <View 
              style={[
                styles.progressBar, 
                { 
                  width: `${lesson.progress}%`,
                  backgroundColor: '#FFFFFF',
                  shadowColor: '#FFFFFF',
                  shadowOffset: { width: 0, height: 0 },
                  shadowOpacity: 0.5,
                  shadowRadius: 3,
                  elevation: lesson.progress > 0 ? 5 : 0
                }
              ]} 
            />
          </View>
          <Text style={styles.progressText}>
            <Text style={{ color: '#FFFFFF', fontWeight: 'bold' }}>{lesson.completedWords}</Text>/{lesson.totalWords} từ
            {lesson.progress > 0 && (
              <Text style={{ marginLeft: 5 }}>({lesson.progress}%)</Text>
            )}
          </Text>
        </View>

        <TouchableOpacity 
          style={[
            styles.startButton,
            isCompleted && { backgroundColor: 'rgba(76, 175, 80, 0.8)' }
          ]}
          onPress={() => handleStartLesson(lesson)}
        >
          <Text style={[
            styles.startButtonText,
            isCompleted && { color: '#FFFFFF' }
          ]}>
            {isCompleted ? 'Ôn lại' : 'Học ngay'}
          </Text>
          <Ionicons 
            name="arrow-forward" 
            size={16} 
            color={isCompleted ? '#FFFFFF' : "#6D61CB"} 
          />
        </TouchableOpacity>
      </LinearGradient>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <CommonHeader 
        title="ELearning" 
        showBackButton={false} 
        onMenuPress={() => setIsMenuVisible(true)}
      />
      
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={[styles.loadingText, { color: colors.text }]}>Đang tải bài học...</Text>
          </View>
        ) : error ? (
          <View style={styles.errorContainer}>
            <Ionicons name="alert-circle-outline" size={48} color={colors.error} />
            <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
            <TouchableOpacity 
              style={[styles.retryButton, { backgroundColor: colors.primary }]}
              onPress={() => fetchLessons()}
            >
              <Text style={styles.retryButtonText}>Thử lại</Text>
            </TouchableOpacity>
          </View>
        ) : lessons.length === 0 ? (
          <View style={styles.errorContainer}>
            <Ionicons name="book-outline" size={48} color={colors.primary} />
            <Text style={[styles.errorText, { color: colors.text }]}>
              Chưa có bài học nào trong hệ thống. Vui lòng thêm bài học vào cơ sở dữ liệu.
            </Text>
          </View>
        ) : (
          lessons.map(renderLessonCard)
        )}
      </ScrollView>
      
      <BottomTabBar navigation={navigation} activeScreen="Learn" />
      <SideMenu 
        isVisible={isMenuVisible}
        onClose={() => setIsMenuVisible(false)}
        navigation={navigation}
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
  lessonCard: {
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
  },
  lessonHeader: {
    marginBottom: 15,
    flexDirection: 'row',
    alignItems: 'center',
  },
  lessonIcon: {
    fontSize: 24,
    marginRight: 10,
  },
  lessonTitleContainer: {
    flexDirection: 'column',
  },
  lessonTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 5,
  },
  lessonDescription: {
    fontSize: 16,
    color: '#FFFFFF',
    opacity: 0.9,
  },
  progressContainer: {
    marginBottom: 15,
  },
  progressBarContainer: {
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 3,
    marginBottom: 8,
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 14,
    color: '#FFFFFF',
    opacity: 0.9,
  },
  startButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 25,
    paddingVertical: 12,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-end',
  },
  startButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6D61CB',
    marginRight: 8,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 50,
  },
  loadingText: {
    marginTop: 15,
    fontSize: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 50,
  },
  errorText: {
    marginTop: 15,
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  statusBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    padding: 5,
    borderRadius: 10,
  },
  statusText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
});

export default LearnScreen;
