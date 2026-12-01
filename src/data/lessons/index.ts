import { ComponentProps } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { LessonBook } from '../../types';
import { LESSONS_PART_1 } from './part1';
import { LESSONS_PART_2 } from './part2';
import { LESSONS_PART_3 } from './part3';

export type LessonIoniconName = ComponentProps<typeof Ionicons>['name'];

export const LESSON_ICON_MAP: Record<string, LessonIoniconName> = {
  hukuk: 'library',
  guvenlik_tedbirleri: 'shield-checkmark',
  genel_kolluk: 'car-sport',
  iletisim: 'chatbubbles',
  ilk_yardim: 'medkit',
  kalabalik: 'people',
  kisi_koruma: 'person-circle',
  cihazlar: 'radio',
  yangin: 'flame',
  uyusturucu: 'flask',
  silah_bilgisi: 'locate',
};

export const getLessonIconName = (lessonId: string): LessonIoniconName =>
  LESSON_ICON_MAP[lessonId] ?? 'book';

export const LESSON_BOOKS: LessonBook[] = [
  ...LESSONS_PART_1,
  ...LESSONS_PART_2,
  ...LESSONS_PART_3,
];

export const getLessonBookById = (id: string): LessonBook | undefined =>
  LESSON_BOOKS.find((book) => book.id === id);

export const TOTAL_LESSON_CHAPTERS = LESSON_BOOKS.reduce(
  (sum, book) => sum + book.chapters.length,
  0
);
