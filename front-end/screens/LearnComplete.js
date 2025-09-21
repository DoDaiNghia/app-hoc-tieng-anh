import React, { useEffect, useLayoutEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Image,
  Dimensions,
  Animated,
  BackHandler
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import LottieView from 'lottie-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import CommonHeader from '../components/CommonHeader';
import GradientText from '../components/GradientText';

const { width } = Dimensions.get('window');

const LearnComplete = ({ route }) => {
  const { score = 0, total = 10, lessonTitle = 'Basic Words', lessonId } = route.params || {};
  const navigation = useNavigation();
  const { colors } = useTheme();
  const scaleAnim = new Animated.Value(0.5);
  const opacityAnim = new Animated.Value(0);

  // Calculate percentage
  const percentage = Math.round((score / total) * 100);
  
  // Log giá trị điểm số để debug
  useEffect(() => {
    console.log(`LearnComplete - Score: ${score}/${total} (${percentage}%)`);
  }, [score, total, percentage]);
  
  // Vô hiệu hóa vuốt để quay lại và xử lý nút back của thiết bị
  useLayoutEffect(() => {
    // Vô hiệu hóa vuốt để quay lại
    navigation.setOptions({
      gestureEnabled: false,
    });

    // Xử lý nút back của thiết bị
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      // Đưa người dùng về màn hình danh sách bài học thay vì quay lại quiz
      navigation.navigate('Learn');
      return true; // Prevents default back behavior
    });

    return () => backHandler.remove();
  }, [navigation]);
  
  useEffect(() => {
    // Animation sequence
    Animated.parallel([
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const getGradeText = () => {
    if (percentage >= 90) return 'Xuất sắc!';
    if (percentage >= 80) return 'Rất tốt!';
    if (percentage >= 70) return 'Tốt!';
    if (percentage >= 60) return 'Khá!';
    return 'Cần cố gắng hơn!';
  };

  const getGradeColor = () => {
    if (percentage >= 90) return '#4CAF50';
    if (percentage >= 80) return '#8BC34A';
    if (percentage >= 70) return '#CDDC39';
    if (percentage >= 60) return '#FFC107';
    return '#FF5722';
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <CommonHeader title="ELearning" showBackButton={false} />
      
      <View style={styles.content}>
        <GradientText style={styles.title}>Hoàn thành!</GradientText>
        <Text style={[styles.lessonName, { color: colors.text }]}>{lessonTitle}</Text>

        <Animated.View 
          style={[
            styles.animationContainer, 
            { 
              transform: [{ scale: scaleAnim }],
              opacity: opacityAnim
            }
          ]}
        >
          {/* Nơi hiển thị animation hoàn thành */}
          <View style={styles.circleContainer}>
            <View style={[styles.circle, { borderColor: getGradeColor() }]}>
              <Text style={[styles.percentageText, { color: getGradeColor() }]}>{percentage}%</Text>
              <Text style={[styles.gradeText, { color: getGradeColor() }]}>{getGradeText()}</Text>
            </View>
          </View>
        </Animated.View>

        <View style={styles.statsContainer}>
          <View style={[styles.statCard, { backgroundColor: colors.contentBackground }]}>
            <Text style={[styles.statLabel, { color: colors.text }]}>Số từ đúng</Text>
            <Text style={[styles.statValue, { color: colors.primary }]}>{score}</Text>
          </View>
          
          <View style={[styles.statCard, { backgroundColor: colors.contentBackground }]}>
            <Text style={[styles.statLabel, { color: colors.text }]}>Tổng số từ</Text>
            <Text style={[styles.statValue, { color: colors.primary }]}>{total}</Text>
          </View>
          
          <View style={[styles.statCard, { backgroundColor: colors.contentBackground }]}>
            <Text style={[styles.statLabel, { color: colors.text }]}>Thời gian</Text>
            <Text style={[styles.statValue, { color: colors.primary }]}>5:30</Text>
          </View>
        </View>

        <Text style={[styles.motivationalText, { color: colors.text }]}>
          {percentage >= 80 
            ? 'Tuyệt vời! Bạn đã học rất tốt. Hãy tiếp tục giữ phong độ!' 
            : 'Hãy tiếp tục luyện tập, bạn sẽ cải thiện hơn!'}
        </Text>

        <View style={styles.buttonsContainer}>
          <TouchableOpacity 
            style={[styles.button, styles.retryButton, { borderColor: colors.primary }]} 
            onPress={() => navigation.navigate('LessonDetail', {
              lessonId,
              lessonTitle,
              reset: true
            })}
          >
            <Text style={[styles.buttonText, { color: colors.primary }]}>Học lại</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.button, styles.continueButton, { backgroundColor: colors.primary }]} 
            onPress={() => navigation.navigate('Learn')}
          >
            <Text style={styles.continueButtonText}>Tiếp tục</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  lessonName: {
    fontSize: 18,
    marginBottom: 30,
    textAlign: 'center',
  },
  animationContainer: {
    width: width * 0.8,
    height: width * 0.8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
  },
  circleContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  circle: {
    width: width * 0.6,
    height: width * 0.6,
    borderRadius: width * 0.3,
    borderWidth: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  percentageText: {
    fontSize: 48,
    fontWeight: 'bold',
  },
  gradeText: {
    fontSize: 24,
    fontWeight: '600',
    marginTop: 5,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 30,
  },
  statCard: {
    width: width * 0.28,
    height: 90,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statLabel: {
    fontSize: 14,
    marginBottom: 5,
    textAlign: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  motivationalText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 24,
    paddingHorizontal: 20,
  },
  buttonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  button: {
    width: width * 0.42,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  retryButton: {
    borderWidth: 2,
  },
  continueButton: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  continueButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});

export default LearnComplete; 