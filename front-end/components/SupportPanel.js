import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Modal, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';

const SupportPanel = ({ onClose }) => {
  const { colors } = useTheme();
  
  const supportItems = [
    { id: '1', title: 'Làm thế nào để bắt đầu học?', content: 'Bạn có thể bắt đầu bằng cách chọn một bài học từ danh sách và làm theo hướng dẫn.' },
    { id: '2', title: 'Làm thế nào để theo dõi tiến độ?', content: 'Vào mục Personal để xem tiến độ học tập của bạn.' },
    { id: '3', title: 'Làm thế nào để thêm từ mới?', content: 'Vào mục New Word để thêm từ mới vào danh sách của bạn.' },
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
            <Text style={[styles.headerText, { color: colors.text }]}>Hỗ trợ</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color={colors.text} />
            </TouchableOpacity>
          </View>
          <ScrollView style={styles.supportList}>
            {supportItems.map((item) => (
              <View key={item.id} style={[styles.supportItem, { borderBottomColor: colors.border }]}>
                <Text style={[styles.supportTitle, { color: colors.text }]}>{item.title}</Text>
                <Text style={[styles.supportContent, { color: colors.lightText }]}>{item.content}</Text>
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
  supportList: {
    flex: 1,
  },
  supportItem: {
    paddingVertical: 15,
    borderBottomWidth: 1,
  },
  supportTitle: {
    fontSize: 16,
    fontFamily: 'FFDin',
    marginBottom: 5,
  },
  supportContent: {
    fontSize: 14,
    fontFamily: 'FFDin',
  },
});

export default SupportPanel;
