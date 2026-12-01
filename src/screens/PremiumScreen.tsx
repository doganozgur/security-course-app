import React, { useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { spacing, ThemeColors } from '../theme/colors';
import { useTheme } from '../context/ThemeContext';
import { useDialog } from '../context/DialogContext';
import { usePremium } from '../context/PremiumContext';
import { StorageService } from '../utils/storage';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CAROUSEL_CARD_WIDTH = Math.min(SCREEN_WIDTH - 64, 300);

interface PremiumScreenProps {
  navigation: any;
  route?: any;
}

const PREMIUM_FEATURES = [
  {
    icon: 'library-outline' as const,
    color: '#10B981',
    bgLight: '#ECFDF5',
    bgDark: 'rgba(16, 185, 129, 0.16)',
    title: '100+ Dönem Çıkmış Soru Arşivi',
    desc: 'Geçmiş tüm EGM dönemleri ve gelecek sınav güncellemelerine sınırsız erişim',
  },
  {
    icon: 'book-outline' as const,
    color: '#3B82F6',
    bgLight: '#EFF6FF',
    bgDark: 'rgba(59, 130, 246, 0.16)',
    title: '11 Ders & 51 Bölüm Konu Kitabı',
    desc: '5188 Sayılı Kanun, Silah Bilgisi, KAAN ve tüm müfredat özetleri cebinde',
  },
  {
    icon: 'bulb-outline' as const,
    color: '#F59E0B',
    bgLight: '#FFFBEB',
    bgDark: 'rgba(245, 158, 11, 0.16)',
    title: 'Detaylı Kanun Çözümleri & İpuçları',
    desc: 'Her sorunun neden doğru veya yanlış olduğunu madde referansıyla öğren',
  },
  {
    icon: 'stats-chart-outline' as const,
    color: '#8B5CF6',
    bgLight: '#F5F3FF',
    bgDark: 'rgba(139, 92, 246, 0.16)',
    title: 'Akıllı Hata Defteri & Haftalık Analiz',
    desc: 'Yanlış yaptığın soruları tekrar çöz, eksik konularını grafikle takip et',
  },
  {
    icon: 'infinite-outline' as const,
    color: '#EC4899',
    bgLight: '#FDF2F8',
    bgDark: 'rgba(236, 72, 153, 0.16)',
    title: 'Tek Seferlik Ödeme — Ömür Boyu Erişim',
    desc: 'Aylık abonelik veya gizli yenileme yok; bir kez al, süresiz ve reklamsız çalış',
  },
];

const COMPARISON_ROWS = [
  { label: 'En güncel dönem deneme sınavı', free: true, vip: true },
  { label: 'Son 10 yılın tüm çıkmış sınavları', free: false, vip: true },
  { label: 'Detaylı kanun maddeli açıklamalar', free: false, vip: true },
  { label: '11 ders & 51 bölüm tam konu kitabı', free: false, vip: true },
  { label: 'Reklamsız kesintisiz çalışma', free: false, vip: true },
  { label: 'Ömür boyu tek ödeme (abonelik yok)', free: false, vip: true },
];

export const PremiumScreen: React.FC<PremiumScreenProps> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const { showDialog } = useDialog();
  const {
    isVip,
    isPurchasing,
    isRestoring,
    isMockMode,
    priceLabel,
    purchaseVip,
    restorePurchases,
  } = usePremium();
  const styles = useMemo(() => createStyles(colors, isDark), [colors, isDark]);

  // Ekran herhangi bir şekilde (geri tuşu, kaydırma veya X) kapatıldığında bekleme süresini yenile
  useEffect(() => {
    return () => {
      StorageService.markPremiumPromptShown(false);
    };
  }, []);

  const handleClose = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate('MainTabs', { screen: 'HomeTab' });
    }
  };

  const handlePurchase = async () => {
    const result = await purchaseVip();
    if (result.cancelled) {
      return;
    }

    if (result.success && result.isVip) {
      showDialog({
        icon: <MaterialCommunityIcons name="crown" size={26} color={colors.secondary} />,
        tone: 'success',
        title: 'Ömür Boyu VIP Aktif!',
        message: isMockMode
          ? 'Test modu üzerinden VIP üyeliğiniz aktifleştirildi. Tüm çıkmış sınavlar, konular ve eğitim modülleri artık açık!'
          : 'Tebrikler! Ömür boyu VIP erişiminiz açıldı. Tüm çıkmış sınavlar, konular ve eğitim modülleri artık sınırsız kullanılabilir.',
        actions: [
          {
            label: 'Çalışmaya Başla',
            variant: 'primary',
            onPress: handleClose,
          },
        ],
      });
      return;
    }

    showDialog({
      icon: <Ionicons name="alert-circle" size={26} color={colors.danger} />,
      tone: 'danger',
      title: 'Satın Alma Tamamlanamadı',
      message:
        result.errorMessage ||
        'Ödeme işlemi tamamlanamadı. Lütfen daha sonra tekrar deneyin.',
      actions: [{ label: 'Tamam', variant: 'primary' }],
    });
  };

  const handleRestore = async () => {
    const result = await restorePurchases();
    if (result.success && result.isVip) {
      showDialog({
        icon: <Ionicons name="checkmark-circle" size={26} color={colors.accent} />,
        tone: 'success',
        title: 'VIP Erişimi Geri Yüklendi',
        message:
          'Daha önce aldığınız Ömür Boyu VIP üyeliğiniz başarıyla doğrulandı ve aktifleştirildi.',
        actions: [
          {
            label: 'Devam Et',
            variant: 'primary',
            onPress: handleClose,
          },
        ],
      });
      return;
    }

    if (result.success && !result.isVip) {
      showDialog({
        icon: <Ionicons name="information-circle" size={26} color={colors.primary} />,
        tone: 'info',
        title: 'Satın Alma Bulunamadı',
        message:
          'Bu mağaza hesabına bağlı aktif bir VIP satın alımı bulunamadı.',
        actions: [{ label: 'Tamam', variant: 'primary' }],
      });
      return;
    }

    showDialog({
      icon: <Ionicons name="alert-circle" size={26} color={colors.danger} />,
      tone: 'danger',
      title: 'Geri Yükleme Başarısız',
      message:
        result.errorMessage ||
        'Satın alımlar kontrol edilirken bir sorun oluştu.',
      actions: [{ label: 'Tamam', variant: 'primary' }],
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      {/* Üst Kapatma Çubuğu */}
      <View style={[styles.topBar, { paddingTop: insets.top + spacing.sm }]}>
        <View style={styles.topBadge}>
          <Ionicons name="sparkles" size={13} color={colors.secondary} />
          <Text style={styles.topBadgeText}>PREMIUM AYRICALIKLARI</Text>
        </View>

        <TouchableOpacity
          style={styles.closeButton}
          onPress={handleClose}
          activeOpacity={0.75}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          accessibilityRole="button"
          accessibilityLabel="Kapat"
        >
          <Ionicons name="close" size={20} color={colors.textPrimary} />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Görsel Kompozisyonu */}
        <View style={styles.heroVisual}>
          <View style={[styles.heroSidePill, styles.heroSideLeft]}>
            <Ionicons name="document-text" size={24} color={colors.secondary} />
          </View>

          <View style={styles.heroCenterCircle}>
            <View style={styles.heroInnerCircle}>
              <Ionicons name="shield-checkmark" size={44} color="#FFFFFF" />
            </View>
            <View style={styles.heroCrownBadge}>
              <MaterialCommunityIcons name="crown" size={18} color={colors.gold} />
            </View>
          </View>

          <View style={[styles.heroSidePill, styles.heroSideRight]}>
            <Ionicons name="ribbon" size={24} color={colors.accent} />
          </View>
        </View>

        {/* Ana Başlık */}
        <Text style={styles.heroTitle}>
          Tek Ödeme ile Sınavı İlk Seferde Kazan!
        </Text>

        <View style={styles.lifetimeHighlightPill}>
          <Ionicons name="infinite" size={16} color={colors.accent} />
          <Text style={styles.lifetimeHighlightText}>
            Aylık abonelik yok •{' '}
            <Text style={styles.lifetimeHighlightStrong}>Ömür Boyu Erişim</Text>
          </Text>
        </View>

        {/* Özellik Listesi */}
        <View style={styles.featureList}>
          {PREMIUM_FEATURES.map((item) => (
            <View key={item.title} style={styles.featureRow}>
              <View
                style={[
                  styles.featureIconBox,
                  { backgroundColor: isDark ? item.bgDark : item.bgLight },
                ]}
              >
                <Ionicons name={item.icon} size={20} color={item.color} />
              </View>
              <View style={styles.featureTextWrap}>
                <Text style={styles.featureTitle}>{item.title}</Text>
                <Text style={styles.featureDesc}>{item.desc}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* 2'li Öne Çıkan Bilgi Kartları */}
        <View style={styles.statRow}>
          <View style={[styles.statCard, styles.statCardAccent]}>
            <Text style={[styles.statValue, { color: colors.accent }]}>
              ∞ Ömür Boyu
            </Text>
            <Text style={styles.statLabel}>Tek seferlik lisans, ek ücret yok</Text>
          </View>
          <View style={[styles.statCard, styles.statCardPrimary]}>
            <Text style={[styles.statValue, { color: colors.primary }]}>
              11 Ders • 51 Bölüm
            </Text>
            <Text style={styles.statLabel}>Güncel ÖGG müfredatı & arşiv</Text>
          </View>
        </View>

        {/* Yatay Önizleme Kartları */}
        <Text style={styles.sectionTitle}>Premium ile Neler Açılır?</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.carouselContent}
          decelerationRate="fast"
          snapToInterval={CAROUSEL_CARD_WIDTH + spacing.sm + 4}
        >
          {/* Kart 1: Çıkmış Sınav Arşivi */}
          <View style={styles.previewCard}>
            <View style={styles.previewHeader}>
              <Ionicons name="school-outline" size={18} color={colors.accent} />
              <Text style={[styles.previewTitle, { color: colors.accent }]}>
                Tüm Çıkmış Sınavlar
              </Text>
            </View>
            <Text style={styles.previewDesc}>
              Son 10 yılın resmi EGM sorularını gerçek sınav veya anında çözümlü pratik modunda çöz.
            </Text>
            <View style={styles.miniMockBox}>
              <View style={styles.miniRow}>
                <View style={[styles.miniDot, { backgroundColor: colors.accent }]} />
                <Text style={styles.miniRowText}>105. Dönem Temel + Silah</Text>
                <Text style={styles.miniTagFree}>Açık</Text>
              </View>
              <View style={styles.miniRow}>
                <View style={[styles.miniDot, { backgroundColor: colors.secondary }]} />
                <Text style={styles.miniRowText}>104. Dönem Arşiv + Çözüm</Text>
                <Text style={styles.miniTagVip}>VIP</Text>
              </View>
              <View style={styles.miniRow}>
                <View style={[styles.miniDot, { backgroundColor: colors.secondary }]} />
                <Text style={styles.miniRowText}>103.–100. Dönem Tam Paket</Text>
                <Text style={styles.miniTagVip}>VIP</Text>
              </View>
            </View>
          </View>

          {/* Kart 2: Akıllı Hata Defteri */}
          <View style={styles.previewCard}>
            <View style={styles.previewHeader}>
              <Ionicons name="analytics-outline" size={18} color={colors.primary} />
              <Text style={[styles.previewTitle, { color: colors.primary }]}>
                Hata Defteri & Analiz
              </Text>
            </View>
            <Text style={styles.previewDesc}>
              Yanlış yaptığın sorular otomatik toplanır; zayıf olduğun dersleri tek ekranda gör.
            </Text>
            <View style={styles.miniMockBox}>
              <View style={styles.miniBarRow}>
                <Text style={styles.miniBarLabel}>5188 Kanun</Text>
                <View style={styles.miniBarTrack}>
                  <View style={[styles.miniBarFill, { width: '88%', backgroundColor: colors.accent }]} />
                </View>
                <Text style={styles.miniBarVal}>%88</Text>
              </View>
              <View style={styles.miniBarRow}>
                <Text style={styles.miniBarLabel}>Silah Bilgisi</Text>
                <View style={styles.miniBarTrack}>
                  <View style={[styles.miniBarFill, { width: '74%', backgroundColor: colors.primary }]} />
                </View>
                <Text style={styles.miniBarVal}>%74</Text>
              </View>
              <View style={styles.miniBarRow}>
                <Text style={styles.miniBarLabel}>İlkyardım</Text>
                <View style={styles.miniBarTrack}>
                  <View style={[styles.miniBarFill, { width: '92%', backgroundColor: colors.accent }]} />
                </View>
                <Text style={styles.miniBarVal}>%92</Text>
              </View>
            </View>
          </View>

          {/* Kart 3: Uygulamalı Oyunlar & Konu Kitabı */}
          <View style={styles.previewCard}>
            <View style={styles.previewHeader}>
              <Ionicons name="game-controller-outline" size={18} color={colors.secondary} />
              <Text style={[styles.previewTitle, { color: colors.gold }]}>
                X-Ray & Bilgi Düellosu
              </Text>
            </View>
            <Text style={styles.previewDesc}>
              X-Ray bagaj kontrolü, rakip düellosu ve mola oyunuyla sıkılmadan kalıcı öğren.
            </Text>
            <View style={styles.miniMockBox}>
              <View style={styles.miniChipRow}>
                <View style={[styles.miniChip, { flexDirection: 'row', alignItems: 'center', gap: 5 }]}>
                  <Ionicons name="scan" size={13} color={colors.primary} />
                  <Text style={styles.miniChipText}>X-Ray Kontrol</Text>
                </View>
                <View style={[styles.miniChip, { flexDirection: 'row', alignItems: 'center', gap: 5 }]}>
                  <Ionicons name="flash" size={13} color={colors.secondary} />
                  <Text style={styles.miniChipText}>Düello</Text>
                </View>
              </View>
              <View style={styles.miniChipRow}>
                <View style={[styles.miniChip, { flexDirection: 'row', alignItems: 'center', gap: 5 }]}>
                  <Ionicons name="color-palette" size={13} color={colors.accent} />
                  <Text style={styles.miniChipText}>Mola Oyunu</Text>
                </View>
                <View style={[styles.miniChip, { flexDirection: 'row', alignItems: 'center', gap: 5 }]}>
                  <Ionicons name="book" size={13} color={colors.primary} />
                  <Text style={styles.miniChipText}>51 Bölüm</Text>
                </View>
              </View>
            </View>
          </View>
        </ScrollView>

        {/* Ücretsiz vs VIP Karşılaştırma */}
        <Text style={styles.sectionTitle}>Ücretsiz vs. Ömür Boyu VIP</Text>
        <View style={styles.compareCard}>
          <View style={styles.compareHeaderRow}>
            <Text style={[styles.compareColFeature, styles.compareHeaderText]}>Özellik</Text>
            <Text style={[styles.compareHeaderBadge, styles.compareHeaderText]}>Ücretsiz</Text>
            <Text style={[styles.compareHeaderBadge, styles.compareHeaderVip]}>VIP</Text>
          </View>
          {COMPARISON_ROWS.map((row, idx) => (
            <View
              key={row.label}
              style={[
                styles.compareRow,
                idx === COMPARISON_ROWS.length - 1 && styles.compareRowLast,
              ]}
            >
              <Text style={styles.compareColFeature}>{row.label}</Text>
              <View style={styles.compareColBadge}>
                <Ionicons
                  name={row.free ? 'checkmark-circle' : 'remove-circle-outline'}
                  size={18}
                  color={row.free ? colors.accent : colors.textMuted}
                />
              </View>
              <View style={styles.compareColBadge}>
                <Ionicons name="checkmark-circle" size={18} color={colors.secondary} />
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Sabit Alt Satın Alma Çubuğu */}
      <View
        style={[
          styles.stickyFooter,
          { paddingBottom: Math.max(insets.bottom, spacing.md) },
        ]}
      >
        {isVip ? (
          <>
            <View style={styles.activeVipBanner}>
              <Ionicons name="checkmark-circle" size={20} color={colors.accent} />
              <Text style={styles.activeVipText}>
                Ömür Boyu VIP Üyeliğiniz Aktif
              </Text>
            </View>
            <TouchableOpacity
              style={[styles.ctaButton, { backgroundColor: colors.accent }]}
              activeOpacity={0.85}
              onPress={handleClose}
            >
              <Text style={styles.ctaButtonText}>ÇALIŞMAYA DEVAM ET</Text>
              <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </>
        ) : (
          <>
            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>
                Tek Seferlik Ödeme • Ömür Boyu Erişim
              </Text>
              <Text style={styles.priceValue}>{priceLabel}</Text>
            </View>

            <TouchableOpacity
              style={[
                styles.ctaButton,
                (isPurchasing || isRestoring) && styles.ctaButtonDisabled,
              ]}
              activeOpacity={0.85}
              disabled={isPurchasing || isRestoring}
              onPress={handlePurchase}
            >
              {isPurchasing ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <Text style={styles.ctaButtonText}>ÖMÜR BOYU VIP’E GEÇ</Text>
                  <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
                </>
              )}
            </TouchableOpacity>

            <View style={styles.footerLinks}>
              <TouchableOpacity
                onPress={handleRestore}
                disabled={isPurchasing || isRestoring}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Text style={styles.footerLinkText}>
                  {isRestoring ? 'Kontrol ediliyor...' : 'Satın Alımı Geri Yükle'}
                </Text>
              </TouchableOpacity>
              <Text style={styles.footerDot}>•</Text>
              <TouchableOpacity
                onPress={handleClose}
                disabled={isPurchasing || isRestoring}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Text style={styles.footerLinkText}>Şimdi Değil</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </View>
    </SafeAreaView>
  );
};

const createStyles = (colors: ThemeColors, isDark: boolean) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.md,
      paddingBottom: spacing.sm,
      backgroundColor: colors.background,
    },
    topBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: colors.secondaryLight,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 999,
    },
    topBadgeText: {
      fontSize: 11,
      fontWeight: '800',
      letterSpacing: 0.4,
      color: colors.gold,
    },
    closeButton: {
      width: 34,
      height: 34,
      borderRadius: 17,
      backgroundColor: colors.surfaceMuted,
      alignItems: 'center',
      justifyContent: 'center',
    },
    scrollContent: {
      paddingHorizontal: spacing.md,
      paddingBottom: spacing.xl,
    },
    heroVisual: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.md,
      marginTop: spacing.xs,
      marginBottom: spacing.md,
    },
    heroSidePill: {
      width: 52,
      height: 52,
      borderRadius: 16,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    heroSideLeft: {
      transform: [{ rotate: '-8deg' }],
    },
    heroSideRight: {
      transform: [{ rotate: '8deg' }],
    },
    heroCenterCircle: {
      width: 86,
      height: 86,
      borderRadius: 43,
      backgroundColor: isDark ? 'rgba(59, 130, 246, 0.2)' : '#DBEAFE',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
    },
    heroInnerCircle: {
      width: 68,
      height: 68,
      borderRadius: 34,
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    heroCrownBadge: {
      position: 'absolute',
      top: -4,
      right: -2,
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: colors.secondary,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 2,
      borderColor: colors.background,
    },
    heroCrownEmoji: {
      fontSize: 13,
    },
    heroTitle: {
      fontSize: 25,
      fontWeight: '800',
      color: colors.textPrimary,
      textAlign: 'center',
      lineHeight: 32,
      marginBottom: spacing.sm,
    },
    lifetimeHighlightPill: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      alignSelf: 'center',
      gap: 6,
      backgroundColor: colors.successSurface,
      paddingHorizontal: 14,
      paddingVertical: 7,
      borderRadius: 999,
      marginBottom: spacing.lg,
    },
    lifetimeHighlightText: {
      fontSize: 13,
      color: colors.textPrimary,
      fontWeight: '600',
    },
    lifetimeHighlightStrong: {
      color: colors.accent,
      fontWeight: '800',
    },
    featureList: {
      gap: 12,
      marginBottom: spacing.lg,
    },
    featureRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 12,
    },
    featureIconBox: {
      width: 40,
      height: 40,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 1,
    },
    featureTextWrap: {
      flex: 1,
    },
    featureTitle: {
      fontSize: 14.5,
      fontWeight: '700',
      color: colors.textPrimary,
      marginBottom: 2,
    },
    featureDesc: {
      fontSize: 12.5,
      color: colors.textSecondary,
      lineHeight: 18,
    },
    statRow: {
      flexDirection: 'row',
      gap: spacing.sm + 2,
      marginBottom: spacing.lg,
    },
    statCard: {
      flex: 1,
      borderRadius: 16,
      padding: spacing.md,
      alignItems: 'center',
      borderWidth: 1,
    },
    statCardAccent: {
      backgroundColor: colors.successSurface,
      borderColor: isDark ? 'rgba(16, 185, 129, 0.3)' : '#A7F3D0',
    },
    statCardPrimary: {
      backgroundColor: colors.surfaceHighlight,
      borderColor: isDark ? 'rgba(59, 130, 246, 0.3)' : '#BFDBFE',
    },
    statValue: {
      fontSize: 16,
      fontWeight: '800',
      marginBottom: 4,
      textAlign: 'center',
    },
    statLabel: {
      fontSize: 11.5,
      color: colors.textSecondary,
      textAlign: 'center',
      lineHeight: 16,
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: '800',
      color: colors.textPrimary,
      marginBottom: spacing.sm + 2,
    },
    carouselContent: {
      gap: spacing.sm + 4,
      paddingRight: spacing.md,
      marginBottom: spacing.lg,
    },
    previewCard: {
      width: CAROUSEL_CARD_WIDTH,
      backgroundColor: colors.card,
      borderRadius: 18,
      padding: spacing.md,
      borderWidth: 1,
      borderColor: colors.border,
    },
    previewHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginBottom: 6,
    },
    previewTitle: {
      fontSize: 15,
      fontWeight: '800',
    },
    previewDesc: {
      fontSize: 12.5,
      color: colors.textSecondary,
      lineHeight: 18,
      marginBottom: spacing.sm + 4,
    },
    miniMockBox: {
      backgroundColor: colors.surfaceSubtle,
      borderRadius: 12,
      padding: 10,
      gap: 8,
      borderWidth: 1,
      borderColor: colors.borderLight,
    },
    miniRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    miniDot: {
      width: 7,
      height: 7,
      borderRadius: 4,
    },
    miniRowText: {
      flex: 1,
      fontSize: 12,
      fontWeight: '600',
      color: colors.textPrimary,
    },
    miniTagFree: {
      fontSize: 10,
      fontWeight: '700',
      color: colors.accent,
      backgroundColor: colors.successSurface,
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: 6,
      overflow: 'hidden',
    },
    miniTagVip: {
      fontSize: 10,
      fontWeight: '700',
      color: colors.gold,
      backgroundColor: colors.secondaryLight,
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: 6,
      overflow: 'hidden',
    },
    miniBarRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    miniBarLabel: {
      width: 72,
      fontSize: 11,
      fontWeight: '600',
      color: colors.textSecondary,
    },
    miniBarTrack: {
      flex: 1,
      height: 7,
      borderRadius: 4,
      backgroundColor: colors.border,
      overflow: 'hidden',
    },
    miniBarFill: {
      height: '100%',
      borderRadius: 4,
    },
    miniBarVal: {
      width: 30,
      fontSize: 11,
      fontWeight: '700',
      color: colors.textPrimary,
      textAlign: 'right',
    },
    miniChipRow: {
      flexDirection: 'row',
      gap: 8,
    },
    miniChip: {
      flex: 1,
      backgroundColor: colors.card,
      borderRadius: 8,
      paddingVertical: 7,
      paddingHorizontal: 8,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: colors.border,
    },
    miniChipText: {
      fontSize: 11.5,
      fontWeight: '700',
      color: colors.textPrimary,
    },
    compareCard: {
      backgroundColor: colors.card,
      borderRadius: 16,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderWidth: 1,
      borderColor: colors.border,
    },
    compareHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 8,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    compareHeaderText: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.textSecondary,
    },
    compareHeaderVip: {
      fontSize: 12,
      fontWeight: '800',
      color: colors.gold,
    },
    compareRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 10,
      borderBottomWidth: 1,
      borderBottomColor: colors.borderLight,
    },
    compareRowLast: {
      borderBottomWidth: 0,
    },
    compareColFeature: {
      flex: 1,
      fontSize: 12.5,
      color: colors.textPrimary,
      fontWeight: '500',
      paddingRight: 8,
    },
    compareColBadge: {
      width: 58,
      alignItems: 'center',
    },
    compareHeaderBadge: {
      width: 58,
      textAlign: 'center',
    },
    stickyFooter: {
      backgroundColor: colors.card,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      paddingHorizontal: spacing.md,
      paddingTop: spacing.sm + 4,
    },
    priceRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: spacing.sm,
    },
    priceLabel: {
      fontSize: 12.5,
      fontWeight: '600',
      color: colors.textSecondary,
    },
    priceValue: {
      fontSize: 17,
      fontWeight: '800',
      color: colors.textPrimary,
    },
    ctaButton: {
      backgroundColor: colors.primary,
      borderRadius: 14,
      paddingVertical: 15,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
    },
    ctaButtonDisabled: {
      opacity: 0.7,
    },
    activeVipBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      backgroundColor: colors.successSurface,
      borderRadius: 10,
      paddingVertical: 8,
      paddingHorizontal: 12,
      marginBottom: spacing.sm,
    },
    activeVipText: {
      fontSize: 13,
      fontWeight: '700',
      color: colors.accent,
    },
    ctaButtonText: {
      color: '#FFFFFF',
      fontSize: 15,
      fontWeight: '800',
      letterSpacing: 0.4,
    },
    footerLinks: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
      marginTop: spacing.sm + 2,
    },
    footerLinkText: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.textSecondary,
    },
    footerDot: {
      fontSize: 12,
      color: colors.textMuted,
    },
  });
