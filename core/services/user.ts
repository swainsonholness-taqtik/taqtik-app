import { queryOptions } from '@tanstack/react-query';

import { apiInstance } from '../utils/api';

type CurrentUserResponse = {
  message: string;
  success: boolean;
  content: {
    email: string;
    first_name: string;
    last_name: string;
  };
};

type SpikeIntegrationCallback = {
  message: string;
  success: boolean;
  content: {
    token: string;
    refresh: string;
    user: {
      email: string;
      first_name: string;
      last_name: string;
    };
  };
};

const getCurrentUser = async () => {
  const response = await apiInstance.get<CurrentUserResponse>('/current-user/');
  return response.data;
};

export const currentUserQueryOptions = queryOptions({
  queryKey: ['current-user'],
  queryFn: getCurrentUser,
});

export const spikeIntegrationCallback = async (spike_user_id: string) => {
  const response = await apiInstance.post<SpikeIntegrationCallback>('/callback/', {
    spike_user_id,
  });
  return response.data;
};
