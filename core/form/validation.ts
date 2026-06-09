import type { Validate } from 'react-hook-form';
import { z } from 'zod';

import { isDefined } from '../utils/types';
import { MIN_PASSWORD_LENGTH } from '../utils/constants';
import { Translator } from '../i18n/translations/translation.types';

const numberAndSpecialCharacterRegex = /^(?=.*[0-9])(?=.*[.@_!#$%^&*()<>?/|}{~:]).*$/;
const alphabetCaseRegex = /^(?=.*[a-z])(?=.*[A-Z])/;

const includesNumberAndSpecialCharacter = (str: string) => {
  return numberAndSpecialCharacterRegex.test(str);
};

const includesUpperAndLowerCaseCharacters = (str: string) => {
  return alphabetCaseRegex.test(str);
};

export const requiredRule = (t: Translator): Validate<unknown, unknown> => {
  return (value) => {
    return isDefined(value) && value !== '' ? undefined : t('msg_error_required');
  };
};

export const emailRule = (t: Translator): Validate<string, unknown> => {
  const emailSchema = z.string().email();

  return (value) => {
    if (!value) {
      return undefined;
    }
    const validateEmail = emailSchema.safeParse(value);
    return validateEmail.success ? undefined : t('msg_error_enter_correct_email_address');
  };
};

export const passwordRule = (t: Translator): Validate<string, unknown> => {
  return (value) => {
    if (value.length < MIN_PASSWORD_LENGTH) {
      return t('msg_error_password_too_short');
    }

    if (!includesNumberAndSpecialCharacter(value)) {
      return t('msg_error_password_must_have_number_and_special_character');
    }

    if (!includesUpperAndLowerCaseCharacters(value)) {
      return t('msg_error_password_must_have_upper_lower_case_characters');
    }
  };
};

export const validateRules = <T>(...validators: (Validate<T, unknown> | undefined)[]) => {
  return {
    validate: (value: T, formValues: unknown) => {
      const failedRule = validators.filter(isDefined).find((item) => item(value, formValues) !== undefined);
      return failedRule ? failedRule(value, formValues) : undefined;
    },
  };
};
