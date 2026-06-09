import { Image, View } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { useMutation } from '@tanstack/react-query';

import { Button } from '~/core/components/Button';
import { FormTextInput } from '~/core/components/FormTextInput';
import { Screen } from '~/core/components/Screen';
import { Typography } from '~/core/components/Typography';
import { mapToInputProps, submitHandler } from '~/core/form/form';
import { emailRule, passwordRule, requiredRule, validateRules } from '~/core/form/validation';
import { useTranslation } from '~/core/i18n/use-translation';
import { hs } from '~/core/styles/helperStyles';
import { login } from '~/core/services/auth';
import { setTokens } from '~/core/storage/tokensSecureStorage';
import { KeyboardAvoidingViewWrapper } from '~/core/components/KeyboardAvoidingViewWrapper';

type FormData = {
  email: string;
  password: string;
};

export default function LoginScreen() {
  const { t } = useTranslation();

  const form = useForm<FormData>({
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const loginMutation = useMutation({
    mutationFn: login,
  });

  return (
    <KeyboardAvoidingViewWrapper>
      <Screen style={hs.justifyCenter}>
        <View style={[hs.itemsCenter, hs.mb32]}>
          <Image source={require('~/assets/images/taqtik-logo.png')} style={{ width: 168, height: 52 }} />
        </View>

        <Typography fontSize="3xl" fontWeight="bold" style={[hs.mb24, hs.textCenter]}>
          {t('msg_login_screen_title')}
        </Typography>

        <View style={hs.gap16}>
          <Controller
            name="email"
            control={form.control}
            rules={validateRules(emailRule(t), requiredRule(t))}
            render={(controllerProps) => (
              <FormTextInput
                {...mapToInputProps(controllerProps)}
                placeholder={t('msg_input_your_email_address')}
                autoComplete="email"
                label={t('msg_input_label_email_address')}
              />
            )}
          />

          <Controller
            name="password"
            control={form.control}
            rules={validateRules(passwordRule(t), requiredRule(t))}
            render={(controllerProps) => (
              <FormTextInput
                {...mapToInputProps(controllerProps)}
                placeholder={t('msg_input_your_password')}
                secureTextEntry
                autoComplete="password"
                label={t('msg_input_label_password')}
              />
            )}
          />

          <Button
            onPress={submitHandler(form, async (data) => {
              const {
                content: { access_token, refresh_token },
              } = await loginMutation.mutateAsync(data);
              setTokens({ accessToken: access_token, refreshToken: refresh_token });
            })}
            loading={loginMutation.isPending}
          >
            {t('msg_login_screen_button')}
          </Button>
        </View>
      </Screen>
    </KeyboardAvoidingViewWrapper>
  );
}
