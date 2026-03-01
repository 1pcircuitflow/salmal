import React, {useEffect} from 'react';
import {View, Text, StyleSheet} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withDelay,
  withTiming,
  withRepeat,
  Easing,
} from 'react-native-reanimated';
import {colors} from '../../theme/colors';
import {PLATFORMS} from '../../lib/constants';

interface ShareReceivedProps {
  url: string;
  platform: string;
  onNext: () => void;
}

export function ShareReceived({url, platform, onNext}: ShareReceivedProps) {
  const platformInfo = PLATFORMS[platform] || PLATFORMS.daangn;
  const iconScale = useSharedValue(0.5);
  const iconOpacity = useSharedValue(0);
  const checkScale = useSharedValue(0.5);
  const checkOpacity = useSharedValue(0);
  const pulseScale = useSharedValue(1);

  useEffect(() => {
    // Pop-in animation for platform icon
    iconScale.value = withSpring(1, {damping: 12, stiffness: 200, mass: 0.8});
    iconOpacity.value = withTiming(1, {duration: 400});

    // Check badge with delay
    checkScale.value = withDelay(
      300,
      withSpring(1, {damping: 12, stiffness: 200, mass: 0.8}),
    );
    checkOpacity.value = withDelay(300, withTiming(1, {duration: 400}));

    // Pulse animation for loading dot
    pulseScale.value = withRepeat(
      withTiming(1.12, {duration: 600, easing: Easing.inOut(Easing.ease)}),
      -1,
      true,
    );

    // Auto-advance after 1.8s
    const timer = setTimeout(onNext, 1800);
    return () => clearTimeout(timer);
  }, [onNext]);

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{scale: iconScale.value}],
    opacity: iconOpacity.value,
  }));

  const checkStyle = useAnimatedStyle(() => ({
    transform: [{scale: checkScale.value}],
    opacity: checkOpacity.value,
  }));

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{scale: pulseScale.value}],
  }));

  return (
    <View style={styles.container}>
      <View style={styles.iconWrapper}>
        <Animated.View
          style={[
            styles.platformIcon,
            {backgroundColor: platformInfo.color},
            iconStyle,
          ]}>
          <Text style={styles.platformEmoji}>{platformInfo.emoji}</Text>
        </Animated.View>
        <Animated.View style={[styles.checkBadge, checkStyle]}>
          <Text style={styles.checkText}>→</Text>
        </Animated.View>
      </View>

      <Text style={styles.title}>{platformInfo.name}에서 공유됨</Text>

      <View style={styles.urlBox}>
        <Text style={styles.urlText} numberOfLines={1}>
          {url}
        </Text>
      </View>

      <View style={styles.loadingRow}>
        <Animated.View style={[styles.loadingDot, pulseStyle]} />
        <Text style={styles.loadingText}>상품 정보 수신 중...</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingTop: 36,
    paddingHorizontal: 20,
  },
  iconWrapper: {
    position: 'relative',
  },
  platformIcon: {
    width: 80,
    height: 80,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  platformEmoji: {
    fontSize: 36,
  },
  checkBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: colors.background,
  },
  checkText: {
    fontSize: 14,
    color: '#fff',
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.textPrimary,
    marginTop: 20,
  },
  urlBox: {
    backgroundColor: colors.surfaceTertiary,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginTop: 14,
    width: '100%',
  },
  urlText: {
    fontFamily: 'monospace',
    fontSize: 12,
    color: colors.textTertiary,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
  },
  loadingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.success,
  },
  loadingText: {
    fontSize: 13,
    color: colors.textTertiary,
  },
});
