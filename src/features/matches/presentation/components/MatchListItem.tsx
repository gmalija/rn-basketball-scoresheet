import { memo, useCallback } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Match } from '../../domain/types';
import { colors, spacing, typography } from '../../../../shared/theme';
import { Card } from '../../../../shared/ui/Card';

type MatchListItemProps = {
  match: Match;
  onOpenMatch: (matchId: string) => void;
};

function MatchListItemComponent({ match, onOpenMatch }: MatchListItemProps) {
  const { t } = useTranslation();
  const handlePress = useCallback(() => {
    onOpenMatch(match.id);
  }, [match.id, onOpenMatch]);

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => [styles.pressable, pressed ? styles.pressed : null]}
    >
      <Card>
        <Text style={styles.kicker}>{t('matchList.itemKicker')}</Text>
        <View style={styles.row}>
          <Text style={styles.matchName}>{match.name}</Text>
          <Text style={styles.actionLabel}>{t('matchList.openAction')}</Text>
        </View>
        <Text style={styles.matchId}>{t('matchList.idLabel', { id: match.id })}</Text>
      </Card>
    </Pressable>
  );
}

export const MatchListItem = memo(MatchListItemComponent, (prevProps, nextProps) => {
  return (
    prevProps.onOpenMatch === nextProps.onOpenMatch &&
    prevProps.match.id === nextProps.match.id &&
    prevProps.match.name === nextProps.match.name
  );
});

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
