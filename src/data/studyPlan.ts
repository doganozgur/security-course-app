import { QuestionCategory } from '../types';
import { getLessonBookById } from './lessons';

export interface StudyModule {
  id: string;
  stageId: string;
  globalIndex: number;
  lessonId: string;
  questionCategory: QuestionCategory;
  title: string;
  subtitle: string;
  examWeight: number;
  estimatedReadMin: number;
  accentColor: string;
  iconName:
    | 'library-outline'
    | 'shield-checkmark-outline'
    | 'radio-outline'
    | 'chatbubbles-outline'
    | 'people-outline'
    | 'body-outline'
    | 'videocam-outline'
    | 'medkit-outline'
    | 'flame-outline'
    | 'flask-outline'
    | 'locate-outline';
  weaponOnly?: boolean;
}

export interface StudyStage {
  id: string;
  shortLabel: string;
  title: string;
  subtitle: string;
  iconName:
    | 'library-outline'
    | 'shield-checkmark-outline'
    | 'medkit-outline'
    | 'locate-outline';
  weaponOnly?: boolean;
  modules: StudyModule[];
}

export const STUDY_STAGES: StudyStage[] = [
  {
    id: 'stage-1',
    shortLabel: 'Etap 1',
    title: 'Hukuk & Temel Güvenlik',
    subtitle: '5188 Sayılı Kanun, yetkiler, devriye ve KAAN uygulaması',
    iconName: 'library-outline',
    modules: [
      {
        id: 'mod-hukuk',
        stageId: 'stage-1',
        globalIndex: 0,
        lessonId: 'hukuk',
        questionCategory: 'hukuk',
        title: 'Özel Güvenlik Hukuku',
        subtitle: '5188 Kanun, yetkiler, çalışma şartları ve TCK sorumlulukları',
        examWeight: 20,
        estimatedReadMin: 8,
        accentColor: '#3B82F6',
        iconName: 'library-outline',
      },
      {
        id: 'mod-tedbir',
        stageId: 'stage-1',
        globalIndex: 1,
        lessonId: 'guvenlik_tedbirleri',
        questionCategory: 'guvenlik_tedbirleri',
        title: 'Güvenlik Tedbirleri',
        subtitle: 'Devriye, nokta koruma, arama-yakalama, olay yeri ve tutanak',
        examWeight: 20,
        estimatedReadMin: 8,
        accentColor: '#10B981',
        iconName: 'shield-checkmark-outline',
      },
      {
        id: 'mod-kolluk',
        stageId: 'stage-1',
        globalIndex: 2,
        lessonId: 'genel_kolluk',
        questionCategory: 'hukuk',
        title: 'Genel Kollukla İlişkiler & KAAN',
        subtitle: 'Polis-Jandarma işbirliği, KAAN bildirim sistemi ve yetki sınırları',
        examWeight: 4,
        estimatedReadMin: 5,
        accentColor: '#0EA5E9',
        iconName: 'radio-outline',
      },
    ],
  },
  {
    id: 'stage-2',
    shortLabel: 'Etap 2',
    title: 'Saha, İletişim & Cihazlar',
    subtitle: 'Etkili iletişim, kitle kontrolü, yakın koruma ve güvenlik sistemleri',
    iconName: 'shield-checkmark-outline',
    modules: [
      {
        id: 'mod-iletisim',
        stageId: 'stage-2',
        globalIndex: 3,
        lessonId: 'iletisim',
        questionCategory: 'iletisim',
        title: 'Etkili İletişim',
        subtitle: 'Empati, beden dili, etkin dinleme ve öfke yönetimi',
        examWeight: 12,
        estimatedReadMin: 6,
        accentColor: '#06B6D4',
        iconName: 'chatbubbles-outline',
      },
      {
        id: 'mod-kalabalik',
        stageId: 'stage-2',
        globalIndex: 4,
        lessonId: 'kalabalik',
        questionCategory: 'kalabalik',
        title: 'Kalabalık Yönetimi',
        subtitle: 'Grup psikolojisi, panik önleme ve orantılı güç ilkeleri',
        examWeight: 10,
        estimatedReadMin: 6,
        accentColor: '#F59E0B',
        iconName: 'people-outline',
      },
      {
        id: 'mod-koruma',
        stageId: 'stage-2',
        globalIndex: 5,
        lessonId: 'kisi_koruma',
        questionCategory: 'kisi_koruma',
        title: 'Kişi Koruma (VIP)',
        subtitle: 'Koruma çemberleri, boğma noktaları, yaya ve araç düzenleri',
        examWeight: 9,
        estimatedReadMin: 6,
        accentColor: '#6366F1',
        iconName: 'body-outline',
      },
      {
        id: 'mod-cihazlar',
        stageId: 'stage-2',
        globalIndex: 6,
        lessonId: 'cihazlar',
        questionCategory: 'cihazlar',
        title: 'Güvenlik Sistem ve Cihazları',
        subtitle: 'X-Ray renk kodları, kapı/el dedektörleri ve CCTV kameralar',
        examWeight: 5,
        estimatedReadMin: 5,
        accentColor: '#14B8A6',
        iconName: 'videocam-outline',
      },
    ],
  },
  {
    id: 'stage-3',
    shortLabel: 'Etap 3',
    title: 'Acil Durum & Sağlık',
    subtitle: 'Temel ilk yardım, yangın sınıfları ve uyuşturucu madde bilgisi',
    iconName: 'medkit-outline',
    modules: [
      {
        id: 'mod-ilkyardim',
        stageId: 'stage-3',
        globalIndex: 7,
        lessonId: 'ilk_yardim',
        questionCategory: 'ilk_yardim',
        title: 'Temel İlk Yardım',
        subtitle: 'CPR (30:2), Heimlich, kanama, şok pozisyonu ve kırıklar',
        examWeight: 10,
        estimatedReadMin: 7,
        accentColor: '#EC4899',
        iconName: 'medkit-outline',
      },
      {
        id: 'mod-yangin',
        stageId: 'stage-3',
        globalIndex: 8,
        lessonId: 'yangin',
        questionCategory: 'yangin',
        title: 'Yangın Güvenliği & Afetler',
        subtitle: 'Yangın sınıfları (A-F), söndürücüler, tahliye ve deprem',
        examWeight: 8,
        estimatedReadMin: 6,
        accentColor: '#EF4444',
        iconName: 'flame-outline',
      },
      {
        id: 'mod-uyusturucu',
        stageId: 'stage-3',
        globalIndex: 9,
        lessonId: 'uyusturucu',
        questionCategory: 'uyusturucu',
        title: 'Uyuşturucu Madde Bilgisi',
        subtitle: 'Bağımlılık, tolerans-yoksunluk ve kolluğa bildirim esasları',
        examWeight: 2,
        estimatedReadMin: 4,
        accentColor: '#8B5CF6',
        iconName: 'flask-outline',
      },
    ],
  },
  {
    id: 'stage-4',
    shortLabel: 'Etap 4',
    title: 'Silah & Atış Uzmanlığı',
    subtitle: 'Silahlı ÖGG adayları için 25 soruluk özel silah bilgisi modülü',
    iconName: 'locate-outline',
    weaponOnly: true,
    modules: [
      {
        id: 'mod-silah',
        stageId: 'stage-4',
        globalIndex: 10,
        lessonId: 'silah_bilgisi',
        questionCategory: 'silah_bilgisi',
        title: 'Silah Bilgisi & Atış',
        subtitle: 'Tabanca parçaları, emniyet kuralları, fişek yapısı ve poligon atışı',
        examWeight: 25,
        estimatedReadMin: 9,
        accentColor: '#D97706',
        iconName: 'locate-outline',
        weaponOnly: true,
      },
    ],
  },
];

export const getModuleChapterIds = (lessonId: string): string[] => {
  const book = getLessonBookById(lessonId);
  return book ? book.chapters.map((c) => c.id) : [];
};

export interface CandidateRank {
  title: string;
  badge: string;
  nextHint: string;
}

export const getCandidateRank = (readinessPercent: number): CandidateRank => {
  if (readinessPercent >= 85) {
    return {
      title: 'Sınav Şampiyonu',
      badge: '👑',
      nextHint: 'Sınava hazırsın, denemelerle formunu koru!',
    };
  }
  if (readinessPercent >= 60) {
    return {
      title: 'Görev Uzmanı',
      badge: '🎖️',
      nextHint: 'Şampiyon rütbesi için son etapları tamamla',
    };
  }
  if (readinessPercent >= 35) {
    return {
      title: 'Kıdemli Aday',
      badge: '⭐',
      nextHint: 'Konu testleriyle hazırlık oranını %60’a taşı',
    };
  }
  if (readinessPercent >= 12) {
    return {
      title: 'Nöbetçi Aday',
      badge: '🔰',
      nextHint: 'Harika başlangıç! Sıradaki modüle devam et',
    };
  }
  return {
    title: 'Stajyer Aday',
    badge: '🛡️',
    nextHint: 'İlk modülü tamamlayarak Nöbetçi rütbesine çık',
  };
};
