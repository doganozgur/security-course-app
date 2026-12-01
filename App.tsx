import React, { useCallback, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  NavigationContainer,
  DefaultTheme,
  DarkTheme,
  useNavigationContainerRef,
} from '@react-navigation/native';
import { RootNavigator } from './src/navigation/RootNavigator';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { UserProvider, useUser } from './src/context/UserContext';
import { PremiumProvider, usePremium } from './src/context/PremiumContext';
import { DialogProvider } from './src/context/DialogContext';
import { SplashOverlay } from './src/components/SplashOverlay';
import { PremiumAutoPrompt } from './src/components/PremiumAutoPrompt';

const AppContent = () => {
  const { isDark, colors } = useTheme();
  const { isLoading, preferences } = useUser();
  const { isVip } = usePremium();
  const navigationRef = useNavigationContainerRef<any>();
  const [currentRouteName, setCurrentRouteName] = useState<string | undefined>(
    undefined
  );

  const syncRouteName = useCallback(() => {
    if (navigationRef.isReady()) {
      setCurrentRouteName(navigationRef.getCurrentRoute()?.name);
    }
  }, [navigationRef]);

  const handleOpenPremium = useCallback(() => {
    if (!navigationRef.isReady()) return;
    if (navigationRef.getCurrentRoute()?.name === 'Premium') return;
    navigationRef.navigate('Premium', { source: 'auto' });
  }, [navigationRef]);

  const navigationTheme = isDark
    ? {
        ...DarkTheme,
        colors: {
          ...DarkTheme.colors,
          background: colors.background,
          card: colors.card,
          text: colors.textPrimary,
          border: colors.border,
          primary: colors.primary,
        },
      }
    : {
        ...DefaultTheme,
        colors: {
          ...DefaultTheme.colors,
          background: colors.background,
          card: colors.card,
          text: colors.textPrimary,
          border: colors.border,
          primary: colors.primary,
        },
      };

  return (
    <NavigationContainer
      ref={navigationRef}
      onReady={syncRouteName}
      onStateChange={syncRouteName}
      theme={navigationTheme}
      documentTitle={{
        formatter: (options) =>
          options?.title ? `${options.title} — Özel Güvenlik` : 'Özel Güvenlik Sınav Hazırlık',
      }}
    >
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <RootNavigator />
      <PremiumAutoPrompt
        activeRouteName={currentRouteName}
        enabled={!isLoading && preferences.hasCompletedOnboarding}
        isPremium={isVip}
        onOpenPremium={handleOpenPremium}
      />
      <SplashOverlay isAppReady={!isLoading} />
    </NavigationContainer>
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <DialogProvider>
          <UserProvider>
            <PremiumProvider>
              <AppContent />
            </PremiumProvider>
          </UserProvider>
        </DialogProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
