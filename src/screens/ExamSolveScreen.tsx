import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { spacing, ThemeColors } from '../theme/colors';
import { useTheme } from '../context/ThemeContext';
import { useUser } from '../context/UserContext';
import { useDialog } from '../context/DialogContext';
import { MOCK_QUESTIONS, EXAM_PERIODS } from '../data/mockExams';
import { getQuestionsByCategory } from '../data/topicQuestions';
import { CATEGORIES } from '../data/categories';
import { Question, QuestionCategory, UserExamAttempt } from '../types';
import { StorageService } from '../utils/storage';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

const FEEDBACK_REASONS = [
  'Cevap anahtarı hatalı',
  'Soru metninde yazım / anlam hatası',
  'Açıklama yetersiz veya yanlış',
  'Güncel mevzuata uygun değil',
  'Diğer',
];

interface ExamSolveScreenProps {
  route: any;
  navigation: any;
}

export const ExamSolveScreen: React.FC<ExamSolveScreenProps> = ({
  route,
  navigation,
}) => {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { preferences, recordSolvedQuestions } = useUser();
  const { showDialog } = useDialog();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const {
    examId = 'ogg-105',
    category,
  } = (route.params || {}) as {
    examId?: string;
    category?: QuestionCategory;
  };

  const isTopicMode = Boolean(category);

  const examInfo = EXAM_PERIODS.find((e) => e.id === examId) || EXAM_PERIODS[0];
  const topicMeta = category ? CATEGORIES[category] : null;

  const questions: Question[] = useMemo(() => {
    if (category) {
      return getQuestionsByCategory(category);
    }
    const rawQuestions: Question[] =
      MOCK_QUESTIONS[examId] || MOCK_QUESTIONS['ogg-105'];
    if (preferences.examType === 'silahsiz') {
      const nonWeapon = rawQuestions.filter((q) => !q.isWeaponQuestion);
      return nonWeapon.length > 0 ? nonWeapon : rawQuestions;
    }
    return rawQuestions;
  }, [category, examId, preferences.examType]);

  const effectiveDurationMinutes = isTopicMode
    ? Math.max(10, questions.length * 2)
    : preferences.examType === 'silahsiz' || !examInfo.hasWeaponSection
      ? 120
      : 150;

  const attemptExamId = isTopicMode && category ? `topic-${category}` : examInfo.id;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<string, 'A' | 'B' | 'C' | 'D' | 'E'>>({});
  const [reportedIds, setReportedIds] = useState<Set<string>>(new Set());
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
  const [remainingSeconds, setRemainingSeconds] = useState(effectiveDurationMinutes * 60);
  const [isGridModalVisible, setIsGridModalVisible] = useState(false);
  const [isExplanationExpanded, setIsExplanationExpanded] = useState(false);
  const [isFeedbackModalVisible, setIsFeedbackModalVisible] = useState(false);
  const [selectedReason, setSelectedReason] = useState<string>(FEEDBACK_REASONS[0]);
  const [feedbackNote, setFeedbackNote] = useState<string>('');

  const timerRef = useRef<any>(null);

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          handleFinishExam(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  useEffect(() => {
    let mounted = true;
    StorageService.getFavoriteQuestions().then((favs) => {
      if (mounted) {
        setFavoriteIds(new Set(favs.map((q) => q.id)));
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const currentQuestion = questions[currentIndex];
  const isCurrentFavorite = Boolean(
    currentQuestion && favoriteIds.has(currentQuestion.id)
  );

  const handleToggleFavorite = async () => {
    if (!currentQuestion) return;
    const isNowFav = await StorageService.toggleFavorite(currentQuestion);
    setFavoriteIds((prev) => {
      const next = new Set(prev);
      if (isNowFav) {
        next.add(currentQuestion.id);
      } else {
        next.delete(currentQuestion.id);
      }
      return next;
    });
  };

  const formatTimer = (secs: number) => {
    const hours = Math.floor(secs / 3600);
    const minutes = Math.floor((secs % 3600) / 60);
    const seconds = secs % 60;
    if (hours > 0) {
      return `${hours}:${minutes < 10 ? '0' : ''}${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
    }
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  const handleSelectOption = async (key: 'A' | 'B' | 'C' | 'D' | 'E') => {
    setUserAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: key,
    }));
    setIsExplanationExpanded(false);

    // Yanlış cevap verildiğinde anında Hata Defterine ekle
    if (key !== currentQuestion.correctAnswer) {
      await StorageService.addWrongQuestions([currentQuestion]);
    } else {
      // Doğru cevaba değiştirilirse hata defterinden kaldır
      await StorageService.removeWrongQuestion(currentQuestion.id);
    }
  };

  const handleOpenFeedback = () => {
    setSelectedReason(FEEDBACK_REASONS[0]);
    setFeedbackNote('');
    setIsFeedbackModalVisible(true);
  };

  const handleSubmitFeedback = async () => {
    await StorageService.saveQuestionReport({
      questionId: currentQuestion.id,
      examId: attemptExamId,
      reason: selectedReason,
      note: feedbackNote.trim() || undefined,
    });
    setReportedIds((prev) => {
      const next = new Set(prev);
      next.add(currentQuestion.id);
      return next;
    });
    setIsFeedbackModalVisible(false);
    setFeedbackNote('');
    showDialog({
      icon: <Ionicons name="checkmark-circle" size={26} color={colors.accent} />,
      tone: 'success',
      title: 'Geri Bildiriminiz Alındı',
      message:
        'Bu soru hakkındaki bildiriminiz kaydedildi. İnceleyip en kısa sürede güncelleyeceğiz, teşekkür ederiz!',
      actions: [{ label: 'Tamam', variant: 'primary' }],
    });
  };

  const handleFinishExam = async (isTimeUp = false) => {
    if (timerRef.current) clearInterval(timerRef.current);

    let correctCount = 0;
    let wrongCount = 0;
    let emptyCount = 0;
    const wrongQuestions: Question[] = [];
    const categoryBreakdown: any = {};

    questions.forEach((q) => {
      const ans = userAnswers[q.id];
      if (!ans) {
        emptyCount += 1;
      } else if (ans === q.correctAnswer) {
        correctCount += 1;
      } else {
        wrongCount += 1;
        wrongQuestions.push(q);
      }

      if (!categoryBreakdown[q.category]) {
        categoryBreakdown[q.category] = { correct: 0, total: 0 };
      }
      categoryBreakdown[q.category].total += 1;
      if (ans === q.correctAnswer) {
        categoryBreakdown[q.category].correct += 1;
      }
    });

    const totalScore = Math.round((correctCount / questions.length) * 100);
    const passed = totalScore >= 60;

    const attempt: UserExamAttempt = {
      id: `attempt-${Date.now()}`,
      examId: attemptExamId,
      date: new Date().toLocaleDateString('tr-TR'),
      userAnswers,
      flaggedQuestionIds: [],
      totalScore,
      correctCount,
      wrongCount,
      emptyCount,
      passed,
      timeSpentSeconds: effectiveDurationMinutes * 60 - remainingSeconds,
      categoryBreakdown,
    };

    // Kayıt işlemleri
    await StorageService.saveExamAttempt(attempt);
    if (wrongQuestions.length > 0) {
      await StorageService.addWrongQuestions(wrongQuestions);
    }
    await StorageService.updateStats(questions.length, correctCount, wrongCount);
    await recordSolvedQuestions(Object.keys(userAnswers).length || questions.length);

    navigation.replace('ExamResult', { attempt, questions });
  };

  const performExit = async () => {
    if (timerRef.current) clearInterval(timerRef.current);
    // Çıkış yaparken çözülmüş yanlış soruları da garanti olarak kaydet
    const wrongQuestions: Question[] = [];
    questions.forEach((q) => {
      const ans = userAnswers[q.id];
      if (ans && ans !== q.correctAnswer) {
        wrongQuestions.push(q);
      }
    });
    if (wrongQuestions.length > 0) {
      await StorageService.addWrongQuestions(wrongQuestions);
    }
    navigation.navigate('MainTabs', {
      screen: isTopicMode ? 'ExamsTab' : 'HomeTab',
    });
  };

  const handleExit = () => {
    const answeredCount = Object.keys(userAnswers).length;
    showDialog({
      icon: <Ionicons name="warning-outline" size={26} color={colors.secondary} />,
      tone: 'warning',
      title: 'Sınavdan Çıkılsın mı?',
      message:
        answeredCount > 0
          ? `Şu ana kadar ${answeredCount} soru yanıtladınız. Çıkış yaparsanız mevcut sınav ilerlemeniz sonlandırılacaktır.`
          : 'Sınavdan çıkmak istediğinize emin misiniz?',
      actions: [
        { label: 'Devam Et', variant: 'cancel' },
        {
          label: 'Çıkış Yap',
          variant: 'destructive',
          onPress: () => performExit(),
        },
      ],
    });
  };

  const confirmFinish = () => {
    const answeredCount = Object.keys(userAnswers).length;
    const emptyCount = questions.length - answeredCount;

    showDialog({
      icon: <Ionicons name="flag-outline" size={26} color={colors.secondary} />,
      tone: 'warning',
      title: 'Sınavı Bitir',
      message: `Toplam ${questions.length} sorudan ${answeredCount} tanesini yanıtladınız. ${emptyCount} soru boş bırakıldı.\n\nSınavı bitirmek istiyor musunuz?`,
      actions: [
        { label: 'Devam Et', variant: 'cancel' },
        {
          label: 'Bitir ve Sonucu Gör',
          variant: 'destructive',
          onPress: () => handleFinishExam(),
        },
      ],
    });
  };

  const selectedAnswer = userAnswers[currentQuestion.id];

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      {/* Top Bar */}
      <View style={[styles.topBar, { paddingTop: insets.top + spacing.sm + 4 }]}>
        <TouchableOpacity
          onPress={handleExit}
          style={styles.exitButton}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        >
          <Text style={styles.navActionText}>✕ Çıkış</Text>
        </TouchableOpacity>

        {/* Sayaç */}
        <View style={styles.timerContainer}>
          <Ionicons
            name="time-outline"
            size={16}
            color={remainingSeconds < 600 ? colors.danger : colors.textSecondary}
            style={{ marginRight: 5 }}
          />
          <Text
            style={[
              styles.timerText,
              remainingSeconds < 600 && { color: colors.danger },
            ]}
          >
            {formatTimer(remainingSeconds)}
          </Text>
        </View>

        {/* Favori Butonu */}
        <TouchableOpacity
          onPress={handleToggleFavorite}
          activeOpacity={0.75}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          accessibilityRole="button"
          accessibilityLabel={
            isCurrentFavorite ? 'Kayıtlardan çıkar' : 'Soruyu kaydet'
          }
          style={[
            styles.favoriteButton,
            isCurrentFavorite && styles.favoriteButtonActive,
          ]}
        >
          <Ionicons
            name={isCurrentFavorite ? 'bookmark' : 'bookmark-outline'}
            size={15}
            color={isCurrentFavorite ? colors.secondary : colors.textSecondary}
          />
          <Text
            style={[
              styles.favoriteButtonText,
              isCurrentFavorite && styles.favoriteButtonTextActive,
            ]}
          >
            {isCurrentFavorite ? 'Kayıtlı' : 'Kaydet'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* İlerleme ve Soru İndikatörü */}
      <View style={styles.progressContainer}>
        <View style={styles.progressRow}>
          <Text style={styles.questionIndexText} numberOfLines={1}>
            Soru {currentIndex + 1} / {questions.length}
            {topicMeta ? (
              <Text style={styles.weaponBadgeText}> • {topicMeta.name}</Text>
            ) : currentQuestion.isWeaponQuestion ? (
              <Text style={styles.weaponBadgeText}> (Silah Bilgisi)</Text>
            ) : null}
          </Text>

          <View style={styles.toolRow}>
            <TouchableOpacity
              style={[
                styles.reportButton,
                reportedIds.has(currentQuestion.id) && styles.reportButtonSent,
              ]}
              onPress={handleOpenFeedback}
              activeOpacity={0.75}
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
              accessibilityRole="button"
              accessibilityLabel="Soru hakkında geri bildirim gönder"
            >
              <Ionicons
                name={reportedIds.has(currentQuestion.id) ? 'flag' : 'flag-outline'}
                size={13}
                color={
                  reportedIds.has(currentQuestion.id)
                    ? colors.accent
                    : colors.textSecondary
                }
              />
              <Text
                style={[
                  styles.reportButtonText,
                  reportedIds.has(currentQuestion.id) &&
                    styles.reportButtonTextSent,
                ]}
              >
                {reportedIds.has(currentQuestion.id) ? 'Bildirildi' : 'Bildir'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.gridPopupButton}
              onPress={() => setIsGridModalVisible(true)}
            >
              <Text style={styles.gridPopupText}>Tüm Sorular ☰</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.progressBarBg}>
          <View
            style={[
              styles.progressBarFill,
              { width: `${((currentIndex + 1) / questions.length) * 100}%` },
            ]}
          />
        </View>
      </View>

      {/* Soru Gövdesi */}
      <ScrollView contentContainerStyle={styles.scrollArea}>
        <View style={styles.questionCard}>
          <Text style={styles.questionText}>{currentQuestion.text}</Text>
        </View>

        {/* Şıklar */}
        <View style={styles.optionsContainer}>
          {currentQuestion.options.map((option) => {
            const isSelected = selectedAnswer === option.key;
            const hasAnswered = Boolean(selectedAnswer);
            const isCorrectOption = option.key === currentQuestion.correctAnswer;
            const isWrongSelected = hasAnswered && isSelected && !isCorrectOption;
            const isCorrectHighlighted = hasAnswered && isCorrectOption;

            let optionStyle: any = styles.optionCard;
            let textStyle: any = styles.optionText;
            let circleStyle: any = styles.optionKeyCircle;
            let keyTextStyle: any = styles.optionKeyText;

            if (isCorrectHighlighted) {
              optionStyle = [styles.optionCard, styles.optionCorrect];
              circleStyle = [styles.optionKeyCircle, styles.optionKeyCircleCorrect];
              keyTextStyle = [styles.optionKeyText, styles.optionKeyTextSelected];
            } else if (isWrongSelected) {
              optionStyle = [styles.optionCard, styles.optionWrong];
              circleStyle = [styles.optionKeyCircle, styles.optionKeyCircleWrong];
              keyTextStyle = [styles.optionKeyText, styles.optionKeyTextSelected];
            } else if (isSelected) {
              optionStyle = [styles.optionCard, styles.optionSelected];
              textStyle = [styles.optionText, styles.optionTextSelected];
              circleStyle = [styles.optionKeyCircle, styles.optionKeyCircleSelected];
              keyTextStyle = [styles.optionKeyText, styles.optionKeyTextSelected];
            }

            return (
              <TouchableOpacity
                key={option.key}
                style={optionStyle}
                activeOpacity={0.75}
                onPress={() => handleSelectOption(option.key)}
              >
                <View style={circleStyle}>
                  <Text style={keyTextStyle}>{option.key}</Text>
                </View>
                <Text style={textStyle}>{option.text}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Yanlış Cevapta Kompakt Açılır/Kapanır Açıklama */}
        {selectedAnswer &&
          selectedAnswer !== currentQuestion.correctAnswer &&
          currentQuestion.explanation && (
            <TouchableOpacity
              style={styles.explanationBox}
              activeOpacity={0.85}
              onPress={() => setIsExplanationExpanded((prev) => !prev)}
              accessibilityRole="button"
              accessibilityLabel={
                isExplanationExpanded ? 'Açıklamayı daralt' : 'Açıklamanın devamını göster'
              }
            >
              <View style={styles.explanationHeader}>
                <View style={styles.explanationTitleRow}>
                  <Ionicons
                    name="bulb-outline"
                    size={15}
                    color={colors.danger}
                  />
                  <Text style={styles.explanationTitle}>
                    Doğru Cevap: {currentQuestion.correctAnswer} • Açıklama
                  </Text>
                </View>
                <View style={styles.explanationToggleBtn}>
                  <Ionicons
                    name={isExplanationExpanded ? 'chevron-up' : 'chevron-down'}
                    size={16}
                    color={colors.danger}
                  />
                </View>
              </View>
              <Text
                style={styles.explanationText}
                numberOfLines={isExplanationExpanded ? undefined : 1}
                ellipsizeMode="tail"
              >
                {currentQuestion.explanation}
              </Text>
            </TouchableOpacity>
          )}
      </ScrollView>

      {/* Alt Gezinme Butonları */}
      <View style={styles.bottomNav}>
        <TouchableOpacity
          style={[styles.navButton, currentIndex === 0 && styles.navButtonDisabled]}
          disabled={currentIndex === 0}
          onPress={() => {
            setCurrentIndex((prev) => prev - 1);
            setIsExplanationExpanded(false);
          }}
        >
          <Text style={styles.navButtonText}>← Önceki Soru</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.navButton,
            styles.navButtonNext,
            currentIndex === questions.length - 1 && styles.navButtonFinish,
          ]}
          onPress={() => {
            if (currentIndex < questions.length - 1) {
              setCurrentIndex((prev) => prev + 1);
              setIsExplanationExpanded(false);
            } else {
              confirmFinish();
            }
          }}
        >
          <Text style={styles.navButtonTextNext}>
            {currentIndex === questions.length - 1 ? 'Sınavı Bitir' : 'Sonraki Soru →'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Soru Seçim Grid Modalı */}
      <Modal visible={isGridModalVisible} animationType="slide" transparent>
        <SafeAreaView style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Soru Listesi ({questions.length} Soru)</Text>
              <TouchableOpacity onPress={() => setIsGridModalVisible(false)}>
                <Text style={styles.modalCloseText}>Kapat ✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.gridModalScroll}>
              <View style={styles.gridQuestionList}>
                {questions.map((q, idx) => {
                  const answered = !!userAnswers[q.id];
                  const isCurrent = idx === currentIndex;

                  return (
                    <TouchableOpacity
                      key={q.id}
                      style={[
                        styles.gridNumBox,
                        answered && styles.gridNumBoxAnswered,
                        isCurrent && styles.gridNumBoxCurrent,
                      ]}
                      onPress={() => {
                        setCurrentIndex(idx);
                        setIsExplanationExpanded(false);
                        setIsGridModalVisible(false);
                      }}
                    >
                      <Text
                        style={[
                          styles.gridNumText,
                          (answered || isCurrent) && styles.gridNumTextWhite,
                        ]}
                      >
                        {idx + 1}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.modalFinishBtn}
                onPress={() => {
                  setIsGridModalVisible(false);
                  confirmFinish();
                }}
              >
                <Text style={styles.modalFinishBtnText}>Sınavı Bitir ve Sonucu Gör</Text>
              </TouchableOpacity>
            </View>
          </View>
        </SafeAreaView>
      </Modal>

      {/* Soru Geri Bildirim Modalı */}
      <Modal
        visible={isFeedbackModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setIsFeedbackModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalBackdrop}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.feedbackModalCard}>
            <View style={styles.modalHeader}>
              <View style={styles.feedbackHeaderLeft}>
                <Ionicons name="flag-outline" size={18} color={colors.primary} />
                <Text style={styles.modalTitle}>
                  Soru Geri Bildirimi (Soru #{currentIndex + 1})
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setIsFeedbackModalVisible(false)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons name="close" size={20} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <Text style={styles.feedbackSubtitle}>
              Bu soruda fark ettiğiniz sorunu seçin:
            </Text>

            <View style={styles.reasonList}>
              {FEEDBACK_REASONS.map((reason) => {
                const isSelected = selectedReason === reason;
                return (
                  <TouchableOpacity
                    key={reason}
                    style={[
                      styles.reasonItem,
                      isSelected && styles.reasonItemSelected,
                    ]}
                    activeOpacity={0.75}
                    onPress={() => setSelectedReason(reason)}
                  >
                    <Ionicons
                      name={
                        isSelected
                          ? 'radio-button-on'
                          : 'radio-button-off-outline'
                      }
                      size={18}
                      color={isSelected ? colors.primary : colors.textMuted}
                    />
                    <Text
                      style={[
                        styles.reasonItemText,
                        isSelected && styles.reasonItemTextSelected,
                      ]}
                    >
                      {reason}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TextInput
              style={styles.feedbackInput}
              placeholder="İsteğe bağlı ek açıklama yazabilirsiniz..."
              placeholderTextColor={colors.textMuted}
              value={feedbackNote}
              onChangeText={setFeedbackNote}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />

            <View style={styles.feedbackActions}>
              <TouchableOpacity
                style={styles.feedbackCancelBtn}
                onPress={() => setIsFeedbackModalVisible(false)}
              >
                <Text style={styles.feedbackCancelText}>Vazgeç</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.feedbackSubmitBtn}
                activeOpacity={0.85}
                onPress={handleSubmitFeedback}
              >
                <Ionicons name="send" size={14} color="#FFFFFF" />
                <Text style={styles.feedbackSubmitText}>Gönder</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
};

const createStyles = (colors: ThemeColors) =>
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
    paddingBottom: spacing.sm + 4,
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  exitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 18,
  },
  navActionText: {
    color: colors.textSecondary,
    fontWeight: '700',
    fontSize: 14,
  },
  favoriteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.surfaceMuted,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  favoriteButtonActive: {
    backgroundColor: colors.warningSurface,
    borderColor: 'rgba(245, 158, 11, 0.35)',
  },
  favoriteButtonText: {
    color: colors.textSecondary,
    fontWeight: '700',
    fontSize: 13,
  },
  favoriteButtonTextActive: {
    color: colors.gold,
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: 20,
  },
  timerIcon: {
    fontSize: 14,
    marginRight: 4,
  },
  timerText: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  finishButtonText: {
    color: colors.primary,
    fontWeight: 'bold',
    fontSize: 14,
  },
  progressContainer: {
    backgroundColor: colors.card,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  questionIndexText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  weaponBadgeText: {
    color: colors.gold,
    fontWeight: 'bold',
  },
  toolRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
    marginRight: spacing.sm,
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.border,
  },
  reportButtonSent: {
    borderColor: colors.accent,
    backgroundColor: colors.successSurface,
  },
  reportButtonText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  reportButtonTextSent: {
    color: colors.accent,
    fontWeight: '700',
  },
  gridPopupButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: colors.surfaceHighlight,
  },
  gridPopupText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary,
  },
  progressBarBg: {
    height: 4,
    backgroundColor: colors.borderLight,
    borderRadius: 2,
    overflow: 'hidden',
    marginTop: 4,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: colors.primary,
  },
  scrollArea: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },
  questionCard: {
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  questionText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
    lineHeight: 22,
  },
  optionsContainer: {
    marginBottom: spacing.md,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: spacing.md - 2,
    marginBottom: spacing.sm,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  optionSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.surfaceHighlight,
  },
  optionCorrect: {
    borderColor: colors.accent,
    backgroundColor: colors.successSurface,
  },
  optionWrong: {
    borderColor: colors.danger,
    backgroundColor: colors.dangerSurface,
  },
  optionKeyCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm + 2,
  },
  optionKeyCircleSelected: {
    backgroundColor: colors.primary,
  },
  optionKeyCircleCorrect: {
    backgroundColor: colors.accent,
  },
  optionKeyCircleWrong: {
    backgroundColor: colors.danger,
  },
  optionKeyText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: colors.textSecondary,
  },
  optionKeyTextSelected: {
    color: '#FFFFFF',
  },
  optionText: {
    flex: 1,
    fontSize: 14,
    color: colors.textPrimary,
    lineHeight: 19,
  },
  optionTextSelected: {
    fontWeight: '600',
    color: colors.primary,
  },
  explanationBox: {
    backgroundColor: colors.dangerSurface,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.dangerLight,
    borderLeftWidth: 3.5,
    borderLeftColor: colors.danger,
    marginTop: spacing.xs,
  },
  explanationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  explanationTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flex: 1,
  },
  explanationTitle: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.danger,
  },
  explanationToggleBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  explanationText: {
    fontSize: 12.5,
    color: colors.textPrimary,
    lineHeight: 18,
  },
  bottomNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  navButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceMuted,
    marginRight: spacing.sm,
  },
  navButtonDisabled: {
    opacity: 0.4,
  },
  navButtonNext: {
    backgroundColor: colors.primary,
    marginRight: 0,
    marginLeft: spacing.sm,
  },
  navButtonFinish: {
    backgroundColor: colors.accent,
  },
  navButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  navButtonTextNext: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.card,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '75%',
    padding: spacing.md,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  modalCloseText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.primary,
  },
  gridModalScroll: {
    paddingBottom: spacing.xl,
  },
  gridQuestionList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
  },
  gridNumBox: {
    width: 44,
    height: 44,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    margin: 5,
    backgroundColor: colors.card,
    position: 'relative',
  },
  gridNumBoxAnswered: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  gridNumBoxCurrent: {
    borderWidth: 2,
    borderColor: colors.accent,
  },
  gridNumText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  gridNumTextWhite: {
    color: '#FFFFFF',
  },
  modalFooter: {
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  modalFinishBtn: {
    backgroundColor: colors.danger,
    paddingVertical: spacing.md,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalFinishBtnText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },
  feedbackModalCard: {
    backgroundColor: colors.card,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: spacing.md + 2,
    paddingBottom: spacing.xl,
  },
  feedbackHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  feedbackSubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: spacing.sm + 2,
  },
  reasonList: {
    gap: 8,
    marginBottom: spacing.md,
  },
  reasonItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceSubtle,
  },
  reasonItemSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.surfaceHighlight,
  },
  reasonItemText: {
    fontSize: 13.5,
    color: colors.textPrimary,
    fontWeight: '500',
    flex: 1,
  },
  reasonItemTextSelected: {
    color: colors.primary,
    fontWeight: '700',
  },
  feedbackInput: {
    backgroundColor: colors.surfaceSubtle,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 74,
    fontSize: 13.5,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  feedbackActions: {
    flexDirection: 'row',
    gap: 10,
  },
  feedbackCancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceMuted,
  },
  feedbackCancelText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  feedbackSubmitBtn: {
    flex: 1.5,
    paddingVertical: 12,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.primary,
  },
  feedbackSubmitText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
