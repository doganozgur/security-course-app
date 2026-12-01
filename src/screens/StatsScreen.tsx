import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { spacing, ThemeColors } from '../theme/colors';
import { useTheme } from '../context/ThemeContext';
import { ScreenHeader } from '../components/ScreenHeader';
import { WeeklyStatsChart, WeeklyDayPoint } from '../components/WeeklyStatsChart';
import { StorageService, formatLocalDateKey } from '../utils/storage';
import { DailyQuestionStatsMap, UserExamAttempt } from '../types';
import { CATEGORIES } from '../data/categories';

const SHORT_DAYS_SUN_FIRST = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
const FULL_DAYS_SUN_FIRST = [
  'Pazar',
  'Pazartesi',
  'Salı',
  'Çarşamba',
  'Perşembe',
  'Cuma',
  'Cumartesi',
];
const MONTHS_SHORT = [
  'Oca',
  'Şub',
  'Mar',
  'Nis',
  'May',
  'Haz',
  'Tem',
  'Ağu',
  'Eyl',
  'Eki',
  'Kas',
  'Ara',
];

const OGG_PASS_THRESHOLD = 60;

interface StatsScreenProps {
  navigation?: any;
}

export const StatsScreen: React.FC<StatsScreenProps> = ({ navigation }) => {
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => createStyles(colors, isDark), [colors, isDark]);

  const [dailyMap, setDailyMap] = useState<DailyQuestionStatsMap>({});
  const [attempts, setAttempts] = useState<UserExamAttempt[]>([]);
  const [weekOffset, setWeekOffset] = useState(0); // 0 = son 7 gün, -1 = önceki 7 gün...
  const [selectedDateKey, setSelectedDateKey] = useState<string>(() =>
    formatLocalDateKey()
  );

  const loadData = useCallback(async () => {
    const [statsMap, examAttempts] = await Promise.all([
      StorageService.getDailyQuestionStats(),
      StorageService.getExamAttempts(),
    ]);
    setDailyMap(statsMap);
    setAttempts(examAttempts);
  }, []);

  useEffect(() => {
    loadData();
    const unsubscribe = navigation?.addListener?.('focus', () => {
      loadData();
    });
    return unsubscribe;
  }, [navigation, loadData]);

  const todayKey = formatLocalDateKey();

  // Rolling 7 gün (en sağda Bugün) — önceki haftalara da kaydırılabilir
  const weekDays: WeeklyDayPoint[] = useMemo(() => {
    const end = new Date();
    end.setHours(0, 0, 0, 0);
    end.setDate(end.getDate() + weekOffset * 7);

    return Array.from({ length: 7 }, (_, idx) => {
      const d = new Date(end);
      d.setDate(end.getDate() - (6 - idx));
      const dateKey = formatLocalDateKey(d);
      const record = dailyMap[dateKey];
      const dayOfWeek = d.getDay();
      return {
        dateKey,
        shortLabel: SHORT_DAYS_SUN_FIRST[dayOfWeek],
        fullLabel: `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]} ${FULL_DAYS_SUN_FIRST[dayOfWeek]}`,
        isToday: dateKey === todayKey,
        correct: record?.correct ?? 0,
        wrong: record?.wrong ?? 0,
      };
    });
  }, [dailyMap, weekOffset, todayKey]);

  const periodSubtitle = useMemo(() => {
    if (weekOffset === 0) return 'Son 7 Gün';
    const first = weekDays[0];
    const last = weekDays[6];
    const fDay = first.fullLabel.split(' ').slice(0, 2).join(' ');
    const lDay = last.fullLabel.split(' ').slice(0, 2).join(' ');
    return `${fDay} – ${lDay}`;
  }, [weekDays, weekOffset]);

  useEffect(() => {
    const inRange = weekDays.some((d) => d.dateKey === selectedDateKey);
    if (!inRange) {
      const todayItem = weekDays.find((d) => d.isToday);
      setSelectedDateKey(todayItem ? todayItem.dateKey : weekDays[6].dateKey);
    }
  }, [weekDays, selectedDateKey]);

  const weeklyTotals = useMemo(() => {
    const correct = weekDays.reduce((sum, d) => sum + d.correct, 0);
    const wrong = weekDays.reduce((sum, d) => sum + d.wrong, 0);
    const total = correct + wrong;
    const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;
    return { correct, wrong, total, accuracy };
  }, [weekDays]);

  const selectedDay = useMemo(
    () => weekDays.find((d) => d.dateKey === selectedDateKey) ?? weekDays[6],
    [weekDays, selectedDateKey]
  );

  const selectedDayTotal = selectedDay.correct + selectedDay.wrong;
  const selectedDayAccuracy =
    selectedDayTotal > 0
      ? Math.round((selectedDay.correct / selectedDayTotal) * 100)
      : 0;

  const isAboveThreshold = weeklyTotals.accuracy >= OGG_PASS_THRESHOLD;
  const remainingToThreshold = Math.max(0, OGG_PASS_THRESHOLD - weeklyTotals.accuracy);

  const categoryStats = useMemo(() => {
    const acc: Record<string, { correct: number; total: number }> = {};
    for (const attempt of attempts) {
      if (!attempt.categoryBreakdown) continue;
      for (const [catKey, val] of Object.entries(attempt.categoryBreakdown)) {
        const prev = acc[catKey] ?? { correct: 0, total: 0 };
        acc[catKey] = {
          correct: prev.correct + (val.correct || 0),
          total: prev.total + (val.total || 0),
        };
      }
    }
    return Object.entries(acc)
      .filter(([, v]) => v.total > 0)
      .map(([key, v]) => {
        const meta = CATEGORIES[key as keyof typeof CATEGORIES];
        return {
          key,
          name: meta?.name ?? key,
          correct: v.correct,
          wrong: v.total - v.correct,
          total: v.total,
          ratio: Math.round((v.correct / v.total) * 100),
        };
      })
      .sort((a, b) => b.total - a.total);
  }, [attempts]);

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <ScreenHeader
        title="İstatistikler"
        onBack={() => navigation?.navigate('HomeTab')}
      />

      <ScrollView
        contentContainerStyle={styles.scrollArea}
        showsVerticalScrollIndicator={false}
      >
        {/* 3'lü Sade Özet Kartları */}
        <View style={styles.kpiRow}>
          <View style={styles.kpiCard}>
            <View style={[styles.kpiIconBadge, { backgroundColor: colors.surfaceHighlight }]}>
              <Ionicons name="document-text" size={18} color={colors.primary} />
            </View>
            <Text style={styles.kpiValue}>{weeklyTotals.total}</Text>
            <Text style={styles.kpiLabel}>Çözülen</Text>
          </View>

          <View style={styles.kpiCard}>
            <View style={[styles.kpiIconBadge, { backgroundColor: colors.successSurface }]}>
              <Ionicons name="checkmark-circle" size={18} color={colors.accent} />
            </View>
            <Text style={[styles.kpiValue, { color: colors.accent }]}>
              {weeklyTotals.correct}
            </Text>
            <Text style={styles.kpiLabel}>Doğru</Text>
          </View>

          <View style={styles.kpiCard}>
            <View
              style={[
                styles.kpiIconBadge,
                {
                  backgroundColor:
                    weeklyTotals.total === 0
                      ? colors.surfaceMuted
                      : isAboveThreshold
                      ? colors.successSurface
                      : colors.warningSurface,
                },
              ]}
            >
              <Ionicons
                name="trending-up"
                size={18}
                color={
                  weeklyTotals.total === 0
                    ? colors.textMuted
                    : isAboveThreshold
                    ? colors.accent
                    : colors.secondary
                }
              />
            </View>
            <Text
              style={[
                styles.kpiValue,
                weeklyTotals.total > 0 && {
                  color: isAboveThreshold ? colors.accent : colors.secondary,
                },
              ]}
            >
              %{weeklyTotals.accuracy}
            </Text>
            <Text style={styles.kpiLabel}>Başarı</Text>
          </View>
        </View>

        {/* Bölüm Başlığı + Sade Hafta Okları */}
        <View style={styles.sectionHeaderRow}>
          <View>
            <Text style={styles.sectionEyebrow}>GÜNLÜK İSTATİSTİK</Text>
            <Text style={styles.sectionTitle}>{periodSubtitle}</Text>
          </View>
          <View style={styles.weekArrows}>
            <TouchableOpacity
              style={styles.arrowBtn}
              onPress={() => setWeekOffset((prev) => prev - 1)}
              activeOpacity={0.75}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityRole="button"
              accessibilityLabel="Önceki 7 gün"
            >
              <Text style={styles.arrowText}>‹</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.arrowBtn, weekOffset >= 0 && styles.arrowBtnDisabled]}
              onPress={() => setWeekOffset((prev) => Math.min(0, prev + 1))}
              disabled={weekOffset >= 0}
              activeOpacity={0.75}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityRole="button"
              accessibilityLabel="Sonraki 7 gün"
            >
              <Text
                style={[styles.arrowText, weekOffset >= 0 && styles.arrowTextDisabled]}
              >
                ›
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Kalın Çubuklu Haftalık Grafik */}
        <WeeklyStatsChart
          days={weekDays}
          selectedDateKey={selectedDateKey}
          onSelectDay={setSelectedDateKey}
        />

        {/* Tek Satırlık Seçili Gün Özeti */}
        <View style={styles.daySummaryBar}>
          <Text style={styles.daySummaryDate} numberOfLines={1}>
            {selectedDay.isToday ? 'Bugün' : selectedDay.fullLabel}
          </Text>
          {selectedDayTotal > 0 ? (
            <View style={styles.daySummaryStats}>
              <Text style={[styles.dayStatChip, { color: colors.accent }]}>
                {selectedDay.correct}D
              </Text>
              <Text style={styles.dayStatSep}>•</Text>
              <Text style={[styles.dayStatChip, { color: colors.danger }]}>
                {selectedDay.wrong}Y
              </Text>
              <Text style={styles.dayStatSep}>•</Text>
              <Text style={styles.dayStatPercent}>%{selectedDayAccuracy}</Text>
            </View>
          ) : (
            <Text style={styles.daySummaryEmpty}>Kayıt yok</Text>
          )}
        </View>

        {/* ÖGG %60 Baraj Durumu Kartı */}
        <View style={styles.sectionHeaderRow}>
          <View>
            <Text style={styles.sectionEyebrow}>ÖGG GEÇME HEDEFİ</Text>
            <Text style={styles.sectionTitle}>%60 Baraj Durumu</Text>
          </View>
        </View>

        <View style={styles.thresholdCard}>
          <View style={styles.thresholdTopRow}>
            <Text style={styles.thresholdStatus}>
              {weeklyTotals.total === 0
                ? 'Haftalık başarı oranın burada hesaplanır'
                : isAboveThreshold
                ? 'Barajın üzerindesin, harika gidiyorsun'
                : `Baraja %${remainingToThreshold} kaldı`}
            </Text>
            <View
              style={[
                styles.thresholdBadge,
                {
                  backgroundColor:
                    weeklyTotals.total === 0
                      ? colors.surfaceMuted
                      : isAboveThreshold
                      ? colors.successSurface
                      : colors.warningSurface,
                },
              ]}
            >
              <Text
                style={[
                  styles.thresholdBadgeText,
                  {
                    color:
                      weeklyTotals.total === 0
                        ? colors.textMuted
                        : isAboveThreshold
                        ? colors.accent
                        : colors.secondary,
                  },
                ]}
              >
                %{weeklyTotals.accuracy} / %{OGG_PASS_THRESHOLD}
              </Text>
            </View>
          </View>

          <View style={styles.thresholdTrackWrap}>
            <View style={styles.thresholdTrack}>
              <View
                style={[
                  styles.thresholdFill,
                  {
                    width: `${Math.min(100, weeklyTotals.accuracy)}%`,
                    backgroundColor: isAboveThreshold ? colors.accent : colors.secondary,
                  },
                ]}
              />
            </View>
            {/* %60 Baraj Çizgisi İşareti */}
            <View style={styles.thresholdMarker} pointerEvents="none" />
          </View>
        </View>

        {/* Ders Bazlı Mini Özet (Yalnızca veri varsa) */}
        {categoryStats.length > 0 && (
          <>
            <View style={styles.sectionHeaderRow}>
              <View>
                <Text style={styles.sectionEyebrow}>KONU PERFORMANSI</Text>
                <Text style={styles.sectionTitle}>Ders Bazlı Dağılım</Text>
              </View>
            </View>

            <View style={styles.categoryCard}>
              {categoryStats.map((cat, idx) => (
                <View
                  key={cat.key}
                  style={[
                    styles.catRow,
                    idx === categoryStats.length - 1 && styles.catRowLast,
                  ]}
                >
                  <View style={styles.catHeader}>
                    <Text style={styles.catName} numberOfLines={1}>
                      {cat.name}
                    </Text>
                    <Text style={styles.catCounts}>
                      <Text style={{ color: colors.accent, fontWeight: '700' }}>
                        {cat.correct}D
                      </Text>
                      {' · '}
                      <Text style={{ color: colors.danger, fontWeight: '700' }}>
                        {cat.wrong}Y
                      </Text>
                    </Text>
                  </View>
                  <View style={styles.catBarTrack}>
                    <View
                      style={[
                        styles.catBarCorrect,
                        { width: `${cat.ratio}%` },
                      ]}
                    />
                  </View>
                </View>
              ))}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const createStyles = (colors: ThemeColors, isDark: boolean) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scrollArea: {
      padding: spacing.md,
      paddingBottom: spacing.xxl,
    },
    kpiRow: {
      flexDirection: 'row',
      gap: spacing.sm + 2,
      marginBottom: spacing.lg,
    },
    kpiCard: {
      flex: 1,
      backgroundColor: colors.card,
      borderRadius: 18,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.sm,
      alignItems: 'center',
      borderWidth: isDark ? 1 : 0,
      borderColor: colors.border,
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: isDark ? 0.22 : 0.05,
      shadowRadius: 12,
      elevation: 3,
    },
    kpiIconBadge: {
      width: 32,
      height: 32,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 8,
    },
    kpiIcon: {
      fontSize: 15,
      fontWeight: '800',
      color: colors.accent,
    },
    kpiValue: {
      fontSize: 22,
      fontWeight: '800',
      color: colors.textPrimary,
    },
    kpiLabel: {
      fontSize: 12,
      fontWeight: '500',
      color: colors.textSecondary,
      marginTop: 2,
    },
    sectionHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-end',
      marginBottom: spacing.sm + 2,
      marginTop: spacing.xs,
    },
    sectionEyebrow: {
      fontSize: 10.5,
      fontWeight: '700',
      letterSpacing: 0.8,
      color: colors.textMuted,
      marginBottom: 2,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '800',
      color: colors.textPrimary,
    },
    weekArrows: {
      flexDirection: 'row',
      gap: 6,
    },
    arrowBtn: {
      width: 30,
      height: 30,
      borderRadius: 15,
      backgroundColor: colors.surfaceMuted,
      alignItems: 'center',
      justifyContent: 'center',
    },
    arrowBtnDisabled: {
      opacity: 0.35,
    },
    arrowText: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.textPrimary,
      lineHeight: 20,
    },
    arrowTextDisabled: {
      color: colors.textMuted,
    },
    daySummaryBar: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: colors.card,
      borderRadius: 14,
      paddingVertical: 12,
      paddingHorizontal: spacing.md,
      marginBottom: spacing.lg,
      borderWidth: isDark ? 1 : 0,
      borderColor: colors.border,
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: isDark ? 0.18 : 0.04,
      shadowRadius: 8,
      elevation: 2,
    },
    daySummaryDate: {
      fontSize: 13,
      fontWeight: '700',
      color: colors.textPrimary,
      flex: 1,
      marginRight: spacing.sm,
    },
    daySummaryStats: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    dayStatChip: {
      fontSize: 13,
      fontWeight: '800',
    },
    dayStatSep: {
      fontSize: 12,
      color: colors.textMuted,
    },
    dayStatPercent: {
      fontSize: 13,
      fontWeight: '800',
      color: colors.textPrimary,
    },
    daySummaryEmpty: {
      fontSize: 12,
      color: colors.textMuted,
      fontWeight: '500',
    },
    thresholdCard: {
      backgroundColor: colors.card,
      borderRadius: 18,
      padding: spacing.md,
      marginBottom: spacing.lg,
      borderWidth: isDark ? 1 : 0,
      borderColor: colors.border,
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: isDark ? 0.22 : 0.05,
      shadowRadius: 12,
      elevation: 3,
    },
    thresholdTopRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: spacing.sm,
      marginBottom: spacing.sm + 4,
    },
    thresholdStatus: {
      flex: 1,
      fontSize: 13,
      fontWeight: '600',
      color: colors.textSecondary,
    },
    thresholdBadge: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 10,
    },
    thresholdBadgeText: {
      fontSize: 12,
      fontWeight: '800',
    },
    thresholdTrackWrap: {
      position: 'relative',
      justifyContent: 'center',
    },
    thresholdTrack: {
      height: 10,
      borderRadius: 5,
      backgroundColor: colors.surfaceMuted,
      overflow: 'hidden',
    },
    thresholdFill: {
      height: '100%',
      borderRadius: 5,
    },
    thresholdMarker: {
      position: 'absolute',
      left: '60%',
      top: -3,
      bottom: -3,
      width: 2,
      borderRadius: 1,
      backgroundColor: colors.textPrimary,
      opacity: 0.45,
    },
    categoryCard: {
      backgroundColor: colors.card,
      borderRadius: 18,
      padding: spacing.md,
      borderWidth: isDark ? 1 : 0,
      borderColor: colors.border,
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: isDark ? 0.22 : 0.05,
      shadowRadius: 12,
      elevation: 3,
    },
    catRow: {
      marginBottom: spacing.sm + 6,
    },
    catRowLast: {
      marginBottom: 0,
    },
    catHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 6,
      gap: spacing.sm,
    },
    catName: {
      flex: 1,
      fontSize: 13,
      fontWeight: '600',
      color: colors.textPrimary,
    },
    catCounts: {
      fontSize: 12,
      color: colors.textSecondary,
    },
    catBarTrack: {
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.dangerSurface,
      overflow: 'hidden',
    },
    catBarCorrect: {
      height: '100%',
      backgroundColor: colors.accent,
      borderRadius: 4,
    },
  });
