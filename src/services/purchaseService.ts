import { Platform } from 'react-native';
import { PREMIUM_CONFIG } from '../config/premium';
import { StorageService } from '../utils/storage';

export interface VipStatusResult {
  isVip: boolean;
  priceLabel: string;
}

export interface PurchaseResult {
  success: boolean;
  isVip: boolean;
  cancelled?: boolean;
  errorMessage?: string;
}

export interface RestoreResult {
  success: boolean;
  isVip: boolean;
  errorMessage?: string;
}

/**
 * Satın alma sağlayıcı arayüzü (Adapter Pattern).
 * Uygulamanın hiçbir ekranı RevenueCat / mağaza SDK'sına doğrudan bağımlı değildir.
 */
export interface PurchaseAdapter {
  readonly isMock: boolean;
  init(): Promise<void>;
  getVipStatus(): Promise<VipStatusResult>;
  purchaseVip(): Promise<PurchaseResult>;
  restoreVip(): Promise<RestoreResult>;
  resetMockVip?(): Promise<void>;
}

/**
 * Web, Expo Go veya API anahtarı tanımlı olmayan geliştirme ortamları için
 * yerel AsyncStorage tabanlı test adaptörü.
 */
const MockPurchaseAdapter: PurchaseAdapter = {
  isMock: true,

  async init() {
    // Mock ortamda ek kurulum gerekmez
  },

  async getVipStatus(): Promise<VipStatusResult> {
    const isVip = await StorageService.getCachedVipStatus();
    return {
      isVip,
      priceLabel: PREMIUM_CONFIG.priceLabel,
    };
  },

  async purchaseVip(): Promise<PurchaseResult> {
    // Gerçek mağaza hissini test etmek için kısa gecikme
    await new Promise((resolve) => setTimeout(resolve, 450));
    await StorageService.setCachedVipStatus(true);
    return {
      success: true,
      isVip: true,
    };
  },

  async restoreVip(): Promise<RestoreResult> {
    await new Promise((resolve) => setTimeout(resolve, 350));
    const isVip = await StorageService.getCachedVipStatus();
    return {
      success: true,
      isVip,
    };
  },

  async resetMockVip(): Promise<void> {
    await StorageService.setCachedVipStatus(false);
  },
};

/**
 * Aktif satın alma adaptörünü seçer.
 *
 * Faz 2'de `npx expo install react-native-purchases` kurulduktan ve
 * `.env` içine `EXPO_PUBLIC_RC_IOS_KEY` / `EXPO_PUBLIC_RC_ANDROID_KEY` eklendikten sonra
 * RevenueCat adaptörü burada tek satırda devreye alınır.
 */
const resolvePurchaseAdapter = (): PurchaseAdapter => {
  const apiKey =
    Platform.OS === 'ios'
      ? PREMIUM_CONFIG.revenueCatApiKeys.ios
      : Platform.OS === 'android'
        ? PREMIUM_CONFIG.revenueCatApiKeys.android
        : '';

  if (Platform.OS !== 'web' && apiKey) {
    // Faz 2'de RevenueCatPurchaseAdapter döndürülecek.
    // Şimdilik native paket kurulu değilken güvenli şekilde Mock adaptöre düşer.
    return MockPurchaseAdapter;
  }

  return MockPurchaseAdapter;
};

export const PurchaseService: PurchaseAdapter = resolvePurchaseAdapter();
