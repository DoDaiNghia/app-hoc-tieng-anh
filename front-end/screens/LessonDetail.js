import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Image,
  ActivityIndicator,
  Alert,
  BackHandler
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../contexts/ThemeContext';
import CommonHeader from '../components/CommonHeader';
import GradientText from '../components/GradientText';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../api/axios';

const { width } = Dimensions.get('window');

const LessonDetail = ({ route }) => {
  const { lessonId, lessonTitle, reset = false } = route.params || { lessonId: 1, lessonTitle: 'Basic Words' };
  const navigation = useNavigation();
  const { colors, isDarkMode } = useTheme();
  const [currentMode, setCurrentMode] = useState('flashcard'); // flashcard, example, quiz
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState([]); // Lưu các câu trả lời quiz
  const [showAnswer, setShowAnswer] = useState(false);
  const cardRotate = useSharedValue(0);
  
  // Thêm state để theo dõi câu trả lời hiện tại
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [isAnswerCorrect, setIsAnswerCorrect] = useState(null);
  const [isShowingResult, setIsShowingResult] = useState(false);
  
  // New state for API data
  const [lesson, setLesson] = useState(null);
  const [vocabularies, setVocabularies] = useState([]);
  const [progress, setProgress] = useState({ completedWords: 0, progress: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Thêm biến để theo dõi tổng số câu trả lời đúng
  const correctAnswers = useRef(0);
  
  // Vô hiệu hóa vuốt để quay lại và xử lý nút back của thiết bị
  useLayoutEffect(() => {
    // Vô hiệu hóa vuốt để quay lại
    navigation.setOptions({
      gestureEnabled: false,
    });

    // Xử lý nút back của thiết bị
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      // Chỉ cho phép quay lại nếu đang ở mode flashcard và chỉ số từ vựng là 0
      if ((currentMode === 'example' || currentMode === 'quiz') && !reset) {
        Alert.alert(
          'Xác nhận',
          'Bạn cần hoàn thành bài học theo trình tự. Bạn có muốn quay về trang danh sách bài học không?',
          [
            {
              text: 'Hủy',
              style: 'cancel',
            },
            {
              text: 'Quay về',
              onPress: () => navigation.navigate('Learn'),
            },
          ]
        );
        return true; // Prevents default back behavior
      }
      return false; // Allows default back behavior
    });

    return () => backHandler.remove();
  }, [navigation, currentMode, currentIndex, reset]);

  // Reset state khi có tham số reset
  useEffect(() => {
    if (reset) {
      setCurrentMode('flashcard');
      setCurrentIndex(0);
      setScore(0);
      setQuizAnswers([]);
      setShowAnswer(false);
      cardRotate.value = 0;
      setSelectedAnswer(null);
      setIsAnswerCorrect(null);
      setIsShowingResult(false);
      correctAnswers.current = 0;
    }
  }, [reset]);

  // Fetch lesson data from API
  useEffect(() => {
    const fetchLessonData = async () => {
      try {
        setLoading(true);
        const token = await AsyncStorage.getItem('token');
        
        if (!token) {
          setError('Bạn cần đăng nhập để xem bài học');
          setLoading(false);
          return;
        }
        
        const response = await api.get(`/lessons/${lessonId}`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        
        if (response.data.success) {
          const { lesson, progress } = response.data.data;
          setLesson(lesson);
          setVocabularies(lesson.vocabularies || []);
          setProgress(progress);
        } else {
          setError('Không thể tải bài học');
        }
      } catch (error) {
        console.error('Error fetching lesson:', error);
        setError('Đã xảy ra lỗi khi tải bài học');
      } finally {
        setLoading(false);
      }
    };

    fetchLessonData();
  }, [lessonId]);

  // Update user progress on answer
  const updateProgress = async (vocabularyId, isCorrect) => {
    try {
      const token = await AsyncStorage.getItem('token');
      
      if (!token) return;
      
      await api.post(`/lessons/progress/${lessonId}`, 
        { vocabularyId, isCorrect },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
    } catch (error) {
      console.error('Error updating progress:', error);
    }
  };
  
  // Cập nhật tiến trình học
  const updateLessonProgress = async (finalScore = null) => {
    try {
      if (!lesson || !lessonId) {
        console.log('Không thể cập nhật tiến trình: thiếu thông tin bài học hoặc ID');
        return;
      }
      
      // Tính tiến trình dựa trên mode và score (nếu có)
      let newProgress = progress;
      let newCompletedWords = progress.completedWords;
      let isQuizCompleted = false;
      let correctAnswerCount = 0;
      
      if (currentMode === 'quiz' && finalScore !== null) {
        // Nếu đã hoàn thành quiz, cập nhật tiến trình
        isQuizCompleted = true;
        correctAnswerCount = finalScore;
        
        // Tính số từ vựng đã học dựa trên điểm quiz
        newCompletedWords = Math.round((finalScore / vocabularies.length) * vocabularies.length);
        
        // Cập nhật tiến trình dựa trên số từ đã học
        newProgress = newCompletedWords / vocabularies.length;
      } else if (currentMode === 'flashcard' || currentMode === 'example') {
        // Với flashcard hoặc example, cập nhật tiến trình dựa trên số từ đã xem
        newCompletedWords = currentIndex + 1; // currentIndex bắt đầu từ 0
        
        // Cập nhật tiến trình dựa trên số từ đã học
        newProgress = newCompletedWords / vocabularies.length;
      }
      
      // Giới hạn tiến trình 0-1
      newProgress = Math.min(1, Math.max(0, newProgress));
      
      console.log(`Cập nhật tiến trình bài học: ${newProgress.toFixed(2)}, ${newCompletedWords}/${vocabularies.length}, lessonId: ${lessonId}`);
      
      // Lấy token từ AsyncStorage
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        console.log('Không có token, không thể cập nhật tiến trình');
        return;
      }
      
      // Gọi API để cập nhật tiến trình - Sửa đường dẫn để sử dụng lessonId từ route.params
      const response = await api.post(`/lessons/${lessonId}/progress`, {
        progress: newProgress,
        completedWords: newCompletedWords,
        totalWords: vocabularies.length,
        correctAnswers: correctAnswerCount > 0 ? correctAnswerCount : undefined,
        completedQuiz: isQuizCompleted
      }, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      console.log('Cập nhật tiến trình thành công:', response.data);
      
      // Cập nhật state
      setProgress(prev => ({
        ...prev,
        progress: newProgress,
        completedWords: newCompletedWords
      }));
      
    } catch (error) {
      console.error('Lỗi khi cập nhật tiến trình:', error.response?.data || error.message);
      
      // Thử dùng phương thức PUT thay thế nếu POST bị lỗi
      try {
        const token = await AsyncStorage.getItem('token');
        if (!token) return;
        
        console.log('Thử lại với phương thức PUT...');
        const putResponse = await api.put(`/lessons/${lessonId}/progress`, {
          progress: newProgress,
          completedWords: newCompletedWords,
          totalWords: vocabularies.length
        }, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        
        console.log('Cập nhật tiến trình thành công (với PUT):', putResponse.data);
      } catch (putError) {
        console.error('Lỗi khi thử lại cập nhật tiến trình:', putError.response?.data || putError.message);
      }
    }
  };

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ rotateY: `${cardRotate.value * 180}deg` }],
    };
  });

  const handleFlip = () => {
    cardRotate.value = withSpring(cardRotate.value ? 0 : 1);
    setShowAnswer(!showAnswer);
  };

  // Chuyển sang từ tiếp theo hoặc mode tiếp theo
  const handleNext = () => {
    if (currentIndex < vocabularies.length - 1) {
      // Vẫn còn từ trong mode hiện tại
      setCurrentIndex(currentIndex + 1);
      setShowAnswer(false);
      cardRotate.value = 0;
    } else {
      // Đã hết từ, chuyển sang mode tiếp theo
      if (currentMode === 'flashcard') {
        // Chuyển từ flashcard sang example
        setCurrentMode('example');
        setCurrentIndex(0);
        setShowAnswer(false);
        cardRotate.value = 0;
      } else if (currentMode === 'example') {
        // Chuyển từ example sang quiz
        setCurrentMode('quiz');
        setCurrentIndex(0);
        setQuizAnswers([]); // Reset các câu trả lời quiz
        correctAnswers.current = 0; // Reset biến đếm số câu trả lời đúng
        setScore(0); // Reset điểm số
      } else if (currentMode === 'quiz') {
        // Hoàn thành bài học
        const finalScore = correctAnswers.current;
        console.log(`Quiz completed - Correct answers: ${finalScore}/${vocabularies.length}`);
        
        // Cập nhật tổng tiến trình của bài học
        updateLessonProgress(finalScore).then(() => {
          navigation.navigate('LearnComplete', {
            score: finalScore,
            total: vocabularies.length,
            lessonTitle: lesson?.title || lessonTitle,
            lessonId
          });
        });
      }
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setShowAnswer(false);
      cardRotate.value = 0;
    }
  };

  const handleQuizAnswer = (answer) => {
    // Nếu đang hiển thị kết quả, không cho phép trả lời
    if (isShowingResult) return;
    
    const correctAnswer = vocabularies[currentIndex].meaning;
    const isCorrect = answer === correctAnswer;
    
    // Lưu lại câu trả lời đã chọn và kết quả
    setSelectedAnswer(answer);
    setIsAnswerCorrect(isCorrect);
    setIsShowingResult(true);
    
    if (isCorrect) {
      correctAnswers.current += 1; // Tăng số đếm câu trả lời đúng
      setScore(correctAnswers.current); // Cập nhật điểm số
    }
    
    // Lưu câu trả lời
    setQuizAnswers([...quizAnswers, {
      word: vocabularies[currentIndex].word,
      userAnswer: answer,
      correctAnswer: correctAnswer,
      isCorrect
    }]);
    
    // Update progress in the backend
    if (vocabularies[currentIndex]._id) {
      updateProgress(vocabularies[currentIndex]._id, isCorrect);
    }
    
    // Delay trước khi chuyển sang câu hỏi tiếp theo
    setTimeout(() => {
      setIsShowingResult(false);
      setSelectedAnswer(null);
      setIsAnswerCorrect(null);
      handleNext();
    }, 1500); // Đợi 1.5 giây trước khi chuyển
  };

  const renderFlashcard = () => {
    if (!vocabularies.length || currentIndex >= vocabularies.length) return null;
    
    return (
      <View style={styles.modeContainer}>
        <View style={styles.modeHeader}>
          <Text style={[styles.modeTitle, { color: colors.text }]}>
            Flashcard - Học từ vựng
          </Text>
        </View>
        
        <TouchableOpacity 
          onPress={handleFlip} 
          style={[
            styles.flashcard, 
            { 
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderWidth: 1
            }
          ]}
        >
          <Animated.View style={[styles.cardContent, animatedStyle]}>
            {!showAnswer ? (
              <Text style={[styles.wordText, { color: colors.text }]}>{vocabularies[currentIndex].word}</Text>
            ) : (
              <Text style={[styles.meaningText, { color: colors.text }]}>{vocabularies[currentIndex].meaning}</Text>
            )}
          </Animated.View>
          <Text style={[styles.tapInstruction, { color: colors.lightText }]}>Nhấn để lật thẻ</Text>
        </TouchableOpacity>

        <View style={styles.navigationButtons}>
          <TouchableOpacity 
            onPress={handlePrevious} 
            disabled={currentIndex === 0} 
            style={[
              styles.navButton, 
              { 
                opacity: currentIndex === 0 ? 0.5 : 1, 
                backgroundColor: colors.primary 
              }
            ]}
          >
            <Text style={styles.navButtonText}>Trước</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            onPress={handleNext} 
            style={[
              styles.navButton, 
              { backgroundColor: colors.primary }
            ]}
          >
            <Text style={styles.navButtonText}>
              {currentIndex < vocabularies.length - 1 ? 'Tiếp' : 'Qua ví dụ'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderExample = () => {
    if (!vocabularies.length || currentIndex >= vocabularies.length) return null;
    
    return (
      <View style={styles.modeContainer}>
        <View style={styles.modeHeader}>
          <Text style={[styles.modeTitle, { color: colors.text }]}>
            Ví dụ - Học cách sử dụng
          </Text>
        </View>
        
        <View style={[
          styles.exampleContainer, 
          { 
            backgroundColor: colors.card,
            borderColor: colors.border,
            borderWidth: 1
          }
        ]}>
          <Text style={[styles.wordText, { color: colors.text }]}>{vocabularies[currentIndex].word}</Text>
          <Text style={[styles.meaningText, { color: colors.text }]}>{vocabularies[currentIndex].meaning}</Text>
          <View style={[styles.exampleBox, { backgroundColor: isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]}>
            <Text style={[styles.exampleText, { color: colors.text }]}>{vocabularies[currentIndex].example}</Text>
          </View>
        </View>

        <View style={styles.navigationButtons}>
          <TouchableOpacity 
            onPress={handlePrevious} 
            disabled={currentIndex === 0} 
            style={[
              styles.navButton, 
              { 
                opacity: currentIndex === 0 ? 0.5 : 1, 
                backgroundColor: colors.primary 
              }
            ]}
          >
            <Text style={styles.navButtonText}>Trước</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            onPress={handleNext} 
            style={[
              styles.navButton, 
              { backgroundColor: colors.primary }
            ]}
          >
            <Text style={styles.navButtonText}>
              {currentIndex < vocabularies.length - 1 ? 'Tiếp' : 'Làm quiz'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderQuiz = () => {
    if (!vocabularies.length || currentIndex >= vocabularies.length) return null;
    
    return (
      <View style={styles.modeContainer}>
        <View style={styles.modeHeader}>
          <Text style={[styles.modeTitle, { color: colors.text }]}>
            Quiz - Kiểm tra kiến thức
          </Text>
        </View>
        
        <View style={[
          styles.quizContainer, 
          { 
            backgroundColor: colors.card,
            borderColor: colors.border,
            borderWidth: 1
          }
        ]}>
          <View style={styles.quizProgressInfo}>
            <Text style={[styles.quizProgressText, { color: colors.text }]}>
              Tiến độ: {correctAnswers.current}/{vocabularies.length} từ đúng
            </Text>
            <View style={styles.quizProgressBarContainer}>
              <View style={styles.quizProgressBar}>
                {Array.from({ length: vocabularies.length }).map((_, index) => (
                  <View 
                    key={index}
                    style={[
                      styles.quizProgressItem,
                      index < correctAnswers.current 
                        ? { backgroundColor: '#4CAF50' } // Xanh cho câu đúng
                        : index === currentIndex 
                          ? { backgroundColor: '#FFC107' } // Vàng cho câu hiện tại
                          : { backgroundColor: 'rgba(255, 255, 255, 0.3)' } // Trắng mờ cho câu chưa làm
                    ]}
                  />
                ))}
              </View>
            </View>
          </View>
          
          <Text style={[styles.quizPrompt, { color: colors.text }]}>Từ "{vocabularies[currentIndex].word}" có nghĩa là gì?</Text>
          
          <View style={styles.quizOptions}>
            {vocabularies[currentIndex].quiz.map((option, index) => {
              // Xác định màu sắc cho từng lựa chọn
              let optionColor = colors.primary;
              let textStyle = styles.quizOptionText;
              
              if (isShowingResult) {
                const isCorrectOption = option === vocabularies[currentIndex].meaning;
                
                if (option === selectedAnswer) {
                  // Nếu đây là lựa chọn của người dùng
                  optionColor = isAnswerCorrect ? '#4CAF50' : '#F44336'; // Xanh nếu đúng, đỏ nếu sai
                } else if (isCorrectOption && !isAnswerCorrect) {
                  // Hiển thị đáp án đúng nếu người dùng trả lời sai
                  optionColor = '#4CAF50';
                }
                
                if (option === selectedAnswer || (isCorrectOption && !isAnswerCorrect)) {
                  textStyle = [styles.quizOptionText, styles.quizOptionTextBold];
                }
              }
              
              return (
                <TouchableOpacity 
                  key={index} 
                  style={[
                    styles.quizOption, 
                    { backgroundColor: optionColor }
                  ]} 
                  onPress={() => handleQuizAnswer(option)}
                  disabled={isShowingResult}
                >
                  <Text style={textStyle}>{option}</Text>
                  {isShowingResult && option === selectedAnswer && (
                    <Text style={[styles.resultText, { color: '#FFF' }]}>
                      {isAnswerCorrect ? '✓ Đúng!' : '✗ Sai!'}
                    </Text>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <CommonHeader title="ELearning" showBackButton={true} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.text }]}>Đang tải bài học...</Text>
        </View>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <CommonHeader title="ELearning" showBackButton={true} />
        <View style={styles.errorContainer}>
          <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
          <TouchableOpacity 
            style={[styles.retryButton, { backgroundColor: colors.primary }]}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.retryButtonText}>Quay lại</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Xử lý hành động quay lại tùy chỉnh
  const handleCustomBack = () => {
    if (currentMode === 'flashcard' || reset) {
      // Cho phép quay lại bình thường nếu đang ở chế độ flashcard ban đầu
      navigation.goBack();
    } else {
      // Hiển thị thông báo xác nhận nếu đang trong quá trình học
      Alert.alert(
        'Xác nhận',
        'Bạn có chắc chắn muốn thoát bài học? Tiến trình học tập của bạn sẽ không được lưu.',
        [
          {
            text: 'Hủy',
            style: 'cancel',
          },
          {
            text: 'Quay về danh sách',
            onPress: () => navigation.navigate('Learn'),
          },
        ]
      );
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <CommonHeader 
        title="ELearning" 
        showBackButton={true} 
        customBackAction={handleCustomBack}
      />
      
      <View style={styles.progressContainer}>
        <View style={[
          styles.progressBar, 
          currentMode === 'quiz' 
            ? { 
                backgroundColor: 'rgba(255, 255, 255, 0.3)',
                borderWidth: 1,
                borderColor: '#FFFFFF',
              } 
            : { backgroundColor: '#f0f0f0' }
        ]}>
          <View 
            style={[
              styles.progress, 
              { 
                width: currentMode === 'quiz'
                  ? `${(correctAnswers.current / vocabularies.length) * 100}%`
                  : `${((currentIndex + 1) / vocabularies.length) * 100}%`, 
                backgroundColor: currentMode === 'quiz' 
                  ? '#FFFFFF' 
                  : colors.primary,
                shadowColor: currentMode === 'quiz' ? '#FFFFFF' : 'transparent',
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 0.5,
                shadowRadius: 3,
                elevation: currentMode === 'quiz' ? 5 : 0
              }
            ]} 
          />
        </View>
        <Text style={[
          styles.progressText, 
          { 
            color: currentMode === 'quiz' ? '#FFFFFF' : colors.text,
            fontWeight: currentMode === 'quiz' ? 'bold' : 'normal'
          }
        ]}>
          {currentMode === 'quiz'
            ? `${correctAnswers.current}/${vocabularies.length} từ đúng`
            : `${currentIndex + 1}/${vocabularies.length}`}
        </Text>
      </View>

      <View style={styles.lessonInfo}>
        <GradientText style={styles.lessonTitle}>{lesson?.title || lessonTitle}</GradientText>
        <Text style={[styles.lessonDescription, { color: colors.text }]}>
          {vocabularies.length} từ cần học
        </Text>
      </View>

      {vocabularies.length > 0 ? (
        currentMode === 'flashcard' ? renderFlashcard() :
        currentMode === 'example' ? renderExample() : renderQuiz()
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={[styles.emptyText, { color: colors.text }]}>
            Không có từ vựng trong bài học này
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  progressContainer: {
    paddingHorizontal: 20,
    marginTop: 10,
  },
  progressBar: {
    height: 6,
    backgroundColor: '#f0f0f0',
    borderRadius: 3,
  },
  progress: {
    height: '100%',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 14,
    textAlign: 'right',
    marginTop: 5,
  },
  lessonInfo: {
    paddingHorizontal: 20,
    marginVertical: 20,
  },
  lessonTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  lessonDescription: {
    fontSize: 16,
  },
  modeHeader: {
    marginBottom: 15,
    alignItems: 'center',
  },
  modeTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  modeContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  flashcard: {
    height: 200,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    padding: 20,
  },
  cardContent: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backfaceVisibility: 'hidden',
  },
  wordText: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  meaningText: {
    fontSize: 28,
    textAlign: 'center',
  },
  tapInstruction: {
    position: 'absolute',
    bottom: 10,
    fontSize: 12,
  },
  navigationButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  navButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    width: '48%',
  },
  navButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  exampleContainer: {
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
  },
  exampleBox: {
    marginTop: 15,
    padding: 15,
    borderRadius: 8,
  },
  exampleText: {
    fontSize: 16,
    fontStyle: 'italic',
    lineHeight: 24,
  },
  quizContainer: {
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
  },
  quizProgressInfo: {
    marginBottom: 20,
  },
  quizProgressText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  quizProgressBarContainer: {
    height: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 5,
    overflow: 'hidden',
  },
  quizProgressBar: {
    height: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  quizProgressItem: {
    flex: 1,
    height: '100%',
    marginHorizontal: 2,
    borderRadius: 5,
  },
  quizPrompt: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 20,
    textAlign: 'center',
  },
  quizOptions: {
    marginTop: 10,
  },
  quizOption: {
    padding: 16,
    borderRadius: 10,
    marginBottom: 10,
  },
  quizOptionText: {
    color: '#fff',
    fontSize: 16,
    textAlign: 'center',
  },
  quizOptionTextBold: {
    fontWeight: 'bold',
  },
  resultText: {
    marginTop: 5,
    fontSize: 14,
    textAlign: 'center',
    fontWeight: 'bold',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 15,
    fontSize: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  errorText: {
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
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
  },
});

export default LessonDetail; 