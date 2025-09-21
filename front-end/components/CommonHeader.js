import React, { useRef } from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import GradientText from './GradientText';
import { useNavigation, useRoute } from '@react-navigation/native';

const CommonHeader = ({ 
  title = "ELearning", 
  navigation, 
  showBackButton = false, 
  onNotificationPress, 
  onMenuPress,
  notificationRef,
  customBackAction
}) => {
  const { colors } = useTheme();
  // Sử dụng hook useNavigation nếu navigation không được truyền vào từ props
  const defaultNavigation = useNavigation();
  const nav = navigation || defaultNavigation;
  // Lấy tên route hiện tại
  const route = useRoute();
  const isHomeScreen = route.name === 'Home';

  // Xử lý quay lại trang trước đó hoặc về Home
  const handleBack = () => {
    if (customBackAction) {
      // Sử dụng hành động quay lại tùy chỉnh nếu được cung cấp
      customBackAction();
    } else if (nav) {
      nav.goBack() || nav.navigate('Home');
    }
  };

  return (
    <View style={[
      styles.header, 
      { 
        backgroundColor: colors.headerBackground, 
        borderBottomColor: colors.border 
      }
    ]}>
      {/* Nút menu hoặc back */}
      <TouchableOpacity 
        style={styles.leftButton} 
        onPress={showBackButton ? handleBack : onMenuPress}
      >
        <Ionicons 
          name={showBackButton ? "arrow-back" : "menu"} 
          size={30} 
          color={colors.text} 
        />
      </TouchableOpacity>

      {/* Tiêu đề */}
      <View style={styles.titleContainer}>
        <GradientText 
          style={styles.title}
          colors={[colors.gradientStart, colors.gradientEnd]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0.57, y: 0 }}
        >
          {title}
        </GradientText>
      </View>

      {/* Nút thông báo - chỉ hiển thị ở trang Home */}
      {isHomeScreen && (
        <TouchableOpacity 
          ref={notificationRef}
          style={styles.rightButton}
          onPress={onNotificationPress}
        >
          <Ionicons name="notifications-outline" size={24} color={colors.text} />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
    borderBottomWidth: 1,
    width: '100%',
  },
  leftButton: {
    position: 'absolute',
    left: 20,
    top: 55,
    padding: 5,
    zIndex: 10,
  },
  rightButton: {
    position: 'absolute',
    right: 20,
    top: 55,
    padding: 5,
    zIndex: 10,
  },
  titleContainer: {
    position: 'absolute',
    left: 60,
    right: 60,
    top: 55,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 5,
  },
  title: {
    fontSize: 40,
    fontFamily: 'UniSans',
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

export default CommonHeader; 