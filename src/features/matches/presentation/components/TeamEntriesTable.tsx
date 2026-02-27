import { memo } from 'react';
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useTranslation } from 'react-i18next';

import { PERIODS } from '../../../scoresheet/domain/constants';
import { TeamPeriodEntries } from '../../../scoresheet/domain/models';
import { colors, spacing, typography } from '../../../../shared/theme';
import { Card } from '../../../../shared/ui/Card';

type TeamEntriesTableProps = {
  teamEntries: TeamPeriodEntries;
};

function TeamEntriesTableComponent({ teamEntries }: TeamEntriesTableProps) {
  const { t } = useTranslation();
  const { width } = useWindowDimensions();
  const isSmallScreen = width < 390;
  const playerColumnWidth = isSmallScreen ? 140 : 172;
  const periodColumnWidth = isSmallScreen ? 50 : 58;
  const tableWidth = playerColumnWidth + periodColumnWidth * PERIODS.length;

  return (
    <Card>
      <View style={styles.header}>
        <Text style={styles.teamTitle}>{teamEntries.teamName}</Text>
        <Text style={styles.teamId}>
          {t('entries.teamId', { id: teamEntries.teamId })}
        </Text>
      </View>

      <ScrollView
        horizontal
        bounces={false}
        alwaysBounceHorizontal={false}
        showsHorizontalScrollIndicator={isSmallScreen}
      >
        <View style={[styles.table, { minWidth: tableWidth }]}>
          <View style={[styles.row, styles.headerRow, styles.firstRow]}>
            <View style={[styles.cell, styles.playerCell, { width: playerColumnWidth }]}>
              <Text style={styles.headerLabel}>{t('entries.player')}</Text>
            </View>

            {PERIODS.map((period) => (
              <View
                key={period}
                style={[styles.cell, styles.periodCell, { width: periodColumnWidth }]}
              >
                <Text style={styles.headerLabel}>
                  {t('entries.periodLabel', { period })}
                </Text>
              </View>
            ))}
          </View>

          {teamEntries.players.map((playerEntries, index) => (
            <View
              key={playerEntries.playerId}
              style={[styles.row, index % 2 === 1 ? styles.altRow : null]}
            >
              <View
                style={[styles.cell, styles.playerCell, { width: playerColumnWidth }]}
              >
                <Text style={styles.playerName}>{playerEntries.playerName}</Text>
              </View>

              {PERIODS.map((period) => (
                <View
                  key={period}
                  style={[styles.cell, styles.periodCell, { width: periodColumnWidth }]}
                >
                  <Text style={styles.mark}>{playerEntries.marks[period] ?? '-'}</Text>
                </View>
              ))}
            </View>
          ))}
        </View>
      </ScrollView>
    </Card>
  );
}

export const TeamEntriesTable = memo(TeamEntriesTableComponent);

const styles = StyleSheet.create({
  header: {
    gap: spacing.xxs,
  },
  teamTitle: {
    ...typography.bodyStrong,
    color: colors.text.primary,
  },
  teamId: {
    ...typography.caption,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  table: {
    borderWidth: 1,
    borderColor: colors.border.default,
    borderRadius: 12,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: colors.border.default,
    backgroundColor: colors.surface.card,
  },
  altRow: {
    backgroundColor: colors.background.app,
  },
  firstRow: {
    borderTopWidth: 0,
  },
  headerRow: {
    backgroundColor: colors.surface.subtle,
  },
  cell: {
    minHeight: 42,
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  playerCell: {
    borderRightWidth: 1,
    borderRightColor: colors.border.default,
  },
  periodCell: {
    alignItems: 'center',
    borderRightWidth: 1,
    borderRightColor: colors.border.default,
  },
  headerLabel: {
    ...typography.caption,
    color: colors.text.secondary,
  },
  playerName: {
    ...typography.body,
    color: colors.text.primary,
  },
  mark: {
    ...typography.subtitle,
    color: colors.text.primary,
    textTransform: 'lowercase',
  },
});
