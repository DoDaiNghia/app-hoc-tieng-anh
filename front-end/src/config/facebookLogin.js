import { Settings } from 'react-native-fbsdk-next';

export const configureFacebookLogin = () => {
  Settings.initializeSDK();
  Settings.setAppID('YOUR_FACEBOOK_APP_ID'); // Thay thế bằng App ID của bạn từ Facebook Developers
}; 