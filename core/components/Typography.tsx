import { ReactNode } from 'react';
import { Text as RNText, TextStyle, TextProps as RNTextProps } from 'react-native';
import { StyleSheet, UnistylesThemes } from 'react-native-unistyles';

type FontSize = keyof UnistylesThemes['theme']['fonts']['size'];
type FontWeight = keyof UnistylesThemes['theme']['fonts']['weight'];
type FontColor = keyof UnistylesThemes['theme']['colors'];

type TextProps = {
  fontSize?: FontSize;
  fontWeight?: FontWeight;
  fontColor?: FontColor;
  textAlignment?: TextStyle['textAlign'];
  textDecorationLine?: TextStyle['textDecorationLine'];
  children?: ReactNode;
} & RNTextProps;

export const Typography = ({
  fontSize = 'md',
  fontWeight = 'normal',
  fontColor = 'black',
  textAlignment = 'left',
  textDecorationLine = 'none',
  children,
  style,
  ...props
}: TextProps) => {
  return (
    <RNText style={[styles.text(fontSize, fontWeight, fontColor, textAlignment, textDecorationLine), style]} {...props}>
      {children}
    </RNText>
  );
};

const styles = StyleSheet.create((theme) => ({
  text: (
    fontSize: FontSize,
    fontWeight: FontWeight,
    fontColor: FontColor,
    textAlignment: TextStyle['textAlign'],
    textDecorationLine: TextStyle['textDecorationLine'],
  ) => ({
    fontSize: theme.fonts.size[fontSize],
    fontWeight: theme.fonts.weight[fontWeight],
    color: theme.colors[fontColor],
    textAlign: textAlignment,
    textDecorationLine,
    fontFamily: 'Geist',
  }),
}));
