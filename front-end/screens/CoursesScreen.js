import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';

const DUMMY_COURSES = [
  {
    id: '1',
    title: 'Tiếng Anh Cơ Bản',
    description: 'Khóa học dành cho người mới bắt đầu',
    level: 'Beginner',
    duration: '3 tháng',
    price: 'Miễn phí',
    image: 'https://picsum.photos/200/300',
    progress: 0,
  },
  {
    id: '2',
    title: 'Tiếng Anh Giao Tiếp',
    description: 'Học cách giao tiếp tự tin trong mọi tình huống',
    level: 'Intermediate',
    duration: '4 tháng',
    price: '499.000đ',
    image: 'https://picsum.photos/200/301',
    progress: 30,
  },
  {
    id: '3',
    title: 'IELTS Preparation',
    description: 'Luyện thi IELTS chuyên sâu',
    level: 'Advanced',
    duration: '6 tháng',
    price: '999.000đ',
    image: 'https://picsum.photos/200/302',
    progress: 0,
  },
];

const CoursesScreen = ({ navigation }) => {
  const { colors } = useTheme();
  const [courses] = useState(DUMMY_COURSES);

  const renderCourseItem = ({ item }) => (
    <TouchableOpacity
      style={[styles.courseCard, { backgroundColor: colors.card }]}
      onPress={() => navigation.navigate('CourseDetail', { courseId: item.id })}
    >
      <Image source={{ uri: item.image }} style={styles.courseImage} />
      <View style={styles.courseInfo}>
        <Text style={[styles.courseTitle, { color: colors.text }]}>{item.title}</Text>
        <Text style={[styles.courseDescription, { color: colors.text + '80' }]}>{item.description}</Text>
        <View style={styles.courseMeta}>
          <View style={styles.metaItem}>
            <Ionicons name="school-outline" size={16} color={colors.primary} />
            <Text style={[styles.metaText, { color: colors.text + '80' }]}>{item.level}</Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="time-outline" size={16} color={colors.primary} />
            <Text style={[styles.metaText, { color: colors.text + '80' }]}>{item.duration}</Text>
          </View>
        </View>
        <View style={styles.courseFooter}>
          <Text style={[styles.coursePrice, { color: colors.primary }]}>{item.price}</Text>
          {item.progress > 0 && (
            <View style={styles.progressContainer}>
              <View style={[styles.progressBar, { width: `${item.progress}%` }]} />
              <Text style={[styles.progressText, { color: colors.text + '80' }]}>{item.progress}%</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Khóa Học</Text>
        <TouchableOpacity style={styles.searchButton}>
          <Ionicons name="search-outline" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={courses}
        renderItem={renderCourseItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.courseList}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  searchButton: {
    padding: 8,
  },
  courseList: {
    padding: 15,
  },
  courseCard: {
    borderRadius: 15,
    marginBottom: 20,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  courseImage: {
    width: '100%',
    height: 200,
  },
  courseInfo: {
    padding: 15,
  },
  courseTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  courseDescription: {
    fontSize: 14,
    marginBottom: 10,
  },
  courseMeta: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 15,
  },
  metaText: {
    marginLeft: 5,
    fontSize: 12,
  },
  courseFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  coursePrice: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressBar: {
    height: 4,
    backgroundColor: '#5DDED7',
    borderRadius: 2,
    marginRight: 8,
  },
  progressText: {
    fontSize: 12,
  },
});

export default CoursesScreen; 