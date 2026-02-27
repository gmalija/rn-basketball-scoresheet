import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StyleSheet, Text, View } from 'react-native';

import { RootStackParamList } from '../../../../app/navigation/RootNavigator';
import { Card } from '../../../../shared/ui/Card';
import { Screen } from '../../../../shared/ui/Screen';
import { StateView } from '../../../../shared/ui/StateView';
import { colors, spacing, typography } from '../../../../shared/theme';
import { Team } from '../../domain/types';
import { useMatchDetail } from '../hooks/useMatchDetail';

type MatchDetailScreenProps = NativeStackScreenProps<RootStackParamList, 'MatchDetail'>;

export function MatchDetailScreen({ route }: MatchDetailScreenProps) {
  const { matchId } = route.params;
  const { matchDetail, isLoading, isRefreshing, error, retry } = useMatchDetail(matchId);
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
          </Card>

          <TeamRosterCard team={matchDetail.homeTeam} />
          <TeamRosterCard team={matchDetail.awayTeam} />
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

function TeamRosterCard({ team }: { team: Team }) {
  return (
    <Card>
      <Text style={styles.teamTitle}>{team.name}</Text>
      <Text style={styles.teamId}>Team ID: {team.id}</Text>

      {team.players.length === 0 ? (
        <Text style={styles.emptyPlayers}>No players available for this team.</Text>
      ) : (
        <View style={styles.playersList}>
          {team.players.map((player) => (
            <View key={player.id} style={styles.playerRow}>
              <Text style={styles.playerName}>{player.name}</Text>
              <Text style={styles.playerId}>{player.id}</Text>
            </View>
          ))}
        </View>
      )}
    </Card>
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
  teamTitle: {
    ...typography.subtitle,
    color: colors.text.primary,
  },
  teamId: {
    ...typography.caption,
    color: colors.text.secondary,
  },
  playersList: {
    marginTop: spacing.xs,
    gap: spacing.xs,
  },
  playerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border.default,
    borderRadius: 10,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
  },
  playerName: {
    ...typography.body,
    color: colors.text.primary,
    flex: 1,
  },
  playerId: {
    ...typography.caption,
    color: colors.text.secondary,
  },
  emptyPlayers: {
    ...typography.body,
    color: colors.text.secondary,
    marginTop: spacing.xs,
  },
});
