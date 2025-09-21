import React from 'react';
import { Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import MaskedView from '@react-native-masked-view/masked-view';

/**
 * Component văn bản với hiệu ứng gradient
 * @param {Object} props - Props của component
 * @param {string} props.style - Style cho text
 * @param {Array} props.colors - Mảng các mã màu cho gradient
 * @param {Object} props.start - Điểm bắt đầu gradient {x, y}
 * @param {Object} props.end - Điểm kết thúc gradient {x, y}
 * @param {React.ReactNode} props.children - Nội dung text
 */
const GradientText = (props) => {
  return (
    <MaskedView
      maskElement={
        <Text
          {...props}
          style={[props.style, { backgroundColor: 'transparent' }]}
        >
          {props.children}
        </Text>
      }
    >
      <LinearGradient
        colors={['#6A82FB', '#FC5C7D']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      >
        <Text
          {...props}
          style={[props.style, { opacity: 0 }]}
        >
          {props.children}
        </Text>
      </LinearGradient>
    </MaskedView>
  );
};

export default GradientText;
