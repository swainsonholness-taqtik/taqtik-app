import { ScrollView, View } from 'react-native';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet } from 'react-native-unistyles';

import { Button } from '~/core/components/Button';
import { FormTextInput } from '~/core/components/FormTextInput';
import { KeyboardAvoidingViewWrapper } from '~/core/components/KeyboardAvoidingViewWrapper';
import { Screen } from '~/core/components/Screen';
import { Typography } from '~/core/components/Typography';
import { mapToInputProps, submitHandler } from '~/core/form/form';
import { emailRule, requiredRule, validateRules } from '~/core/form/validation';
import { useTranslation } from '~/core/i18n/use-translation';
import { contactUs } from '~/core/services/contact';
import { currentUserQueryOptions } from '~/core/services/user';
import { hs } from '~/core/styles/helperStyles';
import { toast } from '~/core/utils/toast';

type FormData = {
  email: string;
  message: string;
};

export default function ContactUs() {
  const { t } = useTranslation();
  const currentUserQuery = useQuery(currentUserQueryOptions);

  const form = useForm<FormData>({
    values: {
      email: currentUserQuery.data?.content.email || '',
      message: '',
    },
  });

  const contactUsMutation = useMutation({
    mutationFn: contactUs,
  });

  return (
    <KeyboardAvoidingViewWrapper>
      <Screen style={[hs.flex1, hs.py32]}>
        <ScrollView>
          <Typography fontSize="3xl" fontWeight="bold" style={[hs.mb8, hs.textCenter]}>
            {t('msg_contact_us_screen_title')}
          </Typography>
          <Typography fontColor="primary_gray" fontWeight="medium" style={[hs.mb32, hs.textCenter]}>
            {t('msg_contact_us_screen_subtitle')}
          </Typography>

          <View style={[hs.gap16, hs.pb16]}>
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
              name="message"
              control={form.control}
              rules={validateRules(requiredRule(t))}
              render={(controllerProps) => (
                <FormTextInput
                  {...mapToInputProps(controllerProps)}
                  editable
                  multiline
                  numberOfLines={6}
                  placeholder={t('msg_input_your_message')}
                  label={t('msg_input_label_message')}
                  style={stylesheet.textarea}
                />
              )}
            />
          </View>
        </ScrollView>
        <Button
          onPress={submitHandler(form, async (data) => {
            const response = await contactUsMutation.mutateAsync(data);

            toast({
              type: 'success',
              title: t('msg_toast_title_success'),
              description: response.message,
              autoHide: true,
            });

            form.setValue('message', '');
          })}
          loading={contactUsMutation.isPending}
        >
          {t('msg_contact_us_screen_button')}
        </Button>
      </Screen>
    </KeyboardAvoidingViewWrapper>
  );
}

const stylesheet = StyleSheet.create(() => ({
  textarea: {
    ...hs.h180,
    textAlignVertical: 'top',
  },
}));
