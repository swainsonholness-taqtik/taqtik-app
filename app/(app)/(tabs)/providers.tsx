import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshControl, View } from 'react-native';
import notifee, { RepeatFrequency, TriggerType, TimestampTrigger } from '@notifee/react-native';
import { addDays, getTime, setHours, startOfDay } from 'date-fns';
import { isAxiosError } from 'axios';
import { Provider } from 'react-native-spike-sdk';

import { LoadingScreen } from '~/core/components/LoadingScreen';
import { Screen } from '~/core/components/Screen';
import { Typography } from '~/core/components/Typography';
import { useSpikeConnection } from '~/core/context/SpikeConnectionContext';
import { useTranslation } from '~/core/i18n/use-translation';
import { addProvider } from '~/core/services/addProvider';
import { integratedProvidersQueryOptions, spikeDetailsQueryOptions } from '~/core/services/spikeConnect';
import { hs } from '~/core/styles/helperStyles';
import { PROVIDERS_REFETCH_LIMIT, SPIKE_DATA_NOTIFICATION_ID } from '~/core/utils/constants';
import { spikeIntegrationCallback } from '~/core/services/user';
import { toast } from '~/core/utils/toast';

import { ProviderItem } from '~/features/providers/ProviderItem';
import { providersList } from '~/features/providers/providersList';

type CurrentProvider = {
  slug: Provider | null;
  syncing: boolean;
};

export default function Providers() {
  const { connection, recheckProviders } = useSpikeConnection();
  const { t } = useTranslation();

  const [currentProvider, setCurrentProvider] = useState<CurrentProvider>({
    slug: null,
    syncing: false,
  });

  const queryClient = useQueryClient();
  const spikeDetailsQuery = useQuery(spikeDetailsQueryOptions);

  const { mutate: spikeIntegrationCallbackMutate } = useMutation({
    mutationFn: spikeIntegrationCallback,
    onSuccess: (response) => {
      toast({
        type: 'success',
        title: t('msg_toast_title_success'),
        description: response.message,
        autoHide: true,
      });

      queryClient.invalidateQueries({
        queryKey: integratedProvidersQueryOptions.all(),
      });
      recheckProviders();
    },
  });

  const integratedProvidersQuery = useQuery({
    ...integratedProvidersQueryOptions.item(connection),
    refetchInterval: () => {
      return currentProvider.syncing ? 2000 : false;
    },
    retry: PROVIDERS_REFETCH_LIMIT,
  });

  const { refetch: refetchProviders } = integratedProvidersQuery;

  const inactiveProviders = useMemo(() => {
    if (!integratedProvidersQuery.data) {
      return [];
    }

    return providersList
      .filter(
        (provider) =>
          !integratedProvidersQuery.data.some(
            (integratedProvider) => integratedProvider.providerSlug === provider.slug,
          ),
      )
      .map((providerSlug) => ({
        providerSlug: providerSlug.slug,
        isIntegrationBroken: false,
        providerIntegrationId: 0,
      }));
  }, [integratedProvidersQuery.data]);

  const scheduleNotification = useCallback(async () => {
    // cancel any duplicate notifications
    await notifee.cancelNotification(SPIKE_DATA_NOTIFICATION_ID);

    // schedule notifications everyday on 12PM starting the next day
    const time12PM = setHours(addDays(startOfDay(new Date()), 1), 12);
    const timestamp = getTime(time12PM);

    const trigger: TimestampTrigger = {
      type: TriggerType.TIMESTAMP,
      timestamp: timestamp,
      repeatFrequency: RepeatFrequency.DAILY,
    };

    await notifee.requestPermission();

    const channelId = await notifee.createChannel({
      id: 'data-sync',
      name: 'Data Sync',
    });

    await notifee.createTriggerNotification(
      {
        id: SPIKE_DATA_NOTIFICATION_ID,
        title: t('msg_spike_data_notification_title'),
        body: t('msg_spike_data_notification_content'),
        android: {
          channelId,
          pressAction: {
            id: 'data-sync',
          },
        },
      },
      trigger,
    );
  }, [t]);

  const setupNotification = useCallback(async () => {
    try {
      const triggerIds = await notifee.getTriggerNotificationIds();

      if (triggerIds.includes(SPIKE_DATA_NOTIFICATION_ID)) {
        return;
      }

      scheduleNotification();
    } catch (error) {
      if (!isAxiosError(error) || !error.response) {
        throw error;
      }
    }
  }, [scheduleNotification]);

  const integrateProvider = useCallback(
    async (providerSlug: Provider) => {
      if (!connection) {
        return;
      }

      setCurrentProvider({
        slug: providerSlug,
        syncing: true,
      });

      try {
        await addProvider({ providerSlug, connection });

        if (!integratedProvidersQuery.data) {
          return;
        }

        const refetchedIntegratedProviders = await refetchProviders();

        const foundProvider = refetchedIntegratedProviders.data?.some((item) => item.providerSlug === providerSlug);

        if (foundProvider) {
          setCurrentProvider((prevState) => ({
            ...prevState,
            syncing: false,
          }));

          const externalId = spikeDetailsQuery.data?.external_id;
          if (externalId) {
            spikeIntegrationCallbackMutate(externalId);
          }

          recheckProviders();
        }
      } catch {
        setCurrentProvider({
          slug: null,
          syncing: false,
        });

        toast({
          type: 'error',
          title: t('msg_toast_title_error'),
          description: t('msg_error_something_went_wrong'),
          autoHide: true,
        });
      }
    },
    [
      integratedProvidersQuery.data,
      refetchProviders,
      connection,
      t,
      recheckProviders,
      spikeDetailsQuery.data,
      spikeIntegrationCallbackMutate,
    ],
  );

  useEffect(() => {
    setupNotification();
  }, [setupNotification]);

  if (integratedProvidersQuery.isPending || !integratedProvidersQuery.data) {
    return <LoadingScreen />;
  }

  if (!connection) {
    return (
      <Screen style={hs.p16}>
        <Typography fontColor="red">{t('msg_error_no_connection_spike')}</Typography>
      </Screen>
    );
  }

  return (
    <Screen
      scrollable
      refreshControl={
        <RefreshControl
          refreshing={currentProvider.syncing || integratedProvidersQuery.isPending}
          onRefresh={async () => {
            await queryClient.invalidateQueries({
              queryKey: integratedProvidersQueryOptions.all(),
            });
          }}
        />
      }
      style={[hs.flex1, hs.p16]}
    >
      <View style={hs.gap32}>
        {integratedProvidersQuery.data.length > 0 && (
          <View>
            <Typography fontSize="lg" fontWeight="semiBold" style={hs.mb16}>
              {t('msg_providers_screen_integrated_providers')}
            </Typography>

            <View style={hs.gap8}>
              {integratedProvidersQuery.data.map((provider) => (
                <ProviderItem key={provider.providerSlug} provider={provider} variant="active" />
              ))}
            </View>
          </View>
        )}

        {inactiveProviders.length > 0 && (
          <View>
            <Typography fontSize="lg" fontWeight="semiBold" style={hs.mb4}>
              {t('msg_providers_screen_inactive_providers')}
            </Typography>
            <Typography fontSize="sm" fontColor="light_gray" style={hs.mb16}>
              {t('msg_providers_screen_add_provider')}
            </Typography>

            <View style={hs.gap8}>
              {inactiveProviders.map((provider) => (
                <ProviderItem
                  key={provider.providerSlug}
                  provider={provider}
                  variant="inactive"
                  onPress={() => {
                    integrateProvider(provider.providerSlug);
                  }}
                />
              ))}
            </View>
          </View>
        )}
      </View>
    </Screen>
  );
}
