import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, spacing, typography } from '../theme';

type StateViewProps = {
  state: 'loading' | 'error' | 'empty';
  title?: string;
  message?: string;
  retryLabel?: string;
  onRetry?: () => void;
};

export function StateView({
  state,
  title,
  message,
  retryLabel = 'Retry',
  onRetry,
}: StateViewProps) {
  const resolvedTitle =
    title ??
    (state === 'loading'
      ? 'Loading'
      : state === 'error'
        ? 'Something went wrong'
        : 'No data available');

  return (
    <View style={styles.container}>
      {state === 'loading' ? <ActivityIndicator color={colors.brand.primary} /> : null}
      <Text style={styles.title}>{resolvedTitle}</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {state === 'error' && onRetry ? (
        <Pressable style={styles.button} onPress={onRetry}>
          <Text style={styles.buttonLabel}>{retryLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface.card,
    borderWidth: 1,
    borderColor: colors.border.default,
    borderRadius: 14,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  title: {
    ...typography.subtitle,
    color: colors.text.primary,
    textAlign: 'center',
  },
  message: {
    ...typography.body,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  button: {
    marginTop: spacing.xs,
    backgroundColor: colors.brand.primary,
    borderRadius: 10,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.lg,
  },
  buttonLabel: {
    ...typography.body,
    color: colors.text.inverse,
    fontWeight: '600',
  },
});
