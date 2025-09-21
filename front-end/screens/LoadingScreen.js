import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, Image, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const LoadingScreen = ({ navigation }) => {
  const [error, setError] = useState(null);

  useEffect(() => {
    // Kiểm tra xem đã từng đăng nhập chưa (có thể thêm logic kiểm tra token ở đây)
    const checkLoginStatus = async () => {
      try {
        // Giả lập thời gian loading, sau 2 giây sẽ chuyển sang màn hình đăng nhập
        setTimeout(() => {
          navigation.replace('Login');
        }, 2000);
      } catch (err) {
        setError('Có lỗi xảy ra khi khởi động ứng dụng');
        console.error(err);
      }
    };

    checkLoginStatus();
  }, [navigation]);

  return (
    <LinearGradient
      colors={['#5DDED7', '#6D61CB']}
      style={styles.container}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <View style={styles.content}>
        <Text style={styles.logoText}>ELearning</Text>
        
        {error ? (
          <Text style={styles.errorText}>{error}</Text>
        ) : (
          <>
            <ActivityIndicator size="large" color="#fff" style={styles.spinner} />
            <Text style={styles.loadingText}>Đang tải...</Text>
          </>
        )}
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 30,
  },
  spinner: {
    marginBottom: 20,
  },
  loadingText: {
    fontSize: 16,
    color: '#fff',
    opacity: 0.8,
  },
  errorText: {
    color: 'red',
    backgroundColor: 'white',
    padding: 10,
    borderRadius: 5,
    marginTop: 20,
  }
});

export default LoadingScreen;
