import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Match } from '../../domain/types';
import { colors, spacing, typography } from '../../../../shared/theme';
import { Card } from '../../../../shared/ui/Card';

type MatchListItemProps = {
  match: Match;
  onPress: () => void;
};

export function MatchListItem({ match, onPress }: MatchListItemProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.pressable, pressed ? styles.pressed : null]}
    >
      <Card>
        <Text style={styles.kicker}>Match</Text>
        <View style={styles.row}>
          <Text style={styles.matchName}>{match.name}</Text>
          <Text style={styles.actionLabel}>Open</Text>
        </View>
        <Text style={styles.matchId}>ID: {match.id}</Text>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: {
    borderRadius: 16,
  },
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.995 }],
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  kicker: {
    ...typography.overline,
    color: colors.brand.primary,
  },
  matchName: {
    ...typography.bodyStrong,
    color: colors.text.primary,
    flex: 1,
  },
  actionLabel: {
    ...typography.caption,
    color: colors.brand.primary,
    backgroundColor: colors.brand.primarySoft,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: 999,
    overflow: 'hidden',
  },
  matchId: {
    ...typography.caption,
    color: colors.text.secondary,
  },
});
