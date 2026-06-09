import { createContext, ReactNode, useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { Provider, SpikeRNConnectionAPIv3, Statistic, StatisticsInterval } from 'react-native-spike-sdk';
import { endOfDay, startOfDay, subDays } from 'date-fns';

import { GET_ACTIVITIES_CONFIG, GET_SLEEP_CONFIG, METRIC_TYPES_RECORD, STATISTIC_TYPES } from '../utils/constants';
import { getIntegratedProviders, useSpikeConnectionMutation } from '../services/spikeConnect';
import { useSafeContext } from '../hooks/useSafeContext';

export type SpikeConnection = {
  uuid: string;
  applicationId: string;
  signature: string;
};

type SpikeConnectionContextType = {
  connection: SpikeRNConnectionAPIv3 | undefined;
  isConnecting: boolean;
  connect: (spikeDetails: SpikeConnection) => Promise<void>;
  error?: string;
  recheckProviders: () => void;
  statisticsToday: Statistic[];
  statisticsTodayByHour: Statistic[];
  lastSynced: string | undefined;
};

const SpikeConnectionContext = createContext<SpikeConnectionContextType | null>(null);

export const SpikeConnectionProvider = ({ children }: { children: ReactNode }) => {
  const [connection, setConnection] = useState<SpikeRNConnectionAPIv3>();
  const [statisticsToday, setStatisticsToday] = useState<Statistic[]>([]);
  const [statisticsTodayByHour, setStatisticsTodayByHour] = useState<Statistic[]>([]);
  const [lastSynced, setLastSynced] = useState<string | undefined>();

  const spikeConnectionMutation = useSpikeConnectionMutation();

  const recheckProviders = useCallback(
    async (spikeConnection = connection) => {
      if (!spikeConnection) {
        return;
      }
      const integratedProviders = await getIntegratedProviders(spikeConnection);
      if (
        integratedProviders.some((provider) => provider.providerSlug === Provider.apple) ||
        integratedProviders.some((provider) => provider.providerSlug === Provider.healthConnect)
      ) {
        // If its SDK-only provider we have to request permissions in case we updated them
        await spikeConnection.requestHealthPermissions({
          statisticTypes: STATISTIC_TYPES,
          metricTypes: METRIC_TYPES_RECORD,
          activityConfigs: [GET_ACTIVITIES_CONFIG],
          sleepConfigs: [GET_SLEEP_CONFIG],
          includeEnhancedPermissions: true,
          includeBackgroundDelivery: true,
        });

        // Re-enable background delivery in case we have changed constants since it was enabled
        await spikeConnection.enableBackgroundDelivery({
          statisticTypes: STATISTIC_TYPES,
          metricTypes: METRIC_TYPES_RECORD,
          activityConfigs: [GET_ACTIVITIES_CONFIG],
          sleepConfigs: [GET_SLEEP_CONFIG],
        });
      }

      await spikeConnection.getStatistics({
        ofTypes: STATISTIC_TYPES,
        from: subDays(new Date(), 30),
        to: new Date(),
        interval: StatisticsInterval.day,
      });

      await spikeConnection.getActivities({
        config: GET_ACTIVITIES_CONFIG,
        from: subDays(new Date(), 30),
        to: new Date(),
      });

      await spikeConnection.getSleep({
        config: GET_SLEEP_CONFIG,
        from: subDays(new Date(), 30),
        to: new Date(),
      });

      await spikeConnection.getRecords({
        ofTypes: METRIC_TYPES_RECORD,
        from: subDays(new Date(), 30),
        to: new Date(),
        filter: {
          providers: [Provider.apple, Provider.healthConnect],
          excludeManual: false,
          activityTags: undefined,
        },
      });
    },
    [connection],
  );

  const createConnection = useCallback(
    async (spikeDetails: SpikeConnection) => {
      try {
        const spikeConnection = await spikeConnectionMutation.mutateAsync(spikeDetails);
        setConnection(spikeConnection);

        recheckProviders(spikeConnection);

        const spikeStatisticsToday = await spikeConnection.getStatistics({
          ofTypes: STATISTIC_TYPES,
          from: startOfDay(new Date()),
          to: endOfDay(new Date()),
          interval: StatisticsInterval.day,
        });
        const spikeStatisticsTodayByHour = await spikeConnection.getStatistics({
          ofTypes: STATISTIC_TYPES,
          from: startOfDay(new Date()),
          to: endOfDay(new Date()),
          interval: StatisticsInterval.hour,
        });
        setStatisticsToday(spikeStatisticsToday);
        setStatisticsTodayByHour(spikeStatisticsTodayByHour);

        const records = await spikeConnection.getRecords({
          ofTypes: METRIC_TYPES_RECORD,
          from: startOfDay(new Date()),
          to: endOfDay(new Date()),
          filter: {
            providers: [Provider.apple, Provider.healthConnect],
            excludeManual: false,
            activityTags: undefined,
          },
        });

        setLastSynced(records.at(-1)?.modifiedAt);
      } catch {
        setConnection(undefined);
      }
    },
    [spikeConnectionMutation, recheckProviders],
  );

  useEffect(() => {
    const stateEvent = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        recheckProviders();
      }
    });
    return () => stateEvent.remove();
  }, [recheckProviders]);

  return (
    <SpikeConnectionContext.Provider
      value={{
        connection,
        isConnecting: spikeConnectionMutation.isPending,
        connect: createConnection,
        error: spikeConnectionMutation.error?.message,
        recheckProviders,
        statisticsToday,
        statisticsTodayByHour,
        lastSynced: lastSynced,
      }}
    >
      {children}
    </SpikeConnectionContext.Provider>
  );
};

export const useSpikeConnection = () => useSafeContext(SpikeConnectionContext);
