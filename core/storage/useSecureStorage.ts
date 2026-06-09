import { queryOptions, useQuery } from '@tanstack/react-query';

import { getSecureItem } from './secureStorage';

export const secureStorageQueryOptions = {
  all: () => ['secure-storage'],
  item: (key: string) =>
    queryOptions({
      queryKey: [...secureStorageQueryOptions.all(), key],
      queryFn: () => getSecureItem(key),
    }),
};

export const useSecureStorageItemQuery = (key: string) => {
  return useQuery(secureStorageQueryOptions.item(key));
};
