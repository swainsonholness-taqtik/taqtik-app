import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import EnTranslations from '~/core/i18n/translations/en';
import { logError } from '~/core/utils/logger';
import { Translator } from '~/core/i18n/translations/translation.types';

i18n.use(initReactI18next).init({
  compatibilityJSON: 'v4',
  saveMissing: true,
  fallbackLng: 'en',
  resources: {
    en: {
      translation: EnTranslations,
    },
  },
  missingKeyHandler: (_lngs, _ns, key) => {
    logError(`Missing translation key: ${key}`);
  },
  interpolation: {
    escapeValue: false,
  },
  missingInterpolationHandler: (key) => {
    logError(`Missing translation param: ${key}`);
  },
});

export const translate = i18n.t.bind(i18n) as Translator;
