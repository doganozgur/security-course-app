import React, { useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { StorageService } from '../utils/storage';
import { PREMIUM_CONFIG } from '../config/premium';

export const PREMIUM_PROMPT_CONFIG = {
  /** İlk kullanımda uygulamayı tanıdıktan sonra ilk gösterim süresi (saniye) */
  FIRST_SHOW_DELAY_SECONDS: PREMIUM_CONFIG.firstPromptDelayMinutes * 60,
  /** Kapatıldıktan sonra tekrar otomatik açılma aralığı (saniye) */
  REPEAT_INTERVAL_SECONDS: PREMIUM_CONFIG.autoPromptIntervalMinutes * 60,
  /** Kontrol periyodu (ms) */
  CHECK_TICK_MS: PREMIUM_CONFIG.promptCheckTickMs,
};

/**
 * Kullanıcının sınavını, oyununu veya ilk kurulumunu bölmemek için
 * otomatik Premium ekranının ASLA açılmayacağı rotalar.
 */
const BLOCKED_ROUTES = new Set<string>([
  'Onboarding',
  'ExamSolve',
  'XrayGame',
  'ChallengeGame',
  'BallSortGame',
  'Premium',
]);

interface PremiumAutoPromptProps {
  activeRouteName?: string;
  enabled: boolean;
  isPremium?: boolean;
  onOpenPremium: () => void;
}

export const PremiumAutoPrompt: React.FC<PremiumAutoPromptProps> = ({
  activeRouteName,
  enabled,
  isPremium = false,
  onOpenPremium,
}) => {
  const activeRouteRef = useRef<string | undefined>(activeRouteName);
  const appStateRef = useRef<string>(AppState.currentState ?? 'active');
  const activeSessionSecondsRef = useRef<number>(0);
  const isCheckingRef = useRef<boolean>(false);

  useEffect(() => {
    activeRouteRef.current = activeRouteName;
  }, [activeRouteName]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      appStateRef.current = nextState;
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (!enabled || isPremium) {
      return;
    }

    const tickSeconds = PREMIUM_PROMPT_CONFIG.CHECK_TICK_MS / 1000;

    const timer = setInterval(async () => {
      if (isCheckingRef.current) return;
      if (appStateRef.current !== 'active') return;

      const currentRoute = activeRouteRef.current;
      // Güvenli olmayan (sınav/oyun/onboarding/premium) bir ekrandaysa bekle
      if (!currentRoute || BLOCKED_ROUTES.has(currentRoute)) {
        return;
      }

      activeSessionSecondsRef.current += tickSeconds;

      isCheckingRef.current = true;
      try {
        const meta = await StorageService.getPremiumPromptMeta();
        const now = Date.now();

        const shouldShow =
          meta.lastShownAt === null
            ? activeSessionSecondsRef.current >=
              PREMIUM_PROMPT_CONFIG.FIRST_SHOW_DELAY_SECONDS
            : now - meta.lastShownAt >=
              PREMIUM_PROMPT_CONFIG.REPEAT_INTERVAL_SECONDS * 1000;

        if (shouldShow) {
          await StorageService.markPremiumPromptShown();
          activeSessionSecondsRef.current = 0;
          onOpenPremium();
        }
      } finally {
        isCheckingRef.current = false;
      }
    }, PREMIUM_PROMPT_CONFIG.CHECK_TICK_MS);

    return () => clearInterval(timer);
  }, [enabled, isPremium, onOpenPremium]);

  return null;
};
