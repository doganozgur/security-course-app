import React, { useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { spacing, ThemeColors } from '../theme/colors';
import { useTheme } from '../context/ThemeContext';

export interface WeeklyDayPoint {
  dateKey: string;
  shortLabel: string; // Pzt, Sal, Çar...
  fullLabel: string; // 28 Kasım Cumartesi
  isToday: boolean;
  correct: number;
  wrong: number;
}

interface WeeklyStatsChartProps {
  days: WeeklyDayPoint[];
  selectedDateKey: string;
  onSelectDay: (dateKey: string) => void;
}

const CHART_HEIGHT = 188;
const MIN_LABEL_HEIGHT = 22;

export const WeeklyStatsChart: React.FC<WeeklyStatsChartProps> = ({
  days,
  selectedDateKey,
  onSelectDay,
}) => {
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => createStyles(colors, isDark), [colors, isDark]);

  const maxTotal = useMemo(() => {
    const highest = days.reduce(
      (acc, d) => Math.max(acc, d.correct + d.wrong),
      0
    );
    return Math.max(highest, 1);
  }, [days]);

  const hasAnyData = days.some((d) => d.correct > 0 || d.wrong > 0);

  return (
    <View style={styles.card}>
      {/* Kalın Yığılmış (Stacked) Sütunlar */}
      <View style={styles.barsRow}>
        {days.map((day) => {
          const total = day.correct + day.wrong;
          const isSelected = day.dateKey === selectedDateKey;

          const totalBarHeight =
            total > 0
              ? Math.max(14, Math.round((total / maxTotal) * CHART_HEIGHT))
              : 0;

          let correctHeight = 0;
          let wrongHeight = 0;

          if (total > 0) {
            if (day.correct > 0 && day.wrong > 0) {
              correctHeight = Math.max(
                8,
                Math.round((day.correct / total) * totalBarHeight)
              );
              wrongHeight = Math.max(8, totalBarHeight - correctHeight);
            } else if (day.correct > 0) {
              correctHeight = totalBarHeight;
            } else {
              wrongHeight = totalBarHeight;
            }
          }

          return (
            <TouchableOpacity
              key={day.dateKey}
              style={styles.dayCol}
              activeOpacity={0.8}
              onPress={() => onSelectDay(day.dateKey)}
              accessibilityRole="button"
              accessibilityLabel={`${day.fullLabel}: ${day.correct} doğru, ${day.wrong} yanlış`}
            >
              <View style={styles.barTrack}>
                {total > 0 ? (
                  <View
                    style={[
                      styles.stackedBar,
                      isSelected && styles.stackedBarSelected,
                    ]}
                  >
                    {/* Üst: Yeşil (Doğru) */}
                    {correctHeight > 0 && (
                      <View
                        style={[
                          styles.segment,
                          styles.segmentCorrect,
                          { height: correctHeight },
                          wrongHeight === 0 && styles.segmentOnly,
                        ]}
                      >
                        {correctHeight >= MIN_LABEL_HEIGHT && (
                          <Text style={styles.barValueText}>{day.correct}</Text>
                        )}
                      </View>
                    )}

                    {/* Alt: Kırmızı (Yanlış) */}
                    {wrongHeight > 0 && (
                      <View
                        style={[
                          styles.segment,
                          styles.segmentWrong,
                          { height: wrongHeight },
                          correctHeight === 0 && styles.segmentTopRounded,
                        ]}
                      >
                        {wrongHeight >= MIN_LABEL_HEIGHT && (
                          <Text style={styles.barValueText}>{day.wrong}</Text>
                        )}
                      </View>
                    )}
                  </View>
                ) : (
                  <View style={styles.emptySlot} />
                )}
              </View>

              <Text
                style={[
                  styles.dayLabel,
                  day.isToday && styles.dayLabelToday,
                  isSelected && styles.dayLabelSelected,
                ]}
                numberOfLines={1}
              >
                {day.isToday ? 'Bugün' : day.shortLabel}
              </Text>
              <View
                style={[
                  styles.activeDot,
                  isSelected && styles.activeDotVisible,
                ]}
              />
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Alt Açıklama (Legend) */}
      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: colors.accent }]} />
          <Text style={styles.legendText}>Doğru</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: colors.danger }]} />
          <Text style={styles.legendText}>Yanlış</Text>
        </View>
      </View>

      {!hasAnyData && (
        <Text style={styles.emptyHintText}>
          Bu 7 günde henüz soru çözümü yok — sınav çözdükçe sütunlar otomatik dolacaktır.
        </Text>
      )}
    </View>
  );
};

const createStyles = (colors: ThemeColors, isDark: boolean) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.card,
      borderRadius: 22,
      paddingTop: spacing.lg,
      paddingBottom: spacing.md + 2,
      paddingHorizontal: spacing.md,
      borderWidth: isDark ? 1 : 0,
      borderColor: colors.border,
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: isDark ? 0.25 : 0.06,
      shadowRadius: 16,
      elevation: 4,
      marginBottom: spacing.md,
    },
    barsRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-end',
    },
    dayCol: {
      flex: 1,
      alignItems: 'center',
    },
    barTrack: {
      height: CHART_HEIGHT,
      width: '100%',
      justifyContent: 'flex-end',
      alignItems: 'center',
    },
    stackedBar: {
      width: 30,
      borderTopLeftRadius: 8,
      borderTopRightRadius: 8,
      borderBottomLeftRadius: 4,
      borderBottomRightRadius: 4,
      overflow: 'hidden',
    },
    stackedBarSelected: {
      opacity: 1,
      transform: [{ scaleX: 1.05 }],
    },
    segment: {
      width: '100%',
      alignItems: 'center',
      justifyContent: 'center',
    },
    segmentCorrect: {
      backgroundColor: colors.accent,
    },
    segmentWrong: {
      backgroundColor: colors.danger,
    },
    segmentOnly: {
      borderBottomLeftRadius: 4,
      borderBottomRightRadius: 4,
    },
    segmentTopRounded: {
      borderTopLeftRadius: 8,
      borderTopRightRadius: 8,
    },
    barValueText: {
      color: '#FFFFFF',
      fontSize: 11,
      fontWeight: '800',
    },
    emptySlot: {
      width: 24,
      height: 4,
      borderRadius: 2,
      backgroundColor: colors.border,
      opacity: 0.45,
    },
    dayLabel: {
      fontSize: 12,
      fontWeight: '500',
      color: colors.textMuted,
      marginTop: 10,
    },
    dayLabelToday: {
      fontWeight: '800',
      color: colors.textPrimary,
    },
    dayLabelSelected: {
      color: colors.primary,
      fontWeight: '800',
    },
    activeDot: {
      width: 4,
      height: 4,
      borderRadius: 2,
      marginTop: 4,
      backgroundColor: 'transparent',
    },
    activeDotVisible: {
      backgroundColor: colors.primary,
    },
    legendRow: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      gap: spacing.lg,
      marginTop: spacing.md,
    },
    legendItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    legendDot: {
      width: 10,
      height: 10,
      borderRadius: 5,
    },
    legendText: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.textSecondary,
    },
    emptyHintText: {
      marginTop: spacing.sm + 4,
      fontSize: 12,
      lineHeight: 18,
      color: colors.textMuted,
      textAlign: 'center',
    },
  });
