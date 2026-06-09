import Spike, { SpikeRNConnectionAPIv3 } from 'react-native-spike-sdk';
import { queryOptions, skipToken, useMutation, useQuery } from '@tanstack/react-query';

import { type SpikeConnection } from '../context/SpikeConnectionContext';
import { apiInstance } from '../utils/api';

type SpikeDetailsResponse = {
  external_id: string;
  spike_user_signature: string;
  spike_application_id: string;
};

export const connect = async ({ uuid, applicationId, signature }: SpikeConnection) => {
  const spikeConnection = await Spike.createConnectionAPIv3({
    applicationId: Number(applicationId),
    signature,
    endUserId: uuid,
  });

  return spikeConnection;
};

export const useSpikeConnectionMutation = () => {
  return useMutation({
    mutationFn: connect,
  });
};

export const getIntegratedProviders = async (connection: SpikeRNConnectionAPIv3) => {
  const userInfo = await connection.getUserInfo();
  const integratedProviders = userInfo.integratedProviders ?? [];
  return integratedProviders;
};

export const integratedProvidersQueryOptions = {
  all: () => ['integrated-providers'],
  item: (connection: SpikeRNConnectionAPIv3 | undefined) =>
    queryOptions({
      queryKey: [...integratedProvidersQueryOptions.all(), connection],
      queryFn: connection ? () => getIntegratedProviders(connection) : skipToken,
    }),
};

export const useIntegratedProvidersQuery = (connection: SpikeRNConnectionAPIv3 | undefined) => {
  return useQuery(integratedProvidersQueryOptions.item(connection));
};

const getSpikeDetails = async () => {
  const response = await apiInstance.get<SpikeDetailsResponse>('/spike/spike-details/');
  return response.data;
};

export const spikeDetailsQueryOptions = queryOptions({
  queryKey: ['spike-details'],
  queryFn: getSpikeDetails,
});
