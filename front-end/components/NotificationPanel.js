import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Modal, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';

const NotificationPanel = ({ onClose }) => {
  const { colors } = useTheme();
  
  const notifications = [
    { id: '1', title: 'Chào mừng!', message: 'Chào mừng bạn đến với ứng dụng học tiếng Anh của chúng tôi!' },
    { id: '2', title: 'Bài học mới', message: 'Bài học mới đã được cập nhật. Hãy kiểm tra ngay!' },
    { id: '3', title: 'Nhắc nhở', message: 'Đừng quên luyện tập mỗi ngày để cải thiện kỹ năng của bạn.' },
  ];

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={true}
      onRequestClose={onClose}
    >
      <View style={[styles.centeredView, { backgroundColor: 'rgba(0,0,0,0.5)' }]}>
        <View style={[styles.modalView, { backgroundColor: colors.background }]}>
          <View style={styles.header}>
            <Text style={[styles.headerText, { color: colors.text }]}>Thông báo</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color={colors.text} />
            </TouchableOpacity>
          </View>
          <ScrollView style={styles.notificationList}>
            {notifications.map((notification) => (
              <View key={notification.id} style={[styles.notificationItem, { borderBottomColor: colors.border }]}>
                <Text style={[styles.notificationTitle, { color: colors.text }]}>{notification.title}</Text>
                <Text style={[styles.notificationMessage, { color: colors.lightText }]}>{notification.message}</Text>
              </View>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  centeredView: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalView: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: -2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    maxHeight: '80%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerText: {
    fontSize: 20,
    fontFamily: 'Futura',
  },
  closeButton: {
    padding: 5,
  },
  notificationList: {
    flex: 1,
  },
  notificationItem: {
    paddingVertical: 15,
    borderBottomWidth: 1,
  },
  notificationTitle: {
    fontSize: 16,
    fontFamily: 'FFDin',
    marginBottom: 5,
  },
  notificationMessage: {
    fontSize: 14,
    fontFamily: 'FFDin',
  },
});

export default NotificationPanel;
