import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StyleSheet, Text, View } from 'react-native';

import { RootStackParamList } from '../../../../app/navigation/RootNavigator';
import { useAppStore } from '../../../../state/useAppStore';
import { Card } from '../../../../shared/ui/Card';
import { Screen } from '../../../../shared/ui/Screen';
import { colors, spacing, typography } from '../../../../shared/theme';

type MatchDetailScreenProps = NativeStackScreenProps<RootStackParamList, 'MatchDetail'>;

export function MatchDetailScreen({ route }: MatchDetailScreenProps) {
  const selectedMatchId = useAppStore((state) => state.selectedMatchId);

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.title}>Match detail</Text>
        <Text style={styles.subtitle}>Stub screen for Phase 0 navigation check.</Text>
      </View>

      <Card>
        <Text style={styles.label}>Route param</Text>
        <Text style={styles.value}>{route.params.matchId}</Text>
      </Card>

      <Card>
        <Text style={styles.label}>Store selectedMatchId</Text>
        <Text style={styles.value}>{selectedMatchId ?? 'none'}</Text>
      </Card>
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
  label: {
    ...typography.caption,
    color: colors.text.secondary,
  },
  value: {
    ...typography.subtitle,
    color: colors.text.primary,
  },
});
