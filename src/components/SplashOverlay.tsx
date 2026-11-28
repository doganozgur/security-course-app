import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Platform, StyleSheet, Text, View } from 'react-native';

interface SplashOverlayProps {
  /** Wait until initial app state is ready before starting exit transition. */
  isAppReady?: boolean;
}

const USE_NATIVE_DRIVER = Platform.OS !== 'web';

export const SplashOverlay: React.FC<SplashOverlayProps> = ({ isAppReady = true }) => {
  const [isVisible, setIsVisible] = useState(true);
  const [isExiting, setIsExiting] = useState(false);

  const containerOpacity = useRef(new Animated.Value(1)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.86)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const textTranslateY = useRef(new Animated.Value(12)).current;

  const isAppReadyRef = useRef(isAppReady);
  const enterFinishedRef = useRef(false);
  const exitStartedRef = useRef(false);

  isAppReadyRef.current = isAppReady;

  const startExit = () => {
    if (exitStartedRef.current) return;
    exitStartedRef.current = true;
    setIsExiting(true);

    Animated.parallel([
      Animated.timing(logoScale, {
        toValue: 1.12,
        duration: 420,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(containerOpacity, {
        toValue: 0,
        duration: 420,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start(() => {
      setIsVisible(false);
    });
  };

  useEffect(() => {
    const enterAnim = Animated.sequence([
      Animated.parallel([
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 380,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.spring(logoScale, {
          toValue: 1,
          damping: 16,
          stiffness: 180,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(textOpacity, {
          toValue: 1,
          duration: 420,
          delay: 120,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(textTranslateY, {
          toValue: 0,
          duration: 420,
          delay: 120,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ]),
      Animated.delay(750),
    ]);

    enterAnim.start(({ finished }) => {
      if (!finished) return;
      enterFinishedRef.current = true;
      if (isAppReadyRef.current) {
        startExit();
      }
    });

    return () => {
      enterAnim.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (isAppReady && enterFinishedRef.current) {
      startExit();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAppReady]);

  if (!isVisible) return null;

  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, styles.overlay, { opacity: containerOpacity }]}
      pointerEvents={isExiting ? 'none' : 'auto'}
    >
      <View style={styles.center}>
        <Animated.View
          style={[
            styles.logoShadowWrap,
            {
              opacity: logoOpacity,
              transform: [{ scale: logoScale }],
            },
          ]}
        >
          <Image
            source={require('../../assets/splash-icon.png')}
            style={styles.logo}
            resizeMode="contain"
          />
        </Animated.View>

        <Animated.View
          style={[
            styles.textBlock,
            {
              opacity: textOpacity,
              transform: [{ translateY: textTranslateY }],
            },
          ]}
        >
          <Text style={styles.title}>Özel Güvenlik</Text>
          <Text style={styles.subtitle}>SINAV HAZIRLIK</Text>
        </Animated.View>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    backgroundColor: '#0F172A',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },
  center: {
    alignItems: 'center',
  },
  logoShadowWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 152,
    height: 152,
  },
  textBlock: {
    alignItems: 'center',
    marginTop: 22,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#94A3B8',
    letterSpacing: 3,
    marginTop: 6,
  },
});
