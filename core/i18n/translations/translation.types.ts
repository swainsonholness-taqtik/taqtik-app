import type EnTranslations from '~/core/i18n/translations/en';

export type SlotKeysExtractor<Path extends string> = Path extends `${string}{{${infer Param}}}${infer Rest}`
  ? Param | SlotKeysExtractor<Rest>
  : never;

export type Translations = typeof EnTranslations;

export type SlotTagsExtractor<Path extends string> = Path extends `${string}</${infer Param}>${infer Rest}`
  ? Param | SlotTagsExtractor<Rest>
  : never;

export type MessageKey = keyof Translations;

type MessagesParams = { [key in MessageKey]: SlotKeysExtractor<Translations[key]> };

type MessagesWithParams = {
  [key in MessageKey as MessagesParams[key] extends never ? never : key]: MessagesParams[key];
};

type MessageKeysWithParams = keyof MessagesWithParams;

type MessageKeysWithoutParams = Exclude<MessageKey, MessageKeysWithParams>;

type TranslatorWithParams = <Key extends MessageKeysWithParams>(
  key: Key,
  options: Record<MessagesWithParams[Key], string | number>,
) => string;

type TranslatorWithoutParams = <Key extends MessageKeysWithoutParams>(key: Key) => string;

export type Translator = TranslatorWithParams & TranslatorWithoutParams;
