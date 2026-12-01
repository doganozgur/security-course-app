import React, { useState, useCallback, useMemo } from 'react';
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
import { ScreenHeader } from '../components/ScreenHeader';
import { StorageService } from '../utils/storage';
import { Question, QuestionCategory } from '../types';
import { CATEGORIES } from '../data/categories';

interface FavoritesScreenProps {
  navigation: any;
}

export const FavoritesScreen: React.FC<FavoritesScreenProps> = ({
  navigation,
}) => {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [favoriteQuestions, setFavoriteQuestions] = useState<Question[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<
    QuestionCategory | 'all'
  >('all');
  const [revealedIds, setRevealedIds] = useState<Set<string>>(new Set());
  const [selectedAnswers, setSelectedAnswers] = useState<{
    [id: string]: string;
  }>({});

  const loadFavorites = useCallback(async () => {
    const items = await StorageService.getFavoriteQuestions();
    setFavoriteQuestions(items);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadFavorites();
    }, [loadFavorites])
  );

  const availableCategories = useMemo(() => {
    const seen = new Set<QuestionCategory>();
    favoriteQuestions.forEach((q) => {
      if (CATEGORIES[q.category]) {
        seen.add(q.category);
      }
    });
    return Array.from(seen);
  }, [favoriteQuestions]);

  const filteredQuestions = useMemo(() => {
    if (selectedCategory === 'all') return favoriteQuestions;
    return favoriteQuestions.filter((q) => q.category === selectedCategory);
  }, [favoriteQuestions, selectedCategory]);

  const handleRemoveFavorite = async (question: Question) => {
    await StorageService.toggleFavorite(question);
    const updated = await StorageService.getFavoriteQuestions();
    setFavoriteQuestions(updated);
    if (
      selectedCategory !== 'all' &&
      !updated.some((q) => q.category === selectedCategory)
    ) {
      setSelectedCategory('all');
    }
  };

  const handleSelectOption = (
    question: Question,
    key: 'A' | 'B' | 'C' | 'D' | 'E'
  ) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [question.id]: key,
    }));
    setRevealedIds((prev) => new Set(prev).add(question.id));
  };

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <ScreenHeader
        title={`Kaydettiklerim (${favoriteQuestions.length})`}
        onBack={() => {
          if (navigation.canGoBack()) {
            navigation.goBack();
          } else {
            navigation.navigate('MainTabs', { screen: 'HomeTab' });
          }
        }}
      />

      {availableCategories.length > 1 && (
        <View style={styles.filterBar}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}
          >
            <TouchableOpacity
              style={[
                styles.filterPill,
                selectedCategory === 'all' && styles.filterPillActive,
              ]}
              onPress={() => setSelectedCategory('all')}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.filterPillText,
                  selectedCategory === 'all' && styles.filterPillTextActive,
                ]}
              >
                Tümü ({favoriteQuestions.length})
              </Text>
            </TouchableOpacity>
            {availableCategories.map((cat) => {
              const active = selectedCategory === cat;
              const count = favoriteQuestions.filter(
                (q) => q.category === cat
              ).length;
              return (
                <TouchableOpacity
                  key={cat}
                  style={[styles.filterPill, active && styles.filterPillActive]}
                  onPress={() => setSelectedCategory(cat)}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      styles.filterPillText,
                      active && styles.filterPillTextActive,
                    ]}
                  >
                    {CATEGORIES[cat].name} ({count})
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      )}

      <ScrollView
        contentContainerStyle={styles.scrollArea}
        showsVerticalScrollIndicator={false}
      >
        {filteredQuestions.length === 0 ? (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconWrap}>
              <Ionicons
                name="bookmark-outline"
                size={40}
                color={colors.primary}
              />
            </View>
            <Text style={styles.emptyTitle}>Henüz Kayıtlı Sorunuz Yok</Text>
            <Text style={styles.emptyText}>
              Deneme sınavı veya konu testi çözerken sağ üstteki Kaydet butonuna
              dokunarak tekrar etmek istediğiniz soruları buraya
              ekleyebilirsiniz.
            </Text>
            <TouchableOpacity
              style={styles.ctaButton}
              activeOpacity={0.85}
              onPress={() =>
                navigation.navigate('MainTabs', { screen: 'ExamsTab' })
              }
            >
              <Text style={styles.ctaButtonText}>Soru Çözmeye Başla</Text>
              <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        ) : (
          filteredQuestions.map((q, index) => {
            const isRevealed = revealedIds.has(q.id);
            const userPick = selectedAnswers[q.id];
            const catMeta = CATEGORIES[q.category];

            return (
              <View key={q.id} style={styles.questionCard}>
                <View style={styles.questionHeader}>
                  <View style={styles.badgeRow}>
                    <Text style={styles.questionNumBadge}>
                      Soru {index + 1}
                    </Text>
                    {catMeta && (
                      <View
                        style={[
                          styles.categoryBadge,
                          { backgroundColor: `${catMeta.color}18` },
                        ]}
                      >
                        <Text
                          style={[
                            styles.categoryBadgeText,
                            { color: catMeta.color },
                          ]}
                        >
                          {catMeta.name}
                        </Text>
                      </View>
                    )}
                  </View>

                  <TouchableOpacity
                    style={styles.removeBtn}
                    onPress={() => handleRemoveFavorite(q)}
                    activeOpacity={0.75}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <Ionicons
                      name="bookmark"
                      size={15}
                      color={colors.secondary}
                    />
                    <Text style={styles.removeBtnText}>Çıkar</Text>
                  </TouchableOpacity>
                </View>

                <Text style={styles.questionText}>{q.text}</Text>

                {/* Şıklar */}
                <View style={styles.optionsList}>
                  {q.options.map((opt) => {
                    const isSelected = userPick === opt.key;
                    const isCorrect = opt.key === q.correctAnswer;

                    let optStyle: any = styles.optItem;
                    if (isRevealed) {
                      if (isCorrect) {
                        optStyle = [styles.optItem, styles.optCorrect];
                      } else if (isSelected) {
                        optStyle = [styles.optItem, styles.optWrong];
                      }
                    }

                    return (
                      <TouchableOpacity
                        key={opt.key}
                        style={optStyle}
                        activeOpacity={0.8}
                        onPress={() => handleSelectOption(q, opt.key)}
                      >
                        <Text style={styles.optKeyText}>{opt.key})</Text>
                        <Text style={styles.optContentText}>{opt.text}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Çözüm ve Açıklama */}
                {isRevealed && q.explanation && (
                  <View style={styles.explanationBox}>
                    <View style={styles.expHeader}>
                      <Ionicons
                        name="bulb-outline"
                        size={15}
                        color={colors.secondary}
                      />
                      <Text style={styles.expTitle}>Doğru Çözüm:</Text>
                    </View>
                    <Text style={styles.expText}>{q.explanation}</Text>
                  </View>
                )}
              </View>
            );
          })
        )}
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
    filterBar: {
      backgroundColor: colors.card,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      paddingVertical: spacing.sm,
    },
    filterRow: {
      paddingHorizontal: spacing.md,
      gap: 8,
    },
    filterPill: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 999,
      backgroundColor: colors.surfaceMuted,
      borderWidth: 1,
      borderColor: colors.border,
    },
    filterPillActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    filterPillText: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.textSecondary,
    },
    filterPillTextActive: {
      color: '#FFFFFF',
    },
    scrollArea: {
      padding: spacing.md,
      paddingBottom: spacing.xl,
      flexGrow: 1,
    },
    emptyContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.xxl,
    },
    emptyIconWrap: {
      width: 76,
      height: 76,
      borderRadius: 22,
      backgroundColor: colors.surfaceHighlight,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: spacing.md,
    },
    emptyTitle: {
      fontSize: 18,
      fontWeight: '800',
      color: colors.textPrimary,
      marginBottom: spacing.xs + 2,
      textAlign: 'center',
    },
    emptyText: {
      fontSize: 13.5,
      color: colors.textSecondary,
      textAlign: 'center',
      lineHeight: 20,
      marginBottom: spacing.lg,
    },
    ctaButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      backgroundColor: colors.primary,
      paddingHorizontal: spacing.lg,
      paddingVertical: 13,
      borderRadius: 12,
    },
    ctaButtonText: {
      color: '#FFFFFF',
      fontSize: 14,
      fontWeight: '700',
    },
    questionCard: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: spacing.md,
      marginBottom: spacing.md,
      borderWidth: 1,
      borderColor: colors.border,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.04,
      shadowRadius: 4,
      elevation: 1,
    },
    questionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: spacing.sm + 2,
      gap: 8,
    },
    badgeRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      flex: 1,
      flexWrap: 'wrap',
    },
    questionNumBadge: {
      fontSize: 12,
      fontWeight: '800',
      color: colors.primary,
    },
    categoryBadge: {
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 6,
    },
    categoryBadgeText: {
      fontSize: 10.5,
      fontWeight: '700',
    },
    removeBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: colors.warningSurface,
      paddingHorizontal: 9,
      paddingVertical: 5,
      borderRadius: 8,
    },
    removeBtnText: {
      fontSize: 11.5,
      fontWeight: '700',
      color: colors.gold,
    },
    questionText: {
      fontSize: 14.5,
      fontWeight: '600',
      color: colors.textPrimary,
      lineHeight: 22,
      marginBottom: spacing.md,
    },
    optionsList: {
      gap: 8,
    },
    optItem: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      backgroundColor: colors.surfaceSubtle,
      borderRadius: 10,
      padding: 12,
      borderWidth: 1,
      borderColor: colors.border,
      gap: 8,
    },
    optCorrect: {
      backgroundColor: colors.successSurface,
      borderColor: colors.accent,
    },
    optWrong: {
      backgroundColor: colors.dangerSurface,
      borderColor: colors.danger,
    },
    optKeyText: {
      fontSize: 13.5,
      fontWeight: '800',
      color: colors.textPrimary,
    },
    optContentText: {
      flex: 1,
      fontSize: 13.5,
      color: colors.textPrimary,
      lineHeight: 19,
    },
    explanationBox: {
      marginTop: spacing.md,
      backgroundColor: colors.warningSurface,
      borderRadius: 10,
      padding: 12,
      borderWidth: 1,
      borderColor: 'rgba(245, 158, 11, 0.25)',
    },
    expHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginBottom: 4,
    },
    expTitle: {
      fontSize: 12,
      fontWeight: '800',
      color: colors.gold,
    },
    expText: {
      fontSize: 13,
      color: colors.textPrimary,
      lineHeight: 19,
    },
  });
