import { Pressable, StyleSheet, Text } from 'react-native';
import { useTranslation } from 'react-i18next';

import { useLanguage } from '../../providers/LanguageProvider';
import { colors, spacing, typography } from '../../../shared/theme';

export function LanguageHeaderButton() {
  const { t } = useTranslation();
  const { language, toggleLanguage } = useLanguage();
  const nextLanguageName =
    language === 'en' ? t('language.spanish') : t('language.english');

  return (
    <Pressable
      onPress={() => {
        void toggleLanguage();
      }}
      accessibilityRole="button"
      accessibilityLabel={t('language.switchLabel', { language: nextLanguageName })}
      style={({ pressed }) => [styles.button, pressed ? styles.pressed : null]}
    >
      <Text style={styles.label}>{language.toUpperCase()}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minWidth: 44,
    minHeight: 32,
    paddingHorizontal: spacing.sm,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border.default,
    backgroundColor: colors.surface.subtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.8,
  },
  label: {
    ...typography.caption,
    color: colors.brand.primary,
  },
});
