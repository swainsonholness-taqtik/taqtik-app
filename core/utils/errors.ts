import { hasOwnProperty } from '~/core/utils/types';
import { translate } from '~/core/i18n/i18n';

const errorToMessage = {
  error_unexpected: 'msg_error_something_went_wrong',
} as const;

export const translateBeErrorMessage = (key: string): string => {
  if (hasOwnProperty(errorToMessage, key)) {
    return translate(errorToMessage[key]);
  }

  if (__DEV__) {
    // eslint-disable-next-line no-console
    console.log(`Missing BE error translations: ${key}`);
  }

  return key;
};
