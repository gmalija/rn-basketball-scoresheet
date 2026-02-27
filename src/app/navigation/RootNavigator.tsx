import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { MatchDetailScreen } from '../../features/matches/presentation/screens/MatchDetailScreen';
import { MatchListScreen } from '../../features/matches/presentation/screens/MatchListScreen';
import { colors, typography } from '../../shared/theme';

export type RootStackParamList = {
  MatchList: undefined;
  MatchDetail: { matchId: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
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
        options={{ title: 'NBN23 Scoresheet' }}
      />
      <Stack.Screen
        name="MatchDetail"
        component={MatchDetailScreen}
        options={{
          title: 'Match detail',
          headerBackButtonDisplayMode: 'minimal',
        }}
      />
    </Stack.Navigator>
  );
}
