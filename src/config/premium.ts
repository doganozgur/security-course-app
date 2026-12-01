/**
 * Premium / VIP fiyatlandırma, mağaza kimlikleri ve otomatik gösterim ayarları
 * için tek merkez (Single Source of Truth).
 */
export const PREMIUM_CONFIG = {
  /** Uygulama genelinde gösterilecek varsayılan tek seferlik VIP fiyat etiketi */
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
  freeStudyModuleCount: 1,
  /** RevenueCat yetki (entitlement) adı */
  entitlementId: 'vip',
  /** Google Play / App Store tek seferlik (Non-Consumable) ürün kimliği */
  productId: 'ogg_vip_lifetime',
  /** RevenueCat Public API anahtarları (.env üzerinden okunur) */
  revenueCatApiKeys: {
    ios: process.env.EXPO_PUBLIC_RC_IOS_KEY ?? '',
    android: process.env.EXPO_PUBLIC_RC_ANDROID_KEY ?? '',
  },
} as const;
