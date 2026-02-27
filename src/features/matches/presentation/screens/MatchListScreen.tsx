import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { RootStackParamList } from '../../../../app/navigation/RootNavigator';
import { useAppStore } from '../../../../state/useAppStore';
import { Card } from '../../../../shared/ui/Card';
import { Screen } from '../../../../shared/ui/Screen';
import { colors, spacing, typography } from '../../../../shared/theme';

type MatchListScreenProps = NativeStackScreenProps<RootStackParamList, 'MatchList'>;

const mockMatches = [
  { id: 'match-001', name: 'Raptors vs Celtics' },
  { id: 'match-002', name: 'Lakers vs Heat' },
  { id: 'match-003', name: 'Bulls vs Knicks' },
];

export function MatchListScreen({ navigation }: MatchListScreenProps) {
  const setSelectedMatchId = useAppStore((state) => state.setSelectedMatchId);

  return (
    <Screen scroll>
      <View style={styles.header}>
        <Text style={styles.title}>Select a match</Text>
        <Text style={styles.subtitle}>Phase 0 mock list wired to navigation flow.</Text>
      </View>

      {mockMatches.map((match) => (
        <Pressable
          key={match.id}
          onPress={() => {
            setSelectedMatchId(match.id);
            navigation.navigate('MatchDetail', { matchId: match.id });
          }}
          style={({ pressed }) => [styles.pressable, pressed ? styles.pressed : null]}
        >
          <Card>
            <Text style={styles.matchName}>{match.name}</Text>
            <Text style={styles.matchId}>ID: {match.id}</Text>
          </Card>
        </Pressable>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.xs,
  },
  title: {
    ...typography.title,
    color: colors.text.primary,
  },
  subtitle: {
    ...typography.body,
    color: colors.text.secondary,
  },
  pressable: {
    borderRadius: 14,
  },
  pressed: {
    opacity: 0.85,
  },
  matchName: {
    ...typography.subtitle,
    color: colors.text.primary,
  },
  matchId: {
    ...typography.caption,
    color: colors.text.secondary,
  },
});
