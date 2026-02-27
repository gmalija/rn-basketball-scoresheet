import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { PropsWithChildren } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { colors } from '../../shared/theme';

const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.brand.primary,
    background: colors.background.app,
    card: colors.surface.card,
    text: colors.text.primary,
    border: colors.border.default,
  },
};

export function AppProviders({ children }: PropsWithChildren) {
  return (
    <SafeAreaProvider>
      <NavigationContainer theme={navigationTheme}>{children}</NavigationContainer>
    </SafeAreaProvider>
  );
}
