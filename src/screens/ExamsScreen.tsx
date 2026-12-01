import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  TouchableOpacity,
  Modal,
  Image,
  ImageSourcePropType,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { spacing, ThemeColors } from '../theme/colors';
import { useTheme } from '../context/ThemeContext';
import { useUser } from '../context/UserContext';
import { usePremium } from '../context/PremiumContext';
import { useDialog } from '../context/DialogContext';
import { ScreenHeader } from '../components/ScreenHeader';
import { EXAM_PERIODS } from '../data/mockExams';
import { TOPIC_LIST, getCategoryQuestionCount } from '../data/topicQuestions';
import { ExamPeriod, QuestionCategory } from '../types';
import { StorageService } from '../utils/storage';
import { PREMIUM_CONFIG } from '../config/premium';

interface ExamsScreenProps {
  navigation: any;
}

const PERIOD_CARD_PALETTES = [
  { bg: '#1E3A8A', watermark: 'rgba(255,255,255,0.14)' }, // Deep Trust Navy
  { bg: '#312E81', watermark: 'rgba(255,255,255,0.13)' }, // Royal Indigo
  { bg: '#0F766E', watermark: 'rgba(255,255,255,0.14)' }, // Security Teal
  { bg: '#1E293B', watermark: 'rgba(255,255,255,0.13)' }, // Tactical Slate
  { bg: '#3730A3', watermark: 'rgba(255,255,255,0.13)' }, // Deep Blue-Violet
  { bg: '#065F46', watermark: 'rgba(255,255,255,0.14)' }, // Deep Emerald
];

const TOPIC_IMAGES: Partial<Record<QuestionCategory, ImageSourcePropType>> = {
  hukuk: require('../../assets/topics/hukuk.jpg'),
};

const TOPIC_ICONS: Record<
  QuestionCategory,
  React.ComponentProps<typeof Ionicons>['name']
> = {
  hukuk: 'library-outline',
  guvenlik_tedbirleri: 'shield-checkmark-outline',
  silah_bilgisi: 'locate-outline',
  ilk_yardim: 'medkit-outline',
  yangin: 'flame-outline',
  iletisim: 'chatbubbles-outline',
  kalabalik: 'people-outline',
  kisi_koruma: 'body-outline',
  cihazlar: 'videocam-outline',
  uyusturucu: 'flask-outline',
};

export const ExamsScreen: React.FC<ExamsScreenProps> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();
  const { colors, isDark } = useTheme();
  const { preferences } = useUser();
  const { isVip } = usePremium();
  const { showDialog } = useDialog();
  const styles = useMemo(() => createStyles(colors, isDark), [colors, isDark]);

  const [wrongCount, setWrongCount] = useState(0);
  const [isAllExamsModalVisible, setIsAllExamsModalVisible] = useState(false);
  const [filter, setFilter] = useState<'all' | 'free' | 'weapon'>('all');

  useFocusEffect(
    useCallback(() => {
      let mounted = true;
      StorageService.getWrongQuestions().then((list) => {
        if (mounted) setWrongCount(list.length);
      });
      return () => {
        mounted = false;
      };
    }, [])
  );

  const filteredExams = useMemo(() => {
    return EXAM_PERIODS.filter((exam) => {
      if (filter === 'free') return exam.isFree;
      if (filter === 'weapon') return exam.hasWeaponSection;
      return true;
    });
  }, [filter]);

  const topicCardWidth = Math.floor((screenWidth - spacing.md * 2 - 12) / 2);
  const freeTopicCount = Math.max(
    0,
    Math.min(PREMIUM_CONFIG.freeTopicCount, TOPIC_LIST.length)
  );
  const vipTopicCount = TOPIC_LIST.length - freeTopicCount;

  const latestFreeExam = useMemo(
    () => EXAM_PERIODS.find((e) => e.isFree) || EXAM_PERIODS[0],
    []
  );

  const handleExamPress = (exam: ExamPeriod) => {
    if (!isVip && !exam.isFree) {
      setIsAllExamsModalVisible(false);
      showDialog({
        icon: <MaterialCommunityIcons name="crown" size={26} color={colors.secondary} />,
        tone: 'warning',
        title: 'VIP Özel Arşiv',
        message:
          'Bu sınav arşivi Premium üyelerimize açıktır. En güncel dönemin sınavını tamamen ücretsiz çözebilirsiniz!\n\nTek seferlik ödeme ile tüm çıkmış sorulara ve detaylı çözümlere ömür boyu sınırsız erişmek ister misiniz?',
        actions: [
          { label: 'Daha Sonra', variant: 'cancel' },
          {
            label: 'Ayrıcalıkları Gör',
            variant: 'primary',
            onPress: () => navigation.navigate('Premium', { source: 'exams' }),
          },
        ],
      });
      return;
    }

    setIsAllExamsModalVisible(false);
    navigation.navigate('ExamSolve', {
      examId: exam.id,
    });
  };

  const handleTopicPress = (category: QuestionCategory, isFreeTopic: boolean) => {
    if (!isFreeTopic) {
      navigation.navigate('Premium', { source: 'topic_lock' });
      return;
    }
    navigation.navigate('ExamSolve', {
      category,
    });
  };

  const renderModalExamCard = ({ item }: { item: ExamPeriod }) => {
    const duration =
      preferences.examType !== 'silahsiz' && item.hasWeaponSection ? 150 : 120;
    const qCount =
      preferences.examType !== 'silahsiz' && item.hasWeaponSection ? 125 : 100;
    const isUnlocked = isVip || item.isFree;

    return (
      <TouchableOpacity
        style={[styles.modalExamCard, !isUnlocked && styles.modalPremiumCard]}
        activeOpacity={0.8}
        onPress={() => handleExamPress(item)}
      >
        <View style={styles.modalCardHeader}>
          <View style={styles.periodBadge}>
            <Text style={styles.periodNumber}>{item.periodNumber}. DÖNEM</Text>
          </View>
          {item.isFree ? (
            <View style={styles.freeTag}>
              <Text style={styles.freeTagText}>Ücretsiz</Text>
            </View>
          ) : isVip ? (
            <View style={styles.freeTag}>
              <MaterialCommunityIcons name="crown" size={13} color={colors.accent} />
              <Text style={styles.freeTagText}>VIP Açık</Text>
            </View>
          ) : (
            <View style={styles.premiumTag}>
              <MaterialCommunityIcons name="crown" size={13} color={colors.gold} />
              <Text style={styles.premiumTagText}>VIP</Text>
            </View>
          )}
        </View>

        <Text style={styles.modalExamTitle}>{item.title}</Text>
        <Text style={styles.modalExamDesc}>{item.description}</Text>

        <View style={styles.modalCardFooter}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Ionicons name="time-outline" size={14} color={colors.textSecondary} />
            <Text style={styles.modalMetaText}>{duration} Dk</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Ionicons name="document-text-outline" size={14} color={colors.textSecondary} />
            <Text style={styles.modalMetaText}>{qCount} Soru</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Ionicons name="locate-outline" size={14} color={colors.textSecondary} />
            <Text style={styles.modalMetaText}>
              {preferences.examType === 'silahsiz' || !item.hasWeaponSection
                ? 'Silahsız'
                : 'Silahlı (100+25)'}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <ScreenHeader
        title="Sınavlar"
        subtitle="Çıkmış dönemler ve konu bazlı çalışma"
        onBack={() => navigation.navigate('HomeTab')}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* 1. Dinamik Akıllı Çalışma Kartı */}
        <View style={styles.smartCard}>
          <View style={styles.smartLeftCol}>
            <View
              style={[
                styles.smartIconCircle,
                {
                  backgroundColor:
                    wrongCount > 0
                      ? colors.warningSurface
                      : colors.surfaceHighlight,
                },
              ]}
            >
              <Ionicons
                name={
                  wrongCount > 0
                    ? 'alert-circle-outline'
                    : 'speedometer-outline'
                }
                size={24}
                color={wrongCount > 0 ? colors.gold : colors.primary}
              />
            </View>
            <Text style={styles.smartMiniLabel}>
              {wrongCount > 0 ? 'TEKRAR' : 'ANALİZ'}
            </Text>
          </View>

          <View style={styles.smartRightCol}>
            <Text style={styles.smartTitle}>
              {wrongCount > 0 ? 'Akıllı Tekrar' : 'Seviyeni Hemen Ölç'}
            </Text>
            <Text style={styles.smartDesc}>
              {wrongCount > 0
                ? `Hata Defterinde ${wrongCount} yanlış sorun bekliyor. Eksiklerini kapatarak puanını yükselt.`
                : `En güncel ${latestFreeExam.periodNumber}. Dönem denemesini ücretsiz çöz, konu bazlı karneni gör.`}
            </Text>
            <TouchableOpacity
              style={styles.smartButton}
              activeOpacity={0.85}
              onPress={() =>
                wrongCount > 0
                  ? navigation.navigate('Mistakes')
                  : handleExamPress(latestFreeExam)
              }
            >
              <Text style={styles.smartButtonText}>
                {wrongCount > 0 ? 'Hataları Çöz' : 'Ücretsiz Denemeye Başla'}
              </Text>
              <Ionicons name="arrow-forward" size={15} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>

        {/* 2. Yatay Çıkmış Sınavlar Şeridi */}
        <View style={styles.sectionBlock}>
          <View style={styles.sectionHeaderRow}>
            <View>
              <Text style={styles.sectionOverline}>SINAV HAZIRLIK</Text>
              <View style={styles.sectionTitleInline}>
                <Text style={styles.sectionTitle}>Çıkmış Sınavlar</Text>
                <View style={styles.freePillSmall}>
                  <Text style={styles.freePillSmallText}>ÜCRETSİZ</Text>
                </View>
              </View>
            </View>

            <TouchableOpacity
              style={styles.seeAllButton}
              activeOpacity={0.75}
              onPress={() => {
                setFilter('all');
                setIsAllExamsModalVisible(true);
              }}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Text style={styles.seeAllText}>Tümünü Gör</Text>
              <Ionicons
                name="chevron-forward"
                size={15}
                color={colors.primary}
              />
            </TouchableOpacity>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.periodsRow}
          >
            {EXAM_PERIODS.map((exam, index) => {
              const palette =
                PERIOD_CARD_PALETTES[index % PERIOD_CARD_PALETTES.length];
              const qCount =
                preferences.examType !== 'silahsiz' && exam.hasWeaponSection
                  ? 125
                  : 100;
              const duration =
                preferences.examType !== 'silahsiz' && exam.hasWeaponSection
                  ? 150
                  : 120;

              return (
                <TouchableOpacity
                  key={exam.id}
                  style={[styles.periodCard, { backgroundColor: palette.bg }]}
                  activeOpacity={0.86}
                  onPress={() => handleExamPress(exam)}
                >
                  {/* Arka Plan Dönem Filigranı */}
                  <Text
                    style={[
                      styles.periodWatermark,
                      { color: palette.watermark },
                    ]}
                    numberOfLines={1}
                  >
                    {exam.periodNumber}
                  </Text>

                  {/* Üst Rozet */}
                  <View style={styles.periodCardTop}>
                    {exam.isFree ? (
                      <View style={styles.periodFreeBadge}>
                        <Text style={styles.periodFreeBadgeText}>Ücretsiz</Text>
                      </View>
                    ) : isVip ? (
                      <View style={styles.periodFreeBadge}>
                        <Text style={styles.periodFreeBadgeText}>VIP Açık</Text>
                      </View>
                    ) : (
                      <View style={styles.periodVipBadge}>
                        <Ionicons name="lock-closed" size={11} color="#FEF3C7" />
                        <Text style={styles.periodVipBadgeText}>VIP</Text>
                      </View>
                    )}
                  </View>

                  {/* Alt Bilgi */}
                  <View style={styles.periodCardBottom}>
                    <Text style={styles.periodCardTitle}>
                      {exam.periodNumber}. Dönem
                    </Text>
                    <Text style={styles.periodCardDate}>
                      {exam.month} {exam.year}
                    </Text>
                    <View style={styles.periodMetaChip}>
                      <Text style={styles.periodMetaChipText}>
                        {qCount} Soru • {duration} Dk
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* 3. Konu Bazlı Çalışma — 2 Sütunlu Kategori Izgarası */}
        <View style={styles.sectionBlock}>
          <View style={styles.sectionHeaderRow}>
            <View>
              <Text style={styles.sectionOverline}>KONU BAZLI ÇALIŞMA</Text>
              <Text style={styles.sectionTitle}>Kategoriler</Text>
            </View>
            <View style={styles.topicSummaryBadge}>
              {isVip && (
                <MaterialCommunityIcons
                  name="crown"
                  size={13}
                  color={colors.secondary}
                />
              )}
              <Text style={styles.topicSummaryText}>
                {isVip
                  ? `${TOPIC_LIST.length} Kategori Açık`
                  : `${freeTopicCount} Ücretsiz${vipTopicCount > 0 ? ` • ${vipTopicCount} VIP` : ''}`}
              </Text>
            </View>
          </View>

          <View style={styles.topicGrid}>
            {TOPIC_LIST.map((topic, index) => {
              const isFreeTopic = isVip || index < freeTopicCount;
              const questionCount = getCategoryQuestionCount(topic.key);
              const iconName = TOPIC_ICONS[topic.key];
              const topicImage = TOPIC_IMAGES[topic.key];

              return (
                <TouchableOpacity
                  key={topic.key}
                  style={[
                    styles.topicCard,
                    { width: topicCardWidth },
                    !isFreeTopic && styles.topicCardLocked,
                  ]}
                  activeOpacity={0.82}
                  onPress={() => handleTopicPress(topic.key, isFreeTopic)}
                >
                  {/* Üst Görsel Alanı (Varsa İllüstrasyon, Yoksa Renkli İkon Banner) */}
                  <View
                    style={[
                      styles.topicBanner,
                      !topicImage && { backgroundColor: `${topic.color}16` },
                    ]}
                  >
                    {topicImage ? (
                      <Image
                        source={topicImage}
                        style={styles.topicBannerImage}
                        resizeMode="cover"
                      />
                    ) : (
                      <View
                        style={[
                          styles.topicIconBox,
                          { backgroundColor: `${topic.color}24` },
                        ]}
                      >
                        <Ionicons
                          name={iconName}
                          size={26}
                          color={topic.color}
                        />
                      </View>
                    )}

                    <View style={styles.topicBadgeFloating}>
                      {isFreeTopic ? (
                        <View style={styles.topicFreeTag}>
                          <Text style={styles.topicFreeTagText}>Ücretsiz</Text>
                        </View>
                      ) : (
                        <View style={styles.topicVipTag}>
                          <Ionicons
                            name="lock-closed"
                            size={10}
                            color="#FBBF24"
                          />
                          <Text style={styles.topicVipTagText}>VIP</Text>
                        </View>
                      )}
                    </View>
                  </View>

                  {/* Kart Alt İçeriği */}
                  <View style={styles.topicBody}>
                    <Text style={styles.topicTitle} numberOfLines={2}>
                      {topic.name}
                    </Text>

                    <Text style={styles.topicWeight} numberOfLines={1}>
                      Sınavda ~{topic.questionCountInExam} soru
                    </Text>

                    <View style={styles.topicFooter}>
                      <Text style={styles.topicCountText}>
                        {questionCount} Soru
                      </Text>
                      <View
                        style={[
                          styles.topicActionDot,
                          {
                            backgroundColor: isFreeTopic
                              ? `${topic.color}1C`
                              : colors.surfaceMuted,
                          },
                        ]}
                      >
                        <Ionicons
                          name={isFreeTopic ? 'arrow-forward' : 'lock-closed'}
                          size={12}
                          color={isFreeTopic ? topic.color : colors.textMuted}
                        />
                      </View>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </ScrollView>

      {/* Tüm Çıkmış Sınavlar Modalı */}
      <Modal
        visible={isAllExamsModalVisible}
        animationType="slide"
        onRequestClose={() => setIsAllExamsModalVisible(false)}
      >
        <SafeAreaView style={styles.modalContainer} edges={['left', 'right']}>
          <View
            style={[
              styles.modalHeader,
              { paddingTop: insets.top + spacing.md },
            ]}
          >
            <View style={styles.modalHeaderRow}>
              <Text style={styles.modalTitle}>Tüm Çıkmış Sınavlar</Text>
              <TouchableOpacity
                style={styles.modalCloseBtn}
                onPress={() => setIsAllExamsModalVisible(false)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Ionicons name="close" size={20} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            {/* Filtre Çipleri */}
            <View style={styles.filterRow}>
              {(
                [
                  { key: 'all', label: 'Tüm Dönemler' },
                  { key: 'free', label: 'Ücretsiz' },
                  { key: 'weapon', label: 'Silahlı Dahil' },
                ] as const
              ).map((tab) => (
                <TouchableOpacity
                  key={tab.key}
                  style={[
                    styles.filterChip,
                    filter === tab.key && styles.filterChipActive,
                  ]}
                  onPress={() => setFilter(tab.key)}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      filter === tab.key && styles.filterChipTextActive,
                    ]}
                  >
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <FlatList
            data={filteredExams}
            keyExtractor={(item) => item.id}
            renderItem={renderModalExamCard}
            contentContainerStyle={styles.modalListContent}
            showsVerticalScrollIndicator={false}
          />
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
};

const createStyles = (colors: ThemeColors, isDark: boolean) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scrollContent: {
      paddingTop: spacing.md,
      paddingBottom: spacing.xxl,
    },
    /* 1. Akıllı Çalışma Kartı */
    smartCard: {
      flexDirection: 'row',
      backgroundColor: colors.card,
      marginHorizontal: spacing.md,
      marginBottom: spacing.lg,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: 'hidden',
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: isDark ? 0.2 : 0.05,
      shadowRadius: 8,
      elevation: 2,
    },
    smartLeftCol: {
      width: 78,
      backgroundColor: colors.surfaceSubtle,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: spacing.md,
      borderRightWidth: 1,
      borderRightColor: colors.borderLight,
      gap: 6,
    },
    smartIconCircle: {
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: 'center',
      justifyContent: 'center',
    },
    smartMiniLabel: {
      fontSize: 10,
      fontWeight: '800',
      letterSpacing: 0.6,
      color: colors.textSecondary,
    },
    smartRightCol: {
      flex: 1,
      padding: spacing.md,
    },
    smartTitle: {
      fontSize: 15.5,
      fontWeight: '800',
      color: colors.textPrimary,
      marginBottom: 4,
    },
    smartDesc: {
      fontSize: 12.5,
      color: colors.textSecondary,
      lineHeight: 18,
      marginBottom: spacing.sm + 4,
    },
    smartButton: {
      backgroundColor: colors.primary,
      borderRadius: 10,
      paddingVertical: 10,
      paddingHorizontal: 14,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
    },
    smartButtonText: {
      color: '#FFFFFF',
      fontSize: 13,
      fontWeight: '700',
    },
    /* Bölüm Başlıkları */
    sectionBlock: {
      marginBottom: spacing.lg,
    },
    sectionHeaderRow: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.md,
      marginBottom: spacing.sm + 4,
    },
    sectionOverline: {
      fontSize: 11,
      fontWeight: '700',
      letterSpacing: 0.8,
      color: colors.textMuted,
      marginBottom: 2,
    },
    sectionTitleInline: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    sectionTitle: {
      fontSize: 19,
      fontWeight: '800',
      color: colors.textPrimary,
    },
    freePillSmall: {
      backgroundColor: colors.accent,
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 999,
    },
    freePillSmallText: {
      color: '#FFFFFF',
      fontSize: 10,
      fontWeight: '800',
      letterSpacing: 0.3,
    },
    seeAllButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 2,
      paddingVertical: 4,
    },
    seeAllText: {
      fontSize: 13,
      fontWeight: '700',
      color: colors.primary,
    },
    /* 2. Yatay Çıkmış Sınav Kartları */
    periodsRow: {
      paddingHorizontal: spacing.md,
      gap: 12,
    },
    periodCard: {
      width: 168,
      height: 158,
      borderRadius: 20,
      padding: 14,
      justifyContent: 'space-between',
      overflow: 'hidden',
      position: 'relative',
    },
    periodWatermark: {
      position: 'absolute',
      right: -8,
      top: 12,
      fontSize: 72,
      fontWeight: '900',
      letterSpacing: -3,
    },
    periodCardTop: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    periodFreeBadge: {
      backgroundColor: 'rgba(16, 185, 129, 0.9)',
      paddingHorizontal: 9,
      paddingVertical: 3,
      borderRadius: 8,
    },
    periodFreeBadgeText: {
      color: '#FFFFFF',
      fontSize: 11,
      fontWeight: '800',
    },
    periodVipBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: 'rgba(245, 158, 11, 0.28)',
      borderWidth: 1,
      borderColor: 'rgba(254, 243, 199, 0.45)',
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 8,
    },
    periodVipBadgeText: {
      color: '#FEF3C7',
      fontSize: 11,
      fontWeight: '800',
    },
    periodCardBottom: {
      gap: 2,
    },
    periodCardTitle: {
      fontSize: 18,
      fontWeight: '800',
      color: '#FFFFFF',
    },
    periodCardDate: {
      fontSize: 12,
      fontWeight: '500',
      color: 'rgba(255,255,255,0.78)',
      marginBottom: 6,
    },
    periodMetaChip: {
      alignSelf: 'flex-start',
      backgroundColor: 'rgba(255,255,255,0.16)',
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 7,
    },
    periodMetaChipText: {
      fontSize: 10.5,
      fontWeight: '700',
      color: '#FFFFFF',
    },
    /* 3. Konu Bazlı Çalışma Grid */
    topicSummaryBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: colors.surfaceMuted,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
    },
    topicSummaryText: {
      fontSize: 11.5,
      fontWeight: '700',
      color: colors.textSecondary,
    },
    topicGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      paddingHorizontal: spacing.md,
      gap: 12,
    },
    topicCard: {
      backgroundColor: colors.card,
      borderRadius: 16,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: colors.border,
      justifyContent: 'space-between',
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: isDark ? 0.2 : 0.06,
      shadowRadius: 6,
      elevation: 2,
    },
    topicCardLocked: {
      opacity: 0.94,
    },
    topicBanner: {
      width: '100%',
      height: 110,
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
      overflow: 'hidden',
    },
    topicBannerImage: {
      width: '100%',
      height: '100%',
    },
    topicBadgeFloating: {
      position: 'absolute',
      top: 8,
      right: 8,
    },
    topicBody: {
      padding: 12,
      flex: 1,
      justifyContent: 'space-between',
    },
    topicIconBox: {
      width: 50,
      height: 50,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
    },
    topicFreeTag: {
      backgroundColor: 'rgba(16, 185, 129, 0.94)',
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 8,
    },
    topicFreeTagText: {
      fontSize: 10.5,
      fontWeight: '800',
      color: '#FFFFFF',
    },
    topicVipTag: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 3,
      backgroundColor: 'rgba(15, 23, 42, 0.82)',
      paddingHorizontal: 7,
      paddingVertical: 3,
      borderRadius: 8,
    },
    topicVipTagText: {
      fontSize: 10.5,
      fontWeight: '800',
      color: '#FBBF24',
    },
    topicTitle: {
      fontSize: 14,
      fontWeight: '800',
      color: colors.textPrimary,
      lineHeight: 19,
      minHeight: 38,
      marginBottom: 4,
    },
    topicWeight: {
      fontSize: 11.5,
      color: colors.textSecondary,
      marginBottom: 10,
    },
    topicFooter: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingTop: 8,
      borderTopWidth: 1,
      borderTopColor: colors.borderLight,
    },
    topicCountText: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.textSecondary,
    },
    topicActionDot: {
      width: 24,
      height: 24,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    /* Tüm Dönemler Modalı */
    modalContainer: {
      flex: 1,
      backgroundColor: colors.background,
    },
    modalHeader: {
      backgroundColor: colors.card,
      paddingHorizontal: spacing.md,
      paddingBottom: spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    modalHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: spacing.sm + 4,
    },
    modalTitle: {
      fontSize: 20,
      fontWeight: '800',
      color: colors.textPrimary,
    },
    modalCloseBtn: {
      width: 34,
      height: 34,
      borderRadius: 17,
      backgroundColor: colors.surfaceMuted,
      alignItems: 'center',
      justifyContent: 'center',
    },
    filterRow: {
      flexDirection: 'row',
      gap: spacing.sm,
    },
    filterChip: {
      paddingVertical: 7,
      paddingHorizontal: 14,
      borderRadius: 20,
      backgroundColor: colors.surfaceMuted,
      borderWidth: 1,
      borderColor: colors.border,
    },
    filterChipActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    filterChipText: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.textSecondary,
    },
    filterChipTextActive: {
      color: '#FFFFFF',
    },
    modalListContent: {
      padding: spacing.md,
      paddingBottom: spacing.xxl,
    },
    modalExamCard: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: spacing.md,
      marginBottom: spacing.md,
      borderWidth: 1,
      borderColor: colors.border,
    },
    modalPremiumCard: {
      borderStyle: 'dashed',
      opacity: 0.92,
    },
    modalCardHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: spacing.sm,
    },
    periodBadge: {
      backgroundColor: colors.surfaceHighlight,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 8,
    },
    periodNumber: {
      fontSize: 12,
      fontWeight: '800',
      color: colors.primary,
    },
    freeTag: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: colors.successSurface,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 8,
    },
    freeTagText: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.accent,
    },
    premiumTag: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: colors.secondaryLight,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 8,
    },
    premiumTagText: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.gold,
    },
    modalExamTitle: {
      fontSize: 17,
      fontWeight: '700',
      color: colors.textPrimary,
      marginBottom: 4,
    },
    modalExamDesc: {
      fontSize: 13,
      color: colors.textSecondary,
      lineHeight: 19,
      marginBottom: spacing.md,
    },
    modalCardFooter: {
      flexDirection: 'row',
      borderTopWidth: 1,
      borderTopColor: colors.borderLight,
      paddingTop: spacing.sm + 2,
      gap: spacing.md,
    },
    modalMetaText: {
      fontSize: 12,
      color: colors.textSecondary,
      fontWeight: '600',
    },
  });
