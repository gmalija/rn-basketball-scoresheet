import AsyncStorage from '@react-native-async-storage/async-storage';

import { AppLanguage, normalizeLanguage } from './i18n';

const LANGUAGE_STORAGE_KEY = 'app.language';

export async function getStoredLanguage(): Promise<AppLanguage | null> {
  const rawValue = await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY);

  if (!rawValue) {
    return null;
  }

  return normalizeLanguage(rawValue);
}

export function setStoredLanguage(language: AppLanguage): Promise<void> {
  return AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, language);
}
