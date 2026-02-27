import { PropsWithChildren } from 'react';
import {
  ScrollView,
  useWindowDimensions,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { Edge, SafeAreaView } from 'react-native-safe-area-context';

import { colors, spacing } from '../theme';

type ScreenProps = PropsWithChildren<{
  scroll?: boolean;
  edges?: Edge[];
  style?: StyleProp<ViewStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  scrollContentStyle?: StyleProp<ViewStyle>;
}>;

export function Screen({
  children,
  scroll = false,
  edges = ['left', 'right', 'bottom'],
  style,
  containerStyle,
  scrollContentStyle,
}: ScreenProps) {
  const { width } = useWindowDimensions();
  const horizontalPadding = width < 360 ? spacing.sm : spacing.md;

  if (scroll) {
    return (
      <SafeAreaView edges={edges} style={[styles.safeArea, style]}>
        <ScrollView
          style={styles.scrollView}
          bounces={false}
          alwaysBounceVertical={false}
          overScrollMode="never"
          contentInsetAdjustmentBehavior="never"
          automaticallyAdjustContentInsets={false}
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingHorizontal: horizontalPadding,
            },
            scrollContentStyle,
          ]}
        >
          <View style={[styles.innerContainer, containerStyle]}>{children}</View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={edges} style={[styles.safeArea, style]}>
      <View
        style={[
          styles.content,
          {
            paddingHorizontal: horizontalPadding,
          },
        ]}
      >
        <View style={[styles.innerContainer, containerStyle]}>{children}</View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background.app,
  },
  scrollView: {
    flex: 1,
    backgroundColor: colors.background.app,
  },
  content: {
    flex: 1,
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  scrollContent: {
    paddingVertical: spacing.md,
    gap: spacing.md,
    paddingBottom: spacing.xl,
  },
  innerContainer: {
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
    gap: spacing.md,
  },
});
