import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ThemeContext = createContext();

export const useTheme = () => useContext(ThemeContext);

export const ThemeProvider = ({ children }) => {
  // Khởi tạo state cho dark mode
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Đọc trạng thái từ AsyncStorage khi component mount
  useEffect(() => {
    const loadTheme = async () => {
      try {
        const savedTheme = await AsyncStorage.getItem('isDarkMode');
        if (savedTheme !== null) {
          setIsDarkMode(savedTheme === 'true');
        }
      } catch (error) {
        console.error('Error loading theme:', error);
      }
    };
    
    loadTheme();
  }, []);

  // Lưu trạng thái vào AsyncStorage khi isDarkMode thay đổi
  useEffect(() => {
    const saveTheme = async () => {
      try {
        await AsyncStorage.setItem('isDarkMode', String(isDarkMode));
      } catch (error) {
        console.error('Error saving theme:', error);
      }
    };
    
    saveTheme();
  }, [isDarkMode]);

  // Đảo ngược chế độ theme
  const toggleTheme = () => {
    setIsDarkMode(prevMode => !prevMode);
  };

  const colors = {
    primary: '#5DDED7',
    background: isDarkMode ? '#1A1A1A' : '#FFFFFF',
    headerBackground: isDarkMode ? '#1A1A1A' : '#FFFFFF',
    navBackground: isDarkMode ? '#1A1A1A' : '#FFFFFF',
    text: isDarkMode ? '#FFFFFF' : '#000000',
    lightText: isDarkMode ? '#CCCCCC' : '#666666',
    border: isDarkMode ? '#333333' : '#EEEEEE',
    gradientStart: '#5DDED7',
    gradientEnd: '#6D61CB',
    card: isDarkMode ? '#2A2A2A' : '#F5F5F5',
    contentBackground: isDarkMode ? '#1A1A1A' : '#FFFFFF',
    error: isDarkMode ? '#FF6B6B' : '#D32F2F',
  };

  return (
    <ThemeContext.Provider value={{ colors, isDarkMode, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};
