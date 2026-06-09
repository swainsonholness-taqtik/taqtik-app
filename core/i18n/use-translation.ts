import { i18n } from 'i18next';
import { useTranslation as use18nextTranslation } from 'react-i18next';
import { Translator } from '~/core/i18n/translations/translation.types';

export const useTranslation = use18nextTranslation as () => { t: Translator; i18n: i18n };
