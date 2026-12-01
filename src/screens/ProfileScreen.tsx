import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { spacing, ThemeColors } from '../theme/colors';
import { useTheme } from '../context/ThemeContext';
import { useDialog } from '../context/DialogContext';
import { EXAM_TRACK_LABELS, useUser } from '../context/UserContext';
import { usePremium } from '../context/PremiumContext';
import { ExamTrack } from '../types';
import { StorageService, UserStatistics } from '../utils/storage';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { ScreenHeader } from '../components/ScreenHeader';
import { ThemeToggleSwitch } from '../components/ThemeToggleSwitch';

interface ProfileScreenProps {
  navigation?: any;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({ navigation }) => {
  const { colors, isDark } = useTheme();
  const { showDialog } = useDialog();
  const { preferences, updateExamType, updateDailyGoal, resetUserState } = useUser();
  const {
    isVip,
    isRestoring,
    isMockMode,
    priceLabel,
    restorePurchases,
    resetMockVip,
  } = usePremium();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [stats, setStats] = useState<UserStatistics>({
    totalSolvedQuestions: 0,
    totalCorrect: 0,
    totalWrong: 0,
    completedExamsCount: 0,
    streakDays: 1,
    lastStudyDate: '',
  });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    const data = await StorageService.getUserStats();
    setStats(data);
  };

  const handleUpgradeVIP = () => {
    navigation?.navigate('Premium', { source: 'profile' });
  };

  const handleRestorePurchases = async () => {
    const result = await restorePurchases();
    if (result.success && result.isVip) {
      showDialog({
        icon: <Ionicons name="checkmark-circle" size={26} color={colors.accent} />,
        tone: 'success',
        title: 'VIP Erişimi Geri Yüklendi',
        message: 'Ömür Boyu VIP üyeliğiniz doğrulandı ve aktifleştirildi.',
      });
      return;
    }
    if (result.success && !result.isVip) {
      showDialog({
        icon: <Ionicons name="information-circle" size={26} color={colors.primary} />,
        tone: 'info',
        title: 'Satın Alma Bulunamadı',
        message: 'Bu mağaza hesabına bağlı aktif bir VIP satın alımı bulunamadı.',
      });
      return;
    }
    showDialog({
      icon: <Ionicons name="alert-circle" size={26} color={colors.danger} />,
      tone: 'danger',
      title: 'Geri Yükleme Başarısız',
      message: result.errorMessage || 'Satın alımlar kontrol edilirken bir hata oluştu.',
    });
  };

  const handleClearData = () => {
    showDialog({
      icon: <Ionicons name="trash-outline" size={26} color={colors.danger} />,
      tone: 'danger',
      title: 'Verileri Sıfırla / Hesap Silme',
      message:
        'Tüm çözülen sınav kayıtlarınız, hata defteriniz ve istatistikleriniz cihazdan kalıcı olarak silinecektir. Bu işlem geri alınamaz.',
      actions: [
        { label: 'İptal', variant: 'cancel' },
        {
          label: 'Tümünü Sil',
          variant: 'destructive',
          onPress: async () => {
            await StorageService.clearAll();
            await resetMockVip();
            resetUserState();
            await loadStats();
            showDialog({
              icon: <Ionicons name="checkmark-circle" size={26} color={colors.accent} />,
              tone: 'success',
              title: 'Başarılı',
              message: 'Tüm yerel verileriniz başarıyla temizlendi.',
            });
          },
        },
      ],
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <ScreenHeader
        title="Profil & Ayarlar"
        onBack={() => navigation?.navigate('HomeTab')}
      />

      <ScrollView contentContainerStyle={styles.scrollArea} showsVerticalScrollIndicator={false}>
        {/* VIP Premium Banner */}
        <TouchableOpacity
          style={styles.vipBanner}
          activeOpacity={0.85}
          onPress={handleUpgradeVIP}
        >
          <View style={styles.vipHeader}>
            <View style={styles.vipTag}>
              <MaterialCommunityIcons name="crown" size={13} color={colors.secondary} />
              <Text style={styles.vipTagText}>
                {isVip ? 'ÖMÜR BOYU VIP AKTİF' : 'ÖMÜR BOYU VIP ERİŞİM'}
              </Text>
            </View>
            <Text style={styles.vipBadge}>{isVip ? 'AKTİF' : 'VIP'}</Text>
          </View>
          <Text style={styles.vipTitle}>
            {isVip
              ? 'Tüm Çıkmış Sorular ve Eğitimler Açık'
              : 'Tüm Çıkmış Sorulara Ömür Boyu Erişin'}
          </Text>
          <Text style={styles.vipSubtitle}>
            {isVip
              ? 'Ömür boyu VIP erişiminiz aktif. Tüm dönem sınavlarını, konu kategorilerini ve eğitim modüllerini reklamsız ve sınırsız çözebilirsiniz.'
              : 'En güncel dönem herkes için ücretsizdir. Tek seferlik ödeme ile geçmiş ve gelecek tüm dönemlerin sorularına, detaylı çözümlere ömür boyu sınırsız erişin.'}
          </Text>
          {!isVip && (
            <View style={styles.vipButton}>
              <Text style={styles.vipButtonText}>
                Ömür Boyu VIP İncele ({priceLabel})
              </Text>
            </View>
          )}
        </TouchableOpacity>

        {/* İstatistikler */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Eğitim Karnem</Text>
        </View>

        <View style={styles.statsCard}>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Tamamlanan Deneme Sınavı</Text>
            <Text style={styles.statValue}>{stats.completedExamsCount}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Toplam Çözülen Soru</Text>
            <Text style={styles.statValue}>{stats.totalSolvedQuestions}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Toplam Doğru Cevap</Text>
            <Text style={[styles.statValue, { color: colors.accent }]}>{stats.totalCorrect}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Toplam Yanlış Cevap</Text>
            <Text style={[styles.statValue, { color: colors.danger }]}>{stats.totalWrong}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Çalışma Serisi (Streak)</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Ionicons name="flame" size={15} color={colors.secondary} />
              <Text style={[styles.statValue, { color: colors.secondary }]}>
                {stats.streakDays} Gün
              </Text>
            </View>
          </View>
        </View>

        {/* Sınav Tercihleri */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Sınav Tercihlerim</Text>
        </View>

        <View style={styles.menuCard}>
          <View style={styles.prefBlock}>
            <Text style={styles.prefLabel}>Sınav Türü</Text>
            <View style={styles.pillRow}>
              {(['silahli', 'silahsiz', 'yenileme'] as ExamTrack[]).map((track) => {
                const active = preferences.examType === track;
                return (
                  <TouchableOpacity
                    key={track}
                    style={[styles.prefPill, active && styles.prefPillActive]}
                    onPress={() => updateExamType(track)}
                  >
                    <Text style={[styles.prefPillText, active && styles.prefPillTextActive]}>
                      {EXAM_TRACK_LABELS[track]}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.prefBlock}>
            <Text style={styles.prefLabel}>Günlük Soru Hedefi</Text>
            <View style={styles.pillRow}>
              {[10, 20, 30].map((goal) => {
                const active = preferences.dailyGoal === goal;
                return (
                  <TouchableOpacity
                    key={goal}
                    style={[styles.prefPill, active && styles.prefPillActive]}
                    onPress={() => updateDailyGoal(goal)}
                  >
                    <Text style={[styles.prefPillText, active && styles.prefPillTextActive]}>
                      {goal} Soru
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>

        {/* Görünüm Ayarları */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Görünüm</Text>
        </View>

        <View style={styles.menuCard}>
          <View style={styles.menuItem}>
            <Text style={styles.menuItemText}>
              {isDark ? 'Karanlık Mod (Açık)' : 'Karanlık Mod (Kapalı)'}
            </Text>
            <ThemeToggleSwitch />
          </View>
        </View>

        {/* Destek & Yasal */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Uygulama Bilgileri</Text>
        </View>

        <View style={styles.menuCard}>
          <TouchableOpacity
            style={styles.menuItem}
            disabled={isRestoring}
            onPress={handleRestorePurchases}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Ionicons name="refresh-outline" size={18} color={colors.primary} />
              <Text style={styles.menuItemText}>
                {isRestoring
                  ? 'Satın Alımlar Kontrol Ediliyor...'
                  : 'Satın Alımı Geri Yükle'}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </TouchableOpacity>

          {isMockMode && isVip && (
            <>
              <View style={styles.divider} />
              <TouchableOpacity
                style={styles.menuItem}
                onPress={async () => {
                  await resetMockVip();
                  showDialog({
                    icon: <Ionicons name="flask-outline" size={26} color={colors.secondary} />,
                    tone: 'info',
                    title: 'Test VIP Sıfırlandı',
                    message:
                      'Ücretsiz kullanıcı moduna geçildi. Kilitleri ve satın alma akışını yeniden test edebilirsiniz.',
                  });
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Ionicons name="flask-outline" size={18} color={colors.secondary} />
                  <Text style={[styles.menuItemText, { color: colors.secondary }]}>
                    Test Modu: VIP Durumunu Sıfırla
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
              </TouchableOpacity>
            </>
          )}

          <View style={styles.divider} />

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => navigation?.navigate('Faq')}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Ionicons name="help-circle-outline" size={18} color={colors.textSecondary} />
              <Text style={styles.menuItemText}>Sıkça Sorulan Sorular</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => {
              showDialog({
                icon: <Ionicons name="lock-closed-outline" size={26} color={colors.primary} />,
                tone: 'info',
                title: 'Gizlilik Politikası (KVKK)',
                message:
                  'Bu uygulama kişisel verilerinizi sunuculara göndermez. Sınav ve cevap verileriniz sadece telefonunuzun yerel hafızasında saklanır.',
              });
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Ionicons name="lock-closed-outline" size={18} color={colors.textSecondary} />
              <Text style={styles.menuItemText}>Gizlilik Politikası & KVKK</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => {
              showDialog({
                icon: <Ionicons name="document-text-outline" size={26} color={colors.primary} />,
                tone: 'info',
                title: 'Yasal Uyarı',
                message:
                  'Bu uygulama EGM (Emniyet Genel Müdürlüğü) veya herhangi bir devlet kurumunun resmi uygulaması değildir. Özel Güvenlik Görevlisi adaylarına sınav hazırlığında destek amacıyla bağımsız olarak geliştirilmiştir.',
              });
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Ionicons name="document-text-outline" size={18} color={colors.textSecondary} />
              <Text style={styles.menuItemText}>Yasal Uyarı & Sorumluluk Reddi</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </TouchableOpacity>

          <View style={styles.divider} />

          {/* Apple Guideline 5.1.1 Uyumlu Hesap/Veri Silme */}
          <TouchableOpacity style={styles.menuItem} onPress={handleClearData}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Ionicons name="trash-outline" size={18} color={colors.danger} />
              <Text style={[styles.menuItemText, { color: colors.danger }]}>
                Verilerimi ve İlerlememi Sıfırla
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        </View>

        <Text style={styles.versionText}>Özel Güvenlik Sınav Hazırlık v1.0.0 (Expo React Native)</Text>
      </ScrollView>
    </SafeAreaView>
  );
};

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollArea: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },
  vipBanner: {
    backgroundColor: '#0F172A',
    borderRadius: 18,
    padding: spacing.md + 2,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: '#334155',
  },
  vipHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  vipTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(245, 158, 11, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  vipTagText: {
    color: colors.secondary,
    fontSize: 10,
    fontWeight: '800',
  },
  vipBadge: {
    fontSize: 18,
    fontWeight: '900',
    color: colors.secondary,
  },
  vipTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 4,
    marginBottom: 4,
  },
  vipSubtitle: {
    fontSize: 12,
    color: '#94A3B8',
    lineHeight: 18,
    marginBottom: spacing.md,
  },
  vipButton: {
    backgroundColor: colors.secondary,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  vipButtonText: {
    color: '#0F172A',
    fontSize: 13,
    fontWeight: '800',
  },
  sectionHeader: {
    marginBottom: spacing.xs + 2,
    marginTop: spacing.sm,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  statsCard: {
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  statLabel: {
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  statValue: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  divider: {
    height: 1,
    backgroundColor: colors.borderLight,
    marginVertical: 6,
  },
  menuCard: {
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.lg,
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: spacing.sm,
  },
  menuItemText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  menuArrow: {
    fontSize: 18,
    color: colors.textMuted,
  },
  prefBlock: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  prefLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  pillRow: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  prefPill: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  prefPillActive: {
    backgroundColor: colors.surfaceHighlight,
    borderColor: colors.primary,
  },
  prefPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  prefPillTextActive: {
    color: colors.primary,
    fontWeight: '700',
  },
  versionText: {
    textAlign: 'center',
    fontSize: 11,
    color: colors.textMuted,
    marginTop: spacing.sm,
  },
});
