import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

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
  retryLabel,
  onRetry,
}: StateViewProps) {
  const { t } = useTranslation();
  const resolvedTitle =
    title ??
    (state === 'loading'
      ? t('stateView.loading')
      : state === 'error'
        ? t('stateView.error')
        : t('stateView.empty'));
  const resolvedRetryLabel = retryLabel ?? t('stateView.retry');

  return (
    <View style={styles.container}>
      {state === 'loading' ? <ActivityIndicator color={colors.brand.primary} /> : null}
      <Text style={styles.title}>{resolvedTitle}</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {state === 'error' && onRetry ? (
        <Pressable style={styles.button} onPress={onRetry}>
          <Text style={styles.buttonLabel}>{resolvedRetryLabel}</Text>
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
    borderRadius: 16,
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
    borderRadius: 12,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.lg,
  },
  buttonLabel: {
    ...typography.bodyStrong,
    color: colors.text.inverse,
  },
});
