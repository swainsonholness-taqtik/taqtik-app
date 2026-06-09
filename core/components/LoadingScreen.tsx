import { ActivityIndicator } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

import { hs } from '../styles/helperStyles';
import { Screen } from './Screen';
import { Typography } from './Typography';

export const LoadingScreen = ({ text }: { text?: string }) => {
  const { theme } = useUnistyles();

  return (
    <Screen style={[hs.itemsCenter, hs.justifyCenter, hs.gap16]}>
      <ActivityIndicator size="large" color={theme.colors.dark_blue} />
      {!!text && <Typography fontSize="sm">{text}</Typography>}
    </Screen>
  );
};
