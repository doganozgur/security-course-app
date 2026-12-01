import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { spacing, ThemeColors } from '../theme/colors';
import { useTheme } from '../context/ThemeContext';
import { MOCK_FLASHCARDS } from '../data/mockFlashcards';
import { QuestionCategory } from '../types';
import { CATEGORIES } from '../data/categories';
import { StorageService } from '../utils/storage';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { ScreenHeader } from '../components/ScreenHeader';

interface FlashcardsScreenProps {
  navigation?: any;
  route?: any;
}

export const FlashcardsScreen: React.FC<FlashcardsScreenProps> = ({
  navigation,
  route,
}) => {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const initialCategory = (route?.params?.initialCategory ?? 'all') as
    | QuestionCategory
    | 'all';
  const [selectedTopic, setSelectedTopic] = useState<QuestionCategory | 'all'>(
    initialCategory
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [knownCardIds, setKnownCardIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    setSelectedTopic(initialCategory);
    setCurrentIndex(0);
    setIsFlipped(false);
  }, [initialCategory]);

  useEffect(() => {
    loadKnownCards();
  }, []);

  const loadKnownCards = async () => {
    const ids = await StorageService.getKnownCardIds();
    setKnownCardIds(new Set(ids));
  };

  const filteredCards = MOCK_FLASHCARDS.filter((card) => {
    if (selectedTopic === 'all') return true;
    return card.topic === selectedTopic;
  });

  const currentCard = filteredCards[currentIndex] || filteredCards[0];
  const isCardKnown = currentCard ? knownCardIds.has(currentCard.id) : false;

  const handleNext = () => {
    setIsFlipped(false);
    if (currentIndex < filteredCards.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setCurrentIndex(0); // başa sar
    }
  };

  const handlePrev = () => {
    setIsFlipped(false);
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const handleToggleKnown = async () => {
    if (!currentCard) return;
    const isNowKnown = await StorageService.toggleKnownCard(currentCard.id);
    setKnownCardIds((prev) => {
      const next = new Set(prev);
      if (isNowKnown) {
        next.add(currentCard.id);
      } else {
        next.delete(currentCard.id);
      }
      return next;
    });
    handleNext();
  };

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <ScreenHeader
        title="Hap Bilgi Kartları"
        onBack={() =>
          navigation?.canGoBack?.()
            ? navigation.goBack()
            : navigation?.navigate('HomeTab')
        }
        fullBleedChildren
      >
        {/* Konu Filtreleri */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScroll}
        >
          <TouchableOpacity
            style={[styles.topicChip, selectedTopic === 'all' && styles.topicChipActive]}
            onPress={() => {
              setSelectedTopic('all');
              setCurrentIndex(0);
              setIsFlipped(false);
            }}
          >
            <Text
              style={[
                styles.topicChipText,
                selectedTopic === 'all' && styles.topicChipTextActive,
              ]}
            >
              Tümü ({MOCK_FLASHCARDS.length})
            </Text>
          </TouchableOpacity>

          {Object.values(CATEGORIES).map((cat) => (
            <TouchableOpacity
              key={cat.key}
              style={[
                styles.topicChip,
                selectedTopic === cat.key && styles.topicChipActive,
              ]}
              onPress={() => {
                setSelectedTopic(cat.key);
                setCurrentIndex(0);
                setIsFlipped(false);
              }}
            >
              <Text
                style={[
                  styles.topicChipText,
                  selectedTopic === cat.key && styles.topicChipTextActive,
                ]}
              >
                {cat.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </ScreenHeader>

      {/* Kart Alanı */}
      <View style={styles.contentArea}>
        {currentCard ? (
          <>
            {/* Sayaç ve Durum */}
            <View style={styles.counterRow}>
              <Text style={styles.counterText}>
                Kart {currentIndex + 1} / {filteredCards.length}
              </Text>
              {isCardKnown && (
                <View style={styles.learnedBadge}>
                  <Text style={styles.learnedText}>✓ Öğrenildi</Text>
                </View>
              )}
            </View>

            {/* İnteraktif Kart */}
            <TouchableOpacity
              style={[styles.cardContainer, isFlipped && styles.cardFlipped]}
              activeOpacity={0.9}
              onPress={() => setIsFlipped(!isFlipped)}
            >
              <View style={styles.cardHeaderRow}>
                <View style={styles.topicBadge}>
                  <Text style={styles.topicBadgeText}>{currentCard.topicTitle}</Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <Text style={styles.flipHintText}>
                    {isFlipped ? 'Soruya Dön' : 'Cevabı Gör'}
                  </Text>
                  <Ionicons
                    name={isFlipped ? 'refresh' : 'hand-left-outline'}
                    size={13}
                    color={colors.textSecondary}
                  />
                </View>
              </View>

              <View style={styles.cardBody}>
                {!isFlipped ? (
                  // Ön Yüz (Soru / Kavram)
                  <View style={styles.frontBox}>
                    <Ionicons
                      name="help-circle-outline"
                      size={44}
                      color={colors.primary}
                      style={{ marginBottom: 10 }}
                    />
                    <Text style={styles.frontQuestion}>{currentCard.frontText}</Text>
                    <Text style={styles.tapToReveal}>Cevabı görmek için karta dokunun</Text>
                  </View>
                ) : (
                  // Arka Yüz (Açıklama / Kanun Maddesi)
                  <ScrollView showsVerticalScrollIndicator={false}>
                    <Text style={styles.backAnswer}>{currentCard.backText}</Text>

                    {currentCard.importantNote && (
                      <View style={styles.importantBox}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                          <Ionicons name="warning-outline" size={15} color={colors.secondary} />
                          <Text style={[styles.importantTitle, { marginBottom: 0 }]}>Sınav İpucu:</Text>
                        </View>
                        <Text style={styles.importantText}>
                          {currentCard.importantNote}
                        </Text>
                      </View>
                    )}

                    {currentCard.lawReference && (
                      <Text style={styles.lawRef}>
                        Mevzuat: {currentCard.lawReference}
                      </Text>
                    )}
                  </ScrollView>
                )}
              </View>
            </TouchableOpacity>

            {/* Değerlendirme Butonları */}
            <View style={styles.actionsRow}>
              <TouchableOpacity
                style={[styles.rateButton, styles.repeatBtn, { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }]}
                onPress={handleNext}
              >
                <Ionicons name="refresh" size={16} color={colors.danger} />
                <Text style={styles.repeatBtnText}>Tekrar Et</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.rateButton, styles.knownBtn, { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }]}
                onPress={handleToggleKnown}
              >
                <Ionicons
                  name={isCardKnown ? 'close-circle-outline' : 'checkmark-circle'}
                  size={16}
                  color={colors.accent}
                />
                <Text style={styles.knownBtnText}>
                  {isCardKnown ? 'Öğrenildi Kaldır' : 'Öğrendim'}
                </Text>
              </TouchableOpacity>
            </View>
          </>
        ) : (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Bu kategoride henüz kart bulunmuyor.</Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  filterScroll: {
    paddingHorizontal: spacing.md,
  },
  topicChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: colors.background,
    marginRight: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  topicChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  topicChipText: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  topicChipTextActive: {
    color: '#FFFFFF',
  },
  contentArea: {
    flex: 1,
    padding: spacing.md,
    justifyContent: 'space-between',
  },
  counterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  counterText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  learnedBadge: {
    backgroundColor: colors.accentLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  learnedText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.accent,
  },
  cardContainer: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 20,
    padding: spacing.lg,
    borderWidth: 2,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
    marginVertical: spacing.sm,
  },
  cardFlipped: {
    borderColor: colors.primaryLight,
    backgroundColor: colors.surfaceHighlight,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  topicBadge: {
    backgroundColor: colors.surfaceHighlight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  topicBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary,
  },
  flipHintText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: colors.textSecondary,
  },
  cardBody: {
    flex: 1,
    justifyContent: 'center',
  },
  frontBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
  },
  frontIcon: {
    fontSize: 36,
    marginBottom: spacing.sm,
  },
  frontQuestion: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
    lineHeight: 26,
  },
  tapToReveal: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: spacing.xl,
    fontWeight: '500',
  },
  backAnswer: {
    fontSize: 16,
    color: colors.textPrimary,
    lineHeight: 24,
    fontWeight: '500',
  },
  importantBox: {
    backgroundColor: colors.warningSurface,
    padding: spacing.md,
    borderRadius: 12,
    marginTop: spacing.md,
  },
  importantTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: colors.gold,
    marginBottom: 4,
  },
  importantText: {
    fontSize: 12,
    color: colors.textPrimary,
    lineHeight: 18,
  },
  lawRef: {
    fontSize: 11,
    fontWeight: 'bold',
    color: colors.textMuted,
    marginTop: spacing.md,
    fontStyle: 'italic',
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  rateButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  repeatBtn: {
    backgroundColor: colors.dangerLight,
    marginRight: spacing.sm,
  },
  repeatBtnText: {
    color: colors.danger,
    fontWeight: 'bold',
    fontSize: 13,
  },
  knownBtn: {
    backgroundColor: colors.accent,
    marginLeft: spacing.sm,
  },
  knownBtnText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 13,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: colors.textSecondary,
  },
});
