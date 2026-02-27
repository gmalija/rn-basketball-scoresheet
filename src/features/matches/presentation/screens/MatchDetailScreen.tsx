import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text } from 'react-native';
import { useTranslation } from 'react-i18next';

import { RootStackParamList } from '../../../../app/navigation/RootNavigator';
import { buildPeriodEntries } from '../../../scoresheet/domain/buildPeriodEntries';
import { Card } from '../../../../shared/ui/Card';
import { Screen } from '../../../../shared/ui/Screen';
import { ScreenState } from '../../../../shared/ui/ScreenState';
import { StateView } from '../../../../shared/ui/StateView';
import { colors, typography } from '../../../../shared/theme';
import { TeamEntriesTabs } from '../components/TeamEntriesTabs';
import { useMatchDetail } from '../hooks/useMatchDetail';

type MatchDetailScreenProps = NativeStackScreenProps<RootStackParamList, 'MatchDetail'>;

export function MatchDetailScreen({ navigation, route }: MatchDetailScreenProps) {
  const { t } = useTranslation();
  const { matchId } = route.params;
  const { matchDetail, isLoading, isRefreshing, error, retry } = useMatchDetail(matchId);
  const summaryAnimation = useRef(new Animated.Value(0)).current;
  const tablesAnimation = useRef(new Animated.Value(0)).current;
  const periodEntries = useMemo(
    () => (matchDetail ? buildPeriodEntries(matchDetail) : null),
    [matchDetail],
  );
  const isEmpty = !isLoading && !error && !matchDetail;
  const summaryTranslateY = summaryAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [10, 0],
  });
  const tablesTranslateY = tablesAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [16, 0],
  });

  useEffect(() => {
    navigation.setOptions({
      title: matchDetail?.name ?? t('navigation.matchDetail'),
    });
  }, [navigation, matchDetail?.name, t]);

  useEffect(() => {
    if (!matchDetail) {
      return;
    }

    summaryAnimation.setValue(0);
    tablesAnimation.setValue(0);

    Animated.stagger(90, [
      Animated.timing(summaryAnimation, {
        toValue: 1,
        duration: 240,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(tablesAnimation, {
        toValue: 1,
        duration: 260,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [matchDetail, summaryAnimation, tablesAnimation]);

  return (
    <Screen scroll>
      <ScreenState
        isLoading={isLoading}
        error={!matchDetail ? error : null}
        isEmpty={isEmpty}
        loadingTitle={t('matchDetail.loadingTitle')}
        loadingMessage={t('matchDetail.loadingMessage')}
        errorTitle={t('matchDetail.errorTitle')}
        emptyTitle={t('matchDetail.emptyTitle')}
        emptyMessage={t('matchDetail.emptyMessage')}
        onRetry={retry}
      />

      {matchDetail ? (
        <>
          <Animated.View
            style={[
              styles.animatedSection,
              {
                opacity: summaryAnimation,
                transform: [{ translateY: summaryTranslateY }],
              },
            ]}
          >
            <Card style={styles.summaryCard}>
              <Text style={styles.label}>{t('matchDetail.summaryTitle')}</Text>
              <Text style={styles.value}>
                {matchDetail.homeTeam.name} vs {matchDetail.awayTeam.name}
              </Text>
              <Text style={styles.meta}>
                {t('matchDetail.trackedActions', { count: matchDetail.actions.length })}
              </Text>
              <Text style={styles.meta}>{t('matchDetail.legend')}</Text>
            </Card>
          </Animated.View>

          {periodEntries ? (
            <Animated.View
              style={[
                styles.animatedSection,
                {
                  opacity: tablesAnimation,
                  transform: [{ translateY: tablesTranslateY }],
                },
              ]}
            >
              <TeamEntriesTabs periodEntries={periodEntries} />
            </Animated.View>
          ) : null}
        </>
      ) : null}

      {error && matchDetail ? (
        <StateView
          state="error"
          title={t('matchDetail.refreshErrorTitle')}
          message={error}
          onRetry={retry}
        />
      ) : null}

      {isRefreshing ? (
        <StateView
          state="loading"
          title={t('matchDetail.refreshingTitle')}
          message={t('matchDetail.refreshingMessage')}
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  animatedSection: {
    width: '100%',
  },
  summaryCard: {
    backgroundColor: colors.brand.primarySoft,
    borderColor: colors.border.strong,
  },
  meta: {
    ...typography.caption,
    color: colors.text.secondary,
  },
  label: {
    ...typography.overline,
    color: colors.brand.primary,
  },
  value: {
    ...typography.subtitle,
    color: colors.text.primary,
  },
});
