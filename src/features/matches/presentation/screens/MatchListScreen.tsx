import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCallback } from 'react';
import { StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';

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
  const { t } = useTranslation();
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
    ? t('matchList.loadingSubtitle')
    : t('matchList.availableMatches', { count: matchList.length });

  return (
    <Screen scroll>
      <ScreenHeader
        title={t('matchList.selectTitle')}
        subtitle={subtitle}
        style={styles.header}
      />

      <ScreenState
        isLoading={isLoading}
        error={error && matchList.length === 0 ? error : null}
        isEmpty={isEmpty}
        loadingTitle={t('matchList.loadingTitle')}
        loadingMessage={t('matchList.loadingMessage')}
        errorTitle={t('matchList.errorTitle')}
        emptyTitle={t('matchList.emptyTitle')}
        emptyMessage={t('matchList.emptyMessage')}
        onRetry={retry}
      />

      {matchList.map((match) => (
        <MatchListItem key={match.id} onOpenMatch={handleOpenMatch} match={match} />
      ))}

      {isRefreshing ? (
        <StateView
          state="loading"
          title={t('matchList.refreshingTitle')}
          message={t('matchList.refreshingMessage')}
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
