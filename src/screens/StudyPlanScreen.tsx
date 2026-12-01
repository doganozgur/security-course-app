import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { spacing, ThemeColors } from '../theme/colors';
import { useTheme } from '../context/ThemeContext';
import { EXAM_TRACK_LABELS, useUser } from '../context/UserContext';
import { usePremium } from '../context/PremiumContext';
import { ScreenHeader } from '../components/ScreenHeader';
import { StorageService } from '../utils/storage';
import {
  STUDY_STAGES,
  StudyModule,
  getModuleChapterIds,
} from '../data/studyPlan';
import { PREMIUM_CONFIG } from '../config/premium';

interface StudyPlanScreenProps {
  navigation: any;
}

export const StudyPlanScreen: React.FC<StudyPlanScreenProps> = ({
  navigation,
}) => {
  const { colors, isDark } = useTheme();
  const { preferences } = useUser();
  const { isVip } = usePremium();
  const styles = useMemo(() => createStyles(colors, isDark), [colors, isDark]);

  const [completedChapterIds, setCompletedChapterIds] = useState<Set<string>>(
    new Set()
  );

  useFocusEffect(
    useCallback(() => {
      let mounted = true;
      StorageService.getCompletedChapterIds().then((chapters) => {
        if (mounted) {
          setCompletedChapterIds(new Set(chapters));
        }
      });
      return () => {
        mounted = false;
      };
    }, [])
  );

  // Silahsız adaylarda Silah bölümünü gizle
  const visibleStages = useMemo(() => {
    if (preferences.examType === 'silahsiz') {
      return STUDY_STAGES.filter((s) => !s.weaponOnly);
    }
    return STUDY_STAGES;
  }, [preferences.examType]);

  const allModules = useMemo(
    () => visibleStages.flatMap((s) => s.modules),
    [visibleStages]
  );

  const freeModuleCount = Math.max(
    0,
    Math.min(PREMIUM_CONFIG.freeStudyModuleCount, allModules.length)
  );

  const isModuleFree = useCallback(
    (mod: StudyModule) => isVip || mod.globalIndex < freeModuleCount,
    [isVip, freeModuleCount]
  );

  const getModuleCounts = useCallback(
    (mod: StudyModule) => {
      const ids = getModuleChapterIds(mod.lessonId);
      const completed = ids.filter((id) => completedChapterIds.has(id)).length;
      const total = ids.length;
      return {
        completed,
        total,
        isDone: total > 0 && completed >= total,
        percent: total > 0 ? Math.round((completed / total) * 100) : 0,
      };
    },
    [completedChapterIds]
  );

  // Toplam bölüm ilerlemesi
  const totalStats = useMemo(() => {
    let completed = 0;
    let total = 0;
    allModules.forEach((mod) => {
      const c = getModuleCounts(mod);
      completed += c.completed;
      total += c.total;
    });
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { completed, total, percent };
  }, [allModules, getModuleCounts]);

  // Sıradaki önerilen ücretsiz ders
  const nextModule = useMemo(() => {
    const firstIncomplete = allModules.find(
      (m) => isModuleFree(m) && !getModuleCounts(m).isDone
    );
    return firstIncomplete || allModules[0];
  }, [allModules, isModuleFree, getModuleCounts]);

  const openModuleLesson = (mod: StudyModule) => {
    if (!isModuleFree(mod)) {
      navigation.navigate('Premium', { source: 'study_module_lock' });
      return;
    }
    const chapterIds = getModuleChapterIds(mod.lessonId);
    const nextIdx = chapterIds.findIndex((id) => !completedChapterIds.has(id));
    navigation.navigate('LessonReader', {
      lessonId: mod.lessonId,
      initialChapterIndex: nextIdx >= 0 ? nextIdx : 0,
    });
  };

  const nextCounts = nextModule ? getModuleCounts(nextModule) : null;

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <ScreenHeader
        title="Eğitim"
        subtitle={`${EXAM_TRACK_LABELS[preferences.examType]} • ${allModules.length} Ders`}
        onBack={() => navigation.navigate('HomeTab')}
        rightElement={
          <TouchableOpacity
            style={styles.headerCardsBtn}
            activeOpacity={0.75}
            onPress={() => navigation.navigate('Flashcards')}
          >
            <Ionicons name="bulb-outline" size={15} color={colors.gold} />
            <Text style={styles.headerCardsBtnText}>Kartlar</Text>
          </TouchableOpacity>
        }
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* 1. Ferah İlerleme Şeridi (Açık/Tema Kartı) */}
        <View style={styles.progressStrip}>
          <View style={styles.progressStripTop}>
            <Text style={styles.progressStripTitle}>Genel İlerleme</Text>
            <Text style={styles.progressStripMeta}>
              {totalStats.completed}/{totalStats.total} bölüm • %{totalStats.percent}
            </Text>
          </View>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${Math.max(totalStats.percent, totalStats.completed > 0 ? 4 : 0)}%` },
              ]}
            />
          </View>
        </View>

        {/* 2. Tek Dokunuşla "Sıradaki Ders" Kartı */}
        {nextModule && nextCounts && (
          <View style={styles.continueCard}>
            <View style={styles.continueTopRow}>
              <View style={styles.continuePill}>
                <Text style={styles.continuePillText}>
                  {nextCounts.completed > 0 ? 'KALDIĞIN YER' : 'SIRADAKİ DERS'}
                </Text>
              </View>
              <Text style={styles.continueWeight}>
                Sınavda ~{nextModule.examWeight} soru
              </Text>
            </View>

            <View style={styles.continueBody}>
              <View
                style={[
                  styles.continueIconBox,
                  { backgroundColor: `${nextModule.accentColor}1A` },
                ]}
              >
                <Ionicons
                  name={nextModule.iconName}
                  size={24}
                  color={nextModule.accentColor}
                />
              </View>
              <View style={styles.continueTextWrap}>
                <Text style={styles.continueTitle}>{nextModule.title}</Text>
                <Text style={styles.continueSub} numberOfLines={2}>
                  {nextModule.subtitle}
                </Text>
              </View>
            </View>

            <View style={styles.continueFooter}>
              <TouchableOpacity
                style={styles.primaryCta}
                activeOpacity={0.85}
                onPress={() => openModuleLesson(nextModule)}
              >
                <Text style={styles.primaryCtaText}>
                  {nextCounts.completed > 0
                    ? `Devam Et (${nextCounts.completed}/${nextCounts.total})`
                    : 'Derse Başla'}
                </Text>
                <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.secondaryCta}
                activeOpacity={0.8}
                onPress={() =>
                  navigation.navigate('ExamSolve', {
                    category: nextModule.questionCategory,
                  })
                }
              >
                <Ionicons
                  name="create-outline"
                  size={16}
                  color={colors.primary}
                />
                <Text style={styles.secondaryCtaText}>Testi</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* 3. Tek Akışlı, Sade ve Kolay Ulaşılabilir Ders Listesi */}
        {visibleStages.map((stage) => (
          <View key={stage.id} style={styles.stageSection}>
            <View style={styles.stageSectionHeader}>
              <Text style={styles.stageSectionTitle}>{stage.title}</Text>
              <Text style={styles.stageSectionCount}>
                {stage.modules.length} ders
              </Text>
            </View>

            <View style={styles.lessonList}>
              {stage.modules.map((mod) => {
                const unlocked = isModuleFree(mod);
                const counts = getModuleCounts(mod);

                return (
                  <TouchableOpacity
                    key={mod.id}
                    style={[
                      styles.lessonRowCard,
                      !unlocked && styles.lessonRowCardLocked,
                    ]}
                    activeOpacity={0.8}
                    onPress={() => openModuleLesson(mod)}
                  >
                    <View
                      style={[
                        styles.lessonIconBox,
                        {
                          backgroundColor: unlocked
                            ? `${mod.accentColor}1A`
                            : colors.surfaceMuted,
                        },
                      ]}
                    >
                      <Ionicons
                        name={counts.isDone ? 'checkmark-circle' : mod.iconName}
                        size={21}
                        color={
                          counts.isDone
                            ? colors.accent
                            : unlocked
                              ? mod.accentColor
                              : colors.textMuted
                        }
                      />
                    </View>

                    <View style={styles.lessonRowMiddle}>
                      <View style={styles.lessonTitleLine}>
                        <Text
                          style={[
                            styles.lessonTitle,
                            !unlocked && styles.lessonTitleLocked,
                          ]}
                          numberOfLines={1}
                        >
                          {mod.title}
                        </Text>
                      </View>

                      <Text style={styles.lessonMeta} numberOfLines={1}>
                        {counts.total} bölüm • ~{mod.estimatedReadMin} dk • Sınavda ~{mod.examWeight} soru
                      </Text>

                      {unlocked && counts.completed > 0 && (
                        <View style={styles.miniProgressTrack}>
                          <View
                            style={[
                              styles.miniProgressFill,
                              {
                                width: `${counts.percent}%`,
                                backgroundColor: counts.isDone
                                  ? colors.accent
                                  : mod.accentColor,
                              },
                            ]}
                          />
                        </View>
                      )}
                    </View>

                    <View style={styles.lessonRowRight}>
                      {unlocked ? (
                        <View style={styles.openChevronBox}>
                          <Ionicons
                            name="chevron-forward"
                            size={18}
                            color={colors.primary}
                          />
                        </View>
                      ) : (
                        <View style={styles.vipPill}>
                          <Ionicons
                            name="lock-closed"
                            size={11}
                            color={colors.gold}
                          />
                          <Text style={styles.vipPillText}>VIP</Text>
                        </View>
                      )}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        ))}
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
    headerCardsBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      backgroundColor: colors.secondaryLight,
      paddingHorizontal: 11,
      paddingVertical: 6,
      borderRadius: 16,
    },
    headerCardsBtnText: {
      fontSize: 12.5,
      fontWeight: '700',
      color: colors.gold,
    },
    scrollContent: {
      paddingHorizontal: spacing.md,
      paddingTop: spacing.md,
      paddingBottom: spacing.xxl,
    },
    /* 1. Ferah İlerleme Şeridi */
    progressStrip: {
      backgroundColor: colors.card,
      borderRadius: 14,
      paddingHorizontal: 14,
      paddingVertical: 12,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: spacing.md,
    },
    progressStripTop: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 8,
    },
    progressStripTitle: {
      fontSize: 13,
      fontWeight: '700',
      color: colors.textPrimary,
    },
    progressStripMeta: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.textSecondary,
    },
    progressTrack: {
      height: 7,
      borderRadius: 4,
      backgroundColor: colors.surfaceMuted,
      overflow: 'hidden',
    },
    progressFill: {
      height: '100%',
      borderRadius: 4,
      backgroundColor: colors.accent,
    },
    /* 2. Sıradaki Ders Kartı */
    continueCard: {
      backgroundColor: colors.card,
      borderRadius: 18,
      padding: spacing.md,
      borderWidth: 1,
      borderColor: isDark ? 'rgba(59, 130, 246, 0.35)' : '#DBEAFE',
      marginBottom: spacing.lg,
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: isDark ? 0.18 : 0.05,
      shadowRadius: 8,
      elevation: 2,
    },
    continueTopRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 12,
    },
    continuePill: {
      backgroundColor: colors.surfaceHighlight,
      paddingHorizontal: 9,
      paddingVertical: 3,
      borderRadius: 8,
    },
    continuePillText: {
      fontSize: 10.5,
      fontWeight: '800',
      letterSpacing: 0.5,
      color: colors.primary,
    },
    continueWeight: {
      fontSize: 11.5,
      fontWeight: '600',
      color: colors.textSecondary,
    },
    continueBody: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      marginBottom: 14,
    },
    continueIconBox: {
      width: 48,
      height: 48,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
    },
    continueTextWrap: {
      flex: 1,
    },
    continueTitle: {
      fontSize: 17,
      fontWeight: '800',
      color: colors.textPrimary,
      marginBottom: 2,
    },
    continueSub: {
      fontSize: 12.5,
      color: colors.textSecondary,
      lineHeight: 17,
    },
    continueFooter: {
      flexDirection: 'row',
      gap: 8,
    },
    primaryCta: {
      flex: 1,
      backgroundColor: colors.primary,
      borderRadius: 12,
      paddingVertical: 12,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
    },
    primaryCtaText: {
      color: '#FFFFFF',
      fontSize: 14,
      fontWeight: '700',
    },
    secondaryCta: {
      backgroundColor: colors.surfaceHighlight,
      borderRadius: 12,
      paddingVertical: 12,
      paddingHorizontal: 14,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 5,
    },
    secondaryCtaText: {
      color: colors.primary,
      fontSize: 13.5,
      fontWeight: '700',
    },
    /* 3. Sade Ders Listesi */
    stageSection: {
      marginBottom: spacing.lg,
    },
    stageSectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: spacing.sm + 2,
      paddingHorizontal: 2,
    },
    stageSectionTitle: {
      fontSize: 15,
      fontWeight: '800',
      color: colors.textPrimary,
    },
    stageSectionCount: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.textMuted,
    },
    lessonList: {
      gap: 10,
    },
    lessonRowCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.card,
      borderRadius: 15,
      padding: 13,
      borderWidth: 1,
      borderColor: colors.border,
      gap: 12,
    },
    lessonRowCardLocked: {
      opacity: 0.86,
    },
    lessonIconBox: {
      width: 44,
      height: 44,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    lessonRowMiddle: {
      flex: 1,
      gap: 3,
    },
    lessonTitleLine: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    lessonTitle: {
      fontSize: 14.5,
      fontWeight: '700',
      color: colors.textPrimary,
    },
    lessonTitleLocked: {
      color: colors.textSecondary,
    },
    lessonMeta: {
      fontSize: 12,
      color: colors.textSecondary,
    },
    miniProgressTrack: {
      height: 4,
      borderRadius: 2,
      backgroundColor: colors.surfaceMuted,
      marginTop: 4,
      overflow: 'hidden',
    },
    miniProgressFill: {
      height: '100%',
      borderRadius: 2,
    },
    lessonRowRight: {
      alignItems: 'flex-end',
      justifyContent: 'center',
    },
    openChevronBox: {
      width: 30,
      height: 30,
      borderRadius: 15,
      backgroundColor: colors.surfaceHighlight,
      alignItems: 'center',
      justifyContent: 'center',
    },
    vipPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 3,
      backgroundColor: colors.secondaryLight,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 8,
    },
    vipPillText: {
      fontSize: 11,
      fontWeight: '800',
      color: colors.gold,
    },
  });
