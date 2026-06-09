import { Tabs } from 'expo-router';
import { ChartPie, Folder, Mail } from 'lucide-react-native';
import { useUnistyles } from 'react-native-unistyles';

import { useTranslation } from '~/core/i18n/use-translation';
import '~/core/styles/unistyles';

export default function TabLayout() {
  const { t } = useTranslation();
  const { theme } = useUnistyles();

  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: theme.colors.primary_blue }}>
      <Tabs.Screen
        name="providers"
        options={{
          title: t('msg_tabs_providers_screen_title'),
          tabBarIcon: ({ color }) => <Folder size={20} color={color} />,
        }}
      />
      <Tabs.Screen
        name="statistics"
        options={{
          title: t('msg_tabs_statistics_screen_title'),
          tabBarIcon: ({ color }) => <ChartPie size={20} color={color} />,
        }}
      />
      <Tabs.Screen
        name="contact-us"
        options={{
          title: t('msg_tabs_contact_us_screen_title'),
          tabBarIcon: ({ color }) => <Mail size={20} color={color} />,
        }}
      />
    </Tabs>
  );
}
