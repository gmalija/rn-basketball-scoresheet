import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StyleSheet, Text, View } from 'react-native';

import { RootStackParamList } from '../../../../app/navigation/RootNavigator';
import { useAppStore } from '../../../../state/useAppStore';
import { colors, spacing, typography } from '../../../../shared/theme';
import { Screen } from '../../../../shared/ui/Screen';
import { StateView } from '../../../../shared/ui/StateView';
import { MatchListItem } from '../components/MatchListItem';
import { useMatchList } from '../hooks/useMatchList';

type MatchListScreenProps = NativeStackScreenProps<RootStackParamList, 'MatchList'>;

export function MatchListScreen({ navigation }: MatchListScreenProps) {
  const setSelectedMatchId = useAppStore((state) => state.setSelectedMatchId);
  const { matchList, isLoading, isRefreshing, error, retry } = useMatchList();

  const isEmpty = !isLoading && !error && matchList.length === 0;
  const subtitle = isLoading
    ? 'Loading matches from API.'
    : `${matchList.length} match${matchList.length === 1 ? '' : 'es'} available`;

  return (
    <Screen scroll>
      <View style={styles.header}>
        <Text style={styles.title}>Select a match</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>

      {isLoading ? (
        <StateView
          state="loading"
          title="Loading matches"
          message="Fetching available games from the server."
        />
      ) : null}

      {error && matchList.length === 0 ? (
        <StateView
          state="error"
          title="Could not load matches"
          message={error}
          onRetry={retry}
        />
      ) : null}

      {isEmpty ? (
        <StateView
          state="empty"
          title="No matches available"
          message="Try again in a moment."
        />
      ) : null}

      {matchList.map((match) => (
        <MatchListItem
          key={match.id}
          onPress={() => {
            setSelectedMatchId(match.id);
            navigation.navigate('MatchDetail', { matchId: match.id });
          }}
          match={match}
        />
      ))}

      {isRefreshing ? (
        <StateView
          state="loading"
          title="Refreshing matches"
          message="Updating list in background."
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.xxs,
    marginBottom: spacing.xs,
  },
  title: {
    ...typography.title,
    color: colors.text.primary,
  },
  subtitle: {
    ...typography.body,
    color: colors.text.secondary,
  },
});
