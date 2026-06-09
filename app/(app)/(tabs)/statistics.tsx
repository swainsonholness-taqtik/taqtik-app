import { formatDistanceToNow, parseISO } from 'date-fns';
import { View } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

import { Button } from '~/core/components/Button';
import { Screen } from '~/core/components/Screen';
import { Typography } from '~/core/components/Typography';
import { useSpikeConnection } from '~/core/context/SpikeConnectionContext';
import { useTranslation } from '~/core/i18n/use-translation';
import { hs } from '~/core/styles/helperStyles';

export default function Statistics() {
  const { t } = useTranslation();
  const { theme } = useUnistyles();
  const { statisticsToday, statisticsTodayByHour, recheckProviders, lastSynced } = useSpikeConnection();

  const lastHourSteps = statisticsTodayByHour.filter((stats) => stats.statisticType === 'steps').at(-1);
  const todaysSteps = statisticsToday.filter((stats) => stats.statisticType === 'steps').at(0);
  const lastHourHeartRate = statisticsTodayByHour.filter((stats) => stats.statisticType === 'heartrate').at(-1);
  const todaysHeartRate = statisticsToday.filter((stats) => stats.statisticType === 'heartrate').at(0);

  return (
    <Screen style={[hs.flex1, hs.p16]}>
      <View style={hs.pt24} />

      <View style={[hs.flex1, hs.justifyBetween]}>
        <View>
          <View style={[hs.row, hs.justifyBetween, hs.itemsCenter]}>
            <Typography fontWeight="semiBold" style={hs.mb8}>
              {t('msg_statistics_screen_todays_steps')}
            </Typography>
            <Typography fontColor="primary_gray" style={hs.mb4}>
              {t('msg_statistics_screen_steps_value', { value: todaysSteps?.statisticValue || '-' })}
            </Typography>
          </View>

          <View style={[hs.row, hs.justifyBetween, hs.itemsCenter]}>
            <Typography fontWeight="semiBold" style={hs.mb8}>
              {t('msg_statistics_screen_todays_heart_rate')}
            </Typography>
            <Typography fontColor="primary_gray" style={hs.mb4}>
              {t('msg_statistics_screen_heart_rate_value', { value: todaysHeartRate?.statisticValue || '-' })}
            </Typography>
          </View>

          <View style={[hs.h1, hs.wFull, hs.my16, { backgroundColor: theme.colors.light_gray }]} />

          <View>
            <Typography fontWeight="semiBold" style={hs.mb8}>
              {t('msg_statistics_screen_latest_steps')}
            </Typography>
            <Typography fontColor="primary_gray" style={hs.mb4}>
              {t('msg_statistics_screen_steps_value', { value: lastHourSteps?.statisticValue || '-' })}
            </Typography>
          </View>

          <View style={[hs.h1, hs.wFull, hs.my16, { backgroundColor: theme.colors.light_gray }]} />

          <View>
            <Typography fontWeight="semiBold" style={hs.mb8}>
              {t('msg_statistics_screen_latest_heart_rate')}
            </Typography>
            <Typography fontColor="primary_gray" style={hs.mb4}>
              {t('msg_statistics_screen_heart_rate_value', { value: lastHourHeartRate?.statisticValue || '-' })}
            </Typography>
          </View>
        </View>

        <View>
          <Button
            onPress={() => {
              recheckProviders();
            }}
          >
            {t('msg_statistics_screen_button')}
          </Button>

          <View style={[hs.h1, hs.wFull, hs.my16, { backgroundColor: theme.colors.light_gray }]} />

          {!!lastSynced && (
            <Typography fontSize="xs" fontColor="light_gray" style={hs.textCenter}>
              {t('msg_statistics_screen_last_synced', {
                date: formatDistanceToNow(parseISO(lastSynced), { addSuffix: true }),
              })}
            </Typography>
          )}
        </View>
      </View>
    </Screen>
  );
}
