import * as SecureStore from 'expo-secure-store';

export const setSecureItem = ({ key, value }: { key: string; value: string }) => {
  SecureStore.setItem(key, value);
};

export const deleteSecureItemAsync = async (key: string) => {
  await SecureStore.deleteItemAsync(key);
};

export const getSecureItem = (key: string) => {
  return SecureStore.getItem(key);
};
