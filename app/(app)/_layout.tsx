import { useEffect } from 'react';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';

import { useSecureStorageItemQuery } from '~/core/storage/useSecureStorage';
import { ACCESS_TOKEN_KEY } from '~/core/utils/constants';
import { useTranslation } from '~/core/i18n/use-translation';

SplashScreen.preventAutoHideAsync();

SplashScreen.setOptions({
  fade: true,
  duration: 1000,
});

export default function RootLayout() {
  const accessTokenQuery = useSecureStorageItemQuery(ACCESS_TOKEN_KEY);

  const { t } = useTranslation();

  useEffect(() => {
    if (!accessTokenQuery.isLoading) {
      SplashScreen.hide();
    }
  }, [accessTokenQuery.isLoading]);

  return (
    <Stack>
      <Stack.Protected guard={!accessTokenQuery.data}>
        <Stack.Screen name="login" options={{ title: t('msg_stack_login_screen_title') }} />
      </Stack.Protected>

      <Stack.Protected guard={!!accessTokenQuery.data}>
        <Stack.Screen name="index" options={{ title: t('msg_tabs_home_screen_title') }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack.Protected>
    </Stack>
  );
}
