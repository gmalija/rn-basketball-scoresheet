import mockSafeAreaContext from 'react-native-safe-area-context/jest/mock';

jest.mock('react-native-safe-area-context', () => mockSafeAreaContext);

function mockInterpolate(
  translationKey: string,
  options?: Record<string, string | number>,
): string {
  if (!options) {
    return translationKey;
  }

  return Object.entries(options).reduce((value, [token, tokenValue]) => {
    return value.replace(`{{${token}}}`, String(tokenValue));
  }, translationKey);
}

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (translationKey: string, options?: Record<string, string | number>) =>
      mockInterpolate(translationKey, options),
    i18n: {
      language: 'en',
      changeLanguage: jest.fn(),
    },
  }),
}));
