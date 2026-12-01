/**
 * Premium / VIP fiyatlandırma ve otomatik gösterim ayarları için tek merkez (Single Source of Truth).
 * Fiyatı veya otomatik açılma süresini değiştirmek için yalnızca bu dosyayı güncellemeniz yeterlidir.
 */
export const PREMIUM_CONFIG = {
  /** Uygulama genelinde gösterilecek tek seferlik VIP fiyat etiketi */
  priceLabel: '₺199,99',
  /** Sayısal fiyat değeri */
  priceAmount: 199.99,
  /** Para birimi kodu */
  currency: 'TRY',
  /** İlk kullanımda Premium sayfasının otomatik açılma süresi (dakika) */
  firstPromptDelayMinutes: 1,
  /** Kapatıldıktan sonra tekrar otomatik açılma aralığı (dakika) */
  autoPromptIntervalMinutes: 1,
  /** Zamanlayıcı kontrol periyodu (milisaniye) */
  promptCheckTickMs: 5000,
  /** Konu bazlı çalışmada ücretsiz açılacak ilk kategori sayısı (örn. 1, 2, 3 veya 10) */
  freeTopicCount: 1,
  /** Eğitim Programı (Eğitim sekmesi) içinde ücretsiz açılacak ilk modül sayısı */
  freeStudyModuleCount: 2,
} as const;
