import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';

import { RootStackParamList } from '../../../../app/navigation/RootNavigator';
import { buildPeriodEntries } from '../../../scoresheet/domain/buildPeriodEntries';
import { Card } from '../../../../shared/ui/Card';
import { Screen } from '../../../../shared/ui/Screen';
import { StateView } from '../../../../shared/ui/StateView';
import { colors, spacing, typography } from '../../../../shared/theme';
import { TeamEntriesTabs } from '../components/TeamEntriesTabs';
import { useMatchDetail } from '../hooks/useMatchDetail';

type MatchDetailScreenProps = NativeStackScreenProps<RootStackParamList, 'MatchDetail'>;

export function MatchDetailScreen({ route }: MatchDetailScreenProps) {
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
      <View style={styles.header}>
        <Text style={styles.title}>{matchDetail?.name ?? 'Match detail'}</Text>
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
              <Text style={styles.label}>Match summary</Text>
              <Text style={styles.value}>
                {matchDetail.homeTeam.name} vs {matchDetail.awayTeam.name}
              </Text>
              <Text style={styles.meta}>{matchDetail.actions.length} tracked actions</Text>
              <Text style={styles.meta}>Legend: x = initial entry, o = substitution.</Text>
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
    gap: spacing.xxs,
  },
  title: {
    ...typography.title,
    color: colors.text.primary,
  },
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
