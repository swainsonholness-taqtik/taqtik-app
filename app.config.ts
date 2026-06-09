import { ConfigContext, ExpoConfig } from 'expo/config';

const APP_VERSION = '1.1.2';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'Taqtik',
  slug: 'taqtik-app',
  version: APP_VERSION,
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  scheme: 'taqtikapp',
  userInterfaceStyle: 'automatic',
  newArchEnabled: true,
  ios: {
    supportsTablet: true,
    bundleIdentifier: 'com.taqtik.taqtikapp',
    infoPlist: {
      ITSAppUsesNonExemptEncryption: false,
    },
  },
  android: {
    adaptiveIcon: {
      backgroundColor: '#E6F4FE',
      foregroundImage: './assets/images/adaptive-icon.png',
    },
    edgeToEdgeEnabled: true,
    predictiveBackGestureEnabled: false,
    package: 'com.taqtik.taqtikapp',
  },
  plugins: [
    'expo-router',
    [
      'expo-build-properties',
      {
        android: {
          compileSdkVersion: 36,
          targetSdkVersion: 35,
          extraMavenRepos: ['../../node_modules/@notifee/react-native/android/libs'],
        },
      },
    ],
    [
      'react-native-spike-sdk',
      {
        ios: {
          healthSharePermission: 'Allow the app to access your health data',
          healthUpdatePermission: 'Allow the app to update your health data',
          isBackgroundDeliveryEnabled: true,
        },
        android: {
          isBackgroundDeliveryEnabled: true,
          healthConnectPermissions: [
            'android.permission.health.READ_STEPS',
            'android.permission.health.READ_HEART_RATE',
            'android.permission.health.READ_WEIGHT',
          ],
        },
      },
    ],
    [
      'expo-secure-store',
      {
        configureAndroidBackup: false,
      },
    ],
    [
      'expo-splash-screen',
      {
        backgroundColor: '#FFFFFF',
        image: './assets/images/splash-icon.png',
        imageWidth: 200,
        resizeMode: 'contain',
      },
    ],
    [
      'expo-font',
      {
        android: {
          fonts: [
            {
              fontFamily: 'Geist',
              fontDefinitions: [
                {
                  path: 'node_modules/@expo-google-fonts/geist/400Regular/Geist_400Regular.ttf',
                  weight: 400,
                },
                {
                  path: 'node_modules/@expo-google-fonts/geist/500Medium/Geist_500Medium.ttf',
                  weight: 500,
                },
                {
                  path: 'node_modules/@expo-google-fonts/geist/600SemiBold/Geist_600SemiBold.ttf',
                  weight: 600,
                },
                {
                  path: 'node_modules/@expo-google-fonts/geist/700Bold/Geist_700Bold.ttf',
                  weight: 700,
                },
              ],
            },
          ],
        },
        ios: {
          fonts: [
            'node_modules/@expo-google-fonts/geist/400Regular/Geist_400Regular.ttf',
            'node_modules/@expo-google-fonts/geist/500Medium/Geist_500Medium.ttf',
            'node_modules/@expo-google-fonts/geist/600SemiBold/Geist_600SemiBold.ttf',
            'node_modules/@expo-google-fonts/geist/700Bold/Geist_700Bold.ttf',
          ],
        },
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
  extra: {
    eas: {
      projectId: 'ad505dfa-316b-46c6-8442-a7c32e9da9ad',
    },
  },
  owner: 'corner-case-technologies',
});
