import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { RootStackParamList } from '../../../../app/navigation/RootNavigator';
import { buildPeriodEntries } from '../../../scoresheet/domain/buildPeriodEntries';
import { Card } from '../../../../shared/ui/Card';
import { Screen } from '../../../../shared/ui/Screen';
import { StateView } from '../../../../shared/ui/StateView';
import { colors, spacing, typography } from '../../../../shared/theme';
import { TeamEntriesTable } from '../components/TeamEntriesTable';
import { useMatchDetail } from '../hooks/useMatchDetail';

type MatchDetailScreenProps = NativeStackScreenProps<RootStackParamList, 'MatchDetail'>;

export function MatchDetailScreen({ route }: MatchDetailScreenProps) {
  const { matchId } = route.params;
  const { matchDetail, isLoading, isRefreshing, error, retry } = useMatchDetail(matchId);
  const periodEntries = useMemo(
    () => (matchDetail ? buildPeriodEntries(matchDetail) : null),
    [matchDetail],
  );
  const isEmpty = !isLoading && !error && !matchDetail;

  return (
    <Screen scroll>
      <View style={styles.header}>
        <Text style={styles.title}>{matchDetail?.name ?? 'Match detail'}</Text>
        <Text style={styles.subtitle}>Match ID: {matchId}</Text>
      </View>

      {isLoading ? (
        <StateView
          state="loading"
          title="Loading match detail"
          message="Fetching teams and players from the server."
        />
      ) : null}

      {error && !matchDetail ? (
        <StateView
          state="error"
          title="Could not load match detail"
          message={error}
          onRetry={retry}
        />
      ) : null}

      {isEmpty ? (
        <StateView
          state="empty"
          title="Match detail unavailable"
          message="No detail data was returned for this match."
        />
      ) : null}

      {matchDetail ? (
        <>
          <Card>
            <Text style={styles.label}>Match summary</Text>
            <Text style={styles.value}>
              {matchDetail.homeTeam.name} vs {matchDetail.awayTeam.name}
            </Text>
            <Text style={styles.meta}>{matchDetail.actions.length} tracked actions</Text>
            <Text style={styles.meta}>Legend: x = initial entry, o = substitution.</Text>
          </Card>

          {periodEntries ? (
            <>
              <TeamEntriesTable teamEntries={periodEntries.homeTeamEntries} />
              <TeamEntriesTable teamEntries={periodEntries.awayTeamEntries} />
            </>
          ) : null}
        </>
      ) : null}

      {error && matchDetail ? (
        <StateView
          state="error"
          title="Could not refresh match detail"
          message={error}
          onRetry={retry}
        />
      ) : null}

      {isRefreshing ? (
        <StateView
          state="loading"
          title="Refreshing match detail"
          message="Updating latest team information."
        />
      ) : null}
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
  meta: {
    ...typography.caption,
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
