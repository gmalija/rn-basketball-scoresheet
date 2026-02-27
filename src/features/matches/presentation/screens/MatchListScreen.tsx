import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCallback } from 'react';
import { StyleSheet } from 'react-native';

import { RootStackParamList } from '../../../../app/navigation/RootNavigator';
import { useAppStore } from '../../../../state/useAppStore';
import { spacing } from '../../../../shared/theme';
import { Screen } from '../../../../shared/ui/Screen';
import { ScreenHeader } from '../../../../shared/ui/ScreenHeader';
import { ScreenState } from '../../../../shared/ui/ScreenState';
import { StateView } from '../../../../shared/ui/StateView';
import { MatchListItem } from '../components/MatchListItem';
import { useMatchList } from '../hooks/useMatchList';

type MatchListScreenProps = NativeStackScreenProps<RootStackParamList, 'MatchList'>;

export function MatchListScreen({ navigation }: MatchListScreenProps) {
  const setSelectedMatchId = useAppStore((state) => state.setSelectedMatchId);
  const { matchList, isLoading, isRefreshing, error, retry } = useMatchList();
  const handleOpenMatch = useCallback(
    (matchId: string) => {
      setSelectedMatchId(matchId);
      navigation.navigate('MatchDetail', { matchId });
    },
    [navigation, setSelectedMatchId],
  );

  const isEmpty = !isLoading && !error && matchList.length === 0;
  const subtitle = isLoading
    ? 'Loading matches from API.'
    : `${matchList.length} match${matchList.length === 1 ? '' : 'es'} available`;

  return (
    <Screen scroll>
      <ScreenHeader title="Select a match" subtitle={subtitle} style={styles.header} />

      <ScreenState
        isLoading={isLoading}
        error={error && matchList.length === 0 ? error : null}
        isEmpty={isEmpty}
        loadingTitle="Loading matches"
        loadingMessage="Fetching available games from the server."
        errorTitle="Could not load matches"
        emptyTitle="No matches available"
        emptyMessage="Try again in a moment."
        onRetry={retry}
      />

      {matchList.map((match) => (
        <MatchListItem
          key={match.id}
          onOpenMatch={handleOpenMatch}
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
    marginBottom: spacing.xs,
  },
});
