import { TouchableOpacity, View } from 'react-native';
import { UserInfoIntegratedProvider } from 'react-native-spike-sdk';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { Dot, Plus } from 'lucide-react-native';

import { Typography } from '~/core/components/Typography';
import { hs } from '~/core/styles/helperStyles';

import { providersList } from '~/features/providers/providersList';

type ProviderItemProps = {
  provider: UserInfoIntegratedProvider;
  variant: 'active' | 'inactive';
  onPress?: () => void;
};

export const ProviderItem = ({ provider, variant, onPress }: ProviderItemProps) => {
  const { theme } = useUnistyles();

  const mappedProvider = providersList.find((item) => item.slug === provider.providerSlug);

  if (!mappedProvider) {
    return;
  }

  return (
    <TouchableOpacity onPress={onPress}>
      <View style={stylesheet.container}>
        <Typography style={stylesheet.text}>{mappedProvider.name}</Typography>

        {variant === 'active' && <Dot color={theme.colors.white} />}
        {variant === 'inactive' && <Plus color={theme.colors.white} />}
      </View>
    </TouchableOpacity>
  );
};

const stylesheet = StyleSheet.create((theme) => ({
  container: {
    ...hs.p16,
    ...hs.rounded8,
    ...hs.row,
    ...hs.justifyBetween,
    ...hs.itemsCenter,
    backgroundColor: theme.colors.primary_blue,
  },
  text: {
    color: theme.colors.white,
  },
}));
