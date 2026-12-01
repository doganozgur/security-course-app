import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { PREMIUM_CONFIG } from '../config/premium';
import {
  PurchaseResult,
  PurchaseService,
  RestoreResult,
} from '../services/purchaseService';
import { StorageService } from '../utils/storage';

interface PremiumContextValue {
  isVip: boolean;
  isLoading: boolean;
  isPurchasing: boolean;
  isRestoring: boolean;
  isMockMode: boolean;
  priceLabel: string;
  purchaseVip: () => Promise<PurchaseResult>;
  restorePurchases: () => Promise<RestoreResult>;
  refreshVipStatus: () => Promise<void>;
  resetMockVip: () => Promise<void>;
}

const PremiumContext = createContext<PremiumContextValue>({
  isVip: false,
  isLoading: true,
  isPurchasing: false,
  isRestoring: false,
  isMockMode: PurchaseService.isMock,
  priceLabel: PREMIUM_CONFIG.priceLabel,
  purchaseVip: async () => ({ success: false, isVip: false }),
  restorePurchases: async () => ({ success: false, isVip: false }),
  refreshVipStatus: async () => {},
  resetMockVip: async () => {},
});

export const PremiumProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [isVip, setIsVip] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [priceLabel, setPriceLabel] = useState<string>(PREMIUM_CONFIG.priceLabel);

  const syncVipStatus = useCallback(async () => {
    try {
      const status = await PurchaseService.getVipStatus();
      setIsVip(status.isVip);
      setPriceLabel(status.priceLabel || PREMIUM_CONFIG.priceLabel);
      await StorageService.setCachedVipStatus(status.isVip);
    } catch (e) {
      console.error('Error syncing VIP status', e);
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    const bootstrap = async () => {
      try {
        // 1) Hızlı açılış & offline destek için yerel önbelleği oku
        const cached = await StorageService.getCachedVipStatus();
        if (mounted) {
          setIsVip(cached);
        }

        // 2) Satın alma servisini başlat ve mağazadan doğrula
        await PurchaseService.init();
        const status = await PurchaseService.getVipStatus();
        if (mounted) {
          setIsVip(status.isVip);
          setPriceLabel(status.priceLabel || PREMIUM_CONFIG.priceLabel);
        }
        await StorageService.setCachedVipStatus(status.isVip);
      } catch (e) {
        console.error('Error initializing PremiumProvider', e);
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    bootstrap();
    return () => {
      mounted = false;
    };
  }, []);

  const purchaseVip = useCallback(async (): Promise<PurchaseResult> => {
    if (isPurchasing) {
      return { success: false, isVip };
    }
    setIsPurchasing(true);
    try {
      const result = await PurchaseService.purchaseVip();
      if (result.success && result.isVip) {
        setIsVip(true);
        await StorageService.setCachedVipStatus(true);
      }
      return result;
    } catch (e: any) {
      return {
        success: false,
        isVip,
        errorMessage:
          e?.message || 'Satın alma işlemi sırasında beklenmeyen bir hata oluştu.',
      };
    } finally {
      setIsPurchasing(false);
    }
  }, [isPurchasing, isVip]);

  const restorePurchases = useCallback(async (): Promise<RestoreResult> => {
    if (isRestoring) {
      return { success: false, isVip };
    }
    setIsRestoring(true);
    try {
      const result = await PurchaseService.restoreVip();
      if (result.success) {
        setIsVip(result.isVip);
        await StorageService.setCachedVipStatus(result.isVip);
      }
      return result;
    } catch (e: any) {
      return {
        success: false,
        isVip,
        errorMessage:
          e?.message || 'Satın alma geri yüklenirken bir hata oluştu.',
      };
    } finally {
      setIsRestoring(false);
    }
  }, [isRestoring, isVip]);

  const resetMockVip = useCallback(async () => {
    if (!PurchaseService.resetMockVip) return;
    await PurchaseService.resetMockVip();
    setIsVip(false);
  }, []);

  return (
    <PremiumContext.Provider
      value={{
        isVip,
        isLoading,
        isPurchasing,
        isRestoring,
        isMockMode: PurchaseService.isMock,
        priceLabel,
        purchaseVip,
        restorePurchases,
        refreshVipStatus: syncVipStatus,
        resetMockVip,
      }}
    >
      {children}
    </PremiumContext.Provider>
  );
};

export const usePremium = () => useContext(PremiumContext);
