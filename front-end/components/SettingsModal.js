import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  TouchableOpacity, 
  Switch, 
  ScrollView, 
  Modal, 
  Platform, 
  Dimensions,
  ActivityIndicator,
  BackHandler
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';

const { height, width } = Dimensions.get('window');

const SettingsModal = ({ visible, onClose }) => {
  const { colors, isDarkMode, toggleTheme } = useTheme();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [studyReminderEnabled, setStudyReminderEnabled] = useState(false);
  const [studyTime, setStudyTime] = useState(new Date());
  const [loading, setLoading] = useState(false);
  
  // Xử lý sự kiện nút back trên Android
  useEffect(() => {
    const backAction = () => {
      if (visible) {
        onClose();
        return true;
      }
      return false;
    };

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction
    );

    return () => backHandler.remove();
  }, [visible, onClose]);
  
  // Xóa bộ nhớ đệm
  const clearCache = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 1500);
  };

  // Format time to display
  const formatTime = (date) => {
    const hours = date.getHours();
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent={true}
    >
      <View style={styles.overlay}>
        <TouchableOpacity 
          style={styles.backdropTouchable}
          activeOpacity={1}
          onPress={onClose}
        />
        <View style={[styles.container, { backgroundColor: colors.background }]}>
          {/* Header */}
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <Text style={[styles.title, { color: colors.text }]}>Cài đặt</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color={colors.text} />
            </TouchableOpacity>
          </View>
          
          {/* Content */}
          <ScrollView style={styles.content}>
            {/* Thông báo */}
            <View style={[styles.settingRow, { borderBottomColor: colors.border }]}>
              <View>
                <Text style={[styles.settingTitle, { color: colors.text }]}>Thông báo</Text>
                <Text style={[styles.settingDescription, { color: colors.lightText }]}>
                  Nhận thông báo về bài học mới và cập nhật
                </Text>
              </View>
              <Switch
                value={notificationsEnabled}
                onValueChange={setNotificationsEnabled}
                trackColor={{ false: "#767577", true: "#5DDED7" }}
                thumbColor="#ffffff"
              />
            </View>
            
            {/* Âm thanh */}
            <View style={[styles.settingRow, { borderBottomColor: colors.border }]}>
              <View>
                <Text style={[styles.settingTitle, { color: colors.text }]}>Âm thanh</Text>
                <Text style={[styles.settingDescription, { color: colors.lightText }]}>
                  Bật âm thanh khi học tập
                </Text>
              </View>
              <Switch
                value={soundEnabled}
                onValueChange={setSoundEnabled}
                trackColor={{ false: "#767577", true: "#5DDED7" }}
                thumbColor="#ffffff"
              />
            </View>
            
            {/* Chế độ tối */}
            <View style={[styles.settingRow, { borderBottomColor: colors.border }]}>
              <View>
                <Text style={[styles.settingTitle, { color: colors.text }]}>Chế độ tối</Text>
                <Text style={[styles.settingDescription, { color: colors.lightText }]}>
                  {isDarkMode ? "Chuyển sang chế độ sáng" : "Chuyển sang chế độ tối"}
                </Text>
              </View>
              <Switch
                value={isDarkMode}
                onValueChange={toggleTheme}
                trackColor={{ false: "#767577", true: "#5DDED7" }}
                thumbColor="#ffffff"
              />
            </View>
            
            {/* Nhắc nhở học tập */}
            <View style={[styles.settingRow, { borderBottomColor: colors.border }]}>
              <View>
                <Text style={[styles.settingTitle, { color: colors.text }]}>Nhắc nhở học tập</Text>
                <Text style={[styles.settingDescription, { color: colors.lightText }]}>
                  {studyReminderEnabled 
                    ? `Nhắc nhở vào lúc ${formatTime(studyTime)}` 
                    : "Nhắc nhở học tập hàng ngày"}
                </Text>
              </View>
              <Switch
                value={studyReminderEnabled}
                onValueChange={setStudyReminderEnabled}
                trackColor={{ false: "#767577", true: "#5DDED7" }}
                thumbColor="#ffffff"
              />
            </View>
            
            {/* Tiêu đề Nâng cao */}
            <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 20 }]}>
              Nâng cao
            </Text>
            
            {/* Ngôn ngữ */}
            <TouchableOpacity 
              style={[styles.settingRow, { borderBottomColor: colors.border }]}
              onPress={() => console.log('Ngôn ngữ pressed')}
            >
              <View>
                <Text style={[styles.settingTitle, { color: colors.text }]}>Ngôn ngữ</Text>
                <Text style={[styles.settingDescription, { color: colors.lightText }]}>
                  Tiếng Việt
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={24} color={colors.lightText} />
            </TouchableOpacity>
            
            {/* Xóa dữ liệu bộ nhớ đệm */}
            <TouchableOpacity 
              style={[styles.settingRow, { borderBottomColor: colors.border }]}
              onPress={clearCache}
            >
              <View>
                <Text style={[styles.settingTitle, { color: colors.text }]}>Xóa dữ liệu bộ nhớ đệm</Text>
                <Text style={[styles.settingDescription, { color: colors.lightText }]}>
                  Giải phóng bộ nhớ thiết bị
                </Text>
              </View>
              {loading ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : (
                <Ionicons name="trash-outline" size={24} color={colors.primary} />
              )}
            </TouchableOpacity>
            
            {/* Giới thiệu */}
            <TouchableOpacity 
              style={[styles.settingRow, { borderBottomColor: colors.border }]}
              onPress={() => console.log('Giới thiệu pressed')}
            >
              <View>
                <Text style={[styles.settingTitle, { color: colors.text }]}>Giới thiệu</Text>
                <Text style={[styles.settingDescription, { color: colors.lightText }]}>
                  Phiên bản 1.0.0
                </Text>
              </View>
              <Ionicons name="information-circle-outline" size={24} color={colors.primary} />
            </TouchableOpacity>
            
            {/* Thêm khoảng trống ở dưới để scroll đến cuối */}
            <View style={{ height: 20 }} />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    zIndex: 2000,
  },
  backdropTouchable: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  container: {
    width: '100%',
    maxHeight: height * 0.7,
    borderRadius: 15,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 10,
    zIndex: 2001,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  content: {
    paddingHorizontal: 15,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 3,
  },
  settingDescription: {
    fontSize: 14,
    opacity: 0.7,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginVertical: 10,
  }
});

export default SettingsModal;
