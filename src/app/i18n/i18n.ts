import { getLocales } from 'expo-localization';
import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';

import { en } from './resources/en';
import { es } from './resources/es';

export const SUPPORTED_LANGUAGES = ['en', 'es'] as const;

export type AppLanguage = (typeof SUPPORTED_LANGUAGES)[number];

export function normalizeLanguage(language: string | null | undefined): AppLanguage {
  const normalized = language?.toLowerCase() ?? 'en';

  if (normalized.startsWith('es')) {
    return 'es';
  }

  return 'en';
}

const deviceLanguage = getLocales()[0]?.languageCode;
export const initialLanguage = normalizeLanguage(deviceLanguage);

const i18n = createInstance();

void i18n.use(initReactI18next).init({
  resources: {
    en: {
      translation: en,
    },
    es: {
      translation: es,
    },
  },
  lng: initialLanguage,
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
});

export { i18n };
