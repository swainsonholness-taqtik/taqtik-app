import { StyleSheet } from 'react-native-unistyles';

const taqtikAppTheme = {
  colors: {
    black: '#000000',
    white: '#ffffff',
    primary_blue: '#0072BF',
    dark_blue: '#055A8C',
    light_blue: '#298FCA',
    primary_gray: '#666666',
    dark_gray: '#4D4D4D',
    light_gray: '#8C8C8C',
    red: '#F04438',
  },
  fonts: {
    size: { xs: 12, sm: 14, md: 16, lg: 18, xl: 20, '2xl': 24, '3xl': 28, '4xl': 32 },
    weight: { normal: 400, medium: 500, semiBold: 600, bold: 700 },
  },
} as const;

const _appThemes = {
  theme: taqtikAppTheme,
};

type AppThemes = typeof _appThemes;

declare module 'react-native-unistyles' {
  // eslint-disable-next-line @typescript-eslint/consistent-type-definitions
  export interface UnistylesThemes extends AppThemes {}
}

StyleSheet.configure({
  settings: {
    adaptiveThemes: false,
    initialTheme: 'theme',
  },
  themes: {
    theme: taqtikAppTheme,
  },
});
