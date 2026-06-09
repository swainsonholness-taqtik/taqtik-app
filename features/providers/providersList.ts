import { Platform } from 'react-native';
import { Provider } from 'react-native-spike-sdk';

export const providersList = [
  {
    slug: Platform.OS === 'ios' ? Provider.apple : Provider.healthConnect,
    name: Platform.OS === 'ios' ? 'Apple Health' : 'Health Connect',
  },
] as const;
