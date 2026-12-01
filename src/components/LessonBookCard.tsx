import React, { useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LessonBook } from '../types';
import { getLessonIconName } from '../data/lessons';
import { spacing, ThemeColors } from '../theme/colors';
import { useTheme } from '../context/ThemeContext';

export interface LessonBookCardProps {
  book: LessonBook;
  readCount: number;
  onPress: () => void;
  /** 'shelf': Ana sayfa yatay raf kartı | 'list': Dersler tam genişlik liste kartı */
  variant?: 'shelf' | 'list';
  weaponBadgeLabel?: string;
}

export const LessonBookCard: React.FC<LessonBookCardProps> = ({
  book,
  readCount,
  onPress,
  variant = 'shelf',
  weaponBadgeLabel = 'Silahlı',
}) => {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const totalChapters = book.chapters.length;
  const ratio = totalChapters > 0 ? readCount / totalChapters : 0;
  const isDone = readCount === totalChapters && totalChapters > 0;
  const iconName = getLessonIconName(book.id);

  if (variant === 'list') {
    const totalMinutes = book.chapters.reduce(
      (sum, ch) => sum + ch.estimatedMinutes,
      0
    );

    return (
      <TouchableOpacity
        style={styles.listCard}
        activeOpacity={0.85}
        onPress={onPress}
      >
        <View style={styles.listTopRow}>
          <View
            style={[
              styles.listIconWrap,
              { backgroundColor: `${book.color}18` },
            ]}
          >
            <Ionicons name={iconName} size={22} color={book.color} />
          </View>

          <View style={styles.listMainInfo}>
            <Text style={styles.listTitle} numberOfLines={2}>
              {book.title}
            </Text>
            <Text style={styles.listSubtitle} numberOfLines={2}>
              {book.subtitle}
            </Text>

            <View style={styles.metaRow}>
              <View
                style={[styles.metaPill, { backgroundColor: `${book.color}18` }]}
              >
                <Text style={[styles.metaPillText, { color: book.color }]}>
                  {book.examQuestionCount} Soru
                </Text>
              </View>
              <View style={styles.metaPillMuted}>
                <Text style={styles.metaPillMutedText}>
                  {totalChapters} Bölüm • ~{totalMinutes} dk
                </Text>
              </View>
              {book.isWeaponOnly && (
                <View style={styles.weaponBadge}>
                  <Text style={styles.weaponBadgeText}>{weaponBadgeLabel}</Text>
                </View>
              )}
            </View>
          </View>
        </View>

        <View style={styles.listFooter}>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${Math.round(ratio * 100)}%`,
                  backgroundColor: isDone ? colors.accent : book.color,
                },
              ]}
            />
          </View>
          <Text style={[styles.progressText, isDone && { color: colors.accent }]}>
            {isDone
              ? 'Tamamlandı ✓'
              : `${readCount}/${totalChapters} bölüm • Oku →`}
          </Text>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      style={styles.shelfCard}
      activeOpacity={0.86}
      onPress={onPress}
    >
      {/* Renkli Kapak Alanı */}
      <View style={[styles.shelfCover, { backgroundColor: book.color }]}>
        <View style={styles.shelfCoverWatermark} pointerEvents="none">
          <Ionicons
            name={iconName}
            size={62}
            color="rgba(255, 255, 255, 0.16)"
          />
        </View>

        <View style={styles.shelfCoverTop}>
          <View style={styles.shelfCoverIconWrap}>
            <Ionicons name={iconName} size={17} color="#FFFFFF" />
          </View>
          <View style={styles.shelfWeightPill}>
            <Text style={styles.shelfWeightText}>
              {book.examQuestionCount} Soru
            </Text>
          </View>
        </View>
      </View>

      {/* Alt İçerik Alanı */}
      <View style={styles.shelfBody}>
        <Text style={styles.shelfTitle} numberOfLines={2}>
          {book.shortTitle}
        </Text>
        <Text style={styles.shelfMeta}>
          {totalChapters} Bölüm
          {book.isWeaponOnly ? ' • Silahlı' : ''}
        </Text>

        <View style={styles.shelfProgressWrap}>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${Math.round(ratio * 100)}%`,
                  backgroundColor: isDone ? colors.accent : book.color,
                },
              ]}
            />
          </View>
          <Text
            style={[styles.shelfProgressText, isDone && { color: colors.accent }]}
          >
            {isDone ? 'Bitti' : `${readCount}/${totalChapters}`}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    /* --- Shelf (Ana Sayfa Yatay Raf) --- */
    shelfCard: {
      width: 172,
      backgroundColor: colors.card,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: 'hidden',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 6,
      elevation: 2,
    },
    shelfCover: {
      height: 68,
      padding: 12,
      justifyContent: 'space-between',
      overflow: 'hidden',
      position: 'relative',
    },
    shelfCoverWatermark: {
      position: 'absolute',
      right: -10,
      bottom: -14,
    },
    shelfCoverTop: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    shelfCoverIconWrap: {
      width: 34,
      height: 34,
      borderRadius: 10,
      backgroundColor: 'rgba(255, 255, 255, 0.22)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    shelfWeightPill: {
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 999,
      backgroundColor: 'rgba(15, 23, 42, 0.24)',
    },
    shelfWeightText: {
      fontSize: 10,
      fontWeight: '800',
      color: '#FFFFFF',
    },
    shelfBody: {
      padding: 12,
      justifyContent: 'space-between',
      flex: 1,
    },
    shelfTitle: {
      fontSize: 13.5,
      fontWeight: '800',
      color: colors.textPrimary,
      lineHeight: 18,
      minHeight: 36,
    },
    shelfMeta: {
      fontSize: 11.5,
      color: colors.textSecondary,
      marginTop: 3,
      marginBottom: 10,
    },
    shelfProgressWrap: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    shelfProgressText: {
      fontSize: 10.5,
      fontWeight: '700',
      color: colors.textSecondary,
    },

    /* --- List (Dersler Ekranı Tam Genişlik) --- */
    listCard: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: spacing.md,
      borderWidth: 1,
      borderColor: colors.border,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.04,
      shadowRadius: 5,
      elevation: 1,
    },
    listTopRow: {
      flexDirection: 'row',
      gap: spacing.sm + 4,
      marginBottom: spacing.sm + 4,
    },
    listIconWrap: {
      width: 46,
      height: 46,
      borderRadius: 13,
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },
    listMainInfo: {
      flex: 1,
    },
    listTitle: {
      fontSize: 15,
      fontWeight: '800',
      color: colors.textPrimary,
      lineHeight: 20,
    },
    listSubtitle: {
      fontSize: 12,
      color: colors.textSecondary,
      marginTop: 3,
      lineHeight: 17,
    },
    metaRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
      marginTop: spacing.sm,
    },
    metaPill: {
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 6,
    },
    metaPillText: {
      fontSize: 10.5,
      fontWeight: '800',
    },
    metaPillMuted: {
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 6,
      backgroundColor: colors.surfaceMuted,
    },
    metaPillMutedText: {
      fontSize: 10.5,
      fontWeight: '600',
      color: colors.textSecondary,
    },
    weaponBadge: {
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 6,
      backgroundColor: colors.warningSurface,
    },
    weaponBadgeText: {
      fontSize: 10.5,
      fontWeight: '700',
      color: colors.gold,
    },
    listFooter: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingTop: spacing.sm,
      borderTopWidth: 1,
      borderTopColor: colors.borderLight,
    },

    /* --- Ortak İlerleme Çubuğu --- */
    progressTrack: {
      flex: 1,
      height: 5,
      borderRadius: 3,
      backgroundColor: colors.surfaceMuted,
      overflow: 'hidden',
    },
    progressFill: {
      height: '100%',
      borderRadius: 3,
    },
    progressText: {
      fontSize: 11.5,
      fontWeight: '700',
      color: colors.textSecondary,
    },
  });
