import React, { useEffect, useRef } from 'react';
import { Animated, Platform, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

const TRACK_WIDTH = 56;
const TRACK_HEIGHT = 30;
const PADDING = 3;
const THUMB_SIZE = TRACK_HEIGHT - PADDING * 2;
const TRAVEL_X = TRACK_WIDTH - THUMB_SIZE - PADDING * 2;
const USE_NATIVE_DRIVER = Platform.OS !== 'web';

export const ThemeToggleSwitch: React.FC = () => {
  const { isDark, toggleTheme, colors } = useTheme();
  const translateX = useRef(new Animated.Value(isDark ? TRAVEL_X : 0)).current;

  useEffect(() => {
    Animated.spring(translateX, {
      toValue: isDark ? TRAVEL_X : 0,
      damping: 18,
      stiffness: 260,
      useNativeDriver: USE_NATIVE_DRIVER,
    }).start();
  }, [isDark, translateX]);

  return (
    <TouchableOpacity
      onPress={toggleTheme}
      activeOpacity={0.85}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      accessibilityRole="switch"
      accessibilityState={{ checked: isDark }}
      accessibilityLabel={isDark ? 'Açık temaya geç' : 'Koyu temaya geç'}
      style={[
        styles.track,
        {
          backgroundColor: isDark ? '#1E293B' : '#E2E8F0',
          borderColor: isDark ? '#334155' : '#CBD5E1',
        },
      ]}
    >
      {/* Arka plan sabit sol/sağ silik ikonlar */}
      <View style={[StyleSheet.absoluteFill, styles.bgIconsRow]} pointerEvents="none">
        <Ionicons
          name="sunny"
          size={13}
          color={isDark ? '#64748B' : 'transparent'}
        />
        <Ionicons
          name="moon"
          size={12}
          color={isDark ? 'transparent' : '#64748B'}
        />
      </View>

      {/* Kayan yuvarlak başlık (thumb) */}
      <Animated.View
        style={[
          styles.thumb,
          {
            backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
            transform: [{ translateX }],
          },
        ]}
      >
        <Ionicons
          name={isDark ? 'moon' : 'sunny'}
          size={14}
          color={isDark ? '#60A5FA' : colors.secondary}
        />
      </Animated.View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  track: {
    width: TRACK_WIDTH,
    height: TRACK_HEIGHT,
    borderRadius: TRACK_HEIGHT / 2,
    padding: PADDING,
    borderWidth: 1,
    justifyContent: 'center',
  },
  bgIconsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
  },
  thumb: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: THUMB_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.16,
    shadowRadius: 4,
    elevation: 3,
  },
});
