import { memo, useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { MatchPeriodEntries } from '../../../scoresheet/domain/models';
import { colors, spacing, typography } from '../../../../shared/theme';
import { TeamEntriesTable } from './TeamEntriesTable';

type TeamTab = 'home' | 'away';

type TeamEntriesTabsProps = {
  periodEntries: MatchPeriodEntries;
};

function TeamEntriesTabsComponent({ periodEntries }: TeamEntriesTabsProps) {
  const { t } = useTranslation();
  const [activeTeamTab, setActiveTeamTab] = useState<TeamTab>('home');
  const selectedTeamEntries =
    activeTeamTab === 'home'
      ? periodEntries.homeTeamEntries
      : periodEntries.awayTeamEntries;

  const tabs = useMemo(
    () => [
      {
        key: 'home' as const,
        side: t('entries.home'),
        name: periodEntries.homeTeamEntries.teamName,
      },
      {
        key: 'away' as const,
        side: t('entries.away'),
        name: periodEntries.awayTeamEntries.teamName,
      },
    ],
    [periodEntries.awayTeamEntries.teamName, periodEntries.homeTeamEntries.teamName, t],
  );

  useEffect(() => {
    setActiveTeamTab('home');
  }, [periodEntries.homeTeamEntries.teamId, periodEntries.awayTeamEntries.teamId]);

  return (
    <View style={styles.container}>
      <View style={styles.tabs} accessibilityRole="tablist">
        {tabs.map((tab) => {
          const isActive = activeTeamTab === tab.key;

          return (
            <Pressable
              key={tab.key}
              onPress={() => setActiveTeamTab(tab.key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              style={({ pressed }) => [
                styles.tab,
                isActive ? styles.activeTab : null,
                pressed ? styles.pressedTab : null,
              ]}
            >
              <Text style={[styles.tabMeta, isActive ? styles.activeTabMeta : null]}>
                {tab.side}
              </Text>
              <Text
                style={[styles.tabLabel, isActive ? styles.activeTabLabel : null]}
                numberOfLines={1}
              >
                {tab.name}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <TeamEntriesTable teamEntries={selectedTeamEntries} />
    </View>
  );
}

export const TeamEntriesTabs = memo(TeamEntriesTabsComponent);

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  tabs: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: spacing.xs,
    backgroundColor: colors.surface.subtle,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border.default,
    padding: spacing.xxs,
  },
  tab: {
    flex: 1,
    borderRadius: 10,
    backgroundColor: 'transparent',
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    minHeight: 44,
    justifyContent: 'center',
    gap: spacing.xxs,
  },
  activeTab: {
    backgroundColor: colors.surface.card,
    shadowColor: '#0F172A',
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    elevation: 1,
  },
  pressedTab: {
    opacity: 0.88,
  },
  tabMeta: {
    ...typography.overline,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  activeTabMeta: {
    color: colors.brand.primary,
  },
  tabLabel: {
    ...typography.bodyStrong,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  activeTabLabel: {
    color: colors.text.primary,
  },
});
