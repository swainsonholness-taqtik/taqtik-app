import { ReactElement, ReactNode } from 'react';
import { RefreshControlProps, ScrollView, StyleProp, View, ViewStyle } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, UnistylesThemes } from 'react-native-unistyles';

import { hs } from '../styles/helperStyles';

type BackgroundColor = keyof UnistylesThemes['theme']['colors'];

type Props = {
  children: ReactNode;
  headerShown?: boolean;
  scrollable?: boolean;
  style?: StyleProp<ViewStyle>;
  backgroundColor?: BackgroundColor;
  refreshControl?: ReactElement<RefreshControlProps, string>;
};

export const Screen = ({ children, scrollable = false, backgroundColor = 'white', style, refreshControl }: Props) => {
  const content = (
    <View style={[hs.flex1, hs.px16, style]}>
      <StatusBar style="dark" />
      {children}
    </View>
  );

  if (scrollable) {
    return (
      <View style={stylesheet.safearea(backgroundColor)}>
        <StatusBar style="dark" />
        <ScrollView
          contentContainerStyle={hs.flexGrow1}
          showsVerticalScrollIndicator={false}
          refreshControl={refreshControl}
        >
          {content}
        </ScrollView>
      </View>
    );
  }

  return <View style={stylesheet.safearea(backgroundColor)}>{content}</View>;
};

const stylesheet = StyleSheet.create((theme) => ({
  safearea: (backgroundColor: BackgroundColor) => ({
    backgroundColor: theme.colors[backgroundColor],
    ...hs.flex1,
  }),
}));
