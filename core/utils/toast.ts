import Toast from 'react-native-toast-message';

type Props = {
  type: 'success' | 'error' | 'info';
  title: string;
  description: string;
  visibilityTime?: number;
  autoHide?: boolean;
};

export const toast = ({ type, title, description, visibilityTime = 7000, autoHide = true }: Props) =>
  Toast.show({
    type,
    text1: title,
    text1Style: {
      fontSize: 16,
    },
    text2: description,
    text2Style: {
      fontSize: 14,
    },
    visibilityTime,
    autoHide,
  });
