import { GoogleSignin } from '@react-native-google-signin/google-signin';

export const configureGoogleSignIn = () => {
  GoogleSignin.configure({
    webClientId: 'YOUR_WEB_CLIENT_ID', // Thay thế bằng Web Client ID của bạn từ Google Cloud Console
    offlineAccess: true,
  });
}; 