import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';

import { MatchDetailScreen } from '../../features/matches/presentation/screens/MatchDetailScreen';
import { MatchListScreen } from '../../features/matches/presentation/screens/MatchListScreen';
import { colors, typography } from '../../shared/theme';
import { LanguageHeaderButton } from './components/LanguageHeaderButton';

export type RootStackParamList = {
  MatchList: undefined;
  MatchDetail: { matchId: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const { t } = useTranslation();

  return (
    <Stack.Navigator
      initialRouteName="MatchList"
      screenOptions={{
        headerStyle: {
          backgroundColor: colors.surface.card,
        },
        headerTitleStyle: {
          ...typography.bodyStrong,
          color: colors.text.primary,
        },
        headerTintColor: colors.brand.primary,
        headerShadowVisible: false,
        contentStyle: {
          backgroundColor: colors.background.app,
        },
      }}
    >
      <Stack.Screen
        name="MatchList"
        component={MatchListScreen}
        options={{
          title: t('navigation.appTitle'),
          headerRight: () => <LanguageHeaderButton />
        }}
      />
      <Stack.Screen
        name="MatchDetail"
        component={MatchDetailScreen}
        options={{
          title: t('navigation.matchDetail'),
          headerBackButtonDisplayMode: 'minimal',
        }}
      />
    </Stack.Navigator>
  );
}
