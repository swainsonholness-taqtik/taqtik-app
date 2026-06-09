import { Stack } from 'expo-router';
import { QueryClientProvider } from '@tanstack/react-query';
import { useReactQueryDevTools } from '@dev-plugins/react-query';
import Toast from 'react-native-toast-message';

import { rootQueryClient } from '~/core/utils/rootQueryClient';
import '~/core/i18n/i18n';
import '~/core/styles/unistyles';
import { SpikeConnectionProvider } from '~/core/context/SpikeConnectionContext';

export default function RootLayout() {
  useReactQueryDevTools(rootQueryClient);

  return (
    <QueryClientProvider client={rootQueryClient}>
      <SpikeConnectionProvider>
        <Stack>
          <Stack.Screen name="(app)" options={{ headerShown: false }} />
        </Stack>

        <Toast position="bottom" />
      </SpikeConnectionProvider>
    </QueryClientProvider>
  );
}
