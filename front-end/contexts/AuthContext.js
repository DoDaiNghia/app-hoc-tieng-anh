import React, { createContext, useContext, useState } from 'react';
import { Alert } from 'react-native';
const api = require('../api/axios');
import AsyncStorage from '@react-native-async-storage/async-storage';

// Tạo Context
const AuthContext = createContext();

// Provider Component
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(false);

  // Hàm đăng ký
  const register = async (email, password, fullName) => {
    setLoading(true);
    try {
      const response = await api.post('/auth/register', {
        email,
        password,
        fullName
      });

      const { success, data, message } = response.data;
      
      if (success) {
        // Lưu token vào AsyncStorage
        await AsyncStorage.setItem('token', data.token);
        
        // Cập nhật state
        setUser(data.user);
        setIsAuthenticated(true);
        return { success: true };
      } else {
        throw new Error(message);
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Có lỗi xảy ra khi đăng ký';
      Alert.alert('Lỗi đăng ký', errorMessage);
      return { success: false, error };
    } finally {
      setLoading(false);
    }
  };

  // Hàm đăng nhập
  const login = async (email, password) => {
    setLoading(true);
    try {
      const response = await api.post('/auth/login', {
        email,
        password
      });

      const { success, data, message } = response.data;
      
      if (success) {
        await AsyncStorage.setItem('token', data.token);
        setUser(data.user);
        setIsAuthenticated(true);
        return { success: true };
      } else {
        throw new Error(message);
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Có lỗi xảy ra khi đăng nhập';
      Alert.alert('Lỗi đăng nhập', errorMessage);
      return { success: false, error };
    } finally {
      setLoading(false);
    }
  };

  // Hàm đăng xuất
  const logout = async (navigation) => {
    setLoading(true);
    try {
      await AsyncStorage.removeItem('token');
      setUser(null);
      setIsAuthenticated(false);
      
      if (navigation) {
        navigation.reset({
          index: 0,
          routes: [{ name: 'Login' }],
        });
      }
      
      return { success: true };
    } catch (error) {
      Alert.alert('Lỗi đăng xuất', error.message || 'Có lỗi xảy ra khi đăng xuất');
      return { success: false, error };
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, loading, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  );
};

// Hook để sử dụng context
export const useAuth = () => useContext(AuthContext);

export default AuthContext; 