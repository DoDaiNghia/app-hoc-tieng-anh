import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Animated, Dimensions, ScrollView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import SettingsModal from './SettingsModal';

const { width, height } = Dimensions.get('window');

const SideMenu = ({ isVisible, onClose, navigation }) => {
  const { colors, toggleTheme, isDarkMode } = useTheme();
  const { logout } = useAuth();
  const slideAnim = useRef(new Animated.Value(-300)).current;
  
  useEffect(() => {
    if (isVisible) {
      // Hiện menu
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }).start();
    } else {
      // Ẩn menu
      Animated.timing(slideAnim, {
        toValue: -300,
        duration: 250,
        useNativeDriver: true,
      }).start();
    }
  }, [isVisible]);

  const handleLogout = () => {
    Alert.alert(
      'Xác nhận đăng xuất',
      'Bạn có chắc chắn muốn đăng xuất không?',
      [
        {
          text: 'Hủy',
          style: 'cancel'
        },
        {
          text: 'Đăng xuất',
          onPress: async () => {
            onClose(); // Đóng menu trước
            await logout(navigation); // Gọi hàm đăng xuất từ AuthContext
          }
        }
      ]
    );
  };
  
  const openSettings = () => {
    // Đóng menu trước khi mở settings
    onClose();
    // Thông báo rằng settings nên được mở qua navigation params
    if (navigation && navigation.setParams) {
      // Sử dụng navigation để truyền thông tin
      navigation.setParams({ openSettings: true });
    }
  };

  const menuItems = [
    { 
      id: 'settings', 
      title: 'Cài đặt', 
      icon: 'settings-outline',
      onPress: openSettings
    },
    { 
      id: 'support', 
      title: 'Hỗ trợ', 
      icon: 'help-circle-outline',
      onPress: () => {
        console.log('Support pressed');
        // Trong tương lai có thể thêm navigation.navigate('Support')
      }
    },
    { 
      id: 'account', 
      title: 'Quản lý tài khoản', 
      icon: 'person-outline',
      onPress: () => {
        console.log('Account pressed');
        // Trong tương lai có thể thêm navigation.navigate('Account')
      }
    },
  ];

  if (!isVisible) {
    return null;
  }

  // Chỉ render khi menu hiển thị
  return (
    <>
      <TouchableOpacity 
        style={styles.touchableArea}
        activeOpacity={1} 
        onPress={onClose}
      />
      
      <Animated.View 
        style={[
          styles.menuContainer, 
          { 
            backgroundColor: colors.background,
            transform: [{ translateX: slideAnim }],
            top: 100, // Đây là độ cao của header
            height: height - 100, // Chiều cao trừ đi header
          }
        ]}
      >
        <View style={[styles.menuHeader, { borderBottomColor: colors.border }]}>
          <Text style={[styles.menuTitle, { color: colors.text }]}>Menu</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>
        
        <ScrollView style={styles.menuItemsContainer}>
          {menuItems.map((item) => (
            <TouchableOpacity 
              key={item.id} 
              style={[styles.menuItem, { borderBottomColor: colors.border }]}
              onPress={item.onPress}
            >
              <Ionicons name={item.icon} size={24} color={colors.primary} style={styles.menuItemIcon} />
              <Text style={[styles.menuItemText, { color: colors.text }]}>{item.title}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        
        <TouchableOpacity 
          style={[styles.logoutButton, { backgroundColor: colors.primary }]}
          onPress={handleLogout}
        >
          <Ionicons name="log-out-outline" size={20} color="white" style={styles.logoutIcon} />
          <Text style={styles.logoutText}>Đăng xuất</Text>
        </TouchableOpacity>
      </Animated.View>
    </>
  );
};

const styles = StyleSheet.create({
  touchableArea: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1000,
  },
  menuContainer: {
    position: 'absolute',
    left: 0,
    width: width * 0.75,
    maxWidth: 300,
    zIndex: 1001,
    shadowColor: '#000',
    shadowOffset: {
      width: 2,
      height: 0,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    padding: 0,
    borderTopRightRadius: 15,
    borderBottomRightRadius: 15,
  },
  menuHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  menuTitle: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  closeButton: {
    padding: 5,
  },
  menuItemsContainer: {
    flex: 1,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  menuItemIcon: {
    marginRight: 15,
  },
  menuItemText: {
    fontSize: 16,
  },
  logoutButton: {
    marginTop: 'auto',
    marginHorizontal: 16,
    marginBottom: 30,
    padding: 15,
    borderRadius: 10,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoutIcon: {
    marginRight: 10,
  },
  logoutText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  }
});

export default SideMenu; 