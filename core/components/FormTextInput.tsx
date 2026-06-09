import { TextInput, TextInputProps, View } from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';

import { hs } from '../styles/helperStyles';
import { Typography } from './Typography';

export type FormTextInputProps = {
  error?: string;
  label?: string;
} & TextInputProps;

export const FormTextInput = ({ error, label, style, ...props }: FormTextInputProps) => {
  const { theme } = useUnistyles();

  return (
    <View style={hs.gap4}>
      {!!label && (
        <Typography fontWeight="medium" style={hs.mb8}>
          {label}
        </Typography>
      )}

      <TextInput {...props} placeholderTextColor={theme.colors.light_gray} style={[stylesheet.input, style]} />

      {!!error && (
        <Typography fontColor="red" fontSize="xs">
          {error}
        </Typography>
      )}
    </View>
  );
};

const stylesheet = StyleSheet.create((theme) => ({
  input: {
    ...hs.border1,
    ...hs.p12,
    ...hs.rounded6,
    ...hs.wFull,
    backgroundColor: theme.colors.white,
    borderColor: theme.colors.light_gray,
    fontSize: theme.fonts.size.md,
    color: theme.colors.black,
  },
}));
