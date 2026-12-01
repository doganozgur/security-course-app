import React, { ComponentProps, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { spacing, ThemeColors } from '../theme/colors';
import { useTheme } from '../context/ThemeContext';

export interface GameCardProps {
  icon: ComponentProps<typeof Ionicons>['name'];
  accentColor: string;
  iconBg: string;
  title: string;
  subtitle: string;
  badgeText: string;
  badgeIcon?: ComponentProps<typeof Ionicons>['name'];
  ctaLabel?: string;
  onPress: () => void;
}

export const GameCard: React.FC<GameCardProps> = ({
  icon,
  accentColor,
  iconBg,
  title,
  subtitle,
  badgeText,
  badgeIcon,
  ctaLabel = 'Oyna →',
  onPress,
}) => {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.85}
      onPress={onPress}
    >
      <View style={[styles.iconWrap, { backgroundColor: iconBg }]}>
        <Ionicons name={icon} size={22} color={accentColor} />
      </View>
      <View style={styles.info}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>
      <View style={styles.right}>
        <View style={styles.badge}>
          {badgeIcon && (
            <Ionicons name={badgeIcon} size={11} color={colors.secondary} />
          )}
          <Text style={styles.badgeText}>{badgeText}</Text>
        </View>
        <Text style={styles.arrow}>{ctaLabel}</Text>
      </View>
    </TouchableOpacity>
  );
};

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: spacing.sm + 4,
      borderWidth: 1,
      borderColor: colors.border,
      gap: spacing.sm + 2,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.04,
      shadowRadius: 4,
      elevation: 1,
    },
    iconWrap: {
      width: 44,
      height: 44,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },
    info: {
      flex: 1,
    },
    title: {
      fontSize: 14.5,
      fontWeight: '800',
      color: colors.textPrimary,
    },
    subtitle: {
      fontSize: 11.5,
      color: colors.textSecondary,
      marginTop: 2,
    },
    right: {
      alignItems: 'flex-end',
      gap: 4,
    },
    badge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: colors.surfaceMuted,
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 8,
    },
    badgeText: {
      fontSize: 10.5,
      fontWeight: '700',
      color: colors.textPrimary,
    },
    arrow: {
      fontSize: 11.5,
      fontWeight: '800',
      color: colors.primary,
    },
  });
