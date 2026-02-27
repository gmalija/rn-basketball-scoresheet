import {
  createContext,
  PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { AppLanguage, i18n, initialLanguage, normalizeLanguage } from '../i18n/i18n';
import { getStoredLanguage, setStoredLanguage } from '../i18n/languageStorage';

type LanguageContextValue = {
  language: AppLanguage;
  isHydrated: boolean;
  setLanguage: (language: AppLanguage) => Promise<void>;
  toggleLanguage: () => Promise<void>;
};

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export function LanguageProvider({ children }: PropsWithChildren) {
  const [language, setLanguageState] = useState<AppLanguage>(() =>
    normalizeLanguage(i18n.resolvedLanguage ?? i18n.language ?? initialLanguage),
  );
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function hydrateLanguage() {
      try {
        const storedLanguage = await getStoredLanguage();
        const resolvedLanguage =
          storedLanguage ??
          normalizeLanguage(i18n.resolvedLanguage ?? i18n.language ?? initialLanguage);

        if (i18n.resolvedLanguage !== resolvedLanguage) {
          await i18n.changeLanguage(resolvedLanguage);
        }

        if (!storedLanguage) {
          await setStoredLanguage(resolvedLanguage);
        }

        if (!isMounted) {
          return;
        }

        setLanguageState(resolvedLanguage);
      } finally {
        if (isMounted) {
          setIsHydrated(true);
        }
      }
    }

    void hydrateLanguage();

    return () => {
      isMounted = false;
    };
  }, []);

  const setLanguage = useCallback(
    async (nextLanguage: AppLanguage) => {
      if (nextLanguage === language) {
        return;
      }

      await i18n.changeLanguage(nextLanguage);
      await setStoredLanguage(nextLanguage);
      setLanguageState(nextLanguage);
    },
    [language],
  );

  const toggleLanguage = useCallback(async () => {
    const nextLanguage: AppLanguage = language === 'en' ? 'es' : 'en';
    await setLanguage(nextLanguage);
  }, [language, setLanguage]);

  const value = useMemo(
    () => ({
      language,
      isHydrated,
      setLanguage,
      toggleLanguage,
    }),
    [language, isHydrated, setLanguage, toggleLanguage],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }

  return context;
}
