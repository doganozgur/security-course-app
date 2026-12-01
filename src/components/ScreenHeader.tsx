import React, { useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { spacing, ThemeColors } from '../theme/colors';
import { useTheme } from '../context/ThemeContext';

export interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  backLabel?: string;
  rightElement?: React.ReactNode;
  children?: React.ReactNode;
  /**
   * When true, `children` spans edge-to-edge without horizontal padding
   * (ideal for horizontal ScrollView chip bars that manage their own horizontal padding).
   */
  fullBleedChildren?: boolean;
}

export const ScreenHeader: React.FC<ScreenHeaderProps> = ({
  title,
  subtitle,
  onBack,
  backLabel = 'Geri',
  rightElement,
  children,
  fullBleedChildren = false,
}) => {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const cleanBackLabel = backLabel.replace(/^←\s*/, '');

  return (
    <View style={[styles.container, { paddingTop: insets.top + spacing.md }]}>
      <View style={styles.titleRow}>
        {onBack && (
          <TouchableOpacity
            style={styles.backButton}
            onPress={onBack}
            activeOpacity={0.75}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityRole="button"
            accessibilityLabel={cleanBackLabel}
          >
            <Ionicons
              name="arrow-back"
              size={16}
              color={colors.textPrimary}
              style={styles.backIcon}
            />
            <Text style={styles.backButtonText}>{cleanBackLabel}</Text>
          </TouchableOpacity>
        )}

        <View style={styles.titleWrap}>
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={styles.subtitle} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>

        {rightElement ? <View style={styles.rightWrap}>{rightElement}</View> : null}
      </View>

      {children ? (
        <View style={[styles.bottomSlot, !fullBleedChildren && styles.bottomSlotPadded]}>
          {children}
        </View>
      ) : null}
    </View>
  );
};

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      backgroundColor: colors.card,
      paddingBottom: spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    titleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: spacing.md,
      gap: spacing.sm,
    },
    backButton: {
      paddingVertical: 6,
      paddingHorizontal: 12,
      backgroundColor: colors.surfaceMuted,
      borderRadius: 18,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 4,
    },
    backIcon: {
      lineHeight: 16,
      includeFontPadding: false,
    },
    backButtonText: {
      fontSize: 14,
      lineHeight: 18,
      fontWeight: '700',
      color: colors.textPrimary,
      includeFontPadding: false,
      textAlignVertical: 'center',
    },
    titleWrap: {
      flex: 1,
    },
    title: {
      fontSize: 20,
      fontWeight: '700',
      color: colors.textPrimary,
    },
    subtitle: {
      fontSize: 12,
      color: colors.textSecondary,
      marginTop: 2,
    },
    rightWrap: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    bottomSlot: {
      marginTop: spacing.sm,
    },
    bottomSlotPadded: {
      paddingHorizontal: spacing.md,
    },
  });
