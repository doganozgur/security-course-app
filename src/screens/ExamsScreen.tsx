import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { spacing, ThemeColors } from '../theme/colors';
import { useTheme } from '../context/ThemeContext';
import { useUser } from '../context/UserContext';
import { useDialog } from '../context/DialogContext';
import { EXAM_PERIODS } from '../data/mockExams';
import { ExamPeriod } from '../types';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenHeader } from '../components/ScreenHeader';

interface ExamsScreenProps {
  navigation: any;
}

export const ExamsScreen: React.FC<ExamsScreenProps> = ({ navigation }) => {
  const { colors } = useTheme();
  const { preferences } = useUser();
  const { showDialog } = useDialog();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [filter, setFilter] = useState<'all' | 'free' | 'weapon'>('all');

  const filteredExams = EXAM_PERIODS.filter((exam) => {
    if (filter === 'free') return exam.isFree;
    if (filter === 'weapon') return exam.hasWeaponSection;
    return true;
  });

  const handleExamPress = (exam: ExamPeriod) => {
    if (!exam.isFree) {
      showDialog({
        icon: '👑',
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

    showDialog({
      icon: '📝',
      tone: 'info',
      title: exam.title,
      message: 'Sınavı hangi modda çözmek istersiniz?',
      actions: [
        {
          label: 'Gerçek Sınav Modu (Süreli)',
          variant: 'primary',
          onPress: () =>
            navigation.navigate('ExamSolve', {
              examId: exam.id,
              mode: 'real',
            }),
        },
        {
          label: 'Pratik Modu (Anında Çözümlü)',
          variant: 'secondary',
          onPress: () =>
            navigation.navigate('ExamSolve', {
              examId: exam.id,
              mode: 'practice',
            }),
        },
        { label: 'İptal', variant: 'cancel' },
      ],
    });
  };

  const renderExamCard = ({ item }: { item: ExamPeriod }) => (
    <TouchableOpacity
      style={[styles.examCard, !item.isFree && styles.premiumCard]}
      activeOpacity={0.8}
      onPress={() => handleExamPress(item)}
    >
      <View style={styles.cardHeader}>
        <View style={styles.periodBadge}>
          <Text style={styles.periodNumber}>{item.periodNumber}. DÖNEM</Text>
        </View>
        {item.isFree ? (
          <View style={styles.freeTag}>
            <Text style={styles.freeTagText}>Ücretsiz</Text>
          </View>
        ) : (
          <View style={styles.premiumTag}>
            <Text style={styles.premiumTagText}>👑 VIP</Text>
          </View>
        )}
      </View>

      <Text style={styles.examTitle}>{item.title}</Text>
      <Text style={styles.examDesc}>{item.description}</Text>

      <View style={styles.cardFooter}>
        <View style={styles.metaItem}>
          <Text style={styles.metaIcon}>⏱️</Text>
          <Text style={styles.metaText}>
            {preferences.examType !== 'silahsiz' && item.hasWeaponSection ? 150 : 120} Dk
          </Text>
        </View>
        <View style={styles.metaItem}>
          <Text style={styles.metaIcon}>📋</Text>
          <Text style={styles.metaText}>
            {preferences.examType !== 'silahsiz' && item.hasWeaponSection ? 125 : 100} Soru
          </Text>
        </View>
        <View style={styles.metaItem}>
          <Text style={styles.metaIcon}>🎯</Text>
          <Text style={styles.metaText}>
            {preferences.examType === 'silahsiz' || !item.hasWeaponSection
              ? 'Silahsız'
              : 'Silahlı (100+25)'}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <ScreenHeader
        title="Çıkmış Sınavlar"
        onBack={() => navigation.navigate('HomeTab')}
      >
        {/* Filtre Sekmeleri */}
        <View style={styles.filterRow}>
          <TouchableOpacity
            style={[styles.filterChip, filter === 'all' && styles.filterChipActive]}
            onPress={() => setFilter('all')}
          >
            <Text
              style={[
                styles.filterChipText,
                filter === 'all' && styles.filterChipTextActive,
              ]}
            >
              Tüm Dönemler
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.filterChip, filter === 'free' && styles.filterChipActive]}
            onPress={() => setFilter('free')}
          >
            <Text
              style={[
                styles.filterChipText,
                filter === 'free' && styles.filterChipTextActive,
              ]}
            >
              Ücretsiz
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.filterChip, filter === 'weapon' && styles.filterChipActive]}
            onPress={() => setFilter('weapon')}
          >
            <Text
              style={[
                styles.filterChipText,
                filter === 'weapon' && styles.filterChipTextActive,
              ]}
            >
              Silahlı Dahil
            </Text>
          </TouchableOpacity>
        </View>
      </ScreenHeader>

      <FlatList
        data={filteredExams}
        keyExtractor={(item) => item.id}
        renderItem={renderExamCard}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  filterRow: {
    flexDirection: 'row',
  },
  filterChip: {
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: colors.background,
    marginRight: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  filterChipTextActive: {
    color: '#FFFFFF',
  },
  listContent: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },
  examCard: {
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  premiumCard: {
    backgroundColor: colors.card,
    borderColor: colors.border,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  periodBadge: {
    backgroundColor: colors.surfaceHighlight,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: 6,
  },
  periodNumber: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.primary,
  },
  freeTag: {
    backgroundColor: colors.accentLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  freeTagText: {
    color: colors.accent,
    fontSize: 11,
    fontWeight: 'bold',
  },
  premiumTag: {
    backgroundColor: colors.secondaryLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  premiumTagText: {
    color: colors.gold,
    fontSize: 11,
    fontWeight: 'bold',
  },
  examTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginTop: 4,
  },
  examDesc: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 4,
    lineHeight: 18,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
    marginTop: spacing.md,
    paddingTop: spacing.sm,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  metaIcon: {
    fontSize: 12,
    marginRight: 4,
  },
  metaText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textSecondary,
  },
});
