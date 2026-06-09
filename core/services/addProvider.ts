import { Provider, SpikeRNConnectionAPIv3, StatisticsInterval } from 'react-native-spike-sdk';
import { subDays } from 'date-fns';

import {
  GET_ACTIVITIES_CONFIG,
  GET_SLEEP_CONFIG,
  METRIC_TYPES,
  METRIC_TYPES_RECORD,
  STATISTIC_TYPES,
} from '../utils/constants';

type Props = {
  providerSlug: Provider;
  connection: SpikeRNConnectionAPIv3;
};

export const addProvider = async ({ providerSlug, connection }: Props) => {
  await connection.requestHealthPermissions({
    statisticTypes: STATISTIC_TYPES,
    metricTypes: METRIC_TYPES,
    activityConfigs: [GET_ACTIVITIES_CONFIG],
    sleepConfigs: [GET_SLEEP_CONFIG],
    includeEnhancedPermissions: true,
    includeBackgroundDelivery: true,
  });

  await connection.getStatistics({
    ofTypes: STATISTIC_TYPES,
    from: subDays(new Date(), 30),
    to: new Date(),
    interval: StatisticsInterval.day,
    filter: {
      providers: [providerSlug],
      excludeManual: false,
      activityTags: undefined,
    },
  });

  await connection.getActivities({
    config: GET_ACTIVITIES_CONFIG,
    from: subDays(new Date(), 30),
    to: new Date(),
    filter: {
      providers: [providerSlug],
      excludeManual: false,
      activityTags: undefined,
    },
  });

  await connection.getSleep({
    config: GET_SLEEP_CONFIG,
    from: subDays(new Date(), 30),
    to: new Date(),
    filter: {
      providers: [providerSlug],
      excludeManual: false,
      activityTags: undefined,
    },
  });

  await connection.getRecords({
    ofTypes: METRIC_TYPES_RECORD,
    from: subDays(new Date(), 30),
    to: new Date(),
    filter: {
      providers: [providerSlug],
      excludeManual: false,
      activityTags: undefined,
    },
  });
};
