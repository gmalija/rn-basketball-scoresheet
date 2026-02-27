import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { PERIODS } from '../../../scoresheet/domain/constants';
import { TeamPeriodEntries } from '../../../scoresheet/domain/models';
import { colors, spacing, typography } from '../../../../shared/theme';
import { Card } from '../../../../shared/ui/Card';

type TeamEntriesTableProps = {
  teamEntries: TeamPeriodEntries;
};

export function TeamEntriesTable({ teamEntries }: TeamEntriesTableProps) {
  return (
    <Card>
      <Text style={styles.teamTitle}>{teamEntries.teamName}</Text>
      <Text style={styles.teamId}>Team ID: {teamEntries.teamId}</Text>

      <ScrollView horizontal bounces={false} showsHorizontalScrollIndicator={false}>
        <View style={styles.table}>
          <View style={[styles.row, styles.headerRow, styles.firstRow]}>
            <View style={[styles.cell, styles.playerCell]}>
              <Text style={styles.headerLabel}>Player</Text>
            </View>

            {PERIODS.map((period) => (
              <View key={period} style={[styles.cell, styles.periodCell]}>
                <Text style={styles.headerLabel}>P{period}</Text>
              </View>
            ))}
          </View>

          {teamEntries.players.map((playerEntries) => (
            <View key={playerEntries.playerId} style={styles.row}>
              <View style={[styles.cell, styles.playerCell]}>
                <Text style={styles.playerName}>{playerEntries.playerName}</Text>
              </View>

              {PERIODS.map((period) => (
                <View key={period} style={[styles.cell, styles.periodCell]}>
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

const styles = StyleSheet.create({
  teamTitle: {
    ...typography.subtitle,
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
    width: 160,
    borderRightWidth: 1,
    borderRightColor: colors.border.default,
  },
  periodCell: {
    width: 56,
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
