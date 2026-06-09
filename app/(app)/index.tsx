import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { router } from 'expo-router';

import { Screen } from '~/core/components/Screen';
import { Typography } from '~/core/components/Typography';
import { useSpikeConnection } from '~/core/context/SpikeConnectionContext';
import { spikeDetailsQueryOptions } from '~/core/services/spikeConnect';
import { hs } from '~/core/styles/helperStyles';

export default function Index() {
  const { connection, isConnecting, connect, error } = useSpikeConnection();
  const spikeDetailsQuery = useQuery(spikeDetailsQueryOptions);

  useEffect(() => {
    if (connection || isConnecting || error) {
      return;
    }

    if (spikeDetailsQuery.data) {
      connect({
        uuid: spikeDetailsQuery.data.external_id,
        applicationId: spikeDetailsQuery.data.spike_application_id,
        signature: spikeDetailsQuery.data.spike_user_signature,
      });
      return;
    }
  }, [connection, isConnecting, connect, error, spikeDetailsQuery.data]);

  useEffect(() => {
    if (connection !== undefined) {
      router.navigate('/providers');
      return;
    }
  }, [connection]);

  return (
    <Screen style={hs.flex1}>
      {!!error && (
        <Typography fontColor="red" fontSize="sm">
          {error}
        </Typography>
      )}
    </Screen>
  );
}
