import React, {useEffect} from 'react';
import {View, StyleSheet} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import {colors} from '../../theme/colors';

interface ProgressBarProps {
  progress: number; // 0-100
  color?: string;
  height?: number;
  backgroundColor?: string;
  animated?: boolean;
  delay?: number;
}

export function ProgressBar({
  progress,
  color = colors.success,
  height = 6,
  backgroundColor = colors.surfaceTertiary,
  animated = true,
  delay = 0,
}: ProgressBarProps) {
  const width = useSharedValue(animated ? 0 : progress);

  useEffect(() => {
    if (animated) {
      const timeout = setTimeout(() => {
        width.value = withTiming(progress, {
          duration: 800,
          easing: Easing.ease,
        });
      }, delay);
      return () => clearTimeout(timeout);
    } else {
      width.value = progress;
    }
  }, [progress, animated, delay]);

  const animatedStyle = useAnimatedStyle(() => ({
    width: `${width.value}%`,
  }));

  return (
    <View style={[styles.track, {height, backgroundColor, borderRadius: height / 2}]}>
      <Animated.View
        style={[
          styles.fill,
          {backgroundColor: color, borderRadius: height / 2, height},
          animatedStyle,
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
    overflow: 'hidden',
  },
  fill: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
});
