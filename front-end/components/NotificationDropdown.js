import React, { useEffect, useRef } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, Dimensions, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';

const { width } = Dimensions.get('window');

const NotificationDropdown = ({ isVisible, onClose, position }) => {
  const { colors } = useTheme();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(-50)).current;
  
  useEffect(() => {
    if (isVisible) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        })
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: -50,
          duration: 200,
          useNativeDriver: true,
        })
      ]).start();
    }
  }, [isVisible]);
  
  const notifications = [
    { id: '1', title: 'Chào mừng!', message: 'Chào mừng bạn đến với ứng dụng học tiếng Anh của chúng tôi!' },
    { id: '2', title: 'Bài học mới', message: 'Bài học mới đã được cập nhật. Hãy kiểm tra ngay!' },
    { id: '3', title: 'Nhắc nhở', message: 'Đừng quên luyện tập mỗi ngày để cải thiện kỹ năng của bạn.' },
  ];

  if (!isVisible) {
    return null;
  }

  return (
    <View style={styles.container}>
      {/* Clickable area to close */}
      <TouchableOpacity 
        style={styles.touchableArea}
        activeOpacity={0} 
        onPress={onClose} 
      />
      
      {/* Triangle pointer */}
      <Animated.View 
        style={[
          styles.arrow, 
          { 
            borderBottomColor: colors.background,
            right: 30, // Căn chỉnh mũi tên với nút thông báo
            opacity: fadeAnim,
            transform: [{ translateY: translateY }]
          }
        ]} 
      />
      
      {/* Notification Panel */}
      <Animated.View 
        style={[
          styles.notificationPanel, 
          { 
            backgroundColor: colors.background,
            borderColor: colors.border,
            right: 10, // Căn chỉnh panel với nút thông báo
            top: position?.top ? position.top + 35 : 100, // Vị trí dưới nút thông báo
            opacity: fadeAnim,
            transform: [{ translateY: translateY }]
          }
        ]}
      >
        <View style={styles.header}>
          <Text style={[styles.headerText, { color: colors.text }]}>Thông báo</Text>
          <TouchableOpacity 
            style={[styles.markAllButton, { borderColor: colors.primary }]}
            onPress={() => console.log('Mark all as read')}
          >
            <Text style={[styles.markAllText, { color: colors.primary }]}>Đánh dấu đã đọc</Text>
          </TouchableOpacity>
        </View>
        
        <ScrollView style={styles.notificationList}>
          {notifications.length > 0 ? (
            notifications.map((notification) => (
              <TouchableOpacity 
                key={notification.id}
                style={[styles.notificationItem, { borderBottomColor: colors.border }]}
                onPress={() => console.log('Notification pressed:', notification.id)}
              >
                <Text style={[styles.notificationTitle, { color: colors.text }]}>
                  {notification.title}
                </Text>
                <Text style={[styles.notificationMessage, { color: colors.lightText }]}>
                  {notification.message}
                </Text>
              </TouchableOpacity>
            ))
          ) : (
            <View style={styles.emptyContainer}>
              <Ionicons name="notifications-off-outline" size={48} color={colors.lightText} />
              <Text style={[styles.emptyText, { color: colors.lightText }]}>
                Không có thông báo nào
              </Text>
            </View>
          )}
        </ScrollView>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 2000,
  },
  touchableArea: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  arrow: {
    position: 'absolute',
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderStyle: 'solid',
    borderLeftWidth: 10,
    borderRightWidth: 10,
    borderBottomWidth: 10,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    zIndex: 2001,
  },
  notificationPanel: {
    position: 'absolute',
    width: width * 0.85,
    maxWidth: 400,
    maxHeight: 500,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    borderWidth: 1,
    zIndex: 2001,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
  },
  headerText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  markAllButton: {
    borderWidth: 1,
    borderRadius: 15,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  markAllText: {
    fontSize: 12,
  },
  notificationList: {
    maxHeight: 400,
  },
  notificationItem: {
    padding: 15,
    borderBottomWidth: 1,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  notificationMessage: {
    fontSize: 14,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
  },
  emptyText: {
    fontSize: 16,
    marginTop: 10,
  }
});

export default NotificationDropdown; 