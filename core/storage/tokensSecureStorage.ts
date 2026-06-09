import { deleteSecureItemAsync, getSecureItem, setSecureItem } from './secureStorage';
import { secureStorageQueryOptions } from './useSecureStorage';

import { ACCESS_TOKEN_KEY, REFRESH_TOKEN_KEY } from '~/core/utils/constants';
import { rootQueryClient } from '~/core/utils/rootQueryClient';

export const setTokens = ({ accessToken, refreshToken }: { accessToken: string; refreshToken: string }) => {
  setSecureItem({ key: ACCESS_TOKEN_KEY, value: accessToken });
  setSecureItem({ key: REFRESH_TOKEN_KEY, value: refreshToken });
  rootQueryClient.setQueryData(secureStorageQueryOptions.item(ACCESS_TOKEN_KEY).queryKey, accessToken);
  rootQueryClient.setQueryData(secureStorageQueryOptions.item(REFRESH_TOKEN_KEY).queryKey, refreshToken);
};

export const deleteTokens = async () => {
  await Promise.all([deleteSecureItemAsync(ACCESS_TOKEN_KEY), deleteSecureItemAsync(REFRESH_TOKEN_KEY)]);
  await rootQueryClient.resetQueries(secureStorageQueryOptions.item(ACCESS_TOKEN_KEY));
  await rootQueryClient.resetQueries(secureStorageQueryOptions.item(REFRESH_TOKEN_KEY));
};

export const getTokens = () => {
  return { accessToken: getSecureItem(ACCESS_TOKEN_KEY), refreshToken: getSecureItem(REFRESH_TOKEN_KEY) };
};
