import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { RootNavigator } from './src/navigation/RootNavigator';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { UserProvider, useUser } from './src/context/UserContext';
import { DialogProvider } from './src/context/DialogContext';
import { SplashOverlay } from './src/components/SplashOverlay';

const AppContent = () => {
  const { isDark, colors } = useTheme();
  const { isLoading } = useUser();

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
      theme={navigationTheme}
      documentTitle={{
        formatter: (options) =>
          options?.title ? `${options.title} — Özel Güvenlik` : 'Özel Güvenlik Sınav Hazırlık',
      }}
    >
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <RootNavigator />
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
            <AppContent />
          </UserProvider>
        </DialogProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
