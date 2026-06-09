import { ReactNode } from 'react';
import { ActivityIndicator, Pressable, PressableProps } from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';

import { Typography } from './Typography';
import { hs } from '~/core/styles/helperStyles';

type Props = {
  children: ReactNode;
  loading?: boolean;
} & PressableProps;

export const Button = ({ children, onPress, loading, disabled, ...props }: Props) => {
  const { theme } = useUnistyles();

  return (
    <Pressable
      style={({ pressed }) => [stylesheet.container, pressed && stylesheet.pressed, disabled && stylesheet.disabled]}
      disabled={loading || disabled}
      onPress={onPress}
      {...props}
    >
      {loading ? (
        <ActivityIndicator size={18} color={theme.colors.white} />
      ) : (
        <Typography fontColor="white" fontSize="sm" fontWeight="medium">
          {children}
        </Typography>
      )}
    </Pressable>
  );
};

const stylesheet = StyleSheet.create((theme) => ({
  container: {
    ...hs.px16,
    ...hs.py14,
    ...hs.rounded6,
    ...hs.wFull,
    ...hs.itemsCenter,
    backgroundColor: theme.colors.dark_blue,
  },
  pressed: {
    transform: [{ scale: 0.98 }],
  },
  disabled: {
    opacity: 0.5,
  },
}));
