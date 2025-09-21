import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';

const BottomTabBar = ({ navigation, activeScreen }) => {
  const { colors } = useTheme();
  
  // Danh sách các tab
  const tabs = [
    {
      name: 'Home',
      label: 'Trang chủ',
      activeIcon: 'home',
      inactiveIcon: 'home-outline',
    },
    {
      name: 'Learn',
      label: 'Học tập',
      activeIcon: 'book',
      inactiveIcon: 'book-outline',
    },
    {
      name: 'Chat',
      label: 'AI Chat',
      activeIcon: 'chatbubble',
      inactiveIcon: 'chatbubble-outline',
    },
    {
      name: 'NewWord',
      label: 'Từ mới',
      activeIcon: 'add-circle',
      inactiveIcon: 'add-circle-outline',
    },
    {
      name: 'Personal',
      label: 'Cá nhân',
      activeIcon: 'person',
      inactiveIcon: 'person-outline',
    }
  ];

  return (
    <View style={[
      styles.container, 
      { 
        backgroundColor: colors.navBackground,
        borderTopColor: colors.border 
      }
    ]}>
      {tabs.map((tab) => {
        const isActive = activeScreen === tab.name;
        return (
          <TouchableOpacity
            key={tab.name}
            style={styles.tabItem}
            onPress={() => navigation.navigate(tab.name)}
          >
            <Ionicons
              name={isActive ? tab.activeIcon : tab.inactiveIcon}
              size={24}
              color={isActive ? colors.primary : colors.lightText}
            />
            <Text
              style={[
                styles.tabLabel,
                { color: isActive ? colors.primary : colors.lightText }
              ]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    height: 60,
    borderTopWidth: 1,
    width: '100%',
  },
  tabItem: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 8,
  },
  tabLabel: {
    fontSize: 12,
    marginTop: 4,
    fontFamily: 'FFDin',
  }
});

export default BottomTabBar; 