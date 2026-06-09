import { MOCK_API_URL } from '~/core/tests/test.config';

process.env.EXPO_PUBLIC_API_URL = MOCK_API_URL;

jest.mock('expo-secure-store', () => {
  const storage: Record<string, unknown> = {};

  return {
    getItem: (key: string) => {
      return storage[key];
    },
    setItem: (key: string, value: unknown) => {
      storage[key] = value;
    },
    deleteItemAsync: (key: string) => {
      delete storage[key];
      return Promise.resolve({});
    },
  };
});
