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
          ...typography.subtitle,
          color: colors.text.primary,
        },
        headerShadowVisible: false,
        contentStyle: {
          backgroundColor: colors.background.app,
        },
      }}
    >
      <Stack.Screen
        name="MatchList"
        component={MatchListScreen}
        options={{ title: 'Matches' }}
      />
      <Stack.Screen
        name="MatchDetail"
        component={MatchDetailScreen}
        options={{ title: 'Match detail' }}
      />
    </Stack.Navigator>
  );
}
