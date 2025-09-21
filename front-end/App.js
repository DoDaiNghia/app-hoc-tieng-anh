import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { CardStyleInterpolators } from '@react-navigation/stack';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider } from './contexts/AuthContext';
import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import HomeScreen from './screens/HomeScreen';
import LearnScreen from './screens/LearnScreen';
import CoursesScreen from './screens/CoursesScreen';
import PersonalScreen from './screens/PersonalScreen';
import NewWordScreen from './screens/NewWordScreen';
import ChatScreen from './screens/ChatScreen';
import LearnComplete from './screens/LearnComplete';
import LessonDetail from './screens/LessonDetail';
import LoadingScreen from './screens/LoadingScreen';
import { enableScreens } from 'react-native-screens';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Enable native screens
enableScreens();

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <NavigationContainer>
          <Stack.Navigator
            initialRouteName="Login"
            screenOptions={{
              headerShown: false,
              animationEnabled: false,
              detachInactiveScreens: true,
              presentation: 'card',
              animation: 'none'
            }}
          >
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="Learn" component={LearnScreen} />
            <Stack.Screen name="Courses" component={CoursesScreen} />
            <Stack.Screen name="Personal" component={PersonalScreen} />
            <Stack.Screen name="NewWord" component={NewWordScreen} />
            <Stack.Screen name="Chat" component={ChatScreen} />
            <Stack.Screen name="LearnComplete" component={LearnComplete} />
            <Stack.Screen name="LessonDetail" component={LessonDetail} />
            <Stack.Screen name="Loading" component={LoadingScreen} />
          </Stack.Navigator>
        </NavigationContainer>
      </AuthProvider>
    </ThemeProvider>
  );
}
