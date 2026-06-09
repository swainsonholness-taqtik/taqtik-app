import { ControllerFieldState, ControllerRenderProps, FieldPath, FieldValues, UseFormReturn } from 'react-hook-form';
import { AxiosResponse, isAxiosError } from 'axios';

import { FormTextInputProps } from '~/core/components/FormTextInput';
import { translateBeErrorMessage } from '~/core/utils/errors';
import { toast } from '~/core/utils/toast';
import { translate } from '~/core/i18n/i18n';

export const mapToInputProps = <TFieldValues extends FieldValues, TName extends FieldPath<TFieldValues>>({
  field,
  fieldState,
}: {
  field: ControllerRenderProps<TFieldValues, TName>;
  fieldState: ControllerFieldState;
}) => {
  return {
    onChangeText: field.onChange,
    onBlur: field.onBlur,
    value: field.value,
    error: fieldState.error?.message,
  } satisfies FormTextInputProps;
};

type ErrorResponse = {
  message: string;
  success: boolean;
  code: string;
};

type AnyObject = {
  [x: string]: any;
};

export const submitHandler = <T extends AnyObject>(
  form: UseFormReturn<T>,
  submitFn: (values: T) => Promise<unknown> | undefined,
) => {
  return form.handleSubmit(async (values) => {
    try {
      await submitFn(values);
    } catch (err) {
      if (!isAxiosError<ErrorResponse>(err) || !err.response) {
        throw err;
      }

      const { message } = handleFormErrors(err.response);

      if (message) {
        toast({
          type: 'error',
          title: translate('msg_toast_title_error'),
          description: message,
          autoHide: true,
        });
      }
    }
  });
};

const handleFormErrors = (err: AxiosResponse<ErrorResponse>): { message: string } => {
  const response = err;

  if (response.status === 403 || response.status >= 500 || response.status === 0) {
    return {
      message: translateBeErrorMessage('error_unexpected'),
    };
  }

  return {
    message: response.data.message,
  };
};
